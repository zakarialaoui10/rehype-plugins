import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "youtu.be",
]);
const PLAYER_PARAMETER_FIELDS = {
  cc_lang_pref: "cc_lang_pref",
  cc_load_policy: "cc_load_policy",
  color: "color",
  controls: "controls",
  disablekb: "disablekb",
  enablejsapi: "enablejsapi",
  fs: "fs",
  hl: "hl",
  iv_load_policy: "iv_load_policy",
  list: "list",
  listtype: "listType",
  loop: "loop",
  modestbranding: "modestbranding",
  origin: "origin",
  playlist: "playlist",
  playsinline: "playsinline",
  rel: "rel",
  widget_referrer: "widget_referrer",
};
const BOOLEAN_PLAYER_PARAMETERS = new Set([
  "cc_load_policy",
  "controls",
  "disablekb",
  "enablejsapi",
  "fs",
  "loop",
  "modestbranding",
  "playsinline",
  "rel",
]);
const YOUTUBE_PARAMETER_FIELDS = new Set([
  "id",
  "url",
  "poster",
  "title",
  "autoplay",
  "starts",
  "start",
  "end",
  "muted",
  ...Object.keys(PLAYER_PARAMETER_FIELDS),
]);

const readFields = (source) => {
  const fields = {};

  for (const line of source.split(/\r?\n/).map((value) => value.trim()).filter(Boolean)) {
    const match = /^([a-z][a-z0-9_-]*)\s*:\s*(.*)$/i.exec(line);
    if (!match) {
      throw new TypeError(
        "rehype-youtube expects id or url and optional player settings as key-value lines.",
      );
    }

    const name = match[1].toLowerCase();
    if (!YOUTUBE_PARAMETER_FIELDS.has(name)) {
      throw new TypeError(`rehype-youtube does not support the "${name}" field.`);
    }
    if (Object.hasOwn(fields, name)) {
      throw new TypeError(`rehype-youtube received the "${name}" field more than once.`);
    }

    let value = match[2].trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1).trim();
    }
    fields[name] = value;
  }

  return fields;
};

const parseBoolean = (value, name, fallback) => {
  if (value === undefined || value === "") return fallback;
  if (/^(?:true|1)$/i.test(value)) return true;
  if (/^(?:false|0)$/i.test(value)) return false;
  throw new TypeError(`rehype-youtube expects "${name}" to be true, false, 1, or 0.`);
};

const parseTime = (value, name) => {
  if (value === undefined || value === "") return undefined;
  if (!/^\d+$/.test(value)) {
    throw new TypeError(`rehype-youtube expects "${name}" to be a non-negative integer in seconds.`);
  }
  const seconds = Number(value);
  if (!Number.isSafeInteger(seconds)) {
    throw new TypeError(`rehype-youtube expects "${name}" to be a safe integer in seconds.`);
  }
  return seconds;
};

const validateVideoId = (value) => {
  if (!YOUTUBE_ID_PATTERN.test(value)) {
    throw new TypeError("rehype-youtube expects a valid 11-character YouTube video ID.");
  }
  return value;
};

const videoIdFromUrl = (value) => {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new TypeError("rehype-youtube expects url to be a valid YouTube video URL.");
  }

  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    !YOUTUBE_HOSTS.has(url.hostname.toLowerCase().replace(/^www\./, ""))
  ) {
    throw new TypeError("rehype-youtube URLs must point to a YouTube video.");
  }

  const path = url.pathname.split("/").filter(Boolean);
  let id;
  if (url.hostname.toLowerCase().endsWith("youtu.be")) {
    id = path[0];
  } else if (url.pathname === "/watch") {
    id = url.searchParams.get("v");
  } else if (["embed", "shorts", "live"].includes(path[0])) {
    id = path[1];
  }

  if (!id) {
    throw new TypeError("rehype-youtube could not find a video ID in url.");
  }
  return validateVideoId(id);
};

const validatePoster = (value) => {
  if (!value) return undefined;

  let url;
  try {
    url = new URL(value, "https://rehype-youtube.invalid");
  } catch {
    throw new TypeError("rehype-youtube expects poster to be a valid image URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("rehype-youtube poster URLs must use HTTP or HTTPS.");
  }
  return value;
};

const validatePlayerParameter = (name, value) => {
  if (!value) {
    throw new TypeError(`rehype-youtube expects "${name}" to have a value.`);
  }

  if (BOOLEAN_PLAYER_PARAMETERS.has(name)) {
    return String(Number(parseBoolean(value, name)));
  }
  if (name === "color") {
    const color = value.toLowerCase();
    if (color !== "red" && color !== "white") {
      throw new TypeError('rehype-youtube expects "color" to be red or white.');
    }
    return color;
  }
  if (name === "iv_load_policy" && value !== "1" && value !== "3") {
    throw new TypeError('rehype-youtube expects "iv_load_policy" to be 1 or 3.');
  }
  if (name === "listtype") {
    const listType = value.toLowerCase();
    if (listType !== "playlist" && listType !== "user_uploads") {
      throw new TypeError(
        'rehype-youtube expects "listType" to be playlist or user_uploads; search is no longer supported.',
      );
    }
    return listType;
  }
  if (name === "origin" || name === "widget_referrer") {
    let url;
    try {
      url = new URL(value);
    } catch {
      throw new TypeError(`rehype-youtube expects "${name}" to be an HTTP(S) URL.`);
    }
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.username ||
      url.password
    ) {
      throw new TypeError(`rehype-youtube expects "${name}" to be an HTTP(S) URL.`);
    }
  }
  if (name === "playlist") {
    const ids = value.split(",");
    if (!ids.every((id) => YOUTUBE_ID_PATTERN.test(id.trim()))) {
      throw new TypeError(
        'rehype-youtube expects "playlist" to contain comma-separated 11-character video IDs.',
      );
    }
  }

  return value;
};

const parseOptions = (source) => {
  const fields = readFields(source);
  const id = fields.id || undefined;
  const url = fields.url || undefined;

  if (id && url) {
    throw new TypeError("rehype-youtube requires either id or url, not both.");
  }

  const videoId = id
    ? validateVideoId(id)
    : url
      ? videoIdFromUrl(url)
      : undefined;
  const startValue = fields.start ?? fields.starts;
  if (fields.start !== undefined && fields.starts !== undefined) {
    throw new TypeError('rehype-youtube accepts "start" or its legacy alias "starts", not both.');
  }
  const autoplay = parseBoolean(fields.autoplay, "autoplay", false);
  const muted = parseBoolean(fields.muted, "muted", false);
  const starts = parseTime(startValue, "start");
  const end = parseTime(fields.end, "end");

  if (end !== undefined && end <= (starts ?? 0)) {
    throw new TypeError("rehype-youtube expects end to be greater than start.");
  }

  const parameters = new URLSearchParams();
  if (fields.autoplay !== undefined) {
    parameters.set("autoplay", autoplay ? "1" : "0");
  }
  if (starts !== undefined) parameters.set("start", String(starts));
  if (end !== undefined) parameters.set("end", String(end));
  if (fields.muted !== undefined) parameters.set("mute", muted ? "1" : "0");

  const normalizedParameters = {};
  for (const [fieldName, parameterName] of Object.entries(PLAYER_PARAMETER_FIELDS)) {
    if (fields[fieldName] === undefined) continue;

    const parameterValue = validatePlayerParameter(fieldName, fields[fieldName]);
    normalizedParameters[fieldName] = parameterValue;
    parameters.set(parameterName, parameterValue);
  }

  const list = normalizedParameters.list;
  const listType = normalizedParameters.listtype;
  if (Boolean(list) !== Boolean(listType)) {
    throw new TypeError('rehype-youtube requires both "list" and "listType" together.');
  }
  if (!videoId && !list) {
    throw new TypeError("rehype-youtube requires id or url, or both list and listType.");
  }
  if (!videoId && fields.poster) {
    throw new TypeError("rehype-youtube poster requires a video ID or URL.");
  }

  const title = fields.title === undefined ? (videoId
    ? `YouTube video ${videoId}`
    : `YouTube ${listType === "playlist" ? "playlist" : "user uploads"}: ${list}`)
    : fields.title;
  if (!title.trim()) {
    throw new TypeError("rehype-youtube expects title to be a non-empty string.");
  }

  const nativeIframe =
    !videoId ||
    normalizedParameters.origin !== undefined ||
    normalizedParameters.enablejsapi === "0" ||
    normalizedParameters.playsinline === "0";

  return {
    videoId,
    poster: validatePoster(fields.poster),
    title,
    autoplay,
    muted,
    starts,
    end,
    params: parameters.toString(),
    nativeIframe,
  };
};

const rehypeYoutube = ({ useCdn = true } = {}) => {
  return function transformer(tree) {
    let hasYoutube = false;
    let bodyNode = null;

    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "body") bodyNode = node;
      if (node.tagName !== "pre" || !node.children?.length) return;

      const code = node.children.find(
        (child) => child.type === "element" && child.tagName === "code",
      );
      if (!code) return;

      const className = code.properties?.className || [];
      const classes = Array.isArray(className) ? className : [className];
      if (!classes.includes("language-youtube")) return;

      const source = toString(code).trim();
      if (!source) {
        throw new TypeError("rehype-youtube expects video settings in the code block.");
      }

      const options = parseOptions(source);
      if (options.nativeIframe) {
        const videoPath = options.videoId
          ? `/${encodeURIComponent(options.videoId)}`
          : "";
        parent.children[index] = {
          type: "element",
          tagName: "iframe",
          properties: {
            src: `https://www.youtube.com/embed${videoPath}?${options.params}`,
            title: options.title,
            loading: "lazy",
            allow:
              "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
            allowFullScreen: true,
            referrerPolicy: "strict-origin-when-cross-origin",
            className: ["rehype-youtube"],
            style: "display: block; width: 100%; aspect-ratio: 16 / 9; border: 0;",
          },
          children: [],
        };
        return [SKIP, index + 1];
      }

      const properties = {
        dataYoutube: "",
        dataYoutubeId: options.videoId,
        dataYoutubeAutoplay: String(options.autoplay),
        dataYoutubeMuted: String(options.muted),
        dataYoutubeTitle: options.title,
        dataYoutubeParams: options.params,
        className: ["rehype-youtube"],
        style: "display: block; width: 100%; aspect-ratio: 16 / 9;",
      };
      if (options.poster) properties.dataYoutubePoster = options.poster;
      if (options.starts !== undefined) {
        properties.dataYoutubeStarts = String(options.starts);
      }
      if (options.end !== undefined) properties.dataYoutubeEnd = String(options.end);

      hasYoutube = true;
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties,
        children: [],
      };

      return [SKIP, index + 1];
    });

    if (!hasYoutube || !useCdn) return;

    const scriptNode = {
      type: "element",
      tagName: "script",
      properties: {
        type: "module",
        dataEngine: "rehype, youtube",
        src: "https://esm.sh/rehype-youtube@latest/client",
      },
      children: [],
    };

    if (bodyNode) bodyNode.children.push(scriptNode);
    else tree.children.push(scriptNode);
  };
};

export default rehypeYoutube;

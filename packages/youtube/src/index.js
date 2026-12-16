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
    if (!["id", "url", "poster", "autoplay", "starts", "end", "muted"].includes(name)) {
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
  if (/^true$/i.test(value)) return true;
  if (/^false$/i.test(value)) return false;
  throw new TypeError(`rehype-youtube expects "${name}" to be true or false.`);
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

const parseOptions = (source) => {
  const fields = readFields(source);
  const id = fields.id || undefined;
  const url = fields.url || undefined;

  if (Boolean(id) === Boolean(url)) {
    throw new TypeError("rehype-youtube requires exactly one of id or url.");
  }

  const videoId = id ? validateVideoId(id) : videoIdFromUrl(url);
  const autoplay = parseBoolean(fields.autoplay, "autoplay", false);
  const muted = parseBoolean(fields.muted, "muted", false);
  const starts = parseTime(fields.starts, "starts");
  const end = parseTime(fields.end, "end");

  if (end !== undefined && end <= (starts ?? 0)) {
    throw new TypeError("rehype-youtube expects end to be greater than starts.");
  }

  return {
    videoId,
    poster: validatePoster(fields.poster),
    autoplay,
    muted,
    starts,
    end,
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
      const properties = {
        dataYoutube: "",
        dataYoutubeId: options.videoId,
        dataYoutubeAutoplay: String(options.autoplay),
        dataYoutubeMuted: String(options.muted),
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

import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeYoutube from "../src/index.js";

const processMarkdown = (markdown, options = {}) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeYoutube, options);

  const mdast = processor.parse(markdown);
  return processor.runSync(mdast);
};

const getEmbeds = (tree) =>
  tree.children.filter(
    (node) =>
      node.type === "element" &&
      node.tagName === "div" &&
      node.properties &&
      "dataYoutube" in node.properties,
  );

describe("rehypeYoutube", () => {
  it("transforms a video ID and optional player settings", () => {
    const tree = processMarkdown(
      "```youtube\nid : dQw4w9WgXcQ\nposter : /images/poster.jpg\nautoplay : true\nstarts : 10\nend : 45\nmuted : true\n```",
      { useCdn: false },
    );
    const [embed] = getEmbeds(tree);

    expect(embed.properties.dataYoutubeId).toBe("dQw4w9WgXcQ");
    expect(embed.properties.dataYoutubePoster).toBe("/images/poster.jpg");
    expect(embed.properties.dataYoutubeAutoplay).toBe("true");
    expect(embed.properties.dataYoutubeStarts).toBe("10");
    expect(embed.properties.dataYoutubeEnd).toBe("45");
    expect(embed.properties.dataYoutubeMuted).toBe("true");
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });

  it("adds a custom title and serializes supported YouTube player parameters", () => {
    const tree = processMarkdown(
      [
        "```youtube",
        "id: dQw4w9WgXcQ",
        "title: Product walkthrough",
        "start: 10",
        "cc_lang_pref: fr",
        "cc_load_policy: true",
        "color: white",
        "controls: false",
        "disablekb: true",
        "enablejsapi: true",
        "fs: false",
        "hl: fr",
        "iv_load_policy: 3",
        "list: PLC77007E23FF423C6",
        "listType: playlist",
        "loop: true",
        "modestbranding: true",
        "playlist: a1b2c3d4e5F",
        "playsinline: true",
        "rel: false",
        "widget_referrer: https://example.com/widget",
        "```",
      ].join("\n"),
      { useCdn: false },
    );
    const [embed] = getEmbeds(tree);
    const params = new URLSearchParams(embed.properties.dataYoutubeParams);

    expect(embed.properties.dataYoutubeTitle).toBe("Product walkthrough");
    expect(params.get("start")).toBe("10");
    expect(params.get("cc_lang_pref")).toBe("fr");
    expect(params.get("cc_load_policy")).toBe("1");
    expect(params.get("color")).toBe("white");
    expect(params.get("controls")).toBe("0");
    expect(params.get("disablekb")).toBe("1");
    expect(params.get("enablejsapi")).toBe("1");
    expect(params.get("fs")).toBe("0");
    expect(params.get("hl")).toBe("fr");
    expect(params.get("iv_load_policy")).toBe("3");
    expect(params.get("list")).toBe("PLC77007E23FF423C6");
    expect(params.get("listType")).toBe("playlist");
    expect(params.get("loop")).toBe("1");
    expect(params.get("modestbranding")).toBe("1");
    expect(params.get("playlist")).toBe("a1b2c3d4e5F");
    expect(params.get("playsinline")).toBe("1");
    expect(params.get("rel")).toBe("0");
    expect(params.get("widget_referrer")).toBe("https://example.com/widget");
  });

  it("renders a lazy iframe for playlist-only embeds", () => {
    const tree = processMarkdown(
      "```youtube\nlistType: playlist\nlist: PLC77007E23FF423C6\ntitle: Tutorials\n```",
      { useCdn: false },
    );
    const embed = tree.children.find(
      (node) => node.type === "element" && node.tagName === "iframe",
    );

    expect(embed.properties.src).toBe(
      "https://www.youtube.com/embed?list=PLC77007E23FF423C6&listType=playlist",
    );
    expect(embed.properties.title).toBe("Tutorials");
    expect(embed.properties.loading).toBe("lazy");
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });

  it("uses a native iframe when overriding lite player-managed parameters", () => {
    const tree = processMarkdown(
      "```youtube\nid: dQw4w9WgXcQ\norigin: https://example.com\nenablejsapi: 0\nplaysinline: 0\n```",
      { useCdn: false },
    );
    const embed = tree.children.find(
      (node) => node.type === "element" && node.tagName === "iframe",
    );

    expect(embed.properties.src).toContain("enablejsapi=0");
    expect(embed.properties.src).toContain("origin=https%3A%2F%2Fexample.com");
    expect(embed.properties.src).toContain("playsinline=0");
    expect(embed.properties.title).toBe("YouTube video dQw4w9WgXcQ");
  });

  it("extracts IDs from supported YouTube URLs and uses defaults", () => {
    const tree = processMarkdown(
      "```youtube\nurl: https://www.youtube.com/watch?v=dQw4w9WgXcQ\n```",
      { useCdn: false },
    );
    const [embed] = getEmbeds(tree);

    expect(embed.properties.dataYoutubeId).toBe("dQw4w9WgXcQ");
    expect(embed.properties.dataYoutubeAutoplay).toBe("false");
    expect(embed.properties.dataYoutubeMuted).toBe("false");
    expect(embed.properties.dataYoutubeStarts).toBeUndefined();
    expect(embed.properties.dataYoutubeEnd).toBeUndefined();
  });

  it("injects one CDN client for multiple videos", () => {
    const tree = processMarkdown(
      "```youtube\nid: dQw4w9WgXcQ\n```\n\n```youtube\nurl: https://youtu.be/dQw4w9WgXcQ\n```",
    );

    expect(getEmbeds(tree)).toHaveLength(2);
    expect(
      tree.children.filter(
        (node) =>
          node.type === "element" &&
          node.tagName === "script" &&
          node.properties.src === "https://esm.sh/rehype-youtube@latest/client",
      ),
    ).toHaveLength(1);
  });

  it("requires a video ID or playlist source", () => {
    expect(() => processMarkdown("```youtube\nposter: /poster.jpg\n```")).toThrow(
      /requires id or url, or both list and listType/,
    );
    expect(() =>
      processMarkdown(
        "```youtube\nid: dQw4w9WgXcQ\nurl: https://youtu.be/dQw4w9WgXcQ\n```",
      ),
    ).toThrow(/either id or url, not both/);
    expect(() =>
      processMarkdown("```youtube\nlistType: playlist\n```"),
    ).toThrow(/both "list" and "listType"/);
  });

  it("rejects malformed video settings", () => {
    expect(() =>
      processMarkdown("```youtube\nid: invalid\n```", { useCdn: false }),
    ).toThrow(/11-character/);
    expect(() =>
      processMarkdown(
        "```youtube\nurl: https://example.com/video\n```",
        { useCdn: false },
      ),
    ).toThrow(/YouTube video/);
    expect(() =>
      processMarkdown(
        "```youtube\nid: dQw4w9WgXcQ\nautoplay: maybe\n```",
        { useCdn: false },
      ),
    ).toThrow(/true, false, 1, or 0/);
    expect(() =>
      processMarkdown(
        "```youtube\nid: dQw4w9WgXcQ\nstarts: -1\n```",
        { useCdn: false },
      ),
    ).toThrow(/non-negative integer/);
    expect(() =>
      processMarkdown(
        "```youtube\nid: dQw4w9WgXcQ\nstarts: 20\nend: 20\n```",
        { useCdn: false },
      ),
    ).toThrow(/end to be greater/);
    expect(() =>
      processMarkdown("```youtube\nid: dQw4w9WgXcQ\nstart: 10\nstarts: 10\n```"),
    ).toThrow(/start.*legacy alias/);
    expect(() =>
      processMarkdown("```youtube\nlistType: search\nlist: query\n```"),
    ).toThrow(/search is no longer supported/);
    expect(() =>
      processMarkdown("```youtube\nid: dQw4w9WgXcQ\ncolor: blue\n```"),
    ).toThrow(/red or white/);
    expect(() =>
      processMarkdown("```youtube\nid: dQw4w9WgXcQ\ntitle:   \n```"),
    ).toThrow(/title to be a non-empty string/);
  });

  it("leaves unrelated code blocks unchanged", () => {
    const tree = processMarkdown("```text\nnot a video\n```");

    expect(getEmbeds(tree)).toHaveLength(0);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });
});

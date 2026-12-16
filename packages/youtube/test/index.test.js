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

  it("requires exactly one video ID source", () => {
    expect(() => processMarkdown("```youtube\nposter: /poster.jpg\n```")).toThrow(
      /exactly one of id or url/,
    );
    expect(() =>
      processMarkdown(
        "```youtube\nid: dQw4w9WgXcQ\nurl: https://youtu.be/dQw4w9WgXcQ\n```",
      ),
    ).toThrow(/exactly one of id or url/);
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
    ).toThrow(/true or false/);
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
  });

  it("leaves unrelated code blocks unchanged", () => {
    const tree = processMarkdown("```text\nnot a video\n```");

    expect(getEmbeds(tree)).toHaveLength(0);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });
});

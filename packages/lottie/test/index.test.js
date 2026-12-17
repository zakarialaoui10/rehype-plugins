import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeLottie from "../src/index.js";

const animation = JSON.stringify({
  v: "5.12.2",
  fr: 30,
  ip: 0,
  op: 60,
  w: 100,
  h: 100,
  nm: "Test animation",
  ddd: 0,
  assets: [],
  layers: [],
}, null, 2);

const processMarkdown = (markdown, options = {}) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeLottie, options);

  const mdast = processor.parse(markdown);
  return processor.runSync(mdast);
};

const getEmbeds = (tree) =>
  tree.children.filter(
    (node) =>
      node.type === "element" &&
      node.tagName === "div" &&
      node.properties &&
      "dataLottie" in node.properties,
  );

describe("rehypeLottie", () => {
  it("transforms a data field into an animation container", () => {
    const tree = processMarkdown(`\`\`\`lottie\ndata : ${animation}\n\`\`\``, {
      useCdn: false,
    });
    const [embed] = getEmbeds(tree);

    expect(JSON.parse(embed.properties.dataLottieAnimation)).toEqual(
      JSON.parse(animation),
    );
    expect(embed.properties.className).toEqual(["rehype-lottie"]);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });

  it("transforms a url field into an animation container", () => {
    const tree = processMarkdown(
      "```lottie\nurl : /animations/loader.json\n```",
      { useCdn: false },
    );
    const [embed] = getEmbeds(tree);

    expect(embed.properties.dataLottieUrl).toBe("/animations/loader.json");
    expect(embed.properties.dataLottieAnimation).toBeUndefined();
  });

  it("accepts absolute HTTPS animation URLs", () => {
    const tree = processMarkdown(
      "```lottie\nurl: https://cdn.example.com/loader.json\n```",
      { useCdn: false },
    );
    const [embed] = getEmbeds(tree);

    expect(embed.properties.dataLottieUrl).toBe(
      "https://cdn.example.com/loader.json",
    );
  });

  it("continues to accept the original shorthand inputs", () => {
    const objectTree = processMarkdown(`\`\`\`lottie\n${animation}\n\`\`\``, {
      useCdn: false,
    });
    const urlTree = processMarkdown(
      "```lottie\n/animations/loader.json\n```",
      { useCdn: false },
    );

    expect(
      JSON.parse(getEmbeds(objectTree)[0].properties.dataLottieAnimation),
    ).toEqual(JSON.parse(animation));
    expect(getEmbeds(urlTree)[0].properties.dataLottieUrl).toBe(
      "/animations/loader.json",
    );
  });

  it("injects one CDN client for multiple animations", () => {
    const tree = processMarkdown(
      `\`\`\`lottie\ndata: ${animation}\n\`\`\`\n\n\`\`\`lottie\nurl: /animations/loader.json\n\`\`\``,
    );

    expect(getEmbeds(tree)).toHaveLength(2);
    expect(
      tree.children.filter(
        (node) =>
          node.type === "element" &&
          node.tagName === "script" &&
          node.properties.src === "https://esm.sh/rehype-lottie@latest/client",
      ),
    ).toHaveLength(1);
  });

  it("does not inject the CDN client when useCdn is false", () => {
    const tree = processMarkdown(
      `\`\`\`lottie\ndata: ${animation}\n\`\`\``,
      { useCdn: false },
    );

    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });

  it("rejects malformed or unsupported animation input", () => {
    expect(() =>
      processMarkdown("```lottie\n{}\n```"),
    ).toThrow(/Lottie animation object/);
    expect(() =>
      processMarkdown("```lottie\ndata: {}\n```"),
    ).toThrow(/Lottie animation object/);
    expect(() =>
      processMarkdown("```lottie\n[]\n```"),
    ).toThrow(/Lottie animation object/);
    expect(() =>
      processMarkdown("```lottie\njavascript:alert(1)\n```"),
    ).toThrow(/HTTP or HTTPS/);
    expect(() =>
      processMarkdown("```lottie\n\n```"),
    ).toThrow(/animation data or a JSON URL/);
  });

  it("leaves unrelated code blocks unchanged", () => {
    const tree = processMarkdown("```json\n{}\n```");

    expect(getEmbeds(tree)).toHaveLength(0);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });
});

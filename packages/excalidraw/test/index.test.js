import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeExcalidraw from "../src/index.js";

const scene = JSON.stringify({
  type: "excalidraw",
  version: 2,
  elements: [],
  appState: {},
  files: {},
});

const processMarkdown = (markdown, options = {}) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeExcalidraw, options);

  const mdast = processor.parse(markdown);
  return processor.runSync(mdast);
};

const getScenes = (tree) =>
  tree.children.filter(
    (node) =>
      node.type === "element" &&
      node.tagName === "div" &&
      node.properties &&
      "dataExcalidraw" in node.properties,
  );

describe("rehypeExcalidraw", () => {
  it("transforms Excalidraw JSON blocks into scene containers", () => {
    const tree = processMarkdown(`\`\`\`excalidraw\n${scene}\n\`\`\``);

    expect(getScenes(tree)).toHaveLength(1);
    expect(JSON.parse(getScenes(tree)[0].properties.dataExcalidrawScene)).toEqual(
      JSON.parse(scene),
    );
  });

  it("does not transform unrelated code blocks", () => {
    const tree = processMarkdown("```js\nconsole.log('hello')\n```");

    expect(getScenes(tree)).toHaveLength(0);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });

  it("rejects JSON that is not an Excalidraw scene", () => {
    expect(() =>
      processMarkdown("```excalidraw\n{}\n```"),
    ).toThrow(/elements array/);
  });

  it("injects one CDN client for multiple scenes without a React stylesheet", () => {
    const tree = processMarkdown(
      `\`\`\`excalidraw\n${scene}\n\`\`\`\n\n\`\`\`excalidraw\n${scene}\n\`\`\``,
      { useCdn: true },
    );

    expect(getScenes(tree)).toHaveLength(2);
    expect(
      tree.children.filter(
        (node) =>
          node.type === "element" &&
          node.tagName === "script" &&
          node.properties.src === "https://esm.sh/rehype-excalidraw@latest/client",
      ),
    ).toHaveLength(1);
    expect(
      tree.children.some((node) => node.type === "element" && node.tagName === "link"),
    ).toBe(false);
  });

  it("omits CDN assets when useCdn is false", () => {
    const tree = processMarkdown(`\`\`\`excalidraw\n${scene}\n\`\`\``, {
      useCdn: false,
    });

    expect(
      tree.children.some(
        (node) =>
          node.type === "element" &&
          (node.tagName === "script" || node.tagName === "link"),
      ),
    ).toBe(false);
  });

  it("does not inject an outdated CDN client by default", () => {
    const tree = processMarkdown(`\`\`\`excalidraw\n${scene}\n\`\`\``);

    expect(
      tree.children.some(
        (node) =>
          node.type === "element" &&
          node.tagName === "script" &&
          node.properties.src === "https://esm.sh/rehype-excalidraw@latest/client",
      ),
    ).toBe(false);
  });
});

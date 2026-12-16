import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypePdf from "../src/index.js";

const processMarkdown = (markdown) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypePdf);

  const mdast = processor.parse(markdown);
  return processor.runSync(mdast);
};

describe("rehypePdf", () => {
  it("transforms a PDF URL into a native iframe viewer", () => {
    const tree = processMarkdown(
      "```pdf\nhttps://example.com/guide.pdf\n```",
    );
    const viewer = tree.children.find((node) => node.tagName === "iframe");

    expect(viewer.properties.src).toBe("https://example.com/guide.pdf");
    expect(viewer.properties.title).toBe("PDF document");
    expect(viewer.properties.loading).toBe("lazy");
    expect(viewer.properties.style).toBe(
      "display: block; width: 100%; height: 700px; max-width: 100%; border: 0;",
    );
    expect(viewer.properties.className).toContain("rehype-pdf-viewer");
  });

  it("reads URL, width, and height fields", () => {
    const tree = processMarkdown(
      "```pdf\nurl: /files/guide.pdf\nwidth: 80%\nheight: 600px\n```",
    );
    const viewer = tree.children.find((node) => node.tagName === "iframe");

    expect(viewer.properties.src).toBe("/files/guide.pdf");
    expect(viewer.properties.style).toBe(
      "display: block; width: 80%; height: 600px; max-width: 100%; border: 0;",
    );
  });

  it("accepts numeric dimensions as pixels", () => {
    const tree = processMarkdown(
      "```pdf\nurl: /files/guide.pdf\nwidth: 900\nheight: 600\n```",
    );
    const viewer = tree.children.find((node) => node.tagName === "iframe");

    expect(viewer.properties.style).toContain("width: 900px;");
    expect(viewer.properties.style).toContain("height: 600px;");
  });

  it("rejects invalid dimensions", () => {
    expect(() =>
      processMarkdown(
        "```pdf\nurl: /files/guide.pdf\nheight: 100%; background: red\n```",
      ),
    ).toThrow(/positive CSS length/);
  });

  it("supports relative PDF URLs", () => {
    const tree = processMarkdown("```pdf\n/files/guide.pdf\n```");

    expect(tree.children.find((node) => node.tagName === "iframe").properties.src).toBe(
      "/files/guide.pdf",
    );
  });

  it("does not inject scripts or stylesheets", () => {
    const tree = processMarkdown("```pdf\n/files/guide.pdf\n```");

    expect(
      tree.children.some(
        (node) =>
          node.type === "element" &&
          (node.tagName === "link" || node.tagName === "script"),
      ),
    ).toBe(false);
  });

  it("rejects unsafe URL protocols", () => {
    expect(() =>
      processMarkdown("```pdf\njavascript:alert(1)\n```"),
    ).toThrow(/HTTP or HTTPS/);
  });

  it("leaves unrelated code blocks unchanged", () => {
    const tree = processMarkdown("```txt\nnot a PDF\n```");
    const pre = tree.children.find((node) => node.tagName === "pre");

    expect(tree.children.some((node) => node.tagName === "iframe")).toBe(false);
    expect(pre).toBeDefined();
  });
});

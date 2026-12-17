import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeThree from "../src/index.js";

const inlineScene = `{
  metadata: { version: 4.7, type: "Object", generator: "Object3D.toJSON" },
  object: { uuid: "scene", type: "Scene", children: [] }
}`;

const processMarkdown = (markdown, options = {}) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeThree, options);

  const mdast = processor.parse(markdown);
  return processor.runSync(mdast);
};

const getScenes = (tree) =>
  tree.children.filter(
    (node) =>
      node.type === "element" &&
      node.tagName === "div" &&
      node.properties &&
      "dataThree" in node.properties,
  );

describe("rehypeThree", () => {
  it("transforms a data field into a scene container", () => {
    const tree = processMarkdown(`\`\`\`three\ndata : ${inlineScene}\n\`\`\``);

    expect(getScenes(tree)).toHaveLength(1);
    expect(
      JSON.parse(getScenes(tree)[0].properties.dataThreeScene).object.type,
    ).toBe("Scene");
  });

  it("transforms a url field into a scene container", () => {
    const tree = processMarkdown("```three\nurl : /scenes/room.json\n```");

    expect(getScenes(tree)[0].properties.dataThreeUrl).toBe(
      "/scenes/room.json",
    );
  });

  it("continues to accept the original shorthand inputs", () => {
    const objectTree = processMarkdown(`\`\`\`three\n${inlineScene}\n\`\`\``);
    const urlTree = processMarkdown("```three\n/scenes/room.json\n```");

    const scene = JSON.parse(getScenes(objectTree)[0].properties.dataThreeScene);

    expect(scene.object.type).toBe("Scene");
    expect(getScenes(urlTree)[0].properties.dataThreeUrl).toBe(
      "/scenes/room.json",
    );
  });

  it("rejects unsupported URL protocols and invalid scene data", () => {
    expect(() =>
      processMarkdown("```three\njavascript:alert(1)\n```"),
    ).toThrow(/HTTP or HTTPS/);
    expect(() => processMarkdown("```three\n{ foo: 1 }\n```")).toThrow(
      /object.type/,
    );
  });

  it("does not transform unrelated code blocks", () => {
    const tree = processMarkdown("```js\nconsole.log('hello')\n```");

    expect(getScenes(tree)).toHaveLength(0);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });

  it("injects the client runtime once for multiple scenes", () => {
    const tree = processMarkdown(
      `\`\`\`three\ndata: ${inlineScene}\n\`\`\`\n\n\`\`\`three\nurl: /scenes/room.json\n\`\`\``,
    );

    expect(getScenes(tree)).toHaveLength(2);
    expect(
      tree.children.filter(
        (node) =>
          node.type === "element" &&
          node.tagName === "script" &&
          node.properties.src === "https://esm.sh/rehype-three@latest/client",
      ),
    ).toHaveLength(1);
  });

  it("omits the client runtime when useCdn is false", () => {
    const tree = processMarkdown(`\`\`\`three\n${inlineScene}\n\`\`\``, {
      useCdn: false,
    });

    expect(tree.children.some((node) => node.tagName === "script")).toBe(
      false,
    );
  });
});

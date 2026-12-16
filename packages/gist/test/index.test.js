import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeGist from "../src/index.js";

const gistUrl = "https://gist.github.com/octocat/a1b2c3d4e5f678901234";

const processMarkdown = (markdown) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeGist);

  return processor.runSync(processor.parse(markdown));
};

const getEmbeds = (tree) =>
  tree.children.filter(
    (node) =>
      node.type === "element" &&
      node.tagName === "iframe" &&
      node.properties?.className?.includes("rehype-gist"),
  );

describe("rehypeGist", () => {
  it("embeds a Gist URL in a lazy iframe with a fallback link", () => {
    const tree = processMarkdown(`\`\`\`gist\n${gistUrl}\n\`\`\``);
    const [embed] = getEmbeds(tree);

    expect(embed.properties.src).toBe(
      "https://gist.github.com/a1b2c3d4e5f678901234.pibb",
    );
    expect(embed.properties.title).toBe("GitHub Gist a1b2c3d4e5f678901234");
    expect(embed.properties.loading).toBe("lazy");
    expect(embed.properties.referrerPolicy).toBe("no-referrer");
    expect(embed.properties.style).toBe(
      "display: block; width: 100%; height: 400px; border: 0;",
    );
    expect(embed.children[1].properties.href).toBe(
      "https://gist.github.com/a1b2c3d4e5f678901234",
    );
  });

  it("supports selecting a file and setting the iframe height", () => {
    const tree = processMarkdown(
      `\`\`\`gist\nurl: ${gistUrl}\nfile: hello world.js\nheight: 50vh\n\`\`\``,
    );
    const [embed] = getEmbeds(tree);

    expect(embed.properties.src).toBe(
      "https://gist.github.com/a1b2c3d4e5f678901234.pibb?file=hello+world.js",
    );
    expect(embed.properties.style).toContain("height: 50vh;");
  });

  it("accepts Gist script URLs and existing file query parameters", () => {
    const tree = processMarkdown(
      "```gist\nhttps://gist.github.com/octocat/a1b2c3d4e5f678901234.js?file=main.js\n```",
    );

    expect(getEmbeds(tree)[0].properties.src).toBe(
      "https://gist.github.com/a1b2c3d4e5f678901234.pibb?file=main.js",
    );
  });

  it("supports numeric heights as pixels", () => {
    const tree = processMarkdown(
      `\`\`\`gist\nurl: ${gistUrl}\nheight: 500\n\`\`\``,
    );

    expect(getEmbeds(tree)[0].properties.style).toContain("height: 500px;");
  });

  it("rejects malformed configuration and unsupported fields", () => {
    expect(() => processMarkdown("```gist\n\n```")).toThrow(/Gist URL/);
    expect(() =>
      processMarkdown("```gist\nfile: main.js\n```"),
    ).toThrow(/non-empty url/);
    expect(() =>
      processMarkdown(`\`\`\`gist\nurl: ${gistUrl}\ncolor: blue\n\`\`\``),
    ).toThrow(/does not support the "color" field/);
    expect(() =>
      processMarkdown(`\`\`\`gist\nurl: ${gistUrl}\nurl: ${gistUrl}\n\`\`\``),
    ).toThrow(/more than once/);
    expect(() =>
      processMarkdown(`\`\`\`gist\nurl: ${gistUrl}\nheight: 100%; color: red\n\`\`\``),
    ).toThrow(/positive CSS length/);
  });

  it("rejects non-GitHub, insecure, and malformed Gist URLs", () => {
    for (const url of [
      "http://gist.github.com/octocat/a1b2c3d4e5f678901234",
      "https://example.com/octocat/a1b2c3d4e5f678901234",
      "https://gist.github.com/octocat/not-a-gist",
      "javascript:alert(1)",
    ]) {
      expect(() => processMarkdown(`\`\`\`gist\n${url}\n\`\`\``)).toThrow(
        /Gist URL|HTTPS|hexadecimal/,
      );
    }
  });

  it("leaves unrelated code blocks unchanged and injects no scripts", () => {
    const tree = processMarkdown("```js\nconsole.log('hello')\n```");

    expect(getEmbeds(tree)).toHaveLength(0);
    expect(tree.children.some((node) => node.tagName === "script")).toBe(false);
  });
});

import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";

const readFields = (source) => {
  const lines = source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new TypeError("rehype-gist expects a GitHub Gist URL.");
  }

  if (
    lines.length === 1 &&
    !/^(?:url|file|height)\s*:/i.test(lines[0])
  ) {
    return { url: lines[0] };
  }

  const fields = {};
  for (const line of lines) {
    const match = /^([a-z][a-z0-9_-]*)\s*:\s*(.*)$/i.exec(line);
    if (!match) {
      throw new TypeError(
        "rehype-gist expects url, file, and height fields in the Gist block.",
      );
    }

    const name = match[1].toLowerCase();
    if (!["url", "file", "height"].includes(name)) {
      throw new TypeError(`rehype-gist does not support the "${name}" field.`);
    }
    if (Object.hasOwn(fields, name)) {
      throw new TypeError(`rehype-gist received the "${name}" field more than once.`);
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

const parseGistUrl = (value) => {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new TypeError("rehype-gist expects a valid GitHub Gist URL.");
  }

  if (
    url.protocol !== "https:" ||
    url.hostname.toLowerCase() !== "gist.github.com" ||
    url.username ||
    url.password
  ) {
    throw new TypeError("rehype-gist URLs must use HTTPS and point to gist.github.com.");
  }

  const path = url.pathname.split("/").filter(Boolean);
  if (path.length < 1 || path.length > 2) {
    throw new TypeError("rehype-gist expects a Gist URL with an ID.");
  }

  const rawId = path[path.length - 1].replace(/\.(?:js|pibb)$/i, "");
  if (!/^[a-f0-9]{5,64}$/i.test(rawId)) {
    throw new TypeError("rehype-gist expects a valid hexadecimal Gist ID.");
  }

  return {
    id: rawId,
    file: url.searchParams.get("file") || undefined,
  };
};

const normalizeHeight = (value) => {
  if (value === undefined || value === "") return "400px";

  const match = /^(\d+(?:\.\d+)?|\.\d+)(px|%|vh|vw|vmin|vmax|rem|em)?$/i.exec(
    value,
  );
  if (!match || Number(match[1]) <= 0) {
    throw new TypeError(
      "rehype-gist expects height to be a positive CSS length, such as 400px.",
    );
  }

  return `${Number(match[1])}${(match[2] || "px").toLowerCase()}`;
};

const rehypeGist = () => {
  return function transformer(tree) {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !node.children?.length) return;

      const code = node.children.find(
        (child) => child.type === "element" && child.tagName === "code",
      );
      if (!code) return;

      const className = code.properties?.className || [];
      const classes = Array.isArray(className) ? className : [className];
      if (!classes.includes("language-gist")) return;

      const fields = readFields(toString(code).trim());
      if (!fields.url) {
        throw new TypeError("rehype-gist expects a non-empty url field.");
      }

      const gist = parseGistUrl(fields.url);
      if (fields.file === "") {
        throw new TypeError("rehype-gist expects file to be a non-empty filename.");
      }
      const file = fields.file || gist.file;
      const embedUrl = new URL(
        `/${gist.id}.pibb`,
        "https://gist.github.com",
      );
      if (file) embedUrl.searchParams.set("file", file);

      const fallbackUrl = `https://gist.github.com/${gist.id}`;
      const height = normalizeHeight(fields.height);

      parent.children[index] = {
        type: "element",
        tagName: "iframe",
        properties: {
          src: embedUrl.href,
          title: `GitHub Gist ${gist.id}`,
          loading: "lazy",
          referrerPolicy: "no-referrer",
          className: ["rehype-gist"],
          style: `display: block; width: 100%; height: ${height}; border: 0;`,
        },
        children: [
          { type: "text", value: "This Gist could not be displayed. " },
          {
            type: "element",
            tagName: "a",
            properties: { href: fallbackUrl },
            children: [{ type: "text", value: "Open the Gist on GitHub" }],
          },
        ],
      };

      return [SKIP, index + 1];
    });
  };
};

export default rehypeGist;

import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";

const validateUrl = (value) => {
  let url;

  try {
    url = new URL(value, "https://rehype-pdf.invalid");
  } catch {
    throw new TypeError("rehype-pdf expects a valid URL to a PDF.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("rehype-pdf URLs must use HTTP or HTTPS.");
  }
};

const normalizeDimension = (value, name, fallback) => {
  if (!value) return fallback;

  const match = /^(\d+(?:\.\d+)?|\.\d+)(px|%|vh|vw|vmin|vmax|rem|em)?$/i.exec(
    value,
  );
  if (!match || Number(match[1]) <= 0) {
    throw new TypeError(
      `rehype-pdf expects ${name} to be a positive CSS length, such as 700px or 100%.`,
    );
  }

  return `${Number(match[1])}${(match[2] || "px").toLowerCase()}`;
};

const parsePdfOptions = (source) => {
  const lines = source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 1 && !/^(url|width|height)\s*:/i.test(lines[0])) {
    return {
      url: lines[0],
      width: "100%",
      height: "700px",
    };
  }

  const fields = {};
  for (const line of lines) {
    const match = /^([a-z][a-z0-9_-]*)\s*:\s*(.*)$/i.exec(line);
    if (!match) {
      throw new TypeError(
        "rehype-pdf expects url, width, and height fields in the PDF block.",
      );
    }

    const name = match[1].toLowerCase();
    if (!["url", "width", "height"].includes(name)) {
      throw new TypeError(`rehype-pdf does not support the "${name}" field.`);
    }
    if (Object.hasOwn(fields, name)) {
      throw new TypeError(`rehype-pdf received the "${name}" field more than once.`);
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

  const url = fields.url;
  if (!url) {
    throw new TypeError("rehype-pdf expects a non-empty url field.");
  }

  return {
    url,
    width: normalizeDimension(fields.width, "width", "100%"),
    height: normalizeDimension(fields.height, "height", "700px"),
  };
};

const rehypePdf = () => {
  return function transformer(tree) {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !node.children?.length) return;

      const code = node.children.find(
        (child) => child.type === "element" && child.tagName === "code",
      );
      if (!code) return;

      const className = code.properties?.className || [];
      const classes = Array.isArray(className) ? className : [className];
      if (!classes.includes("language-pdf")) return;

      const { url, width, height } = parsePdfOptions(toString(code).trim());
      validateUrl(url);

      parent.children[index] = {
        type: "element",
        tagName: "iframe",
        properties: {
          src: url,
          title: "PDF document",
          style: `display: block; width: ${width}; height: ${height}; max-width: 100%; border: 0;`,
          loading: "lazy",
          className: ["rehype-pdf-viewer"],
        },
        children: [
          {
            type: "text",
            value: "This browser cannot display the PDF. ",
          },
          {
            type: "element",
            tagName: "a",
            properties: { href: url },
            children: [{ type: "text", value: "Open the PDF" }],
          },
        ],
      };

      return [SKIP, index + 1];
    });
  };
};

export default rehypePdf;

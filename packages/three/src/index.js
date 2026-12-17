import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";
import JSON5 from "json5";

const isThreeObject = (value) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  value.object &&
  typeof value.object === "object" &&
  typeof value.object.type === "string";

const validateUrl = (value) => {
  let url;

  try {
    url = new URL(value, "https://rehype-three.invalid");
  } catch {
    throw new TypeError("rehype-three expects a valid URL to a Three.js JSON scene.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("rehype-three scene URLs must use HTTP or HTTPS.");
  }
};

const stripQuotes = (value) => {
  const quote = value[0];
  if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
    return value.slice(1, -1).trim();
  }
  return value;
};

const parseSceneSource = (source) => {
  const field = /^(url|data)\s*:\s*([\s\S]*)$/i.exec(source);
  if (!field) {
    return source.startsWith("{")
      ? { scene: JSON5.parse(source) }
      : { url: source };
  }

  const value = field[2].trim();
  if (field[1].toLowerCase() === "data") {
    if (!value) {
      throw new TypeError("rehype-three expects a scene object after data:.");
    }
    return { scene: JSON5.parse(value) };
  }

  const url = stripQuotes(value);
  if (!url || /[\r\n]/.test(url)) {
    throw new TypeError("rehype-three expects url to contain a single non-empty URL.");
  }
  return { url };
};

const rehypeThree = ({ useCdn = true } = {}) => {
  return function transformer(tree) {
    let hasThreeScene = false;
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
      if (!classes.includes("language-three")) return;

      const source = toString(code).trim();
      if (!source) {
        throw new TypeError("rehype-three expects scene data or a JSON URL.");
      }

      const properties = {
        dataThree: "",
        className: ["rehype-three"],
        style: "width: 100%; height: 400px; position: relative; overflow: hidden;",
      };

      const input = parseSceneSource(source);
      if (Object.hasOwn(input, "scene")) {
        const scene = input.scene;
        if (!isThreeObject(scene)) {
          throw new TypeError(
            "rehype-three expects a Three.js Object3D.toJSON() object with an object.type field.",
          );
        }
        properties.dataThreeScene = JSON.stringify(scene);
      } else {
        validateUrl(input.url);
        properties.dataThreeUrl = input.url;
      }

      hasThreeScene = true;
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties,
        children: [],
      };

      return [SKIP, index + 1];
    });

    if (!hasThreeScene || !useCdn) return;

    const scriptNode = {
      type: "element",
      tagName: "script",
      properties: {
        type: "module",
        dataEngine: "rehype, three",
        src: "https://esm.sh/rehype-three@latest/client",
      },
      children: [],
    };

    if (bodyNode) bodyNode.children.push(scriptNode);
    else tree.children.push(scriptNode);
  };
};

export default rehypeThree;

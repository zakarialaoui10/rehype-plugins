import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";

const isLottieAnimation = (value) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  typeof value.v === "string" &&
  Number.isFinite(value.fr) &&
  Number.isFinite(value.ip) &&
  Number.isFinite(value.op) &&
  Array.isArray(value.layers);

const validateUrl = (value) => {
  let url;

  try {
    url = new URL(value, "https://rehype-lottie.invalid");
  } catch {
    throw new TypeError("rehype-lottie expects a valid URL to a Lottie JSON animation.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("rehype-lottie animation URLs must use HTTP or HTTPS.");
  }
};

const stripQuotes = (value) => {
  const quote = value[0];
  if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
    return value.slice(1, -1).trim();
  }
  return value;
};

const parseAnimationSource = (source) => {
  const field = /^(url|data)\s*:\s*([\s\S]*)$/i.exec(source);
  if (!field) {
    return source.startsWith("{") || source.startsWith("[")
      ? { animation: JSON.parse(source) }
      : { url: source };
  }

  const value = field[2].trim();
  if (field[1].toLowerCase() === "data") {
    if (!value) {
      throw new TypeError("rehype-lottie expects animation data after data:.");
    }
    return { animation: JSON.parse(value) };
  }

  const url = stripQuotes(value);
  if (!url || /[\r\n]/.test(url)) {
    throw new TypeError("rehype-lottie expects url to contain a single non-empty URL.");
  }
  return { url };
};

const rehypeLottie = ({ useCdn = true } = {}) => {
  return function transformer(tree) {
    let hasLottie = false;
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
      if (!classes.includes("language-lottie")) return;

      const source = toString(code).trim();
      if (!source) {
        throw new TypeError("rehype-lottie expects animation data or a JSON URL.");
      }

      const properties = {
        dataLottie: "",
        className: ["rehype-lottie"],
        style: "width: 100%; height: 300px; position: relative; overflow: hidden;",
      };

      const input = parseAnimationSource(source);
      if (Object.hasOwn(input, "animation")) {
        const animation = input.animation;
        if (!isLottieAnimation(animation)) {
          throw new TypeError(
            "rehype-lottie expects a Lottie animation object with version, frame rate, frame range, and layers.",
          );
        }
        properties.dataLottieAnimation = JSON.stringify(animation);
      } else {
        validateUrl(input.url);
        properties.dataLottieUrl = input.url;
      }

      hasLottie = true;
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties,
        children: [],
      };

      return [SKIP, index + 1];
    });

    if (!hasLottie || !useCdn) return;

    const scriptNode = {
      type: "element",
      tagName: "script",
      properties: {
        type: "module",
        dataEngine: "rehype, lottie",
        src: "https://esm.sh/rehype-lottie@latest/client",
      },
      children: [],
    };

    if (bodyNode) bodyNode.children.push(scriptNode);
    else tree.children.push(scriptNode);
  };
};

export default rehypeLottie;

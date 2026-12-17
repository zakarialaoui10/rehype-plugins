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

      if (source.startsWith("{") || source.startsWith("[")) {
        const animation = JSON.parse(source);
        if (!isLottieAnimation(animation)) {
          throw new TypeError(
            "rehype-lottie expects a Lottie animation object with version, frame rate, frame range, and layers.",
          );
        }
        properties.dataLottieAnimation = JSON.stringify(animation);
      } else {
        validateUrl(source);
        properties.dataLottieUrl = source;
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

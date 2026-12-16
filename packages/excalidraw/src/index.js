import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";

const rehypeExcalidraw = ({ useCdn = true } = {}) => {
  return function transformer(tree) {
    let hasExcalidraw = false;
    let headNode = null;
    let bodyNode = null;

    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "head") headNode = node;
      if (node.tagName === "body") bodyNode = node;

      if (node.tagName !== "pre" || !node.children?.length) {
        return;
      }

      const code = node.children.find(
        (child) => child.type === "element" && child.tagName === "code",
      );
      if (!code) return;

      const className = code.properties?.className || [];
      const classes = Array.isArray(className) ? className : [className];
      if (!classes.includes("language-excalidraw")) return;

      const scene = JSON.parse(toString(code));
      if (
        !scene ||
        typeof scene !== "object" ||
        Array.isArray(scene) ||
        !Array.isArray(scene.elements)
      ) {
        throw new TypeError(
          "rehype-excalidraw expects a JSON Excalidraw scene object with an elements array.",
        );
      }

      hasExcalidraw = true;
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: {
          dataExcalidraw: "",
          dataExcalidrawScene: JSON.stringify(scene),
          className: ["rehype-excalidraw"],
        },
        children: [],
      };

      return [SKIP, index + 1];
    });

    if (!hasExcalidraw || !useCdn) return;

    const styleNode = {
      type: "element",
      tagName: "link",
      properties: {
        rel: "stylesheet",
        href: "https://esm.sh/@excalidraw/excalidraw@0.18.1/index.css",
      },
      children: [],
    };

    const scriptNode = {
      type: "element",
      tagName: "script",
      properties: {
        type: "module",
        dataEngine: "rehype, excalidraw",
        src: "https://esm.sh/rehype-excalidraw@latest/client",
      },
      children: [],
    };

    if (headNode) headNode.children.push(styleNode);
    else tree.children.unshift(styleNode);

    if (bodyNode) bodyNode.children.push(scriptNode);
    else tree.children.push(scriptNode);
  };
};

export default rehypeExcalidraw;

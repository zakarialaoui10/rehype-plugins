import { visit, SKIP } from "unist-util-visit";
import { toString } from "hast-util-to-string";
import {
    isLottieAnimation,
    validateUrl,
    parseAnimationSource,
} from "./utils.js";

const DEFAULT_STYLE = {
    width: "100%",
    height: "300px",
    position: "relative",
    overflow: "hidden",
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

            const input = parseAnimationSource(source);

            const animation = input.data ?? input.animation;

            if (animation !== undefined) {
                if (!isLottieAnimation(animation)) {
                    throw new TypeError("rehype-lottie expects a valid Lottie animation object.");
                }
            } else if (input.url) {
                validateUrl(input.url);
            } else {
                throw new TypeError("rehype-lottie expects a JSON URL or animation data.");
            }

            const config = {
                controls: input.controls ?? false,
                loop: input.loop ?? true,
                mode: input.mode ?? "normal",
            };

            if (typeof config.controls !== "boolean") {
                throw new TypeError("rehype-lottie: controls must be a boolean.");
            }

            if (typeof config.loop !== "boolean") {
                throw new TypeError("rehype-lottie: loop must be a boolean.");
            }

            if (!["normal", "reverse", "bounce"].includes(config.mode)) {
                throw new TypeError(
                    'rehype-lottie: mode must be "normal", "reverse", or "bounce".',
                );
            }

            if (
                input.style !== undefined &&
                (!input.style || typeof input.style !== "object" || Array.isArray(input.style))
            ) {
                throw new TypeError("rehype-lottie: style must be an object.");
            }

            const style = {
                ...DEFAULT_STYLE,
                ...(input.style ?? {}),
            };

            const properties = {
                dataLottie: "",
                dataLottieConfig: JSON.stringify(config),
                className: ["rehype-lottie"],
                style: Object.entries(style)
                    .map(([key, value]) => `${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${value}`)
                    .join("; "),
            };

            if (animation !== undefined) {
                properties.dataLottieAnimation = JSON.stringify(animation);
            } else {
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
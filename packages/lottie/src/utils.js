
import { parse } from "yaml";

export const validateUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        throw new TypeError(
            "rehype-lottie expects a valid URL to a Lottie JSON animation.",
        );
    }

    let url;

    try {
        url = new URL(value);
    } catch {
        throw new TypeError(
            "rehype-lottie expects a valid URL to a Lottie JSON animation.",
        );
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new TypeError(
            "rehype-lottie animation URLs must use HTTP or HTTPS.",
        );
    }

    return value;
};

export const validateConfig = (input) => {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
        throw new TypeError(
            "rehype-lottie expects a YAML configuration object.",
        );
    }

    if (typeof input.url !== "string") {
        throw new TypeError(
            "rehype-lottie expects a JSON URL.",
        );
    }

    validateUrl(input.url);

    if (input.controls !== undefined && typeof input.controls !== "boolean") {
        throw new TypeError(
            "rehype-lottie: controls must be a boolean.",
        );
    }

    if (input.loop !== undefined && typeof input.loop !== "boolean") {
        throw new TypeError(
            "rehype-lottie: loop must be a boolean.",
        );
    }

    if (
        input.mode !== undefined &&
        !["normal", "reverse", "bounce"].includes(input.mode)
    ) {
        throw new TypeError(
            'rehype-lottie: mode must be "normal", "reverse", or "bounce".',
        );
    }

    if (
        input.style !== undefined &&
        (!input.style ||
            typeof input.style !== "object" ||
            Array.isArray(input.style))
    ) {
        throw new TypeError(
            "rehype-lottie: style must be a YAML object.",
        );
    }

    return {
        ...input,
        controls: input.controls ?? false,
        loop: input.loop ?? true,
        mode: input.mode ?? "normal",
        style: input.style ?? {},
    };
};

export const parseAnimationSource = (source) => {
    let input;

    try {
        input = parse(source);
    } catch (error) {
        throw new TypeError(
            `rehype-lottie: invalid YAML configuration. ${error.message}`,
        );
    }

    return validateConfig(input);
};

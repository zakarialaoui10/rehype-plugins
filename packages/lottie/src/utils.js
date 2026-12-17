
import { parse } from "yaml";

export const isLottieAnimation = (value) =>
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.v === "string" &&
    Number.isFinite(value.fr) &&
    Number.isFinite(value.ip) &&
    Number.isFinite(value.op) &&
    Array.isArray(value.layers);

export const validateUrl = (value) => {
    let url;

    try {
        url = new URL(value, "https://rehype-lottie.invalid");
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
        throw new TypeError("rehype-lottie expects a YAML configuration object.");
    }

    const animation = input.data ?? input.animation;

    if (animation !== undefined) {
        if (!isLottieAnimation(animation)) {
            throw new TypeError("rehype-lottie expects a valid Lottie animation object.");
        }
    } else if (typeof input.url === "string") {
        validateUrl(input.url);
    } else {
        throw new TypeError("rehype-lottie expects a JSON URL or animation data.");
    }

    if (input.controls !== undefined && typeof input.controls !== "boolean") {
        throw new TypeError("rehype-lottie: controls must be a boolean.");
    }

    if (input.loop !== undefined && typeof input.loop !== "boolean") {
        throw new TypeError("rehype-lottie: loop must be a boolean.");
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
        throw new TypeError("rehype-lottie: style must be a YAML object.");
    }

    return {
        ...input,
        data: animation,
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

    // Support raw JSON animation data for backward compatibility.
    if (Array.isArray(input) || (input && input.v)) {
        input = { data: input };
    }

    // Support a plain URL without the url: prefix.
    if (typeof input === "string") {
        input = { url: input };
    }

    return validateConfig(input);
};

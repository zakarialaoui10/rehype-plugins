
import { tags } from "ziko/dom";
import { LottiePlayer } from "@zikojs/lottie";

const showError = (container, error) => {
    const message = error instanceof Error ? error.message : String(error);

    const alert = tags.p(
        { role: "alert" },
        `Unable to render Lottie animation: ${message}`,
    );

    container.replaceChildren(alert.element);
};

const mountLottie = (container) => {
    const url = container.dataset.lottieUrl;

    if (!url) {
        throw new Error("rehype-lottie container has no animation URL.");
    }

    const config = JSON.parse(container.dataset.lottieConfig || "{}");

    const {
        controls = false,
        loop = true,
        mode = "normal",
        style = {},
        autoplay = true
    } = config;

    const player = LottiePlayer({
        src: url,
        width: "100%",
        height: "100%",
    });

    player
        .useControls(controls)
        .useLoop(loop)
        .setMode(mode)
        .style({
            width: "100%",
            height: "100%",
            ...style,
        });
    player.element.autoplay = autoplay;

    container.replaceChildren(player.element);

    return player;
};

const initLottieAnimations = () => {
    document.querySelectorAll("[data-lottie]").forEach((container) => {
        if (container.dataset.rendered || container.dataset.loading) return;

        container.dataset.loading = "true";

        try {
            const player = mountLottie(container);

            container.dataset.rendered = "true";
            delete container.dataset.loading;

            container._lottiePlayer = player;
        } catch (error) {
            delete container.dataset.loading;

            showError(container, error);

            console.error(
                "rehype-lottie failed to render an animation.",
                error,
            );
        }
    });
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLottieAnimations, {
        once: true,
    });
} else {
    initLottieAnimations();
}

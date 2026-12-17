import { tags } from "ziko/dom";
import lottie from "lottie-web";
import { isLottieAnimation } from "./utils.js";

const readAnimation = async (container) => {
    const serializedAnimation = container.dataset.lottieAnimation;

    if (serializedAnimation) {
        return JSON.parse(serializedAnimation);
    }

    const url = container.dataset.lottieUrl;

    if (!url) {
        throw new Error("rehype-lottie container has no animation data or URL.");
    }

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to load Lottie animation from ${url}: ${response.status}`);
    }

    return response.json();
};

const showError = (container, error) => {
    const message = error instanceof Error ? error.message : String(error);

    const alert = tags.p(
        { role: "alert" },
        `Unable to render Lottie animation: ${message}`,
    );

    container.replaceChildren(alert.dom);
};

const createControls = (animation, container) => {
    const playButton = tags.button(
        { type: "button", "aria-label": "Play animation" },
        "Play",
    );

    const pauseButton = tags.button(
        { type: "button", "aria-label": "Pause animation" },
        "Pause",
    );

    const restartButton = tags.button(
        { type: "button", "aria-label": "Restart animation" },
        "Restart",
    );

    const controls = tags.div(
        { class: "rehype-lottie-controls" },
        playButton,
        pauseButton,
        restartButton,
    );

    playButton.dom.addEventListener("click", () => animation.play());
    pauseButton.dom.addEventListener("click", () => animation.pause());
    restartButton.dom.addEventListener("click", () => {
        animation.goToAndPlay(
            animation.playDirection === -1 ? animation.totalFrames - 1 : 0,
            true,
        );
    });

    container.append(controls.dom);
};

const mountLottie = async (container) => {
    const animationData = await readAnimation(container);

    if (!isLottieAnimation(animationData)) {
        throw new TypeError("The loaded JSON is not a valid Lottie animation.");
    }

    const config = JSON.parse(container.dataset.lottieConfig || "{}");

    const { controls = false, loop = true, mode = "normal" } = config;

    const animation = lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: mode === "bounce" ? false : loop,
        autoplay: false,
        animationData,
    });

    let direction = mode === "reverse" ? -1 : 1;

    animation.addEventListener("DOMLoaded", () => {
        animation.setDirection(direction);

        if (mode === "reverse") {
            animation.goToAndPlay(animation.totalFrames - 1, true);
        } else {
            animation.play();
        }

        if (controls) {
            createControls(animation, container);
        }
    });

    if (mode === "bounce") {
        animation.addEventListener("complete", () => {
            if (!loop) return;

            direction *= -1;
            animation.setDirection(direction);

            animation.goToAndPlay(
                direction === -1 ? animation.totalFrames - 1 : 0,
                true,
            );
        });
    }

    animation.addEventListener("data_failed", () => {
        const error = new Error("Lottie could not load the animation data.");

        showError(container, error);
        console.error("rehype-lottie failed to render an animation.", error);
    });

    return animation;
};

const initLottieAnimations = () => {
    document.querySelectorAll("[data-lottie]").forEach((container) => {
        if (container.dataset.rendered || container.dataset.loading) return;

        container.dataset.loading = "true";

        mountLottie(container)
            .then((animation) => {
                container.dataset.rendered = "true";
                delete container.dataset.loading;

                container._lottieAnimation = animation;
            })
            .catch((error) => {
                delete container.dataset.loading;

                showError(container, error);
                console.error("rehype-lottie failed to render an animation.", error);
            });
    });
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLottieAnimations, {
        once: true,
    });
} else {
    initLottieAnimations();
}
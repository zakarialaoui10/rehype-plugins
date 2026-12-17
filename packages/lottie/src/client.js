import lottie from "lottie-web";

const isLottieAnimation = (value) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  typeof value.v === "string" &&
  Number.isFinite(value.fr) &&
  Number.isFinite(value.ip) &&
  Number.isFinite(value.op) &&
  Array.isArray(value.layers);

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
  const alert = document.createElement("p");
  alert.setAttribute("role", "alert");
  alert.textContent = `Unable to render Lottie animation: ${message}`;
  container.replaceChildren(alert);
};

const mountLottie = async (container) => {
  const animationData = await readAnimation(container);
  if (!isLottieAnimation(animationData)) {
    throw new TypeError("The loaded JSON is not a valid Lottie animation.");
  }

  const animation = lottie.loadAnimation({
    container,
    renderer: "svg",
    loop: true,
    autoplay: true,
    animationData,
  });

  animation.addEventListener("data_failed", () => {
    const error = new Error("Lottie could not load the animation data.");
    showError(container, error);
    console.error("rehype-lottie failed to render an animation.", error);
  });
};

const initLottieAnimations = () => {
  document.querySelectorAll("[data-lottie]").forEach((container) => {
    if (container.dataset.rendered || container.dataset.loading) return;
    container.dataset.loading = "true";

    mountLottie(container)
      .then(() => {
        container.dataset.rendered = "true";
        delete container.dataset.loading;
      })
      .catch((error) => {
        delete container.dataset.loading;
        showError(container, error);
        console.error("rehype-lottie failed to render an animation.", error);
      });
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLottieAnimations, { once: true });
} else {
  initLottieAnimations();
}

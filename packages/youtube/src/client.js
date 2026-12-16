import "lite-youtube-embed";
import "lite-youtube-embed/src/lite-yt-embed.css";
import "./style.css";
import { tags } from "ziko/dom";

const showError = (container, error) => {
  const message = error instanceof Error ? error.message : String(error);
  container.textContent = `Unable to initialize YouTube video: ${message}`;
  console.error("rehype-youtube failed to initialize a video.", error);
};

const mountYoutube = (container) => {
  const videoId = container.dataset.youtubeId;
  if (!videoId) {
    throw new Error("rehype-youtube container is missing its video ID.");
  }

  const params = new URLSearchParams();
  if (container.dataset.youtubeStarts !== undefined) {
    params.set("start", container.dataset.youtubeStarts);
  }
  if (container.dataset.youtubeEnd !== undefined) {
    params.set("end", container.dataset.youtubeEnd);
  }
  if (container.dataset.youtubeMuted === "true") {
    params.set("mute", "1");
  }

  const poster = container.dataset.youtubePoster;
  const style = {
    width: "100%",
    height: "100%",
    maxWidth: "none",
  };
  if (poster) {
    const posterUrl = new URL(poster, document.baseURI);
    style.backgroundImage = `url("${posterUrl.href}")`;
  }

  const player = tags["lite-youtube"]({
    videoid: videoId,
    title: `YouTube video ${videoId}`,
    params: params.toString(),
    style,
  });
  player.mount(container);

  if (container.dataset.youtubeAutoplay === "true") {
    const activation = player.element.activate();
    if (activation && typeof activation.catch === "function") {
      activation.catch((error) => showError(container, error));
    }
  }
};

const initYoutubeEmbeds = () => {
  document.querySelectorAll("[data-youtube]").forEach((container) => {
    if (container.dataset.rendered) return;
    container.dataset.rendered = "true";

    try {
      mountYoutube(container);
    } catch (error) {
      delete container.dataset.rendered;
      showError(container, error);
    }
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initYoutubeEmbeds, { once: true });
} else {
  initYoutubeEmbeds();
}

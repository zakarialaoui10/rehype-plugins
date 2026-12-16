import React from "react";
import { createRoot } from "react-dom/client";
import { Excalidraw } from "@excalidraw/excalidraw";

function initExcalidrawScenes() {
  document.querySelectorAll("[data-excalidraw]").forEach((element) => {
    if (element.dataset.rendered) return;

    const serializedScene = element.dataset.excalidrawScene;
    if (!serializedScene) {
      throw new Error("rehype-excalidraw found a scene container without scene data.");
    }

    const scene = JSON.parse(serializedScene);
    element.dataset.rendered = "true";

    createRoot(element).render(
      React.createElement(Excalidraw, {
        initialData: scene,
        viewModeEnabled: true,
        zenModeEnabled: true,
      }),
    );
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initExcalidrawScenes);
} else {
  initExcalidrawScenes();
}

import { exportToSvg, restore } from "@excalidraw/excalidraw";

async function renderExcalidrawScene(element) {
  if (element.dataset.rendered || element.dataset.rendering) return;
  element.dataset.rendering = "true";

  try {
    const serializedScene = element.dataset.excalidrawScene;
    if (!serializedScene) {
      throw new Error("rehype-excalidraw found a scene container without scene data.");
    }

    const scene = JSON.parse(serializedScene);
    const restored = restore(scene, null, null);
    const svg = await exportToSvg(
      restored.elements,
      {
        exportBackground: true,
        exportPadding: 16,
        viewBackgroundColor: restored.appState.viewBackgroundColor,
        exportWithDarkMode: false,
        frameRendering: restored.appState.frameRendering,
      },
      restored.files,
    );

    svg.setAttribute("class", "rehype-excalidraw__svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Excalidraw drawing");
    element.replaceChildren(svg);
    element.dataset.rendered = "true";
  } finally {
    delete element.dataset.rendering;
  }
}

function initExcalidrawScenes() {
  document.querySelectorAll("[data-excalidraw]").forEach((element) => {
    renderExcalidrawScene(element).catch((error) => {
      console.error("rehype-excalidraw failed to render a scene.", error);
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initExcalidrawScenes);
} else {
  initExcalidrawScenes();
}

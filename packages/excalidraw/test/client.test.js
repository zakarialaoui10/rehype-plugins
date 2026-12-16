import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@excalidraw/excalidraw", () => ({
  exportToSvg: vi.fn(),
  restore: vi.fn(),
}));

import { exportToSvg, restore } from "@excalidraw/excalidraw";

describe("rehype-excalidraw client", () => {
  afterEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders a restored scene as SVG without mounting React", async () => {
    const svg = { setAttribute: vi.fn() };
    const restored = {
      elements: [{ id: "shape" }],
      appState: {
        viewBackgroundColor: "#ffffff",
        frameRendering: {},
      },
      files: {},
    };
    const element = {
      dataset: {
        excalidrawScene: JSON.stringify({ elements: [] }),
      },
      replaceChildren: vi.fn(),
    };

    vi.mocked(restore).mockReturnValue(restored);
    vi.mocked(exportToSvg).mockResolvedValue(svg);
    vi.stubGlobal("document", {
      readyState: "complete",
      querySelectorAll: vi.fn(() => [element]),
    });

    await import("../src/client.js");
    await vi.waitFor(() => expect(element.dataset.rendered).toBe("true"));

    expect(restore).toHaveBeenCalledWith({ elements: [] }, null, null);
    expect(exportToSvg).toHaveBeenCalledWith(
      restored.elements,
      {
        exportBackground: true,
        exportPadding: 16,
        viewBackgroundColor: "#ffffff",
        exportWithDarkMode: false,
        frameRendering: {},
      },
      restored.files,
    );
    expect(svg.setAttribute).toHaveBeenCalledWith("role", "img");
    expect(element.replaceChildren).toHaveBeenCalledWith(svg);
  });
});

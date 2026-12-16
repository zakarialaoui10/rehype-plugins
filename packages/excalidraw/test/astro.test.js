import { describe, expect, it, vi } from "vitest";
import rehypeExcalidrawAstro from "../src/astro.js";

describe("rehypeExcalidrawAstro", () => {
  it("injects the bundled client and stylesheet as an Astro page script", () => {
    const injectScript = vi.fn();

    rehypeExcalidrawAstro.hooks["astro:config:setup"]({ injectScript });

    expect(injectScript).toHaveBeenCalledWith(
      "page",
      "import 'rehype-excalidraw/style'; import 'rehype-excalidraw/client';",
    );
  });
});

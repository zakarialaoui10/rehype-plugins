import { describe, expect, it, vi } from "vitest";
import rehypeYoutubeAstro from "../src/astro.js";

describe("rehypeYoutubeAstro", () => {
  it("injects the local client as an Astro page script", () => {
    const injectScript = vi.fn();

    rehypeYoutubeAstro.hooks["astro:config:setup"]({ injectScript });

    expect(injectScript).toHaveBeenCalledWith(
      "page",
      "import 'rehype-youtube/client';",
    );
  });
});

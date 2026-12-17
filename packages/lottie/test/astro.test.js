import { describe, expect, it, vi } from "vitest";
import rehypeLottieAstro from "../src/astro.js";

describe("rehypeLottieAstro", () => {
  it("injects the local client as an Astro page script", () => {
    const injectScript = vi.fn();

    rehypeLottieAstro.hooks["astro:config:setup"]({ injectScript });

    expect(injectScript).toHaveBeenCalledWith(
      "page",
      "import 'rehype-lottie/client';",
    );
  });
});

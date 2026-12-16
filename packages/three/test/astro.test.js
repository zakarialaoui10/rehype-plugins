import { describe, expect, it, vi } from "vitest";
import rehypeThreeAstro from "../src/astro.js";

describe("rehypeThreeAstro", () => {
  it("injects the local client as an Astro page script", () => {
    const injectScript = vi.fn();

    rehypeThreeAstro.hooks["astro:config:setup"]({ injectScript });

    expect(injectScript).toHaveBeenCalledWith(
      "page",
      "import 'rehype-three/client';",
    );
  });
});

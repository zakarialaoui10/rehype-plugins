# rehype-excalidraw

A [rehype](https://github.com/rehypejs/rehype) plugin for rendering [Excalidraw](https://excalidraw.com/) scenes as SVG in Markdown.

It transforms fenced `excalidraw` JSON blocks into read-only SVG drawings. It uses Excalidraw's SVG export API rather than mounting a React editor, so the host site does not need a React renderer or hydration integration.

## Installation

```bash
npm install rehype-excalidraw
```

## Usage

```js
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeExcalidraw from "rehype-excalidraw";

const markdown = `
\`\`\`excalidraw
{
  "type": "excalidraw",
  "version": 2,
  "source": "rehype-excalidraw",
  "elements": [],
  "appState": {},
  "files": {}
}
\`\`\`
`;

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeExcalidraw)
  .use(rehypeStringify)
  .process(markdown);
```

Paste the JSON from an Excalidraw scene export inside the fenced block. The scene must be a JSON object with an `elements` array.

## Astro

Use the Astro integration to bundle the SVG renderer and stylesheet locally:

```js
import { defineConfig } from "astro/config";
import rehypeExcalidraw from "rehype-excalidraw";
import rehypeExcalidrawAstro from "rehype-excalidraw/astro";

export default defineConfig({
  markdown: {
    rehypePlugins: [[rehypeExcalidraw, { useCdn: false }]],
  },
  integrations: [rehypeExcalidrawAstro],
});
```

The integration adds the client and stylesheet to Astro pages. No React integration or remote Excalidraw CSS is needed.

## Options

For other Unified-based applications, the plugin does not inject a remote client by default. Import the stylesheet and client in your browser entry point:

```js
import "rehype-excalidraw/style";
import "rehype-excalidraw/client";
```

Each scene renders as an SVG in a 500px-high container. Multiple blocks share one runtime inclusion per processed document.

To opt into loading the published client from `esm.sh`, set `{ useCdn: true }`. Use this only after the updated client has been published.

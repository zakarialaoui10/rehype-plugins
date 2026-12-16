# rehype-excalidraw

A [rehype](https://github.com/rehypejs/rehype) plugin for embedding interactive [Excalidraw](https://excalidraw.com/) scenes in Markdown.

It transforms fenced `excalidraw` JSON blocks into read-only Excalidraw canvases.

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

## Options

The plugin injects the Excalidraw stylesheet and client runtime from `esm.sh` by default. Disable CDN assets when your application bundles the runtime itself:

```js
.use(rehypeExcalidraw, { useCdn: false })
```

Then import the stylesheet and client runtime in your application:

```js
import "rehype-excalidraw/style";
import "rehype-excalidraw/client";
```

Each scene renders in a 500px-high read-only canvas. Multiple blocks share one stylesheet and runtime inclusion per processed document.

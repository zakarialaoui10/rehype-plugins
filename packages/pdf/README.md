# rehype-pdf

A [rehype](https://github.com/rehypejs/rehype) plugin for embedding PDFs from a URL in Markdown with the browser's built-in PDF viewer.

## Installation

```bash
npm install rehype-pdf
```

## Usage

```js
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypePdf from "rehype-pdf";

const markdown = `
\`\`\`pdf
url: /files/guide.pdf
width: 100%
height: 700px
\`\`\`
`;

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypePdf)
  .use(rehypeStringify)
  .process(markdown);
```

`url` is required and may be absolute (`https://example.com/guide.pdf`) or relative to the rendered page (`/files/guide.pdf`). `width` and `height` are optional; they accept positive CSS lengths such as `100%` or `700px`. Defaults are `100%` width and `700px` height. The PDF uses the browser's built-in iframe viewer, so controls and appearance depend on the browser.

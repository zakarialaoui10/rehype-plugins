# rehype-gist

A [Rehype](https://github.com/rehypejs/rehype) plugin for embedding public GitHub Gists in Markdown using isolated, lazy-loaded iframes.

## Installation

```sh
npm install rehype-gist
```

## Usage

Provide a GitHub Gist URL in a `gist` fenced code block:

````md
```gist
https://gist.github.com/octocat/a1b2c3d4e5f678901234
```
````

You can select a file and set the iframe height with fields:

````md
```gist
url: https://gist.github.com/octocat/a1b2c3d4e5f678901234
file: example.js
height: 500px
```
````

The URL must use HTTPS and point to `gist.github.com`. The plugin supports regular Gist URLs and Gist `.js` embed URLs. The `file` field is optional; when omitted, GitHub displays the whole Gist. Height defaults to `400px` and accepts positive CSS lengths such as `500px`, `50vh`, or `100%`; unitless numbers are pixels.

The plugin renders a lazy iframe to GitHub's `.pibb` embed view. It adds no scripts or styles to the host page. The Gist must be public and reachable by the viewer.

## Unified

```js
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeGist from "rehype-gist";

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeGist)
  .use(rehypeStringify)
  .process(markdown);
```

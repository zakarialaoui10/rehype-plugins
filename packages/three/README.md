# rehype-three

A [rehype](https://github.com/rehypejs/rehype) plugin for embedding interactive [Three.js](https://threejs.org/) scenes in Markdown.

Add a `three` fenced block containing either a serializable JavaScript object in Three.js `Object3D.toJSON()` format or a URL to a JSON file in that format. The viewer adds a default camera and lights when the scene does not provide them, and supports orbit controls.

## Installation

```bash
npm install rehype-three
```

## Inline scene

```js
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeThree from "rehype-three";

const markdown = `
\`\`\`three
{
  metadata: { version: 4.7, type: "Object", generator: "Object3D.toJSON" },
  geometries: [
    { uuid: "box-geometry", type: "BoxGeometry", width: 1, height: 1, depth: 1 }
  ],
  materials: [
    { uuid: "box-material", type: "MeshStandardMaterial", color: 0xff9900 }
  ],
  object: {
    uuid: "scene",
    type: "Scene",
    children: [
      {
        uuid: "box",
        type: "Mesh",
        geometry: "box-geometry",
        material: "box-material"
      }
    ]
  }
}
\`\`\`
`;

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeThree)
  .use(rehypeStringify)
  .process(markdown);
```

Scene object notation is parsed as data; it does not execute JavaScript. Keep the scene to JSON-compatible values. Valid JSON is also supported.

## Load a JSON file

Use a URL as the entire contents of the block. The URL can be absolute or relative to the rendered page:

````markdown
```three
/scenes/room.json
```
````

The JSON response must use the format produced by `scene.toJSON()` or `object3D.toJSON()`. Cross-origin URLs must permit browser access via CORS.

## Options

The plugin injects its browser runtime from `esm.sh` by default. To bundle it with your application instead:

```js
.use(rehypeThree, { useCdn: false })
```

Then import the client runtime in your application:

```js
import "rehype-three/client";
```

Each scene renders in a 400px-high canvas. Multiple scenes share one runtime inclusion per processed document.

## Astro

For Astro, use the integration to bundle and inject the client runtime automatically:

```js
import rehypeThree from "rehype-three";
import rehypeThreeAstro from "rehype-three/astro";

export default defineConfig({
  markdown: {
    rehypePlugins: [[rehypeThree, { useCdn: false }]],
  },
  integrations: [rehypeThreeAstro],
});
```

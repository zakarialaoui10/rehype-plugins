# Three.js

`rehype-three` creates interactive Three.js scenes from either an inline scene object or a URL to a JSON scene. Both inputs use the format produced by Three.js `Object3D.toJSON()`.

## Install

<PackageManagers pkg="rehype-three" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypeThree from 'rehype-three';

export default defineConfig({
  markdown: {
    rehypePlugins: [rehypeThree],
  },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypeThree from 'rehype-three';

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypeThree],
  },
});

export default withMDX({
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypeThree from 'rehype-three';

export default {
  plugins: [
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        mdxOptions: {
          rehypePlugins: [rehypeThree],
        },
      },
    },
  ],
};
```

  ```js
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeThree from 'rehype-three';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeThree)
  .use(rehypeStringify);
```

  ## Runtime options

`useCdn` defaults to `true`, which injects the Three.js browser runtime from `esm.sh` when a scene is present. This is the simplest setup but needs a network connection at runtime.

To bundle the runtime locally, set `useCdn: false`. In Astro, add the integration:

```js
import { defineConfig } from 'astro/config';
import rehypeThree from 'rehype-three';
import rehypeThreeAstro from 'rehype-three/astro';

export default defineConfig({
  markdown: {
    rehypePlugins: [[rehypeThree, { useCdn: false }]],
  },
  integrations: [rehypeThreeAstro],
});
```

In other bundlers, import `rehype-three/client` from your browser entry point.

## Inline scene object

Set `data` to a Three.js scene object in the `three` block. The client adds a camera and lights if they are missing:

````md
```three
data : {
  metadata: { version: 4.7, type: "Object", generator: "Object3D.toJSON" },
  geometries: [
    { uuid: "box-geometry", type: "BoxGeometry", width: 1, height: 1, depth: 1 }
  ],
  materials: [
    { uuid: "box-material", type: "MeshStandardMaterial", color: 16753920 }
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
```
````

### Result

```three
data : {
  metadata: { version: 4.7, type: "Object", generator: "Object3D.toJSON" },
  geometries: [
    { uuid: "box-geometry", type: "BoxGeometry", width: 1, height: 1, depth: 1 }
  ],
  materials: [
    { uuid: "box-material", type: "MeshStandardMaterial", color: 16753920 }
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
```

## JSON file URL

Alternatively, set `url` to the JSON file's URL:

````md
```three
url : /scenes/room.json
```
````

The JSON must use Three.js `Object3D.toJSON()` format, and cross-origin hosts must allow browser access. The `data` value is parsed as data, not executed as JavaScript.
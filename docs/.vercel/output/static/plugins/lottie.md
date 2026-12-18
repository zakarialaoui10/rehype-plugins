# Lottie

`rehype-lottie` renders Lottie animations from a JSON file URL or inline animation data.

## Install

<PackageManagers pkg="rehype-lottie" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypeLottie from 'rehype-lottie';

export default defineConfig({
    markdown: {
        rehypePlugins: [rehypeLottie],
    },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypeLottie from 'rehype-lottie';

const withMDX = createMDX({
    options: {
        rehypePlugins: [rehypeLottie],
    },
});

export default withMDX({
    pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypeLottie from 'rehype-lottie';

export default {
    plugins: [
        {
            resolve: 'gatsby-plugin-mdx',
            options: {
                mdxOptions: {
                    rehypePlugins: [rehypeLottie],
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
import rehypeLottie from 'rehype-lottie';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeLottie)
    .use(rehypeStringify);
```

  ## Runtime options

`useCdn` defaults to `true`, loading the Lottie browser client from `esm.sh` when an animation is present.

To bundle the client locally, set `useCdn` to `false`. In Astro, add the integration:

```js
import { defineConfig } from 'astro/config';
import rehypeLottie from 'rehype-lottie';
import rehypeLottieAstro from 'rehype-lottie/astro';

export default defineConfig({
    markdown: {
        rehypePlugins: [[rehypeLottie, { useCdn: false }]],
    },
    integrations: [rehypeLottieAstro],
});
```

For other bundlers, import `rehype-lottie/client` from your browser entry point.

## JSON file URL

The recommended approach is to reference an external or locally hosted Lottie JSON file using the `url` property.

````md
```lottie
url: https://assets3.lottiefiles.com/packages/lf20_UJNc2t.json
```
````

```lottie
url: "https://assets3.lottiefiles.com/packages/lf20_UJNc2t.json"
```

Relative paths and absolute HTTP(S) URLs are supported. For cross-origin URLs, the host must allow browser access through CORS.

Using a URL is generally preferable because it keeps animation data separate from your Markdown content, makes files easier to maintain and reuse, and avoids embedding large JSON objects directly in documents.

## Inline animation data

Alternatively, you can provide the animation JSON directly using the `data` property:

````md
```lottie
data: {
    "v": "5.12.2",
    "fr": 30,
    "ip": 0,
    "op": 60,
    "w": 100,
    "h": 100,
    "nm": "Loader",
    "ddd": 0,
    "assets": [],
    "layers": []
}
```
````

The animation object must include the following properties:

- `v`: Lottie format version.
- `fr`: Frame rate.
- `ip`: Initial frame.
- `op`: Final frame.
- `layers`: Animation layers.
# Gist

`rehype-gist` embeds a public GitHub Gist in a lazy-loaded iframe. It does not inject a client script or stylesheet.

## Install

<PackageManagers pkg="rehype-gist" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypeGist from 'rehype-gist';

export default defineConfig({
  markdown: {
    rehypePlugins: [rehypeGist],
  },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypeGist from 'rehype-gist';

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypeGist],
  },
});

export default withMDX({
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypeGist from 'rehype-gist';

export default {
  plugins: [
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        mdxOptions: {
          rehypePlugins: [rehypeGist],
        },
      },
    },
  ],
};
```

  Run the plugin after `remark-rehype`, which converts Markdown to HAST:

```js
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeGist from 'rehype-gist';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeGist)
  .use(rehypeStringify);
```

  ## Example

This block selects the `reducer.js` file from a public Gist:

````md
```gist
url: https://gist.github.com/zakarialaoui10/5b6bbde07c58b67e81e2d137ed5469f0
file: reducer.js
height: 400px
```
````

### Result

```gist
url: https://gist.github.com/zakarialaoui10/5b6bbde07c58b67e81e2d137ed5469f0
file: reducer.js
height: 400px
```

## Options

| Field | Required | Default | Description |
| --- | --- | --- | --- |
| `url` | Yes | — | Public HTTPS URL on `gist.github.com`. A URL can be the whole block instead of using fields. |
| `file` | No | All files | Filename to display from the Gist. |
| `height` | No | `400px` | Positive CSS length, such as `500px`, `50vh`, or `100%`. Unitless numbers are pixels. |

Gists are rendered by GitHub's `.pibb` view, so a connection to GitHub is required. This plugin has no `useCdn` setting because it does not need a browser runtime.
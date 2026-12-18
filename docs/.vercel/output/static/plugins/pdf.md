# PDF

`rehype-pdf` turns a `pdf` code block into an iframe using the browser's built-in PDF viewer.

## Install

<PackageManagers pkg="rehype-pdf" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypePdf from 'rehype-pdf';

export default defineConfig({
  markdown: {
    rehypePlugins: [rehypePdf],
  },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypePdf from 'rehype-pdf';

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypePdf],
  },
});

export default withMDX({
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypePdf from 'rehype-pdf';

export default {
  plugins: [
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        mdxOptions: {
          rehypePlugins: [rehypePdf],
        },
      },
    },
  ],
};
```

  Register the plugin after `remark-rehype`, which converts Markdown to HAST:

```js
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypePdf from 'rehype-pdf';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypePdf)
  .use(rehypeStringify);
```

  ## Example

````md
```pdf
url: https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf
width: 100%
height: 500px
```
````

### Result

```pdf
url: https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf
width: 100%
height: 500px
```

## Options

| Field | Required | Default | Description |
| --- | --- | --- | --- |
| `url` | Yes | — | Relative or absolute HTTP(S) URL to the PDF. |
| `width` | No | `100%` | Positive CSS length; unitless numbers are pixels. |
| `height` | No | `700px` | Positive CSS length; unitless numbers are pixels. |

No client JavaScript or `useCdn` option is needed. The plugin creates a regular iframe; the browser handles PDF display and controls.
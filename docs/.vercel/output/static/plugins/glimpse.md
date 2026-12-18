# Glimpse

`rehype-glimpse` turns a `glimpse` code block into a Zextra Glimpse component.

## Install

<PackageManagers pkg="rehype-glimpse" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypeGlimpse from 'rehype-glimpse';

export default defineConfig({
  markdown: {
    rehypePlugins: [rehypeGlimpse],
  },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypeGlimpse from 'rehype-glimpse';

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypeGlimpse],
  },
});

export default withMDX({
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypeGlimpse from 'rehype-glimpse';

export default {
  plugins: [
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        mdxOptions: {
          rehypePlugins: [rehypeGlimpse],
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
import rehypeGlimpse from 'rehype-glimpse';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeGlimpse)
  .use(rehypeStringify);
```

  ## Example

Write YAML options in a `glimpse` block:

````md
```glimpse
label: Explore
```
````

### Result

```glimpse
label: Explore
```

## Runtime options

The `useCdn` option controls whether the plugin injects Glimpse's stylesheet and browser module:

The default is `useCdn: true`. The generated page imports the style and component from `esm.sh`, so it needs an internet connection.

```js
rehypeGlimpse()
```

  Set `useCdn: false` to stop the automatic CDN imports:

```js
rehypeGlimpse({ useCdn: false })
```

The plugin still creates the component placeholder, but does not bundle a local replacement. Your application must provide a compatible Glimpse client and stylesheet.

  The YAML fields are passed to Zextra's `Glimpse` component. `label` supplies its label; other supported component options are forwarded.
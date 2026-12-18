# Mind Elixir

`rehype-mind-elixir` transforms `mind-elixir` code blocks into interactive Mind Elixir maps.

## Install

<PackageManagers pkg="rehype-mind-elixir" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypeMindElixir from 'rehype-mind-elixir';

export default defineConfig({
  markdown: {
    rehypePlugins: [rehypeMindElixir],
  },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypeMindElixir from 'rehype-mind-elixir';

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypeMindElixir],
  },
});

export default withMDX({
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypeMindElixir from 'rehype-mind-elixir';

export default {
  plugins: [
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        mdxOptions: {
          rehypePlugins: [rehypeMindElixir],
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
import rehypeMindElixir from 'rehype-mind-elixir';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeMindElixir)
  .use(rehypeStringify);
```

  ## Runtime options

`useCdn` defaults to `true`, which injects Mind Elixir's stylesheet and browser runtime from `esm.sh`. This is the simplest setup but needs a network connection at runtime.

To bundle those resources with your app, set `useCdn: false`:

```js
rehypeMindElixir({ useCdn: false })
```

Then import the local client and stylesheet from your browser entry point:

```js
import 'mind-elixir/style';
import 'rehype-mind-elixir/client';
```

## Example

Indentation describes the parent-child relationships. An optional YAML section before `---` configures the map:

````md
```mind-elixir
height: 400px
width: 100%
---
- ZikoJS
  - Core
  - Addons
  - Integrations
```
````

### Result

```mind-elixir
height: 400px
width: 100%
---
- ZikoJS
  - Core
  - Addons
  - Integrations
```

The map body supports plain text, Mind Elixir JSON, and JSON-like data. YAML is for the optional configuration section only.
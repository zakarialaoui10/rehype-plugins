# YouTube

`rehype-youtube` transforms a `youtube` block into a lightweight [`lite-youtube-embed`](https://github.com/paulirish/lite-youtube-embed) player.

## Install

<PackageManagers pkg="rehype-youtube" />

## Configure

```js
import { defineConfig } from 'astro/config';
import rehypeYoutube from 'rehype-youtube';

export default defineConfig({
  markdown: {
    rehypePlugins: [rehypeYoutube],
  },
});
```

  ```js
import createMDX from '@next/mdx';
import rehypeYoutube from 'rehype-youtube';

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypeYoutube],
  },
});

export default withMDX({
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
});
```

  ```js
import rehypeYoutube from 'rehype-youtube';

export default {
  plugins: [
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        mdxOptions: {
          rehypePlugins: [rehypeYoutube],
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
import rehypeYoutube from 'rehype-youtube';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeYoutube)
  .use(rehypeStringify);
```

  ## Runtime options

`useCdn` defaults to `true`, which injects the browser client from `esm.sh` when a YouTube block is present. This is the simplest setup but needs a network connection at runtime.

To bundle the client locally, set `useCdn: false`. For Astro, add the integration:

```js
import { defineConfig } from 'astro/config';
import rehypeYoutube from 'rehype-youtube';
import rehypeYoutubeAstro from 'rehype-youtube/astro';

export default defineConfig({
  markdown: {
    rehypePlugins: [[rehypeYoutube, { useCdn: false }]],
  },
  integrations: [rehypeYoutubeAstro],
});
```

For other bundlers, import `rehype-youtube/client` from your browser entry point.

## Embed examples

The plugin accepts a video ID, a supported YouTube URL, or a playlist/user-upload list:

**Markdown**

````md
```youtube
id: 543SX_IXbjY
title: Video preview
start: 30
hl: fr
controls: true
```
````

**Result**

```youtube
id: 543SX_IXbjY
title: Video preview
start: 30
hl: fr
controls: true
```

  **Markdown**

````md
```youtube
url: https://www.youtube.com/watch?v=543SX_IXbjY
title: Video preview
```
````

**Result**

```youtube
url: https://www.youtube.com/watch?v=543SX_IXbjY
title: Video preview
```

  Both `list` and `listType` are required; they can be used without a video ID:

**Markdown**

````md
```youtube
listType: playlist
list: PLC77007E23FF423C6
title: Tutorials
```
````

**Result**

```youtube
listType: playlist
list: PLC77007E23FF423C6
title: Tutorials
```

`listType` accepts `playlist` or `user_uploads`. YouTube's former `search` value is no longer supported.

  ## Options

| Field | Default | Description |
| --- | --- | --- |
| `id` / `url` | — | Use one to identify a video. Supported URLs include watch, short, embed, live, and `youtu.be` links. |
| `list` + `listType` | — | Alternative video source for a playlist or a user's uploads. `listType` is `playlist` or `user_uploads`. |
| `title` | Video title based on ID | Preview and player title. |
| `poster` | YouTube thumbnail | Optional poster image URL for a video. |
| `autoplay` | `false` | Activate playback immediately. Use `true` or `false`; browser policies may require muted playback or interaction. |
| `start` / `starts` | Beginning | Start time in non-negative integer seconds. `starts` is a legacy alias. |
| `end` | Video end | Stop time in seconds; must be greater than the start time when both are set. |
| `muted` | `false` | Mute playback. Use `true` or `false`. |
| `cc_lang_pref` | YouTube preference | Preferred caption language (ISO 639-1 or BCP 47). |
| `cc_load_policy` | YouTube preference | Show captions by default. Use `true` or `false`. |
| `color` | `red` | Progress-bar color: `red` or `white`. |
| `controls` | `true` | Show player controls. Use `true` or `false`. |
| `disablekb` | `false` | Disable keyboard controls. Use `true` or `false`. |
| `enablejsapi` | `false` | Enable the IFrame Player API. Use `true` or `false`. |
| `fs` | `true` | Show the fullscreen button. Use `true` or `false`. |
| `hl` | YouTube preference | Player interface language or locale. |
| `iv_load_policy` | `1` | Annotation display: `1` or `3`. |
| `loop` | `false` | Repeat playback. Use `true` or `false`. For a single video, set `playlist` to the same video ID. |
| `modestbranding` | — | Deprecated by YouTube and has no effect. |
| `origin` | Current page | HTTP(S) origin for IFrame API embeds. |
| `playlist` | — | Comma-separated video IDs to play after the initial video. |
| `playsinline` | `true` | Inline playback on supported mobile browsers. Use `true` or `false`. |
| `rel` | `true` | Show related videos; `false` limits them to the same channel. |
| `widget_referrer` | — | HTTP(S) page URL used for YouTube Analytics when embedded in a widget. |

These settings follow [YouTube's player parameter documentation](https://developers.google.com/youtube/player_parameters?hl=fr#Parameters). `title` and `poster` configure the lightweight preview; the other supported fields are passed to the player. A native lazy iframe is used when a playlist has no single video ID or when settings override values managed by `lite-youtube-embed`.
# rehype-youtube

A [rehype](https://github.com/rehypejs/rehype) plugin for lazy YouTube video embeds using [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed).

## Installation

```bash
npm install rehype-youtube
```

## Usage

Use either `id` or `url` to identify the video. `poster`, `autoplay`, `starts`, `end`, and `muted` are optional:

````markdown
```youtube
id: dQw4w9WgXcQ
poster: /images/video-poster.jpg
autoplay: false
starts: 10
end: 45
muted: false
```
````

You can use a YouTube watch, short, embed, live, or `youtu.be` URL instead:

````markdown
```youtube
url: https://youtu.be/dQw4w9WgXcQ
```
````

`autoplay` and `muted` default to `false`. `starts` and `end` are non-negative integer seconds; omitted values play from the beginning through the end. When both are set, `end` must be greater than `starts`. The embed is activated only when clicked unless `autoplay: true`; browser autoplay policies may still require muted playback or user interaction.

## Astro

The Astro integration bundles the client locally:

```js
import rehypeYoutube from "rehype-youtube";
import rehypeYoutubeAstro from "rehype-youtube/astro";

export default defineConfig({
  markdown: {
    rehypePlugins: [[rehypeYoutube, { useCdn: false }]],
  },
  integrations: [rehypeYoutubeAstro],
});
```

For other bundlers, disable CDN injection and import `rehype-youtube/client` in your browser entry point.

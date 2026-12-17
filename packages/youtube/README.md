# rehype-youtube

A [rehype](https://github.com/rehypejs/rehype) plugin for lazy YouTube video embeds using [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed).

## Installation

```bash
npm install rehype-youtube
```

## Usage

Use either `id` or `url` to identify the video. Set `title` for a descriptive preview and pass supported YouTube player parameters in the same block:

````markdown
```youtube
id: dQw4w9WgXcQ
title: Product walkthrough
poster: /images/video-poster.jpg
autoplay: false
start: 10
end: 45
muted: false
controls: true
hl: fr
```
````

You can use a YouTube watch, short, embed, live, or `youtu.be` URL instead:

````markdown
```youtube
url: https://youtu.be/dQw4w9WgXcQ
```
````

Playlist and user-upload embeds can omit `id` and `url` when both `list` and `listType` are supplied:

````markdown
```youtube
listType: playlist
list: PLC77007E23FF423C6
title: Tutorials
```
````

The block supports YouTube's current [player parameters](https://developers.google.com/youtube/player_parameters?hl=fr#Parameters), including captions, controls, language, playlists, looping, and playback range. Use `true` or `false` for parameters that accept `1` or `0`; the plugin serializes them to YouTube's expected numeric values. `title` labels the preview and player; it is not sent as a YouTube player parameter. `starts` remains available as a legacy alias for `start`. The deprecated `modestbranding` parameter is accepted but has no effect, and `rel: false` only limits related videos to the same channel.

`autoplay` and `muted` default to `false`. `start`/`starts` and `end` are non-negative integer seconds; when both are set, `end` must be greater than `start`. The embed is activated only when clicked unless `autoplay: true`; browser autoplay policies may still require muted playback or user interaction.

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

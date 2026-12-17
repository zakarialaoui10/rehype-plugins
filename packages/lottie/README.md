# rehype-lottie

A [rehype](https://github.com/rehypejs/rehype) plugin for embedding Lottie animations in Markdown.

Use a `lottie` fenced block containing either a Lottie JSON animation object or a URL to a JSON animation:

````markdown
```lottie
/animations/loader.json
```
````

For inline data, provide the animation JSON directly. The JSON must include the standard Lottie fields `v`, `fr`, `ip`, `op`, and `layers`.

The plugin injects its browser runtime from `esm.sh` by default. To bundle it with your application instead:

```js
.use(rehypeLottie, { useCdn: false })
```

Then import the client runtime in your application:

```js
import "rehype-lottie/client";
```

For Astro, use `rehype-lottie/astro` to inject the local client automatically.

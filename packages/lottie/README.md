# rehype-lottie

A [rehype](https://github.com/rehypejs/rehype) plugin for embedding Lottie animations in Markdown.

Use a `lottie` fenced block with either `data: { ... }` containing a Lottie JSON animation object or `url: ...` pointing to a JSON animation:

````markdown
```lottie
url : /animations/loader.json
```
````

For inline data, set `data` to the animation JSON. It must include the standard Lottie fields `v`, `fr`, `ip`, `op`, and `layers`:

````markdown
```lottie
data : {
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

The plugin injects its browser runtime from `esm.sh` by default. To bundle it with your application instead:

```js
.use(rehypeLottie, { useCdn: false })
```

Then import the client runtime in your application:

```js
import "rehype-lottie/client";
```

For Astro, use `rehype-lottie/astro` to inject the local client automatically.

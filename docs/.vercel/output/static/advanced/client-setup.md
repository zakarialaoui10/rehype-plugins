# Client setup

`useCdn` is a per-plugin option, not a global setting. For Mind Elixir, Three.js, YouTube, and Glimpse, it defaults to `true`: the plugin injects its browser client from a CDN when its content is present. This is the simplest setup and requires a network connection when the page loads.

Set `useCdn: false` in that plugin's Rehype options to stop automatic CDN injection. You must then bundle and load the matching client yourself. Mind Elixir and Glimpse also need their stylesheets. PDF and Gist have no `useCdn` option because they do not inject a browser client.

Choose one configuration per plugin:

```js
rehypeMindElixir({ useCdn: true }); // CDN client (the default)
rehypeMindElixir({ useCdn: false }); // load the client from your app
```

Create a browser entry file and export function RehypeClients() {
  useEffect(() => {
    void import('../scripts/rehype-clients.js');
  }, []);

  return null;
}
```

Mount this component once in your root layout. If your framework requires global styles to be imported separately, add the Mind Elixir and Glimpse styles to your global stylesheet.

  Import the entry from Gatsby's browser-only `gatsby-browser.js` file at the project root:

```js
import './src/scripts/rehype-clients.js';
```

  Import the entry from your app's browser JavaScript entry, bundle it with your app, and load the generated file from the page:

```html
<script type="module" src="/assets/rehype-clients.js"></script>
```

Unified runs the Markdown pipeline but does not load browser scripts for the rendered page.
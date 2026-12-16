const rehypeExcalidrawAstro = {
  name: "rehype-excalidraw-client",
  hooks: {
    "astro:config:setup": ({ injectScript }) => {
      injectScript(
        "page",
        "import 'rehype-excalidraw/style'; import 'rehype-excalidraw/client';",
      );
    },
  },
};

export default rehypeExcalidrawAstro;

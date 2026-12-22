const rehype3DModelAstro = {
  name: "rehype-3d-model-client",
  hooks: {
    "astro:config:setup": ({ injectScript }) => {
      injectScript("page", "import 'rehype-3d-model/client';");
    },
  },
};

export default rehype3DModelAstro;

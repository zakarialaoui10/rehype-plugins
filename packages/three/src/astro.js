const rehypeThreeAstro = {
  name: "rehype-three-client",
  hooks: {
    "astro:config:setup": ({ injectScript }) => {
      injectScript("page", "import 'rehype-three/client';");
    },
  },
};

export default rehypeThreeAstro;

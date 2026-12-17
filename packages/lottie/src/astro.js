const rehypeLottieAstro = {
  name: "rehype-lottie-client",
  hooks: {
    "astro:config:setup": ({ injectScript }) => {
      injectScript("page", "import 'rehype-lottie/client';");
    },
  },
};

export default rehypeLottieAstro;

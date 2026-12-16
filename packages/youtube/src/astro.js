const rehypeYoutubeAstro = {
  name: "rehype-youtube-client",
  hooks: {
    "astro:config:setup": ({ injectScript }) => {
      injectScript("page", "import 'rehype-youtube/client';");
    },
  },
};

export default rehypeYoutubeAstro;

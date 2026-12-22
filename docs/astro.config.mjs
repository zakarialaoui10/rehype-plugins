// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';

import rehypeGist from 'rehype-gist';
import rehypeLottie from 'rehype-lottie';
import rehypeMindElixir from 'rehype-mind-elixir';
import rehypeGlimpse from 'rehype-glimpse';
import rehypePdf from 'rehype-pdf';
import rehypeThree from 'rehype-three';
import rehypeThreeAstro from 'rehype-three/astro';
import rehypeYoutube from 'rehype-youtube';
import rehypeYoutubeAstro from 'rehype-youtube/astro';
import rehypeLottieAstro from 'rehype-lottie/client-integration/astro';
import rehype3DModel from 'rehype-3d-model'
import rehype3DModelAstro from 'rehype-3d-model/client-integration/astro'
 
import vercel from '@astrojs/vercel';
// import starlightThemeMdbook from 'starlight-theme-mdbook';

import starlightLlmsTxt from 'starlight-llms-txt'
import starlightPageActions from 'starlight-page-actions'
import starlightUiTweaks from 'starlight-ui-tweaks'

const SITE = 'https://zikojs-rehype-plugins.vercel.app/'


export default defineConfig({
  site : SITE,
  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeGist,
        [rehypeLottie, { useCdn: false }],
        [rehypeMindElixir, { useCdn: true }],
        rehypeGlimpse,
        rehypePdf,
        [rehypeThree, { useCdn: false }],
        [rehypeYoutube, { useCdn: false }],
        [rehype3DModel, { useCdn: false}]
      ],
    }),
  },
  adapter: vercel(),
  integrations: [starlight({
    title: 'Rehype plugins',
    plugins: [
      // starlightThemeMdbook(),
      starlightPageActions({
        baseUrl : SITE,
        share : true,
        // actions: {
        //   cursor: true,
        //   githubCopilot: true,
        // },
        position: "table-of-contents",
      }),
      starlightLlmsTxt(),
      starlightUiTweaks({
        footer: {
          showSocialIcons: true,
          copyright: "zikojs",
          firstColumn: {
            title: "Ecosystem",
            links: [
              { label: "Unified", href: "https://unifiedjs.com/" },
              { label: "Rehype", href: "https://github.com/rehypejs/rehype" },
              { label: "Zikojs", href: "https://github.com/zikojs" },
            ],
          },
          secondColumn: {
            title: "Plugins",
            links: [
              { label: "Mind Elixir", href: "/plugins/mind-elixir" },
              { label: "Lottie", href: "/plugins/lottie" },
              { label: "Youtube", href: "/plugins/youtube" },
              { label: "Threejs", href: "/plugins/three" },
            ],
          },
          thirdColumn: {
            title: "Support",
            links: [
              // { label: "Help Center", href: "/help" },
              // { label: "Community", href: "/community" },
              // { label: "Contact", href: "/contact" },
              { label : 'Ko-Fi', href : 'https://ko-fi.com/zakariaelalaoui'}
            ],
          },
          fourthColumn: {
            title: "About",
            links: [
              // { label: "About", href: "/about" },
              // { label: "Blog", href: "/blog" },
              // { label: "Careers", href: "/careers" },
            ],
          },
        },
      }),
    ],
    social: [
      {
        icon: 'github',
        label: 'GitHub',
        href: 'https://github.com/zakarialaoui10/remark-plugins',
      },
    ],
    customCss: [
      "./src/styles/theme.css"
    ],
    sidebar: [
      {
        label: 'Plugins',
        items: [{ autogenerate: { directory: 'plugins' } }],
      },
      {
        label: 'Advanced',
        items: [{ autogenerate: { directory: 'advanced' } }],
      },
    ],
  }), 
  rehypeThreeAstro, 
  rehypeYoutubeAstro,
  rehypeLottieAstro,
  rehype3DModelAstro,
  {
            name: 'rehype-clients',
            hooks: {
                'astro:config:setup': ({ injectScript }) => {
                    injectScript(
                        'page',
                        `import 'rehype-youtube/style';`
                    );
                }
            }
        }
],
});
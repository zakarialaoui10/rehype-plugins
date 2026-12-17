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
import rehypeLottieAstro from 'rehype-lottie/astro';

import vercel from '@astrojs/vercel';
import starlightThemeMdbook from 'starlight-theme-mdbook';

import starlightLlmsTxt from 'starlight-llms-txt'
import starlightPageActions from 'starlight-page-actions'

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
],
});
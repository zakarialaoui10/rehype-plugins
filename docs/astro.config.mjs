// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';

import rehypeGist from 'rehype-gist';
import rehypeMindElixir from 'rehype-mind-elixir';
import rehypeGlimpse from 'rehype-glimpse';
import rehypePdf from 'rehype-pdf';
import rehypeThree from 'rehype-three';
import rehypeThreeAstro from 'rehype-three/astro';
import rehypeYoutube from 'rehype-youtube';
import rehypeYoutubeAstro from 'rehype-youtube/astro';

import vercel from '@astrojs/vercel';
import starlightThemeMdbook from 'starlight-theme-mdbook';


export default defineConfig({
  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeGist,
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
    // plugins: [starlightThemeMdbook()],
    social: [
      {
        icon: 'github',
        label: 'GitHub',
        href: 'https://github.com/zakarialaoui10/remark-plugins',
      },
    ],

    sidebar: [
      { label: 'Overview', link: '/' },
      {
        label: 'Plugins',
        items: [
          { label: 'Catalog', link: '/plugins/' },
          {
            label: 'Mind Elixir',
            items: [
              { label: 'Overview', link: '/plugins/mind-elixir/' },
              { autogenerate: { directory: 'plugins/mind-elixir' } },
            ],
          },
          {
            label: 'PDF',
            items: [
              { label: 'Overview', link: '/plugins/pdf/' },
              { autogenerate: { directory: 'plugins/pdf' } },
            ],
          },
          {
            label: 'Three.js',
            items: [
              { label: 'Overview', link: '/plugins/three/' },
              { autogenerate: { directory: 'plugins/three' } },
            ],
          },
          {
            label: 'YouTube',
            items: [
              { label: 'Overview', link: '/plugins/youtube/' },
              { autogenerate: { directory: 'plugins/youtube' } },
            ],
          },
          {
            label: 'Gist',
            items: [
              { label: 'Overview', link: '/plugins/gist/' },
              { autogenerate: { directory: 'plugins/gist' } },
            ],
          },
          {
            label: 'Glimpse',
            items: [
              { label: 'Overview', link: '/plugins/glimpse/' },
              { autogenerate: { directory: 'plugins/glimpse' } },
            ],
          },
        ],
      },
    ],
  }), rehypeThreeAstro, rehypeYoutubeAstro],
});
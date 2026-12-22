// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import rehypeExcalidrw from 'rehype-excalidraw'
import rehypeGist from 'rehype-gist';
import rehypePdf from 'rehype-pdf';
import rehypeThree from 'rehype-three';
import rehypeThreeAstro from 'rehype-three/astro';
import rehypeYoutube from 'rehype-youtube';
import rehypeYoutubeAstro from 'rehype-youtube/astro';
import rehype3DModel from 'rehype-3d-model'
import rehype3DModelAstro from 'rehype-3d-model/client-integration/astro'

// https://astro.build/config
export default defineConfig({
	markdown: {
    processor: unified({
		rehypePlugins: [
			rehypeExcalidrw,
			rehypeGist,
			rehypePdf,
			[rehypeThree, { useCdn: false }],
			[rehypeYoutube, { useCdn: false }],
			// [rehypeMindElixir, { useCdn: true }],
			// rehypeGlimpse,
			[rehype3DModel, {
				defaults: {
				height: 450,
				controls: true,
				autoRotate: false,
				},
			}],
		],
		}),
	},
	integrations: [
		rehypeThreeAstro,
		rehypeYoutubeAstro,
		rehype3DModelAstro,
		starlight({
			title: 'My Docs',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/withastro/starlight' }],
			sidebar: [
				{
					label: 'Guides',
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Example Guide', slug: 'guides/example' },
						{ label: 'PDF embed', slug: 'pdf' },
						{ label: 'GitHub Gist', slug: 'gist' },
						{ label: 'Three.js scenes', slug: 'three' },
						{ label: 'YouTube embed', slug: 'youtube' },
					],
				},
				{
					label: 'Reference',
					items: [{ autogenerate: { directory: 'reference' } }],
				},
			],
		}),
	],
});


// import 'rehype-3d-model/client';
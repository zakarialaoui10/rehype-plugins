// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import rehypeExcalidrw from 'rehype-excalidraw'
import rehypePdf from 'rehype-pdf';
import rehypeThree from 'rehype-three';
import rehypeThreeAstro from 'rehype-three/astro';

// https://astro.build/config
export default defineConfig({
	markdown: {
    processor: unified({
		rehypePlugins: [
			rehypeExcalidrw,
			rehypePdf,
			[rehypeThree, { useCdn: false }],
			// [rehypeMindElixir, { useCdn: true }],
			// rehypeGlimpse,
		],
		}),
	},
	integrations: [
		rehypeThreeAstro,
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
						{ label: 'Three.js scenes', slug: 'three' },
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

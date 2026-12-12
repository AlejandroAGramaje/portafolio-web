// @ts-check

import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://alejandroagramaje.me', // dominio propio en GitHub Pages (se usa en el sitemap)
	integrations: [sitemap()],
	trailingSlash: 'always',
	i18n: {
		defaultLocale: 'es',
		locales: ['es', 'en'],
		routing: {
			prefixDefaultLocale: false, // ES sin prefijo (/sobre-mi), EN con prefijo (/en/about)
		},
	},
});
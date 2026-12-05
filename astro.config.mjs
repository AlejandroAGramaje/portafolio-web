// @ts-check

import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://example.com', // ← cámbialo por tu URL de Vercel cuando la tengas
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
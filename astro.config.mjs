// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://lloriginal.com.br',
  trailingSlash: 'always',
  integrations: [sitemap()],
});

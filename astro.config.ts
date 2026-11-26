import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/config/site';
import { validateSiteConfig } from './src/lib/validate-config';

const errors = validateSiteConfig(site, {
  production: process.env.CF_PAGES_BRANCH === 'main',
});
if (errors.length > 0) {
  throw new Error(`Invalid site config:\n- ${errors.join('\n- ')}`);
}

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    // The 404 page is noindex, so keep it out of the sitemap.
    sitemap({ filter: (page) => !page.includes('404') }),
  ],
});

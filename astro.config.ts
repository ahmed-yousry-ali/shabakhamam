import { defineConfig } from 'astro/config';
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
});

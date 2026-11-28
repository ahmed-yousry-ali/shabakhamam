import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/config/site';
import { validateSiteConfig } from './src/lib/validate-config';

// Every `astro build` must have a real WhatsApp number (previews and manual uploads included),
// unless ALLOW_PLACEHOLDER=1 (set only by the test:dist script). `astro dev` is unaffected.
// GA4 stays required only for production builds (CF_PAGES_BRANCH === 'main').
const isBuild = process.argv.includes('build');
const errors = validateSiteConfig(site, {
  // TEMPORARY (owner request, 2026-11-28): GA4 not required until the measurement id exists.
  // Restore `process.env.CF_PAGES_BRANCH === 'main'` once site.ga4Id is set.
  production: false,
  requireNumber: isBuild && process.env.ALLOW_PLACEHOLDER !== '1',
});
if (errors.length > 0) {
  throw new Error(
    `Invalid site config (set the real number in src/config/site.ts; ALLOW_PLACEHOLDER=1 is for tests only):\n- ${errors.join('\n- ')}`,
  );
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

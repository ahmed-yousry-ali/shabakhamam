# shabakhamam.online Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fast, static, Arabic RTL landing site for "شبك حمام الرياض" (home + 3 service pages) that converts visitors to WhatsApp chats and is built for local SEO in Riyadh.

**Architecture:** Astro static output (no client framework). Business data lives in typed config files; service copy lives in an Astro content collection so phase‑2 articles/projects slot in the same way. Pure helpers (WhatsApp links, JSON‑LD) are unit-tested; the built `dist/` HTML is tested for SEO invariants. GitHub → Cloudflare Pages auto-deploy.

**Tech Stack:** Astro 7.x (`npm create astro@latest`, minimal template, TypeScript strict), `@astrojs/sitemap`, Astro image pipeline (`astro:assets`), self-hosted Arabic font via `@fontsource` (Cairo or Tajawal — builder's pick), Vitest, `node-html-parser` (dist tests), npm (bun is not installed on this machine), Node 24.

**Spec:** `docs/superpowers/specs/2026-11-26-shabakhamam-design.md` — read it before starting any task.

**Project root:** `C:\Users\ahmedyousry.LOTUSGARMENTS\Desktop\Websites\shabakhamam` (the spec is already there; `docs/` must survive scaffolding).

> Astro 7 is newer than some reference material. For content collections, images and integrations, follow the docs for the installed version rather than memory.

## Global Constraints

- Site URL: `https://shabakhamam.online` (no `www`; `www` redirects to apex). `trailingSlash: 'always'`.
- Business name, everywhere, exactly: `شبك حمام الرياض`.
- `<html lang="ar" dir="rtl">` on every page; `og:locale` = `ar_SA`.
- Service area: مدينة الرياض only. No per-neighborhood pages. No street address anywhere (service-area business).
- Contact = WhatsApp only, to a Saudi number in the form `9665XXXXXXXX`. No contact form, no backend.
- Routes: `/`, `/balcony-pigeon-net/`, `/window-pigeon-net/`, `/roof-pigeon-spikes/`, 404.
- GA4 event name `whatsapp_click`, params `service`, `page`, `button_position` ∈ `hero | service | floating | footer`.
- No claim (years, warranty, project counts, ratings, prices, hours) unless it is in `docs/FACTS.md` marked confirmed. Unconfirmed facts are omitted from copy and from JSON‑LD.
- No content that depends on JavaScript to be visible. No Google Fonts or other third-party font CSS. Videos are YouTube only, never files in the repo.
- Each page: exactly one `<h1>`, unique `<title>` and meta description, canonical, OG title/description/image.

## Review Focus

1. **Placeholder number reaching production** — the build on the production branch must fail if the WhatsApp number is unset. Test in Task 1 (`validateSiteConfig`).
2. **Number typed in any Saudi format** (`05…`, `5…`, `+966 5…`, `00966…`, spaces/dashes) — must normalize to `9665XXXXXXXX` or throw. Test in Task 1.
3. **Arabic prefilled message** must survive the URL intact (encoded, decodes back exactly). Test in Task 1.
4. **Ad blocker / GA blocked** — WhatsApp links are plain `<a href>`; analytics never calls `preventDefault` and never throws when `gtag` is missing. Test in Task 3.
5. **JS disabled or slow** — FAQ uses `<details>`, YouTube shows a thumbnail + link (no iframe in initial HTML), all text present in HTML. Tests in Tasks 4 and 6.

---

### Task 1: Scaffold, site config and WhatsApp helpers

**Files:**
- Create: Astro project in project root (keep `docs/`), `astro.config.mjs`, `vitest.config.ts`, `.gitignore`
- Create: `src/config/site.ts`, `src/lib/phone.ts`, `src/lib/whatsapp.ts`, `src/lib/validate-config.ts`
- Test: `tests/unit/phone.test.ts`, `tests/unit/whatsapp.test.ts`, `tests/unit/validate-config.test.ts`

**Interfaces:**
- Produces:
  - `site: SiteConfig` from `src/config/site.ts` with `{ name: 'شبك حمام الرياض'; url: 'https://shabakhamam.online'; whatsappNumber: string | null; ga4Id: string | null; defaultWhatsAppMessage: string }` — `whatsappNumber` and `ga4Id` start as `null`.
  - `normalizeSaudiMobile(input: string): string` — returns `9665` + 8 digits; throws `Error` on anything else.
  - `buildWhatsAppUrl(number: string, message: string): string` — `https://wa.me/<normalized>?text=<encodeURIComponent(message)>`.
  - `whatsappHref(message: string): string` — uses `site.whatsappNumber`, falling back to `966500000000` only when null (dev).
  - `validateSiteConfig(cfg: SiteConfig, opts: { production: boolean }): string[]` — error messages; empty = OK. In production: errors if `whatsappNumber` null/invalid or `ga4Id` null.

- [ ] **Step 1:** `git init`, scaffold Astro minimal + TypeScript strict into the root without deleting `docs/`. Add Vitest and `npm test` script. Commit spec + scaffold: `chore: scaffold astro project`.
- [ ] **Step 2: Write failing tests**

```ts
// phone.test.ts
it.each(['0512345678','512345678','+966 51 234 5678','00966512345678','966-512-345-678'])
  ('normalizes %s', i => expect(normalizeSaudiMobile(i)).toBe('966512345678'));
it.each(['0412345678','05123','201012345678',''])('rejects %s', i => expect(() => normalizeSaudiMobile(i)).toThrow());

// whatsapp.test.ts
const msg = 'السلام عليكم، أبغى أستفسر عن شبك الحمام للبلكونة';
const url = buildWhatsAppUrl('0512345678', msg);
expect(url.startsWith('https://wa.me/966512345678?text=')).toBe(true);
expect(new URL(url).searchParams.get('text')).toBe(msg);
expect(url).not.toMatch(/[؀-ۿ ]/); // Arabic and spaces are percent-encoded

// validate-config.test.ts
expect(validateSiteConfig({...site, whatsappNumber: null}, {production: true}).length).toBeGreaterThan(0);
expect(validateSiteConfig({...site, whatsappNumber: '0512345678', ga4Id: 'G-TEST123'}, {production: true})).toEqual([]);
expect(validateSiteConfig({...site, whatsappNumber: null}, {production: false})).toEqual([]);
```

- [ ] **Step 3:** Run `npm test` → FAIL (modules missing).
- [ ] **Step 4:** Implement the four modules. Saudi mobile = `5` followed by 8 digits after stripping `+`, `00966`/`966`/leading `0`, spaces, dashes.
- [ ] **Step 5:** In `astro.config.mjs`: `site`, `trailingSlash: 'always'`, `output: 'static'`; call `validateSiteConfig(site, { production: process.env.CF_PAGES_BRANCH === 'main' })` and throw with the joined errors if non-empty.
- [ ] **Step 6:** `npm test` → PASS; `npm run build` → succeeds locally. Commit `feat: site config and whatsapp helpers`.

### Task 2: JSON‑LD builders

**Files:**
- Create: `src/lib/schema.ts`
- Test: `tests/unit/schema.test.ts`

**Interfaces:**
- Consumes: `site`, `normalizeSaudiMobile`.
- Produces (all return plain objects with `@context: 'https://schema.org'`):
  - `localBusinessSchema(opts: { images: string[]; facts: ConfirmedFacts }): object` — `@type: 'HomeAndConstructionBusiness'`, `@id: 'https://shabakhamam.online/#business'`, `name`, `url`, `telephone: '+9665…'`, `image`, `areaServed: { '@type': 'City', name: 'الرياض' }`. **No `address`.** Adds `openingHoursSpecification` / `priceRange` only when present in `facts`.
  - `serviceSchema(s: { name: string; description: string; url: string }): object` — `@type: 'Service'`, `provider: { '@id': '…/#business' }`, `areaServed` as above.
  - `faqSchema(items: { q: string; a: string }[]): object` — `FAQPage`.
  - `breadcrumbSchema(items: { name: string; url: string }[]): object`.
  - `type ConfirmedFacts = { openingHours?: string; priceRange?: string }`.

- [ ] **Step 1: Failing tests** — `localBusinessSchema({images:[], facts:{}})` has no `address`, no `priceRange`, no `openingHoursSpecification`, `name === 'شبك حمام الرياض'`, `areaServed.name === 'الرياض'`; with `facts.priceRange = '$$'` it includes it. `faqSchema` maps 2 items to 2 `Question` entities with `acceptedAnswer.text`. `breadcrumbSchema` positions are 1..n.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test` → PASS. Commit `feat: json-ld builders`.

### Task 3: Base layout, shared chrome, analytics

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `Footer.astro`, `WhatsAppButton.astro`, `FloatingWhatsApp.astro`, `src/scripts/analytics.ts`, `src/styles/global.css`, `public/og-default.jpg` (placeholder until Task 6)
- Create: temporary `src/pages/index.astro` using the layout (replaced in Task 5)
- Test: `tests/unit/analytics.test.ts`, `tests/build/dist.test.ts` (+ `npm run test:dist` = build then run dist tests)

**Interfaces:**
- Consumes: `site`, `whatsappHref`, schema builders.
- Produces:
  - `BaseLayout` props `{ title: string; description: string; path: string; ogImage?: string; schema?: object[] }`. Renders canonical `site.url + path`, OG/Twitter tags, `lang="ar" dir="rtl"`, JSON‑LD `<script type="application/ld+json">` for each schema object, Header, Footer, FloatingWhatsApp, GA4 only when `site.ga4Id` set.
  - `WhatsAppButton` props `{ message: string; service: string; position: 'hero'|'service'|'floating'|'footer'; label?: string }` → `<a href={whatsappHref(message)} data-wa data-service data-position rel="noopener">`.
  - `initWhatsAppTracking(doc: Document, win: { gtag?: Function }): void` — one delegated click listener on `[data-wa]`; calls `gtag('event','whatsapp_click',{ service, page: location.pathname, button_position })` if `gtag` exists.

- [ ] **Step 1: Failing unit tests (happy-dom):** clicking a `[data-wa]` link calls a stub `gtag` with exactly `('event','whatsapp_click',{service:'balcony',page:'/',button_position:'hero'})`; with `gtag` undefined, click does not throw; event `defaultPrevented` is `false` in both cases.
- [ ] **Step 2: Failing dist tests** (parse every `dist/**/*.html`): `html[lang=ar][dir=rtl]`; exactly one `h1`; non-empty `title` and `meta[name=description]`; `link[rel=canonical]` starts with `https://shabakhamam.online/` and ends with `/`; `og:title`, `og:image`, `og:locale=ar_SA` present; no `fonts.googleapis.com` anywhere; titles unique across pages; footer contains `شبك حمام الرياض`.
- [ ] **Step 3:** Run both → FAIL.
- [ ] **Step 4:** Implement. GA4: load `gtag.js` after `load` + idle (no render blocking). Font: self-hosted via `@fontsource`, Arabic subset, `font-display: swap`. Floating button bottom-left (RTL-friendly), must not cover the final CTA on 360px width.
- [ ] **Step 5:** Run → PASS. Open dev server at 360px and 1280px widths, confirm floating button and header look right. Commit `feat: base layout, whatsapp buttons, analytics`.

### Task 4: Facts sheet, service content and service pages

**Files:**
- Create: `docs/FACTS.md`, `src/content.config.ts` (or the version's equivalent), `src/content/services/balcony-pigeon-net.md`, `window-pigeon-net.md`, `roof-pigeon-spikes.md`
- Create: `src/config/areas.ts`, `src/components/ServiceAreas.astro`, `Faq.astro`, `ProcessSteps.astro`, `RelatedServices.astro`
- Create: `src/pages/[slug]/index.astro`
- Test: extend `tests/build/dist.test.ts`, `tests/unit/areas.test.ts`

**Interfaces:**
- Consumes: BaseLayout, WhatsAppButton, schema builders.
- Produces:
  - Collection `services` frontmatter: `{ slug: string; order: number; serviceKey: 'balcony'|'window'|'roof'; title: string; metaDescription: string; h1: string; cardTitle: string; cardSummary: string; whatsappMessage: string; faqs: { q: string; a: string }[]; photos: string[]; youtubeId?: string }`. Body = Arabic copy (intro, materials, steps).
  - `areas: { direction: 'شمال الرياض'|'جنوب الرياض'|'شرق الرياض'|'غرب الرياض'|'وسط الرياض'; districts: string[] }[]`.
  - `ServiceAreas`, `Faq` (props `items`), `ProcessSteps`, `RelatedServices` (props `currentSlug`).

- [ ] **Step 1 (human):** Write `docs/FACTS.md` with the questions from the spec (free inspection?, materials, install time, working days/hours, show prices?, warranty?) and ask the owner. Record answers marked `confirmed`. Do not write copy before this step returns; unanswered items are simply omitted.
- [ ] **Step 2: Failing tests:** `areas` has the 5 directions, each with ≥ 5 unique districts, no district duplicated across directions. Dist: the 3 service routes exist; each has `Service`, `FAQPage`, `BreadcrumbList` JSON‑LD; FAQ answers are inside `<details>`; every `a[data-wa]` on `/balcony-pigeon-net/` has `data-service="balcony"` and its decoded `text` contains `للبلكونة`; each service page links to the other two; text `مدينة الرياض` appears.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement. WhatsApp messages (my call, Saudi dialect):
  - home: `السلام عليكم، أبغى أستفسر عن طارد الحمام`
  - balcony: `السلام عليكم، أبغى أستفسر عن شبك الحمام للبلكونة`
  - window: `السلام عليكم، أبغى أستفسر عن شبك الحمام للشبابيك`
  - roof: `السلام عليكم، أبغى أستفسر عن سلك الشوك طارد الحمام للسطح`
  Titles pattern: `<service> بالرياض | شبك حمام الرياض`. Copy: helpful, specific, no unconfirmed claims, 3–6 FAQs per service. Photos/video sections render from frontmatter (wired fully in Task 6; empty arrays render nothing).
- [ ] **Step 5:** Run → PASS. Commit `feat: service pages and content`.

### Task 5: Home page

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/components/Hero.astro`, `ServiceCards.astro`, `FinalCta.astro`
- Test: extend `tests/build/dist.test.ts`

**Interfaces:**
- Consumes: services collection (sorted by `order`), ServiceAreas, Faq, ProcessSteps, WhatsAppButton, `localBusinessSchema`, `faqSchema`.

- [ ] **Step 1: Failing dist tests on `/`:** `h1` contains `طارد الحمام` and `الرياض`; has `HomeAndConstructionBusiness` + `FAQPage` JSON‑LD; first `a[data-wa]` in document order has `data-position="hero"`; links to all 3 service routes; section order: hero → work proof → service cards → process → areas → FAQ → final CTA (assert by `data-section` attributes in order).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement per the spec's home layout. Hero shows a real before/after photo slot (wired in Task 6).
- [ ] **Step 4:** Run → PASS. Check 360px width in browser. Commit `feat: home page`.

### Task 6: Photos, gallery and YouTube

**Files:**
- Create: `src/assets/photos/{balcony,window,roof,home}/` (owner's originals), `src/components/WorkGallery.astro`, `BeforeAfter.astro`, `YouTubeLite.astro`, `src/scripts/youtube-lite.ts`
- Modify: service frontmatter `photos`, Hero, home; replace `public/og-default.jpg` with a real photo; per-service OG image from its first photo
- Create: `docs/PHOTOS.md` (filename → alt text → known district or blank)
- Test: extend `tests/build/dist.test.ts`

**Interfaces:**
- Produces: `YouTubeLite` props `{ id: string; title: string }` — renders `<a href="https://www.youtube.com/watch?v=<id>">` with thumbnail `<img>` and play button; `youtube-lite.ts` swaps in `youtube-nocookie.com` iframe on click.

- [ ] **Step 1 (human):** Owner drops photos into the folders; fill `docs/PHOTOS.md`. A district goes in alt text only if the owner knows it. Owner uploads videos to a YouTube channel named `شبك حمام الرياض` and gives IDs.
- [ ] **Step 2: Failing dist tests:** every `img` has non-empty Arabic `alt`, `width`, `height`; content images are `.webp` (or `<picture>` with webp/avif source); all images except the first on the page have `loading="lazy"`; no `<iframe>` in any built HTML; each service page has ≥ 3 photos; `dist` contains no file > 25 MiB and no video files.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement with `astro:assets` (`<Picture>`/`<Image>`, responsive widths). Hero image is eager + `fetchpriority="high"`.
- [ ] **Step 5:** Run → PASS. Commit `feat: real photos and lite youtube`.

### Task 7: 404, robots, sitemap, headers, performance check

**Files:**
- Create: `src/pages/404.astro`, `public/robots.txt`, `public/_headers`
- Modify: `astro.config.mjs` (add `@astrojs/sitemap`, exclude 404)
- Test: extend `tests/build/dist.test.ts`

- [ ] **Step 1: Failing dist tests:** `dist/404.html` exists, has `meta[name=robots][content*=noindex]` and a WhatsApp link + links to home; `robots.txt` contains `Sitemap: https://shabakhamam.online/sitemap-index.xml`; sitemap lists exactly the 4 indexable URLs with trailing slashes and no 404; `_headers` sets long cache for `/_astro/*`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS. Run Lighthouse (mobile) on `npm run preview` for `/` and one service page: Performance ≥ 90, SEO = 100, Accessibility ≥ 95. Fix regressions. Commit `feat: 404, robots, sitemap, headers`.

### Task 8: Launch (owner + builder together)

**Files:**
- Create: `docs/LAUNCH.md` — the checklist below in Arabic, step by step with screenshots-level detail.
- Modify: `src/config/site.ts` (real `whatsappNumber`, `ga4Id`)

- [ ] **Step 1 (human):** Owner creates GitHub account if needed; builder creates a repo `shabakhamam` and pushes `main`. (No `gh` CLI on this machine — use the GitHub website or install `gh`.)
- [ ] **Step 2 (human):** Cloudflare → add site `shabakhamam.online` → copy the 2 nameservers → GoDaddy → DNS → Nameservers → change. Wait until Cloudflare shows Active.
- [ ] **Step 3 (human):** Cloudflare Pages → connect GitHub repo → framework Astro, build `npm run build`, output `dist`, env `NODE_VERSION=24`. Add custom domain `shabakhamam.online` and `www.shabakhamam.online`; redirect rule `www` → apex (301). SSL “Always use HTTPS” on.
- [ ] **Step 4 (human):** Owner creates GA4 property → web stream for `https://shabakhamam.online` → gives Measurement ID. Owner gives the Saudi WhatsApp number. Builder sets both in `site.ts`, pushes. Production build must now pass `validateSiteConfig`.
- [ ] **Step 5: Verify live:**
  - `curl -sI https://www.shabakhamam.online/` → `301` to `https://shabakhamam.online/`
  - `curl -s https://shabakhamam.online/ | grep -c "966500000000"` → `0`
  - `curl -s https://shabakhamam.online/robots.txt` shows the sitemap line
  - Click a WhatsApp button on a phone → opens chat with the right prefilled message; GA4 Realtime shows `whatsapp_click`. Mark `whatsapp_click` as a key event in GA4.
- [ ] **Step 6 (human):** Google Search Console → Domain property via Cloudflare DNS → submit `https://shabakhamam.online/sitemap-index.xml`. Bing Webmaster → import from GSC.
- [ ] **Step 7 (human, documented in LAUNCH.md):** WhatsApp Business on the relatives' number with name `شبك حمام الرياض`; owner links own phone as a linked device. Google Business Profile: name `شبك حمام الرياض`, category for pest/bird control, service area = الرياض, no address shown, same phone, website `https://shabakhamam.online/`, upload the same work photos.
- [ ] **Step 8:** Commit `docs: launch checklist` and push.

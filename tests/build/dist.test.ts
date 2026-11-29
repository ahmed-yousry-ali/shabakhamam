import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { parse } from 'node-html-parser';
import { site } from '../../src/config/site';

const DIST = join(process.cwd(), 'dist');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });
}

const files = htmlFiles(DIST);
const pages = files.map((f) => ({ file: f, raw: readFileSync(f, 'utf8'), root: parse(readFileSync(f, 'utf8')) }));

describe('dist html', () => {
  it('has at least one page', () => {
    expect(pages.length).toBeGreaterThan(0);
  });

  for (const { file, raw, root } of pages) {
    describe(file.replace(DIST, ''), () => {
      it('html has lang=ar dir=rtl', () => {
        const html = root.querySelector('html')!;
        expect(html.getAttribute('lang')).toBe('ar');
        expect(html.getAttribute('dir')).toBe('rtl');
      });
      it('has exactly one h1', () => {
        expect(root.querySelectorAll('h1').length).toBe(1);
      });
      it('has non-empty title and description', () => {
        expect(root.querySelector('title')?.text.trim()).toBeTruthy();
        expect(root.querySelector('meta[name="description"]')?.getAttribute('content')?.trim()).toBeTruthy();
      });
      it('has absolute canonical with trailing slash (noindex pages carry none)', () => {
        if (root.querySelector('meta[name="robots"]')?.getAttribute('content')?.includes('noindex')) {
          expect(root.querySelector('link[rel="canonical"]')).toBeNull();
          return;
        }
        const href = root.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
        expect(href.startsWith('https://shabakhamam.online/')).toBe(true);
        expect(href.endsWith('/')).toBe(true);
      });
      it('has open graph tags', () => {
        expect(root.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBeTruthy();
        expect(root.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBeTruthy();
        expect(root.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('ar_SA');
      });
      it('does not reference Google Fonts', () => {
        expect(raw).not.toContain('fonts.googleapis.com');
      });
      it('footer contains the business name', () => {
        expect(root.querySelector('footer')?.text).toContain('شبك حمام الرياض');
      });
    });
  }

  it('no built html references Google Fonts hosts', () => {
    for (const p of pages) {
      expect(p.raw).not.toContain('fonts.gstatic.com');
      expect(p.raw).not.toContain('fonts.googleapis.com');
    }
  });

  it('titles are unique across pages', () => {
    const titles = pages.map((p) => p.root.querySelector('title')?.text.trim());
    expect(new Set(titles).size).toBe(titles.length);
  });
});

const SERVICES = [
  { path: '/balcony-pigeon-net/', key: 'balcony', waWord: 'للبلكونة', others: ['/window-pigeon-net/', '/roof-pigeon-spikes/'] },
  { path: '/window-pigeon-net/', key: 'window', waWord: 'للشبابيك', others: ['/balcony-pigeon-net/', '/roof-pigeon-spikes/'] },
  { path: '/roof-pigeon-spikes/', key: 'roof', waWord: 'للسطح', others: ['/balcony-pigeon-net/', '/window-pigeon-net/'] },
];

function jsonLdTypes(root: ReturnType<typeof parse>): string[] {
  return root
    .querySelectorAll('script[type="application/ld+json"]')
    .map((s) => JSON.parse(s.text)['@type']);
}

for (const svc of SERVICES) {
  describe(`service page ${svc.path}`, () => {
    const page = pages.find((p) => p.file.replace(DIST, '').split(sep).join('/') === svc.path + 'index.html');

    it('exists', () => {
      expect(page).toBeTruthy();
    });
    it('has Service, FAQPage and BreadcrumbList JSON-LD', () => {
      const types = jsonLdTypes(page!.root);
      expect(types).toContain('Service');
      expect(types).toContain('FAQPage');
      expect(types).toContain('BreadcrumbList');
    });
    it('puts FAQ answers inside <details>', () => {
      expect(page!.root.querySelectorAll('details').length).toBeGreaterThanOrEqual(3);
    });
    it('every a[data-wa] has the service id and the service text', () => {
      const links = page!.root.querySelectorAll('a[data-wa]');
      expect(links.length).toBeGreaterThan(0);
      for (const a of links) {
        expect(a.getAttribute('data-service')).toBe(svc.key);
        const text = new URL(a.getAttribute('href')!).searchParams.get('text') ?? '';
        expect(text).toContain(svc.waWord);
      }
    });
    it('links to the other two services', () => {
      const hrefs = page!.root.querySelectorAll('a').map((a) => a.getAttribute('href'));
      for (const o of svc.others) expect(hrefs).toContain(o);
    });
    it('mentions مدينة الرياض', () => {
      expect(page!.root.text).toContain('مدينة الرياض');
    });
    it('has visible breadcrumbs', () => {
      expect(page!.root.querySelector('nav[aria-label="مسار التنقل"]')).toBeTruthy();
    });
  });
}

const ARTICLES = [
  { slug: 'pigeon-net-prices-riyadh', service: 'general' },
  { slug: 'pigeon-net-or-spikes', service: 'general' },
  { slug: 'pigeons-ac-unit', service: 'balcony' },
];
const SERVICE_PATHS = SERVICES.map((s) => s.path);

describe('blog index /blog/', () => {
  const page = pages.find((p) => p.file.replace(DIST, '').split(sep).join('/') === '/blog/index.html');

  it('exists with one h1 and a BreadcrumbList', () => {
    expect(page).toBeTruthy();
    expect(page!.root.querySelectorAll('h1').length).toBe(1);
    expect(jsonLdTypes(page!.root)).toContain('BreadcrumbList');
  });
  it('lists every article', () => {
    const hrefs = page!.root.querySelectorAll('a').map((a) => a.getAttribute('href'));
    for (const a of ARTICLES) expect(hrefs).toContain(`/blog/${a.slug}/`);
  });
  it('meta description is 120 to 170 chars', () => {
    const len = page!.root.querySelector('meta[name="description"]')!.getAttribute('content')!.trim().length;
    expect(len).toBeGreaterThanOrEqual(120);
    expect(len).toBeLessThanOrEqual(170);
  });
  it('footer links to the blog on every page', () => {
    for (const p of pages) {
      expect(p.root.querySelectorAll('footer a').map((a) => a.getAttribute('href')), p.file).toContain('/blog/');
    }
  });
});

for (const art of ARTICLES) {
  describe(`article /blog/${art.slug}/`, () => {
    const page = pages.find((p) => p.file.replace(DIST, '').split(sep).join('/') === `/blog/${art.slug}/index.html`);

    it('exists with exactly one h1', () => {
      expect(page).toBeTruthy();
      expect(page!.root.querySelectorAll('h1').length).toBe(1);
    });
    it('has BlogPosting and BreadcrumbList JSON-LD', () => {
      const types = jsonLdTypes(page!.root);
      expect(types).toContain('BlogPosting');
      expect(types).toContain('BreadcrumbList');
      expect(types).toContain('FAQPage');
    });
    it('BlogPosting points at its own canonical url and the business', () => {
      const post = page!.root
        .querySelectorAll('script[type="application/ld+json"]')
        .map((s) => JSON.parse(s.text))
        .find((j) => j['@type'] === 'BlogPosting');
      expect(post.mainEntityOfPage['@id']).toBe(`https://shabakhamam.online/blog/${art.slug}/`);
      expect(post.author['@id']).toBe('https://shabakhamam.online/#business');
      expect(post.publisher['@id']).toBe('https://shabakhamam.online/#business');
    });
    it('has visible breadcrumbs through the blog index', () => {
      const nav = page!.root.querySelector('nav[aria-label="مسار التنقل"]')!;
      expect(nav).toBeTruthy();
      expect(nav.querySelectorAll('a').map((a) => a.getAttribute('href'))).toEqual(['/', '/blog/']);
    });
    it('links to at least one service page', () => {
      const hrefs = page!.root.querySelectorAll('a').map((a) => a.getAttribute('href'));
      expect(SERVICE_PATHS.some((s) => hrefs.includes(s))).toBe(true);
    });
    it('has FAQ in <details>', () => {
      expect(page!.root.querySelectorAll('details').length).toBeGreaterThanOrEqual(4);
    });
    it('has 2+ in-content WhatsApp buttons plus floating and footer, all with the article service and message', () => {
      const links = page!.root.querySelectorAll('a[data-wa]');
      expect(links.filter((a) => a.getAttribute('data-position') === 'service').length).toBeGreaterThanOrEqual(2);
      expect(links.map((a) => a.getAttribute('data-position'))).toEqual(
        expect.arrayContaining(['service', 'floating', 'footer']),
      );
      const first = new URL(links[0].getAttribute('href')!).searchParams.get('text');
      for (const a of links) {
        expect(a.getAttribute('data-service')).toBe(art.service);
        const text = new URL(a.getAttribute('href')!).searchParams.get('text') ?? '';
        expect(text).toBe(first);
        expect(text).toContain('قريت مقالكم');
      }
    });
    it('body has no leftover CTA marker', () => {
      expect(page!.raw).not.toContain('[[CTA]]');
    });
    it('main has 700 to 1400 Arabic words', () => {
      const main = parse(page!.raw.match(/<main[\s\S]*<\/main>/)![0]);
      main.querySelectorAll('script, style').forEach((n) => n.remove());
      const words = main.text.split(/\s+/).filter((t) => /[؀-ۿ]/.test(t));
      expect(words.length).toBeGreaterThanOrEqual(700);
      expect(words.length).toBeLessThanOrEqual(1400);
    });
  });
}

describe('home page /', () => {
  const home = pages.find((p) => p.file.replace(DIST, '').split(sep).join('/') === '/index.html');

  it('exists', () => {
    expect(home).toBeTruthy();
  });
  it('has exactly one h1 and no iframe', () => {
    expect(home!.root.querySelectorAll('h1').length).toBe(1);
    expect(home!.root.querySelectorAll('iframe').length).toBe(0);
  });
  it('h1 contains the main keyword and the city', () => {
    const h1 = home!.root.querySelector('h1')!.text;
    expect(h1).toContain('طارد الحمام');
    expect(h1).toContain('الرياض');
  });
  it('has HomeAndConstructionBusiness and FAQPage JSON-LD', () => {
    const types = jsonLdTypes(home!.root);
    expect(types).toContain('HomeAndConstructionBusiness');
    expect(types).toContain('FAQPage');
  });
  it('first a[data-wa] in document order is the hero button', () => {
    const first = home!.root.querySelector('a[data-wa]')!;
    expect(first.getAttribute('data-position')).toBe('hero');
    expect(first.getAttribute('data-service')).toBe('general');
  });
  it('links to all three service pages', () => {
    const hrefs = home!.root.querySelectorAll('a').map((a) => a.getAttribute('href'));
    for (const s of SERVICES) expect(hrefs).toContain(s.path);
  });
  it('sections appear in the expected order', () => {
    const order = home!.root.querySelectorAll('[data-section]').map((s) => s.getAttribute('data-section'));
    expect(order).toEqual(['hero', 'work', 'services', 'process', 'areas', 'faq', 'cta']);
  });
  it('has the exact title', () => {
    expect(home!.root.querySelector('title')?.text.trim()).toBe('طارد الحمام بالرياض – شبك وسلك شوك | شبك حمام الرياض');
  });
  it('meta description is 120 to 170 chars', () => {
    const len = home!.root.querySelector('meta[name="description"]')!.getAttribute('content')!.trim().length;
    expect(len).toBeGreaterThanOrEqual(120);
    expect(len).toBeLessThanOrEqual(170);
  });
  it('meta descriptions are unique across pages', () => {
    const d = pages.map((p) => p.root.querySelector('meta[name="description"]')?.getAttribute('content')?.trim());
    expect(new Set(d).size).toBe(d.length);
  });
  it('main has 400 to 900 Arabic words', () => {
    const main = parse(home!.raw.match(/<main[\s\S]*<\/main>/)![0]);
    main.querySelectorAll('script, style').forEach((n) => n.remove());
    const words = main.text.split(/\s+/).filter((t) => /[؀-ۿ]/.test(t));
    expect(words.length).toBeGreaterThanOrEqual(400);
    expect(words.length).toBeLessThanOrEqual(900);
  });
  it('has 4 to 6 FAQ items', () => {
    const n = home!.root.querySelectorAll('details').length;
    expect(n).toBeGreaterThanOrEqual(4);
    expect(n).toBeLessThanOrEqual(6);
  });
});

describe('404 page', () => {
  const page = pages.find((p) => p.file === join(DIST, '404.html'));

  it('exists', () => {
    expect(page).toBeTruthy();
  });
  it('is marked noindex', () => {
    const robots = page!.root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
    expect(robots).toContain('noindex');
  });
  it('has the Arabic h1', () => {
    expect(page!.root.querySelector('h1')?.text.trim()).toBe('الصفحة غير موجودة');
  });
  it('has a general WhatsApp button in the service position', () => {
    const wa = page!.root.querySelector('a[data-wa]');
    expect(wa).toBeTruthy();
    expect(wa!.getAttribute('data-service')).toBe('general');
    expect(wa!.getAttribute('data-position')).toBe('service');
  });
  it('links to home and all three service pages', () => {
    const hrefs = page!.root.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/');
    for (const s of SERVICES) expect(hrefs).toContain(s.path);
  });
});

describe('robots.txt', () => {
  const robotsPath = join(DIST, 'robots.txt');

  it('exists and declares the sitemap index', () => {
    expect(existsSync(robotsPath)).toBe(true);
    expect(existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8') : '').toContain('Sitemap: https://shabakhamam.online/sitemap-index.xml');
  });
});

describe('sitemap', () => {
  const EXPECTED = [
    'https://shabakhamam.online/',
    'https://shabakhamam.online/balcony-pigeon-net/',
    'https://shabakhamam.online/window-pigeon-net/',
    'https://shabakhamam.online/roof-pigeon-spikes/',
    'https://shabakhamam.online/blog/',
    'https://shabakhamam.online/blog/pigeon-net-prices-riyadh/',
    'https://shabakhamam.online/blog/pigeon-net-or-spikes/',
    'https://shabakhamam.online/blog/pigeons-ac-unit/',
  ];
  const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

  it('sitemap-index.xml exists', () => {
    expect(existsSync(join(DIST, 'sitemap-index.xml'))).toBe(true);
  });
  it('lists exactly the 8 indexable URLs with trailing slashes and no 404', () => {
    const sitemapFiles = readdirSync(DIST).filter((n) => /^sitemap-\d+\.xml$/.test(n));
    expect(sitemapFiles.length).toBeGreaterThan(0);
    const urls = sitemapFiles.flatMap((n) => locs(readFileSync(join(DIST, n), 'utf8')));
    expect(urls.every((u) => !u.includes('404'))).toBe(true);
    expect(urls.every((u) => u.endsWith('/'))).toBe(true);
    expect([...urls].sort()).toEqual([...EXPECTED].sort());
  });
});

describe('_headers', () => {
  const read = () => (existsSync(join(DIST, '_headers')) ? readFileSync(join(DIST, '_headers'), 'utf8') : '');
  // Cloudflare Pages format: unindented path lines, indented "Name: value" lines.
  const block = (path: string) => {
    const lines = read().split(/\r?\n/);
    const start = lines.indexOf(path);
    if (start === -1) return '';
    const body: string[] = [];
    for (const l of lines.slice(start + 1)) {
      if (l.trim() === '') continue;
      if (!/^\s/.test(l)) break;
      body.push(l.trim());
    }
    return body.join('\n');
  };

  it('sets a one-year immutable cache for /_astro/*', () => {
    expect(block('/_astro/*')).toContain('Cache-Control: public, max-age=31536000, immutable');
  });
  it('sets nosniff and strict-origin-when-cross-origin for /*', () => {
    const b = block('/*');
    expect(b).toContain('X-Content-Type-Options: nosniff');
    expect(b).toContain('Referrer-Policy: strict-origin-when-cross-origin');
  });
  it('noindexes the pages.dev hosts (production and previews), never the real domain', () => {
    expect(block('https://:project.pages.dev/*')).toBe('X-Robots-Tag: noindex');
    expect(block('https://:version.:project.pages.dev/*')).toBe('X-Robots-Tag: noindex');
    expect(block('/*')).not.toContain('X-Robots-Tag');
  });
});

describe('images, video and favicon', () => {
  const isHome = (f: string) => f.replace(DIST, '').split(sep).join('/') === '/index.html';
  const arabic = /[؀-ۿ]/;

  for (const { file, root } of pages) {
    describe(file.replace(DIST, ''), () => {
      const imgs = root.querySelectorAll('img');
      it('every img has Arabic alt, width and height', () => {
        for (const img of imgs) {
          expect(arabic.test(img.getAttribute('alt') ?? '')).toBe(true);
          expect(Number(img.getAttribute('width'))).toBeGreaterThan(0);
          expect(Number(img.getAttribute('height'))).toBeGreaterThan(0);
        }
      });
      it('content images are webp or avif', () => {
        for (const img of imgs) {
          const srcs = [
            img.getAttribute('src') ?? '',
            ...(img.getAttribute('srcset') ?? '').split(',').map((s) => s.trim().split(/\s+/)[0]),
          ];
          for (const s of srcs.filter((x) => x && !x.startsWith('https://i.ytimg.com/'))) expect(s).toMatch(/\.(webp|avif)(\?|$)/);
        }
      });
      it('all images except the first are loading=lazy', () => {
        for (const img of imgs.slice(1)) expect(img.getAttribute('loading')).toBe('lazy');
      });
      it('has no iframe', () => {
        expect(root.querySelectorAll('iframe').length).toBe(0);
      });
      it('links the svg favicon', () => {
        const l = root.querySelector('link[rel="icon"]');
        expect(l?.getAttribute('href')).toBe('/favicon.svg');
        expect(l?.getAttribute('type')).toBe('image/svg+xml');
      });
    });
  }

  for (const svc of SERVICES) {
    it(`${svc.path} has at least 3 images`, () => {
      const page = pages.find((p) => p.file.replace(DIST, '').split(sep).join('/') === svc.path + 'index.html')!;
      expect(page.root.querySelectorAll('img').length).toBeGreaterThanOrEqual(3);
    });
  }

  it('home hero image is eager with fetchpriority=high and a srcset', () => {
    const home = pages.find((p) => isHome(p.file))!;
    const img = home.root.querySelector('[data-section="hero"] img')!;
    expect(img).toBeTruthy();
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
    expect(img.getAttribute('srcset')).toBeTruthy();
  });

  it('while photosAreReal is false, home work section has no img and schema has no image', () => {
    expect(site.photosAreReal).toBe(false);
    const home = pages.find((p) => isHome(p.file))!;
    expect(home.root.querySelectorAll('[data-section=work] img').length).toBe(0);
    const biz = home.root
      .querySelectorAll('script[type="application/ld+json"]')
      .map((s) => JSON.parse(s.text))
      .find((j) => j['@type'] === 'HomeAndConstructionBusiness');
    expect(biz.image).toBeUndefined();
  });

  it('og:image is an absolute raster url that exists in dist', () => {
    for (const { root } of pages) {
      const u = root.querySelector('meta[property="og:image"]')!.getAttribute('content')!;
      expect(u.startsWith('https://shabakhamam.online/')).toBe(true);
      expect(u).toMatch(/\.(jpg|png)$/);
      expect(existsSync(join(DIST, new URL(u).pathname))).toBe(true);
    }
  });

  it('dist has no file over 25 MiB and no video files', () => {
    const all = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        return statSync(p).isDirectory() ? all(p) : [p];
      });
    for (const f of all(DIST)) {
      expect(statSync(f).size).toBeLessThanOrEqual(25 * 1024 * 1024);
      expect(f).not.toMatch(/\.(mp4|mov|webm|avi|mkv|m4v)$/i);
    }
  });
});

describe('forbidden copy', () => {
  const FORBIDDEN = ['ابعت', 'ينفع', 'سنوات خبرة'];
  it('no built html (visible text or JSON-LD) contains dialect or unconfirmed claims', () => {
    for (const p of pages) {
      for (const w of FORBIDDEN) expect(p.raw, `${p.file} contains "${w}"`).not.toContain(w);
    }
  });
});

describe('phone number rendering', () => {
  it('while whatsappNumber is null, no tel: link exists on any page', () => {
    expect(site.whatsappNumber).toBeNull();
    for (const p of pages) {
      expect(p.root.querySelectorAll('a[href^="tel:"]').length, p.file).toBe(0);
    }
  });
});

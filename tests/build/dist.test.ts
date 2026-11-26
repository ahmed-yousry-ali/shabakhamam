import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';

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
      it('has absolute canonical with trailing slash', () => {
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

  it('titles are unique across pages', () => {
    const titles = pages.map((p) => p.root.querySelector('title')?.text.trim());
    expect(new Set(titles).size).toBe(titles.length);
  });
});

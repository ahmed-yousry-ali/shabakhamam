import { site } from '../../src/config/site';
import { describe, it, expect } from 'vitest';
import { buildWhatsAppUrl, whatsappHref } from '../../src/lib/whatsapp';

describe('buildWhatsAppUrl', () => {
  it('builds an encoded wa.me link', () => {
    const msg = 'السلام عليكم، أبغى أستفسر عن شبك الحمام للبلكونة';
    const url = buildWhatsAppUrl('0512345678', msg);
    expect(url.startsWith('https://wa.me/966512345678?text=')).toBe(true);
    expect(new URL(url).searchParams.get('text')).toBe(msg);
    expect(url).not.toMatch(/[؀-ۿ ]/); // Arabic and spaces are percent-encoded
  });
});

describe('whatsappHref', () => {
  it('uses the interim international number when the Saudi number is unset', () => {
    const url = whatsappHref('hi', { ...site, whatsappNumber: null, temporaryWhatsAppNumber: '+20 120 168 1239' });
    expect(url).toBe('https://wa.me/201201681239?text=hi');
  });
  it('prefers the Saudi number over the interim one', () => {
    const url = whatsappHref('hi', { ...site, whatsappNumber: '0512345678', temporaryWhatsAppNumber: '201201681239' });
    expect(url).toBe('https://wa.me/966512345678?text=hi');
  });
});

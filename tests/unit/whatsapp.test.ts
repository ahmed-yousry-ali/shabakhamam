import { describe, it, expect } from 'vitest';
import { buildWhatsAppUrl } from '../../src/lib/whatsapp';

describe('buildWhatsAppUrl', () => {
  it('builds an encoded wa.me link', () => {
    const msg = 'السلام عليكم، أبغى أستفسر عن شبك الحمام للبلكونة';
    const url = buildWhatsAppUrl('0512345678', msg);
    expect(url.startsWith('https://wa.me/966512345678?text=')).toBe(true);
    expect(new URL(url).searchParams.get('text')).toBe(msg);
    expect(url).not.toMatch(/[؀-ۿ ]/); // Arabic and spaces are percent-encoded
  });
});

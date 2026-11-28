import { describe, it, expect } from 'vitest';
import { site } from '../../src/config/site';
import { validateSiteConfig } from '../../src/lib/validate-config';

describe('validateSiteConfig', () => {
  it('production requires a WhatsApp number', () => {
    expect(
      validateSiteConfig({ ...site, whatsappNumber: null, temporaryWhatsAppNumber: null }, { production: true }).length,
    ).toBeGreaterThan(0);
  });

  it('production requires a GA4 id', () => {
    expect(
      validateSiteConfig({ ...site, whatsappNumber: '0512345678', ga4Id: null }, { production: true })
        .length,
    ).toBeGreaterThan(0);
  });

  it('production passes with a valid number and GA4 id', () => {
    expect(
      validateSiteConfig(
        { ...site, whatsappNumber: '0512345678', ga4Id: 'G-TEST123' },
        { production: true },
      ),
    ).toEqual([]);
  });

  it('non-production allows null values', () => {
    expect(validateSiteConfig({ ...site, whatsappNumber: null }, { production: false })).toEqual([]);
  });
});

describe('validateSiteConfig ga4Id format', () => {
  for (const bad of ['', 'TODO', 'g-abc123', 'UA-123']) {
    it(`production rejects ga4Id "${bad}"`, () => {
      expect(
        validateSiteConfig({ ...site, whatsappNumber: '0512345678', ga4Id: bad }, { production: true })
          .length,
      ).toBeGreaterThan(0);
    });
  }
});

describe('validateSiteConfig number checks outside production', () => {
  it('requireNumber rejects null without requiring GA4', () => {
    const e = validateSiteConfig({ ...site, whatsappNumber: null, temporaryWhatsAppNumber: null }, { production: false, requireNumber: true });
    expect(e.length).toBe(1);
  });
  it('requireNumber passes with a real number and no GA4', () => {
    expect(
      validateSiteConfig({ ...site, whatsappNumber: '0512345678', ga4Id: null }, { production: false, requireNumber: true }),
    ).toEqual([]);
  });
  for (const ph of ['966500000000', '0500000000', '+966 50 000 0000']) {
    it(`rejects the placeholder number "${ph}"`, () => {
      expect(
        validateSiteConfig({ ...site, whatsappNumber: ph, ga4Id: 'G-TEST123' }, { production: true }).length,
      ).toBeGreaterThan(0);
    });
  }

  it('accepts a valid interim international number when the Saudi number is unset', () => {
    expect(
      validateSiteConfig(
        { ...site, whatsappNumber: null, temporaryWhatsAppNumber: '+20 120 168 1239', ga4Id: 'G-TEST123' },
        { production: true },
      ),
    ).toEqual([]);
  });
  it('rejects an invalid interim number', () => {
    expect(
      validateSiteConfig({ ...site, whatsappNumber: null, temporaryWhatsAppNumber: '123' }, { production: false, requireNumber: true }).length,
    ).toBeGreaterThan(0);
  });
});

import { describe, it, expect } from 'vitest';
import { site } from '../../src/config/site';
import { validateSiteConfig } from '../../src/lib/validate-config';

describe('validateSiteConfig', () => {
  it('production requires a WhatsApp number', () => {
    expect(
      validateSiteConfig({ ...site, whatsappNumber: null }, { production: true }).length,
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

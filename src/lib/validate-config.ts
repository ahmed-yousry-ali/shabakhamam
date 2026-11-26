import type { SiteConfig } from '../config/site';
import { normalizeSaudiMobile } from './phone';

/** GA4 measurement ids look like `G-XXXXXXXXXX`. */
export function isValidGa4Id(id: string | null | undefined): id is string {
  return typeof id === 'string' && /^G-[A-Z0-9]+$/.test(id);
}

/**
 * Returns human-readable config errors. An empty array means the config is OK.
 * In production, a WhatsApp number and a GA4 id are required.
 */
export function validateSiteConfig(
  cfg: SiteConfig,
  opts: { production: boolean },
): string[] {
  const errors: string[] = [];

  if (opts.production) {
    if (cfg.whatsappNumber === null) {
      errors.push('site.whatsappNumber is required for production builds');
    } else {
      try {
        normalizeSaudiMobile(cfg.whatsappNumber);
      } catch {
        errors.push(`site.whatsappNumber is not a valid Saudi mobile number: "${cfg.whatsappNumber}"`);
      }
    }

    if (!isValidGa4Id(cfg.ga4Id)) {
      errors.push('site.ga4Id must be a valid GA4 measurement id (G-XXXXXXXX) for production builds');
    }
  }

  return errors;
}

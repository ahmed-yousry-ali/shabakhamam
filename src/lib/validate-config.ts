import type { SiteConfig } from '../config/site';
import { normalizeSaudiMobile } from './phone';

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

    if (cfg.ga4Id === null) {
      errors.push('site.ga4Id is required for production builds');
    }
  }

  return errors;
}

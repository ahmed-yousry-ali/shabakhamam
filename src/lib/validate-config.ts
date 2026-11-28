import type { SiteConfig } from '../config/site';
import { normalizeInternational, normalizeSaudiMobile, PLACEHOLDER_NUMBER } from './phone';

/** GA4 measurement ids look like `G-XXXXXXXXXX`. */
export function isValidGa4Id(id: string | null | undefined): id is string {
  return typeof id === 'string' && /^G-[A-Z0-9]+$/.test(id);
}

/**
 * Returns human-readable config errors. An empty array means the config is OK.
 * In production, a WhatsApp number and a GA4 id are required.
 * `requireNumber` demands a real (non-placeholder) number without requiring GA4,
 * used for every build that is not explicitly allowed to use the placeholder.
 */
export function validateSiteConfig(
  cfg: SiteConfig,
  opts: { production: boolean; requireNumber?: boolean },
): string[] {
  const errors: string[] = [];

  if (opts.production || opts.requireNumber) {
    if (cfg.whatsappNumber === null && cfg.temporaryWhatsAppNumber !== null) {
      try {
        normalizeInternational(cfg.temporaryWhatsAppNumber);
      } catch {
        errors.push(`site.temporaryWhatsAppNumber is not a valid international number: "${cfg.temporaryWhatsAppNumber}"`);
      }
    } else if (cfg.whatsappNumber === null) {
      errors.push('site.whatsappNumber is required for production builds');
    } else {
      try {
        if (normalizeSaudiMobile(cfg.whatsappNumber) === PLACEHOLDER_NUMBER) {
          errors.push('site.whatsappNumber is the placeholder number; set the real WhatsApp number');
        }
      } catch {
        errors.push(`site.whatsappNumber is not a valid Saudi mobile number: "${cfg.whatsappNumber}"`);
      }
    }

  }

  if (opts.production && !isValidGa4Id(cfg.ga4Id)) {
    errors.push('site.ga4Id must be a valid GA4 measurement id (G-XXXXXXXX) for production builds');
  }

  return errors;
}

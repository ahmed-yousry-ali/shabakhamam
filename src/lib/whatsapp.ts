import { site } from '../config/site';
import { normalizeInternational, normalizeSaudiMobile, PLACEHOLDER_NUMBER } from './phone';

/** Dev-only placeholder used when no WhatsApp number is configured. */
const DEV_FALLBACK_NUMBER = PLACEHOLDER_NUMBER;

/** Builds a `https://wa.me/<number>?text=<message>` link with the message percent-encoded. */
export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${normalizeSaudiMobile(number)}?text=${encodeURIComponent(message)}`;
}

/**
 * WhatsApp link for the configured site number: the Saudi number, else the interim
 * international number, else a dev placeholder.
 */
export function whatsappHref(message: string, cfg = site): string {
  if (cfg.whatsappNumber === null && cfg.temporaryWhatsAppNumber !== null) {
    return `https://wa.me/${normalizeInternational(cfg.temporaryWhatsAppNumber)}?text=${encodeURIComponent(message)}`;
  }
  return buildWhatsAppUrl(cfg.whatsappNumber ?? DEV_FALLBACK_NUMBER, message);
}

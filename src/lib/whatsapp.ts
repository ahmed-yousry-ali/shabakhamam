import { site } from '../config/site';
import { normalizeSaudiMobile, PLACEHOLDER_NUMBER } from './phone';

/** Dev-only placeholder used when no WhatsApp number is configured. */
const DEV_FALLBACK_NUMBER = PLACEHOLDER_NUMBER;

/** Builds a `https://wa.me/<number>?text=<message>` link with the message percent-encoded. */
export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${normalizeSaudiMobile(number)}?text=${encodeURIComponent(message)}`;
}

/** WhatsApp link for the configured site number (falls back to a dev placeholder when unset). */
export function whatsappHref(message: string): string {
  return buildWhatsAppUrl(site.whatsappNumber ?? DEV_FALLBACK_NUMBER, message);
}

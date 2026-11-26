import { site } from '../config/site';
import { normalizeSaudiMobile } from './phone';

/** Dev-only placeholder used when no WhatsApp number is configured. */
const DEV_FALLBACK_NUMBER = '966500000000';

/** Builds a `https://wa.me/<number>?text=<message>` link with the message percent-encoded. */
export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${normalizeSaudiMobile(number)}?text=${encodeURIComponent(message)}`;
}

/** WhatsApp link for the configured site number (falls back to a dev placeholder when unset). */
export function whatsappHref(message: string): string {
  return buildWhatsAppUrl(site.whatsappNumber ?? DEV_FALLBACK_NUMBER, message);
}

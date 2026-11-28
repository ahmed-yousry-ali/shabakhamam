export interface SiteConfig {
  name: 'شبك حمام الرياض';
  url: 'https://shabakhamam.online';
  /** Saudi mobile number (any accepted format). Must be set before production deploy. */
  whatsappNumber: string | null;
  /**
   * Interim non-Saudi WhatsApp number (international digits, e.g. 2012...), used ONLY for wa.me links
   * until the Saudi number exists. Never shown on the page and never put in the schema.
   * Set back to null once `whatsappNumber` is set.
   */
  temporaryWhatsAppNumber: string | null;
  /** GA4 measurement id, e.g. G-XXXXXXX. Must be set before production deploy. */
  ga4Id: string | null;
  defaultWhatsAppMessage: string;
  /** false while the site shows illustrations; set true after real photos are added (see docs/PHOTOS.md). */
  photosAreReal: boolean;
}

export const site: SiteConfig = {
  name: 'شبك حمام الرياض',
  url: 'https://shabakhamam.online',
  whatsappNumber: null,
  temporaryWhatsAppNumber: '201201681239',
  ga4Id: null,
  defaultWhatsAppMessage: 'السلام عليكم، أبغى أستفسر عن طارد الحمام',
  photosAreReal: false,
};

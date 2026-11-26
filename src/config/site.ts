export interface SiteConfig {
  name: 'شبك حمام الرياض';
  url: 'https://shabakhamam.online';
  /** Saudi mobile number (any accepted format). Must be set before production deploy. */
  whatsappNumber: string | null;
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
  ga4Id: null,
  defaultWhatsAppMessage: 'السلام عليكم، أبغى أستفسر عن طارد الحمام',
  photosAreReal: false,
};

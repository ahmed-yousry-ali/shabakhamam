import { site, type SiteConfig } from '../config/site';
import { normalizeSaudiMobile } from './phone';

export type OpeningHours = { days: string[]; opens: string; closes: string };
export type ConfirmedFacts = { openingHours?: OpeningHours; priceRange?: string };

const CONTEXT = 'https://schema.org';
const AREA_SERVED = { '@type': 'City', name: 'الرياض' };

/** Shared entity id so LocalBusiness and Service reference the same node. */
export function businessId(cfg: SiteConfig = site): string {
  return `${cfg.url}/#business`;
}

export function localBusinessSchema(
  opts: { images: string[]; facts: ConfirmedFacts },
  cfg: SiteConfig = site,
): object {
  const schema: Record<string, unknown> = {
    '@context': CONTEXT,
    '@type': 'HomeAndConstructionBusiness',
    '@id': businessId(cfg),
    name: cfg.name,
    url: cfg.url,
  };

  if (cfg.whatsappNumber !== null) {
    schema.telephone = '+' + normalizeSaudiMobile(cfg.whatsappNumber);
  }

  if (opts.images.length > 0) {
    schema.image = opts.images;
  }

  schema.areaServed = AREA_SERVED;

  if (opts.facts.openingHours) {
    const { days, opens, closes } = opts.facts.openingHours;
    schema.openingHoursSpecification = {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days,
      opens,
      closes,
    };
  }

  if (opts.facts.priceRange) {
    schema.priceRange = opts.facts.priceRange;
  }

  return schema;
}

export function serviceSchema(
  s: { name: string; description: string; url: string },
  cfg: SiteConfig = site,
): object {
  return {
    '@context': CONTEXT,
    '@type': 'Service',
    name: s.name,
    description: s.description,
    url: s.url,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': businessId(cfg),
      name: cfg.name,
      url: cfg.url,
    },
    areaServed: AREA_SERVED,
  };
}

export function faqSchema(items: { q: string; a: string }[]): object {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]): object {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function articleSchema(
  a: { headline: string; description: string; url: string; datePublished: string; dateModified?: string },
  cfg: SiteConfig = site,
): object {
  const publisher = {
    '@type': 'HomeAndConstructionBusiness',
    '@id': businessId(cfg),
    name: cfg.name,
    url: cfg.url,
  };
  return {
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    headline: a.headline,
    description: a.description,
    inLanguage: 'ar',
    datePublished: a.datePublished,
    dateModified: a.dateModified ?? a.datePublished,
    mainEntityOfPage: { '@type': 'WebPage', '@id': a.url },
    author: publisher,
    publisher,
  };
}

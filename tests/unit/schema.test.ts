import { describe, it, expect } from 'vitest';
import {
  localBusinessSchema,
  serviceSchema,
  faqSchema,
  breadcrumbSchema,
  articleSchema,
} from '../../src/lib/schema';
import { site, type SiteConfig } from '../../src/config/site';
import { confirmedFacts } from '../../src/config/facts';

const BUSINESS_ID = 'https://shabakhamam.online/#business';

describe('localBusinessSchema', () => {
  it('has the core fields and no address', () => {
    const s = localBusinessSchema({ images: [], facts: {} }) as any;
    expect(s['@context']).toBe('https://schema.org');
    expect(s['@type']).toBe('HomeAndConstructionBusiness');
    expect(s['@id']).toBe(BUSINESS_ID);
    expect(s.name).toBe('شبك حمام الرياض');
    expect(s.url).toBe('https://shabakhamam.online');
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'الرياض' });
    expect(s).not.toHaveProperty('address');
  });

  it('omits priceRange and openingHoursSpecification when facts are absent', () => {
    const s = localBusinessSchema({ images: [], facts: {} }) as any;
    expect(s).not.toHaveProperty('priceRange');
    expect(s).not.toHaveProperty('openingHoursSpecification');
  });

  it('includes priceRange when facts provide it', () => {
    const s = localBusinessSchema({ images: [], facts: { priceRange: '15–700 ريال' } }) as any;
    expect(s.priceRange).toBe('15–700 ريال');
  });

  it('emits structured openingHoursSpecification when facts provide hours', () => {
    const s = localBusinessSchema({
      images: [],
      facts: confirmedFacts,
    }) as any;
    expect(s.openingHoursSpecification).toEqual({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      opens: '08:00',
      closes: '20:00',
    });
    expect(s.priceRange).toBe('15–700 ريال');
  });

  it('omits telephone when site.whatsappNumber is null (repo default)', () => {
    expect(site.whatsappNumber).toBeNull();
    const s = localBusinessSchema({ images: [], facts: {} }) as any;
    expect(s).not.toHaveProperty('telephone');
  });

  it('emits telephone in +9665 form when whatsappNumber is set', () => {
    const cfg: SiteConfig = { ...site, whatsappNumber: '0512 345 678' };
    const s = localBusinessSchema({ images: [], facts: {} }, cfg) as any;
    expect(s.telephone).toBe('+966512345678');
  });
});

describe('serviceSchema', () => {
  it('references the business by @id and uses the Riyadh area', () => {
    const s = serviceSchema({
      name: 'تركيب شبك الحمام',
      description: 'تركيب شبك لطرد الحمام',
      url: 'https://shabakhamam.online/services/shabak',
    }) as any;
    expect(s['@context']).toBe('https://schema.org');
    expect(s['@type']).toBe('Service');
    expect(s.name).toBe('تركيب شبك الحمام');
    expect(s.description).toBe('تركيب شبك لطرد الحمام');
    expect(s.url).toBe('https://shabakhamam.online/services/shabak');
    expect(s.provider).toEqual({
      '@type': 'HomeAndConstructionBusiness',
      '@id': BUSINESS_ID,
      name: 'شبك حمام الرياض',
      url: 'https://shabakhamam.online',
    });
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'الرياض' });
  });
});

describe('entity linking with config override', () => {
  it('Service provider @id matches LocalBusiness @id for an overridden url', () => {
    const cfg: SiteConfig = { ...site, url: 'https://staging.example.test' };
    const business = localBusinessSchema({ images: [], facts: {} }, cfg) as any;
    const service = serviceSchema(
      {
        name: 'خدمة',
        description: 'وصف',
        url: 'https://staging.example.test/services/x',
      },
      cfg,
    ) as any;
    expect(business['@id']).toBe('https://staging.example.test/#business');
    expect(service.provider['@id']).toBe(business['@id']);
  });
});

describe('faqSchema', () => {
  it('maps each item to a Question with an acceptedAnswer', () => {
    const s = faqSchema([
      { q: 'سؤال أول؟', a: 'جواب أول' },
      { q: 'سؤال ثاني؟', a: 'جواب ثاني' },
    ]) as any;
    expect(s['@context']).toBe('https://schema.org');
    expect(s['@type']).toBe('FAQPage');
    expect(s.mainEntity).toHaveLength(2);
    expect(s.mainEntity[0]).toEqual({
      '@type': 'Question',
      name: 'سؤال أول؟',
      acceptedAnswer: { '@type': 'Answer', text: 'جواب أول' },
    });
    expect(s.mainEntity[1].acceptedAnswer.text).toBe('جواب ثاني');
  });
});

describe('breadcrumbSchema', () => {
  it('builds a BreadcrumbList with 1-based positions', () => {
    const s = breadcrumbSchema([
      { name: 'الرئيسية', url: 'https://shabakhamam.online/' },
      { name: 'الخدمات', url: 'https://shabakhamam.online/services' },
      { name: 'الشبك', url: 'https://shabakhamam.online/services/shabak' },
    ]) as any;
    expect(s['@context']).toBe('https://schema.org');
    expect(s['@type']).toBe('BreadcrumbList');
    expect(s.itemListElement.map((i: any) => i.position)).toEqual([1, 2, 3]);
    expect(s.itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: 'الرئيسية',
      item: 'https://shabakhamam.online/',
    });
  });
});

describe('articleSchema', () => {
  const a = {
    headline: 'عنوان المقال',
    description: 'وصف المقال',
    url: 'https://shabakhamam.online/blog/x/',
    datePublished: '2026-11-27',
  };

  it('builds a BlogPosting in Arabic with the business as author and publisher', () => {
    const s = articleSchema(a) as any;
    expect(s['@context']).toBe('https://schema.org');
    expect(s['@type']).toBe('BlogPosting');
    expect(s.headline).toBe('عنوان المقال');
    expect(s.description).toBe('وصف المقال');
    expect(s.inLanguage).toBe('ar');
    expect(s.mainEntityOfPage).toEqual({ '@type': 'WebPage', '@id': a.url });
    for (const who of [s.author, s.publisher]) {
      expect(who['@id']).toBe(BUSINESS_ID);
      expect(who.name).toBe('شبك حمام الرياض');
      expect(who.url).toBe('https://shabakhamam.online');
    }
  });

  it('defaults dateModified to datePublished and honours an explicit one', () => {
    expect((articleSchema(a) as any).dateModified).toBe('2026-11-27');
    expect((articleSchema({ ...a, dateModified: '2026-12-01' }) as any).dateModified).toBe('2026-12-01');
    expect((articleSchema(a) as any).datePublished).toBe('2026-11-27');
  });
});

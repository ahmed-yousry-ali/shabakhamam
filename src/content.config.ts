import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      order: z.number(),
      serviceKey: z.enum(['balcony', 'window', 'roof']),
      title: z.string(),
      metaDescription: z.string(),
      h1: z.string(),
      cardTitle: z.string(),
      cardSummary: z.string(),
      whatsappMessage: z.string(),
      faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(3).max(6),
      photos: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      youtubeId: z
        .string()
        .regex(/^[A-Za-z0-9_-]{11}$/, 'youtubeId must be the 11-character video id, not a URL')
        .optional(),
    }),
});

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    metaDescription: z.string().min(120).max(170),
    h1: z.string(),
    excerpt: z.string(),
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date().optional(),
    service: z.enum(['general', 'balcony', 'window', 'roof']),
    whatsappMessage: z.string(),
    relatedServices: z.array(z.string()).min(1),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(4).max(8),
  }),
});

export const collections = { services, articles };

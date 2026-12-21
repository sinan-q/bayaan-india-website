import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per portfolio project. Images live in src/assets/work/<slug>/
// and are picked up automatically in file-name order (01.webp is the cover by default).
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    client: z.string(),
    sector: z.string(),
    location: z.string().optional(),
    services: z.array(z.string()), // service slugs from src/data/services.ts
    discipline: z.enum(['Branding', 'Packaging', 'Real Estate', 'Video', 'Social & Photo']),
    summary: z.string(),
    featured: z.boolean().default(false), // featured = full project story + home page
    order: z.number().default(99),
    cover: z.number().default(1), // which image is the cover
    tone: z.enum(['dark', 'light']).default('dark'), // card text colour over the cover
    videos: z.array(z.object({ src: z.string(), label: z.string(), poster: z.string().optional() })).default([]),
    // Short silent loop shown on the portfolio card when the project has no cover image (made by npm run assets).
    preview: z.object({ src: z.string(), poster: z.string() }).optional(),
    links: z.array(z.object({ href: z.string(), label: z.string() })).default([]),
    deliverables: z.array(z.string()).default([]),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    permission: z.boolean().default(false), // TODO: set true once the client agrees to be shown
  }),
});

export const collections = { work };

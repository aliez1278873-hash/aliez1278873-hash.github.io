import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = z.object({
  title: z.string(),
  repo: z.url(),
  cover: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  category: z.enum(['project', 'article', 'note']),
  topics: z.array(z.string()).min(1),
  related: z.array(z.string()).default([]),
  order: z.number().int().default(50),
  draft: z.boolean().default(false),
});

export const collections = {
  zh: defineCollection({ loader: glob({ base: './src/content/zh', pattern: '**/*.{md,mdx}' }), schema }),
  en: defineCollection({ loader: glob({ base: './src/content/en', pattern: '**/*.{md,mdx}' }), schema }),
};

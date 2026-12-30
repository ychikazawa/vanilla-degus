import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const releases = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/releases',
    // Keep file identities separate when translations share a public slug.
    generateId: ({ entry }) => entry,
  }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cover: z.object({
      src: z.string().regex(/^\/(?!\/)/),
      alt: z.string().min(1),
    }).optional(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    version: z.string().min(1),
    minecraftVersions: z.array(z.string().min(1)).min(1),
    loaders: z.array(z.enum(['Fabric', 'Forge', 'NeoForge'])).min(1),
    breaking: z.boolean().default(false),
    draft: z.boolean().default(true),
    lang: z.enum(['en', 'ja']),
    translationKey: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  }).refine((data) => !data.updatedAt || data.updatedAt >= data.publishedAt, {
    message: 'updatedAt must not be before publishedAt',
    path: ['updatedAt'],
  }),
});

export const collections = { releases };

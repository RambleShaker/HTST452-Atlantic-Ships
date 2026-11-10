import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const key = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const citation = z.object({
  id: key,
  reference: text,
  locator: text.optional(),
  url: z.url({ protocol: /^https?$/ }).optional(),
});

const figure = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('placeholder'),
    caption: text,
  }),
  z.object({
    kind: z.literal('historical'),
    image: z.string().regex(/^\/images\/[a-zA-Z0-9][a-zA-Z0-9._/-]*\.(avif|webp|jpe?g|png)$/),
    alt: text,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    caption: text,
    credit: text,
    rights: text,
    sourceId: key,
  }),
]);

const chapter = z.object({
  anchor: key,
  order: z.number().int().positive(),
  title: text,
  summary: text,
  status: z.enum(['placeholder', 'researched']),
  figure: figure.optional(),
  layout: z.enum(['inline', 'sticky']).default('inline'),
  citations: z.array(citation).default([]),
}).superRefine(({ status, citations, figure }, ctx) => {
  const ids = new Set<string>();
  citations.forEach(({ id }, index) => {
    if (ids.has(id)) {
      ctx.addIssue({ code: 'custom', path: ['citations', index, 'id'], message: 'Citation IDs must be unique within a chapter.' });
    }
    ids.add(id);
  });

  if (status === 'researched' && citations.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['citations'], message: 'Researched chapters require at least one citation.' });
  }

  if (figure?.kind === 'historical' && !ids.has(figure.sourceId)) {
    ctx.addIssue({ code: 'custom', path: ['figure', 'sourceId'], message: 'The figure must reference a citation in this chapter.' });
  }
});

export const collections = {
  chapters: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/chapters' }),
    schema: chapter,
  }),
};

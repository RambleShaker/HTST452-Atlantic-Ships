import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { comparisonMetrics, ships } from './config/comparison';

const text = z.string().trim().min(1);
const key = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const citation = z.object({
  id: key,
  reference: text,
  category: z.enum(['primary', 'secondary', 'image']).optional(),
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

const quote = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('placeholder'),
    prompt: text,
  }),
  z.object({
    kind: z.literal('historical'),
    excerpt: text,
    attribution: text,
    sourceId: key,
  }),
]);

const comparison = z.record(
  z.enum(Object.keys(comparisonMetrics) as (keyof typeof comparisonMetrics)[]),
  z.record(z.enum(Object.keys(ships) as (keyof typeof ships)[]), z.object({ text, sourceId: key }).nullable()),
);

const chapter = z.object({
  anchor: key,
  order: z.number().int().positive(),
  parent: key.optional(),
  role: z.enum(['narrative', 'bibliography']).default('narrative'),
  title: text,
  summary: text,
  status: z.enum(['placeholder', 'researched']),
  figure: figure.optional(),
  quote: quote.optional(),
  comparison: comparison.optional(),
  layout: z.enum(['inline', 'sticky']).default('inline'),
  citations: z.array(citation).default([]),
}).superRefine(({ role, status, citations, figure, quote, comparison }, ctx) => {
  const ids = new Set<string>();
  citations.forEach(({ id }, index) => {
    if (ids.has(id)) {
      ctx.addIssue({ code: 'custom', path: ['citations', index, 'id'], message: 'Citation IDs must be unique within a chapter.' });
    }
    ids.add(id);
  });

  if (role === 'narrative' && status === 'researched' && citations.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['citations'], message: 'Researched chapters require at least one citation.' });
  }

  if (figure?.kind === 'historical' && !ids.has(figure.sourceId)) {
    ctx.addIssue({ code: 'custom', path: ['figure', 'sourceId'], message: 'The figure must reference a citation in this chapter.' });
  }

  if (quote?.kind === 'historical' && !citations.some(({ id, category }) => id === quote.sourceId && category === 'primary')) {
    ctx.addIssue({ code: 'custom', path: ['quote', 'sourceId'], message: 'The quotation must reference a primary citation in this chapter.' });
  }

  for (const [metric, vessels] of Object.entries(comparison ?? {})) {
    for (const [ship, cell] of Object.entries(vessels)) {
      if (cell && !ids.has(cell.sourceId)) {
        ctx.addIssue({ code: 'custom', path: ['comparison', metric, ship, 'sourceId'], message: 'The comparison must reference a citation in this chapter.' });
      }
      if (!cell && status === 'researched') {
        ctx.addIssue({ code: 'custom', path: ['comparison', metric, ship], message: 'Researched comparisons require evidence for every cell.' });
      }
    }
  }

  if (status === 'researched' && (quote?.kind === 'placeholder' || figure?.kind === 'placeholder')) {
    ctx.addIssue({ code: 'custom', path: ['status'], message: 'Replace placeholder figures and quotations before marking this chapter researched.' });
  }
});

export const collections = {
  chapters: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/chapters' }),
    schema: chapter,
  }),
};

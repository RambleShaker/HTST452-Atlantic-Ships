import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { comparisonMetrics, ships } from './config/comparison';

const text = z.string().trim().min(1);
const key = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const citation = z.object({
  id: key,
  reference: text,
  noteNumber: z.number().int().positive().optional(),
  category: z.enum(['primary', 'secondary', 'image']).optional(),
  locator: text.optional(),
  url: z.url({ protocol: /^https?$/ }).optional(),
});

const figure = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('schematic'), caption: text, credit: text, rights: text, sourceId: key }),
  z.object({
    kind: z.literal('placeholder'),
    caption: text,
  }),
  z.object({
    kind: z.enum(['historical', 'supplied']),
    image: z.string().regex(/^\/images\/[a-zA-Z0-9][a-zA-Z0-9._/-]*\.(avif|webp|jpe?g|png)$/),
    srcSet: text.optional(),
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
  z.record(z.enum(Object.keys(ships) as (keyof typeof ships)[]), z.object({ text, sourceId: key.optional(), sourceIds: z.array(key).optional(), review: z.boolean().default(false) }).nullable()),
);

const point = z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]);
const line = z.array(point).min(2);

const visualStory = z.object({
  kind: z.enum(['design', 'map']),
  steps: z.array(z.object({
    label: text,
    description: text,
    caption: text.optional(),
    sourceId: key.optional(),
    overlay: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('pin'), point }),
      z.object({ kind: z.literal('route'), points: line }),
      z.object({ kind: z.literal('wind'), points: line }),
    ]).optional(),
  })).min(2),
});

const chapter = z.object({
  anchor: key,
  order: z.number().int().positive(),
  parent: key.optional(),
  role: z.enum(['narrative', 'bibliography']).default('narrative'),
  title: text,
  summary: text,
  status: z.enum(['placeholder', 'draft', 'researched']),
  reviewTasks: z.array(text).default([]),
  gallery: z.array(figure).default([]),
  figure: figure.optional(),
  presentation: z.enum(['article', 'ship-intro']).default('article'),
  visualStory: visualStory.optional(),
  quote: quote.optional(),
  comparison: comparison.optional(),
  layout: z.enum(['inline', 'sticky']).default('inline'),
  citations: z.array(citation).default([]),
}).superRefine(({ role, status, citations, figure, quote, comparison, presentation, visualStory, gallery }, ctx) => {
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

  if (figure && figure.kind !== 'placeholder' && !ids.has(figure.sourceId)) {
    ctx.addIssue({ code: 'custom', path: ['figure', 'sourceId'], message: 'The figure must reference a citation in this chapter.' });
  }

  for (const item of gallery) {
    if (item.kind !== 'placeholder' && !ids.has(item.sourceId)) {
      ctx.addIssue({ code: 'custom', path: ['gallery'], message: 'Each image must reference a citation in this chapter.' });
    }
  }

  if (quote?.kind === 'historical' && !citations.some(({ id, category }) => id === quote.sourceId && category === 'primary')) {
    ctx.addIssue({ code: 'custom', path: ['quote', 'sourceId'], message: 'The quotation must reference a primary citation in this chapter.' });
  }

  for (const [metric, vessels] of Object.entries(comparison ?? {})) {
    for (const [ship, cell] of Object.entries(vessels)) {
      if (cell && [cell.sourceId, ...(cell.sourceIds ?? [])].some((id) => id && !ids.has(id))) {
        ctx.addIssue({ code: 'custom', path: ['comparison', metric, ship, 'sourceId'], message: 'The comparison must reference a citation in this chapter.' });
      }
      if (!cell && status === 'researched') {
        ctx.addIssue({ code: 'custom', path: ['comparison', metric, ship], message: 'Researched comparisons require evidence for every cell.' });
      }
    }
  }

  if ((presentation === 'ship-intro' || visualStory) && !figure) {
    ctx.addIssue({ code: 'custom', path: ['figure'], message: 'Visual chapters require a figure or a labeled placeholder.' });
  }

  if (presentation === 'ship-intro' && visualStory) {
    ctx.addIssue({ code: 'custom', path: ['visualStory'], message: 'Place the scrolling visual in a separate chapter from the ship introduction.' });
  }

  visualStory?.steps.forEach(({ sourceId, overlay }, index) => {
    if ((status === 'researched' || overlay || sourceId) && (!sourceId || !ids.has(sourceId))) {
      ctx.addIssue({ code: 'custom', path: ['visualStory', 'steps', index, 'sourceId'], message: 'Cite the source for this visual step in the same chapter.' });
    }
    if (overlay && figure?.kind !== 'historical') {
      ctx.addIssue({ code: 'custom', path: ['visualStory', 'steps', index, 'overlay'], message: 'Add a sourced base image before plotting positions or paths.' });
    }
    if (visualStory.kind === 'design' && overlay && overlay.kind !== 'pin') {
      ctx.addIssue({ code: 'custom', path: ['visualStory', 'steps', index, 'overlay'], message: 'Use a pin to label a design feature.' });
    }
  });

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

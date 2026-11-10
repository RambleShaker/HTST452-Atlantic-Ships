# The History Room

The first of three university history exhibition sites. This starter builds one exhibition per checkout from shared Astro components and Markdown chapters. The current edition is a prototype with three labeled placeholder chapters.

## Preview locally

Install Node 24 and npm, then run these commands from the repository root.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4321 --strictPort
```

Open [the development preview](http://127.0.0.1:4321/). Stop the Astro dev server with `npm run dev -- stop`.

Check types and preview the production build with these commands.

```sh
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4322 --strictPort
```

Open [the production preview](http://127.0.0.1:4322/). Use Ctrl+C to stop the production preview.

## Reuse the foundation

1. Start the next exhibition from this repository. In `src/config/exhibition.ts`, set the exhibition name, series number, introduction, navigation labels, and hero metadata. Keep the navigation fragments matched to IDs in the homepage.
2. Replace the starter files in `src/content/chapters/` with one Markdown file per chapter. Keep each chapter's `anchor` and positive integer `order` unique. Titles and summaries appear in the chapter index. Use level-four headings for subsections within chapter Markdown.
3. Keep a draft chapter marked `status: placeholder`. Once its claims have been checked and cited, change it to `status: researched`. The schema requires at least one citation for a researched chapter.
4. Keep imagery under `public/images/` and record its caption, credit, rights, and source. For a historical chapter figure, provide a descriptive `alt`, pixel `width` and `height`, and a `sourceId` matching one of the chapter's citations. For a historical hero, use the `historical` image configuration and include its direct record URL.
5. Run the type check and build before committing a milestone. See [AGENTS.md](AGENTS.md) for repository guidance.

`src/content.config.ts` defines the content contract. `src/pages/index.astro` assembles the homepage from ordered chapters. Shared sections live in `src/components/`, the page shell in `src/layouts/`, and the design tokens in `src/styles/global.css`. Navigation uses standard links and motion follows the visitor's reduced-motion preference. [Astro content collections](https://docs.astro.build/en/guides/content-collections/)

### Cite claims in Markdown

Each item in `citations` has a unique `id` within its chapter, a full bibliographic `reference`, and optional `locator` and `url` fields. Use a page, folio, timestamp, or item number for the locator where available. Link each claim to its source note with the fragment pattern below. The tokens are editorial instructions and must be replaced with real values.

```md
[Descriptive citation label](#source-CHAPTER-ANCHOR--CITATION-ID)
```

The homepage groups references by chapter under **Sources & credits**. Each archival figure links to its own note. The prototype has no historical source entries.

### Prototype artwork

`public/images/archive-study.jpg` was created with the built-in ImageGen tool and compressed to JPEG for the site. The site identifies it as an AI-generated placeholder.

> Use case: stylized-concept. Asset: wide hero for a university digital history exhibition prototype. Cinematic atmospheric still life of anonymous curled blank sheets and a closed clothbound folio on a dark archive table, with a narrow amber beam across the paper, a distant soft haze and fine film grain. Put the visible objects and light on the right half and reserve dark negative space on the left for live website type. Near-black warm umber palette with muted ivory paper. Fictional objects with no readable text, dates, labels, insignia, or geographic references. No people, logos or watermark.

## Serve with Caddy

Run `npm run build` and deploy the contents of `dist/` to a directory readable by Caddy. Update the host and document root in `Caddyfile.example` for that environment. The example assumes the exhibition has a dedicated hostname and is served from `/`. Caddy serves the generated HTML and assets directly. [Caddy static files guide](https://caddyserver.com/docs/quick-starts/static-files)

For a local test with Caddy installed, run this command from the repository root and open [the Caddy preview](http://127.0.0.1:2015/).

```sh
caddy file-server --listen 127.0.0.1:2015 --root ./dist
```

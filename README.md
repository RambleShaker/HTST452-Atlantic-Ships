# Sails, Trade, and Plunder

The HTST 452 exhibition follows the Atlantic trade, design, and case studies of the caravel, carrack, and galleon, then compares them and closes with a bibliography. The [research handoff](RESEARCH-GUIDE.md) lists the Markdown files and what to supply for each.

## Preview locally

Install Node 24 and npm, then run these commands from the repository root.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4323 --strictPort
```

Open [the development preview](http://127.0.0.1:4323/). Stop the Astro dev server with `npm run dev -- stop`.

Check types and preview the production build with these commands.

```sh
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4324 --strictPort
```

Open [the production preview](http://127.0.0.1:4324/). Stop the production preview with `npm run preview -- stop`.

## Reuse the foundation

1. Start the next exhibition from this repository. In `src/config/exhibition.ts`, set the exhibition name, series label, hero title and introduction, navigation labels, and hero metadata. Keep the navigation fragments matched to IDs in the homepage.
2. Replace the starter files in `src/content/chapters/` with one Markdown file per chapter. Keep each chapter's `anchor` and positive integer `order` unique. The title and summary open each passage in the continuous narrative. Set `parent` to a main section’s anchor to nest a subsection. Use the case-study quotation fields for attributed excerpts.
3. Keep a draft chapter marked `status: placeholder`. Once its claims have been checked and cited, change it to `status: researched`. The schema requires at least one citation for a researched chapter.
4. Keep imagery under `public/images/` and record its caption, credit, rights, and source. For a historical chapter figure, provide a descriptive `alt`, pixel `width` and `height`, and a `sourceId` matching one of the chapter's citations. For a historical hero, use the `historical` image configuration and include its direct record URL.
5. Add `layout: sticky` to a chapter with a historical figure when the image should stay beside several paragraphs of analysis. At smaller viewport sizes, the image appears between the chapter introduction and body. The default `inline` layout keeps the image in the reading flow at every size.
6. Run the type check and build before committing a milestone. See [AGENTS.md](AGENTS.md) for repository guidance.

`src/content.config.ts` defines the content contract. `src/pages/index.astro` assembles the homepage from ordered chapters. Shared sections live in `src/components/`, the page shell in `src/layouts/`, and the design tokens in `src/styles/global.css`. The entire narrative is rendered in document order. CSS and a small optional scroll observer add visual emphasis while respecting reduced motion. The complete step text is present in the generated HTML. [Astro content collections](https://docs.astro.build/en/guides/content-collections/)

### Cite claims in Markdown

Each item in `citations` has a unique `id` within its chapter, a full bibliographic `reference`, and optional `locator` and `url` fields. Use a page, folio, timestamp, or item number for the locator where available. Link each claim to its source note with the fragment pattern below. The tokens are editorial instructions and must be replaced with real values.

```md
[Descriptive citation label](#source-CHAPTER-ANCHOR--CITATION-ID)
```

The bibliography groups references by source category. Figures, primary-source quotations, and comparison cells link to their supporting entries.

## Serve with Caddy

Run `npm run build` and deploy the contents of `dist/` to a directory readable by Caddy. Update the host and document root in `Caddyfile.example` for that environment. The example assumes the exhibition has a dedicated hostname and is served from `/`. Caddy serves the generated HTML and assets directly. [Caddy static files guide](https://caddyserver.com/docs/quick-starts/static-files)

For a local test with Caddy installed, run this command from the repository root and open [the Caddy preview](http://127.0.0.1:2015/).

```sh
caddy file-server --listen 127.0.0.1:2015 --root ./dist
```

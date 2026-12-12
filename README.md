# Sails, Trade, and Plunder: Ships of the Sixteenth-Century Atlantic

**Gavin Graham and Grace Faucher**

University of Calgary · HTST 452 · Fall 2026

**[Read the interactive publication](https://ships.gavingraham.net)**

> How did technological advancements in shipbuilding and navigation shape Atlantic trade networks during the sixteenth century?

This historical publication examines the caravel, carrack and galleon as responses to the connected demands of exploration, cargo transport and maritime protection. Adaptable rigging and navigational knowledge extended commercial routes, while valuable cargoes attracted piracy and privateering. Ship construction and naval investment helped protect the networks that commercial expansion created. The capture of the *Madre de Deus* and Spanish fleet protection connect these technologies to the movement and seizure of wealth.

![The publication’s maritime cover and research question](docs/images/publication-cover.webp)

## Reading the publication

The complete argument is readable by scrolling. A sticky section menu highlights the current section, with a reading-progress line and a keyboard-accessible mobile menu. A geographically projected Atlantic map introduces schematic commercial connections, winds and celestial navigation. A comparative ship diagram highlights sails, hulls, storage and armament. Case studies, primary-source excerpts, a three-vessel comparison and a full bibliography remain in the reading flow. Schematics are labelled and do not imply exact voyage tracks or measured vessel specifications.

![Comparative ship anatomy with its historical explanation](docs/images/ship-anatomy.webp)

Motion uses GSAP ScrollTrigger with CSS sticky figures. Mobile, reduced-motion, JavaScript-disabled and print layouts retain every explanation and visual state.

## Architecture and citations

The site uses **Astro, TypeScript and Markdown**, with static output suitable for Caddy or another static web server. No client-side application framework is required.

- `src/content/chapters/`: thirteen ordered Markdown files containing narrative, quotations, figure records and citation data.
- `src/content.config.ts`: content schema and citation validation.
- `src/config/`: exhibition identity and comparison configuration.
- `src/components/`, `src/styles/`: reusable presentation, SVG visualizations and print styles.
- `public/images/collection/`: optimized historical images and machine-readable attribution records.
- `scripts/`: publication generation and browser regression checks.

Chicago-style numbered notes use inline superscripts, internal note navigation and return links. Source locators are retained; bibliography entries and image records carry clean source URLs. The publication has 57 numbered notes. Word exports use native, editable footnotes.

## Run locally

Use Node.js 24 LTS and npm. Install the locked dependencies, then start development:

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4323
```

Open [localhost:4323](http://127.0.0.1:4323/). To check and preview the static build:

```sh
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4324
```

Open [localhost:4324](http://127.0.0.1:4324/). Generated output is in `dist/`. The generic [Caddy example](Caddyfile.example) illustrates static hosting; production credentials and infrastructure configuration are excluded.

## PDF and editable Word publications

The navigation’s **Print Publication** control uses the dedicated print layout. Automated PDF and Word generation uses the same rendered content and seven static scrollytelling figures.

With the production preview running, install the optional tools outside the project dependency tree:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install python-docx pillow lxml
npm install --prefix /tmp/htst452-publication-tools playwright
node /tmp/htst452-publication-tools/node_modules/playwright/cli.js install chromium webkit
export PLAYWRIGHT_MODULE=/tmp/htst452-publication-tools/node_modules/playwright/index.mjs
export PREVIEW_URL=http://127.0.0.1:4324/

node scripts/render-publication.mjs
node scripts/export-word-model.mjs
.venv/bin/python scripts/build-word-publication.py
```

Outputs are `output/pdf/HTST452_Publication.pdf` and `output/docx/HTST452_Publication.docx`. Generated publications and intermediate files are ignored. Run `node scripts/check-scroll-stories.mjs` and `node scripts/check-navigation.mjs` with the same browser tooling to check desktop/mobile, scroll synchronization, accessibility fallbacks and print behaviour.

## Rights and reuse

The original software is available under the scoped [MIT software licence](LICENSE). The jointly authored academic writing, original schematic artwork and publication screenshots are **not** relicensed under MIT. Third-party historical images, quoted passages and geographic data retain their own rights and attribution.

See [Licensing and attribution](LICENSING.md) for the scope, source records and image-specific rights. The source notes preserve the qualifications around historical ship identifications and reconstructed illustrations.

## Development history

The public history preserves the original commit authors, timestamps, sequence and messages. Private deployment material, internal working documents and withdrawn assets were removed from historical trees before publication, changing affected commit identifiers. The public repository contains the academic website and reproducible publication tooling.

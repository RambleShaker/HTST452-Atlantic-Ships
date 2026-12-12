# Licensing and attribution

This repository contains software, jointly authored academic writing, original diagrams and third-party material. They have different rights. Public availability does not place every file under the software licence.

## Original software

The [MIT licence](LICENSE) covers original implementation code, styles and build/publication tooling. It does not cover the scholarly text, source quotations, artwork or datasets embedded in or displayed by that code. Dependencies, including Astro and GSAP, retain their own licences; consult their package distributions and the dependency lockfile.

## Academic content and original visual work

The historical narrative and interpretation are by **Gavin Graham and Grace Faucher**, University of Calgary, HTST 452, Fall 2026. No new open-content licence is granted for this jointly authored writing. Authors retain their rights; reuse beyond applicable legal exceptions requires permission from the relevant rights holders.

The original reconstructed ship diagrams, route/wind overlays and publication screenshots are also excluded from MIT. Screenshots combine academic content, original design and the credited historical images. No blanket licence is asserted over their contents. Citations and factual metadata do not transfer rights in the works cited. Quoted passages retain their respective rights.

## Historical images

The repository includes optimized reproductions of five identified historical images. Their records are in [`public/images/collection/attribution.json`](public/images/collection/attribution.json), including creator, date, institution, accession or source locator, URLs, processing and source checksums. In-page captions and bibliography records remain integral to the publication.

| Asset | Creator, date and institution | Rights record |
| --- | --- | --- |
| `armada-*.webp`: *English Ships and the Spanish Armada, August 1588* | Anonymous, English School; late sixteenth century. National Maritime Museum, Greenwich, BHC0262. | [Commons source and Public Domain Mark](https://commons.wikimedia.org/wiki/File:English_Ships_and_the_Spanish_Armada,_August_1588_RMG_BHC0262.jpg). Faithful reproduction of public-domain two-dimensional artwork. |
| `caravel-*.webp`: *Fleet of Galleys Escorted by a Caravel* | Frans Huys after Pieter Bruegel the Elder, published by Hieronymus Cock, 1561–65. The Metropolitan Museum of Art, 28.4(10). | [The Met collection record](https://www.metmuseum.org/art/collection/search/338708), marked Public Domain; [Open Access image policy](https://www.metmuseum.org/policies/image-resources), CC0. |
| `carrack-*.webp`: *Portuguese Carracks off a Rocky Coast* | Anonymous, circle of Joachim Patinir, c. 1540. National Maritime Museum, Greenwich, BHC0705. Attribution and ship identification remain qualified. | [Commons source and Public Domain Mark](https://commons.wikimedia.org/wiki/File:Portuguese_Carracks_off_a_Rocky_Coast.jpg). Faithful reproduction of public-domain two-dimensional artwork. |
| `galleon-*.webp`: *Armed Four-Master Putting Out to Sea* | Frans Huys after Pieter Bruegel the Elder, published by Hieronymus Cock, c. 1555–56. The Metropolitan Museum of Art, 28.4(3). | [The Met collection record](https://www.metmuseum.org/art/collection/search/383047), marked Public Domain; [Open Access image policy](https://www.metmuseum.org/policies/image-resources), CC0. The engraving does not identify a particular Spanish galleon. |
| `roteiro-500.webp`: opening manuscript paragraph | Anonymous manuscript copyist; facsimile in E. G. Ravenstein’s 1898 Hakluyt Society edition, p. xxii. Digital reproduction from Project Gutenberg. | [Project Gutenberg ebook 46440](https://www.gutenberg.org/ebooks/46440), identified as public domain in the USA. The reproduced manuscript is a copy, not an autograph journal. |

The files are proportionally resized WebP reproductions, not new historical reconstructions. Public Domain Mark identifies a rights assessment rather than a new licence. Public-domain status and reproduction rights can differ by jurisdiction; consult each linked record for reuse. The Commons records concern the image reproductions, not a general licence to copy museum catalogue prose. Captions here are project descriptions rather than reproductions of extended catalogue text.

## Geographic data

`src/data/atlantic-land.json` contains transformed Natural Earth 1:110m land data in a plate carrée projection. Natural Earth releases its data into the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The [upstream dataset](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), source checksum and projection are recorded in that file. Route lines and wind arrows are project schematics, not exact historical voyage tracks.

## Rights review scope

These source and rights records were reviewed for the public release on December 11, 2026. Earlier workbook images and superseded development assets are excluded from the public history. No permission is asserted for unpublished research workbooks, submitted coursework, internal research documents or unrelated personal files.

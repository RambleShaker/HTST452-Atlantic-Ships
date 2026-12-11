/** Local PDF proof. Supply PLAYWRIGHT_MODULE if Playwright is installed outside the project.
 * Example: PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node scripts/render-publication.mjs
 * Start npm run dev (or preview) first. No publication or deployment is performed.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4323/';
const output = path.resolve('output/pdf/HTST452_Publication.pdf');
await fs.mkdir(path.dirname(output), { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  // An A4-sized viewport selects adequate responsive image variants for the print proof.
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images).map(async image => {
      image.loading = 'eager';
      await image.decode();
    }));
    await document.fonts.ready;
  });
  const checks = await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll('[id]'), el => el.id);
    const refs = Array.from(document.querySelectorAll('sup a'));
    return {
      images: document.images.length,
      brokenImages: Array.from(document.images).filter(i => !i.naturalWidth).length,
      staticFrames: document.querySelectorAll('.visual-static').length,
      visibleStaticFrames: Array.from(document.querySelectorAll('.visual-static')).filter(el => getComputedStyle(el).display !== 'none').length,
      notes: document.querySelectorAll('.footnotes li').length,
      references: refs.length,
      brokenReferences: refs.filter(a => !document.getElementById(a.hash.slice(1))).length,
      duplicateIds: ids.filter((id, i) => ids.indexOf(id) !== i),
      printControl: Boolean(document.querySelector('[data-publication-print]')),
    };
  });
  if (errors.length || checks.brokenImages || checks.brokenReferences || checks.duplicateIds.length || checks.visibleStaticFrames !== 7) throw Error(JSON.stringify({ errors, checks }));
  await page.pdf({
    path: output, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font:8px Arial;color:#555;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
  console.log(JSON.stringify({ output, errors, checks }, null, 2));
} finally { await browser.close(); }

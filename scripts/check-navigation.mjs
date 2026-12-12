/** Start a production preview; supply PLAYWRIGHT_MODULE and PREVIEW_URL as needed. */
import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4324/';
for (const [engine, type] of Object.entries({ chromium, webkit })) {
  const browser = await type.launch();
  try {
    for (const width of [1440, 1280, 1024, 768, 390, 320]) {
      const page = await browser.newPage({viewport:{width,height:1000}});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      assert((await page.goto(url,{waitUntil:'networkidle'})).ok());
      const nav = page.locator(width>=1280?'.desktop-nav':'.mobile-nav nav');
      const menu=page.locator('.mobile-nav');
      const progress=()=>page.locator('[data-reading-progress]').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a);
      assert.equal(await progress(),0);
      if(width<1280) {
        await menu.locator('summary').focus();await page.keyboard.press('Enter');assert(await menu.evaluate(el=>el.open));
        await page.keyboard.press('Escape');assert(!await menu.evaluate(el=>el.open));
        assert.equal(await page.evaluate(()=>document.activeElement.tagName),'SUMMARY');
      }
      const targets=await nav.locator('a').evaluateAll(links=>links.map(a=>a.hash));assert.equal(targets.length,6);
      for(const target of targets) {
        if(width<1280)await menu.locator('summary').click();
        await nav.locator(`a[href="${target}"]`).click();await page.waitForTimeout(120);
        assert.equal(await nav.locator('[aria-current="location"]').getAttribute('href'),target);
        if(width<1280)assert(!await menu.evaluate(el=>el.open));
        const top=await page.locator(target).evaluate(el=>el.getBoundingClientRect().top);
        const header=await page.locator('.site-header').evaluate(el=>el.getBoundingClientRect().bottom);
        assert(top>=header-2,`Anchor obscured at ${width}: ${top}<${header}`);
      }
      await page.evaluate(()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)/2));await page.waitForTimeout(120);assert(Math.abs(await progress()-.5)<.015);
      await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(120);assert(Math.abs(await progress()-1)<.001);
      await page.locator('.brand').click();await page.waitForTimeout(120);assert.equal(await progress(),0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
      assert.equal(await page.locator('.section-notes li').count(),57);
      await page.emulateMedia({media:'print'});assert(!await page.locator('.site-header').isVisible());assert.equal(await page.locator('.visual-static:visible').count(),7);
      assert.deepEqual(errors,[]);await page.close();console.log(`${engine} ${width}px: six anchors, active section, progress, keyboard menu, print and 57 notes passed`);
    }
    for(const config of [{javaScriptEnabled:false},{reducedMotion:'reduce'}]) {
      const p=await browser.newPage({viewport:{width:390,height:844},...config});await p.goto(url,{waitUntil:'networkidle'});
      await p.locator('.mobile-nav summary').click();assert.equal(await p.locator('.mobile-nav nav a:visible').count(),6);
      assert.equal(await p.locator('.visual-static:visible').count(),7);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.close();
    }
  } finally {await browser.close();}
}

/** Production-preview regression: supply PLAYWRIGHT_MODULE and PREVIEW_URL as needed. */
import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4324/';
for (const [engine, browserType] of Object.entries({ chromium, webkit })) {
  const browser = await browserType.launch();
  try {
    for (const viewport of [{width:2560,height:1320},{width:1440,height:900},{width:980,height:680}]) {
      const page = await browser.newPage({viewport});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      assert((await page.goto(url,{waitUntil:'networkidle'})).ok());
      const steps=page.locator('[data-visual-step]');
      const count=await steps.count();
      assert.equal(count,7);
      // Jump in both directions; the last reading-position crossing determines state.
      for(const i of [...Array(count).keys(),...Array(count).keys()].map((n,i)=>i<count?n:count-1-n)) {
        await steps.nth(i).evaluate(el=>scrollTo(0,scrollY+el.getBoundingClientRect().top-innerHeight*.25));
        await page.waitForTimeout(420);
        const result=await steps.nth(i).evaluate(el=>{
          const story=el.closest('[data-visual-story]');
          const stage=story.querySelector('.visual-stage');
          const index=[...story.querySelectorAll('[data-visual-step]')].indexOf(el);
          const scenes=[...stage.querySelectorAll('[data-scene]')];
          return {expected:el.querySelector('h4').textContent,actual:stage.querySelector('[data-stage-label]').textContent,current:el.classList.contains('is-current'),state:Number(stage.querySelector('[data-diagram]').dataset.state),index,visibleScenes:scenes.filter(s=>Number(getComputedStyle(s).opacity)>.95).map(s=>Number(s.dataset.scene)),stageTop:stage.getBoundingClientRect().top};
        });
        assert.equal(result.actual,result.expected,JSON.stringify(result));
        assert(result.current);
        assert.equal(result.state,result.index);
        if(result.visibleScenes.length)assert.deepEqual(result.visibleScenes,[result.index]);
        assert(result.stageTop>=55,JSON.stringify({viewport,...result}));
      }
      // Sticky historical images and complete captions must stop before chapter notes.
      for (const chapter of await page.locator('.chapter-sticky').all()) {
        const notes=chapter.locator('.section-notes');
        if(!await notes.count())continue;
        for(const line of [.7,.4,.15]) {
          await notes.evaluate((el,line)=>scrollTo(0,scrollY+el.getBoundingClientRect().top-innerHeight*line),line);
          const bounds=await chapter.evaluate(el=>({
            figureBottom:el.querySelector('.chapter-sticky-body > .artifact').getBoundingClientRect().bottom,
            notesTop:el.querySelector('.section-notes').getBoundingClientRect().top,
          }));
          assert(bounds.figureBottom<=bounds.notesTop,JSON.stringify(bounds));
        }
      }
      // Resize while down-page, then return from print without losing synchronization.
      await page.setViewportSize({width:390,height:844});
      assert.equal(await page.locator('[data-enhanced]').count(),0);
      assert.equal(await page.locator('.visual-static:visible').count(),7);
      await page.setViewportSize(viewport);
      await page.waitForTimeout(450);
      assert.equal(await page.locator('[data-enhanced]').count(),2);
      await page.evaluate(()=>{dispatchEvent(new Event('beforeprint'));dispatchEvent(new Event('afterprint'));});
      await page.emulateMedia({media:'print'});
      assert.equal(await page.locator('.visual-static:visible').count(),7);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(`${engine} ${viewport.width}×${viewport.height}: seven forward/reverse states, resize and print passed`);
    }
    for(const config of [{javaScriptEnabled:false},{reducedMotion:'reduce'},{viewport:{width:390,height:844}}]) {
      const page=await browser.newPage({viewport:{width:1440,height:900},...config});
      await page.goto(url,{waitUntil:'networkidle'});
      assert.equal(await page.locator('.visual-static:visible').count(),7);
      assert.equal(await page.locator('[data-enhanced]').count(),0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.close();
    }
    console.log(`${engine}: mobile, reduced-motion and JavaScript-disabled fallbacks passed`);
  } finally {await browser.close();}
}

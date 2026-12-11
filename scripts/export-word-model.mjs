import fs from 'node:fs/promises';import path from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve('output/publication');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1400,height:1200},deviceScaleFactor:2});await page.emulateMedia({media:'print',reducedMotion:'reduce'});await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4323/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{await Promise.all(Array.from(document.images).map(async i=>{i.loading='eager';await i.decode()}));await document.fonts.ready});
 const states=page.locator('.visual-static svg');for(let i=0;i<await states.count();i++){await states.nth(i).evaluate(svg=>{svg.style.setProperty('max-height','none','important');svg.style.setProperty('width','805px','important');svg.style.setProperty('height',svg.getAttribute('viewBox').split(' ')[3]+'px','important')});await states.nth(i).screenshot({path:path.join(out,`state-${i}.png`)});}
 const model=await page.evaluate(()=>{
 const figure=el=>el?{src:el.querySelector('img')?.getAttribute('src'),caption:el.querySelector('figcaption')?.innerHTML}:null;
 let state=0;
 return {title:document.querySelector('h1').textContent,question:document.querySelector('.hero-summary').textContent,authors:document.querySelector('.hero-authors').textContent,course:document.querySelector('.hero .placeholder-label').textContent,cover:figure(document.querySelector('.hero-media')),
 chapters:Array.from(document.querySelectorAll('article.chapter')).map(el=>{const inner=el.querySelector(':scope > .chapter-inner');return {id:el.id,title:inner.querySelector('h2,h3').textContent,summary:inner.querySelector('.chapter-lede').textContent,figure:figure(inner.querySelector('.artifact')),prose:Array.from(inner.querySelector(':scope > .prose').children).map(e=>({tag:e.tagName,html:e.innerHTML})),story:inner.querySelector('[data-visual-story]')?{title:inner.querySelector('.visual-story-heading h3').textContent,steps:Array.from(inner.querySelectorAll('.visual-step')).map(e=>({title:e.querySelector('h4').textContent,image:`state-${state++}.png`,paragraphs:Array.from(e.querySelectorAll(':scope > p')).map(p=>p.innerHTML)})),provenance:inner.querySelector('.visual-provenance').innerHTML}:null,table:inner.querySelector('table')?{caption:inner.querySelector('caption').textContent,heads:Array.from(inner.querySelectorAll('thead th')).map(e=>e.textContent),rows:Array.from(inner.querySelectorAll('tbody')).map(b=>({label:b.querySelector('th').textContent,cells:Array.from(b.querySelectorAll('td')).map(c=>c.innerHTML)}))}:null}}),
 notes:Array.from(document.querySelectorAll('.section-notes li')).map(n=>({number:n.value,html:n.innerHTML})),bibliography:Array.from(document.querySelectorAll('.bibliography-note > *')).map(e=>({tag:e.tagName,html:e.innerHTML})),credits:Array.from(document.querySelectorAll('.source-group li')).map(e=>e.innerHTML)};
 });
 if(model.notes.length!==57||stateCount(model)!==7)throw Error('Missing notes or states');await fs.writeFile(path.join(out,'model.json'),JSON.stringify(model,null,2));console.log('Exported structured publication: 12 narrative sections, 57 notes, 7 figures.');
}finally{await browser.close()}
function stateCount(m){return m.chapters.reduce((n,c)=>n+(c.story?.steps.length||0),0)}

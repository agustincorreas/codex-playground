// usage: node fit_check.js <overlay/index.html>   -> JSON {reduced: [...], overflow: [...]}: card texts set smaller to fit their box, and any that still stick out
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const page = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
  await page.goto('file://' + path.resolve(process.argv[2]));
  console.log(JSON.stringify(await page.evaluate(async () => { await window.prepare(); return window.__fit; })));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

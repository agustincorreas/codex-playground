// Solo algunos cuadros de las capas, para revisar el diseño rápido. uso: node overlay_pick.js <index.html> <projdir> <nframes> k1,k2,...
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const [html, pd, n, ks] = process.argv.slice(2); const b = await chromium.launch();
  await Promise.all(['front', 'back'].map(async L => {
    const d = path.join(pd, 'st_' + L); fs.mkdirSync(d, { recursive: true }); const m = new Array(+n).fill(null);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto('file://' + html + '?layer=' + L);
    await p.evaluate(async () => { await document.fonts.ready; if (window.prepare) await window.prepare(); });
    for (const k of ks.split(',').map(Number)) if (await p.evaluate(t => window.renderFrame(t), k / 30) !== '') { m[k] = `o_${k}.png`; await p.screenshot({ path: path.join(d, m[k]), omitBackground: true }); }
    fs.writeFileSync(path.join(d, 'manifest.json'), JSON.stringify(m));
  })); await b.close();
})();

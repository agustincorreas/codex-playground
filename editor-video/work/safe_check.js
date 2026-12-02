// Zona segura: mide cada gráfico del overlay y avisa si algo queda cerca del borde, donde Instagram lo puede recortar.
// uso: node safe_check.js <overlay/index.html> [fps]      -> imprime JSON {safe, checked, bad:[{t, what, box, side}]}
// Márgenes (lienzo 1080x1920): laterales 64 px; arriba 285 y abajo 1635 (recorte 4:5 del feed) para todo lo que lleva texto.
// Quedan fuera del control: lo que cruza el cuadro a propósito (flyby) y los halos de fondo (.glow).
const { chromium } = require('playwright'); const path = require('path');
const SAFE = { l: 64, r: 1016, t: 285, b: 1635 };
(async () => {
  const [html, fpsS] = process.argv.slice(2); const fps = parseFloat(fpsS || '30');
  const b = await chromium.launch(); const page = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
  await page.goto('file://' + path.resolve(html));
  await page.evaluate(async () => { await window.prepare(); });
  const spans = await page.evaluate(() => [...document.querySelectorAll('.item')].map(el => [parseFloat(el.dataset.t0), parseFloat(el.dataset.t1)]));
  const times = new Set();                                   // each item settled: 60 % and 90 % of its life, snapped to a frame
  for (const [t0, t1] of spans) for (const u of [0.6, 0.9]) times.add(Math.round((t0 + (t1 - t0) * u) * fps) / fps);
  const bad = new Map(); let checked = 0;
  for (const t of [...times].sort((x, y) => x - y)) {
    await page.evaluate(tt => window.renderFrame(tt), t);
    const found = await page.evaluate(S => {
      const out = []; const skip = el => el.closest('.glow') || el.closest('img[data-outanim="cut"]');
      const vis = el => { for (let e = el; e && e.id !== 'stage'; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || parseFloat(c.opacity) < 0.5) return false; } return true; };
      const boxes = [];
      for (const it of document.querySelectorAll('.item')) {
        if (it.style.display === 'none') continue;
        const w = document.createTreeWalker(it, NodeFilter.SHOW_TEXT);           // text: the ink, not the layout box
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          if (!n.textContent.trim() || skip(n.parentElement) || !vis(n.parentElement)) continue;
          const r = document.createRange(); r.selectNodeContents(n);
          for (const q of r.getClientRects()) boxes.push([n.textContent.trim().slice(0, 30), q, true]);
        }
        for (const el of it.querySelectorAll('.glass, .pill, .medal, .note-chip, .tile, .plate, .seal, img, svg')) {   // boxes and pictures
          if (skip(el) || !vis(el) || (el.tagName === 'IMG' && el.closest('.tile, .medal'))) continue;   // those pictures are clipped by their frame
          boxes.push([(el.className && el.className.baseVal === undefined ? el.className : el.tagName).toString().slice(0, 30) || el.tagName, el.getBoundingClientRect(), false]);
        }
      }
      for (const [what, q, text] of boxes) {
        if (q.width < 2 || q.height < 2) continue;
        const side = [];
        if (q.left < S.l - 0.5) side.push('izq'); if (q.right > S.r + 0.5) side.push('der');
        if (q.top < S.t - 0.5) side.push('arriba'); if (q.bottom > S.b + 0.5) side.push('abajo');
        if (side.length) out.push({ what: (text ? 'texto "' + what + '"' : what), box: [Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)], side: side.join('+') });
      }
      return { n: boxes.length, out };
    }, SAFE);
    checked += found.n;
    for (const f of found.out) { const k = f.what + '|' + f.side; if (!bad.has(k)) bad.set(k, { t: +t.toFixed(2), ...f }); }
  }
  console.log(JSON.stringify({ safe: SAFE, checked, bad: [...bad.values()] }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

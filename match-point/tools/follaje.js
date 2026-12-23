// Dibuja el atlas de follaje 4×4: cada celda es una ramita con decenas de hojas individuales.
export function dibujarAtlas(T = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = T * 4; const g = c.getContext('2d');
  let s = 12345; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, r = (a, b) => a + (b - a) * R();
  const hsl = (h, sa, l) => `hsl(${h},${sa}%,${l}%)`;
  function hoja(x, y, a, L, W, h, sa, l, tipo) {
    g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(8,14,4,.55)'; g.shadowBlur = T * .006; g.shadowOffsetX = T * .003; g.shadowOffsetY = T * .004;
    const p = new Path2D(); p.moveTo(0, 0);
    if (tipo === 'lob') { // plátano / arce
      const pt = [[.12, .34], [.05, .62], [.34, .42], [.42, .72], [.60, .40], [.72, .44], [.74, .20], [1, 0]]; pt.forEach(q => p.lineTo(q[0] * L, q[1] * W)); pt.reverse().forEach(q => p.lineTo(q[0] * L, -q[1] * W));
    } else { p.bezierCurveTo(L * .25, W * .62, L * .7, W * .5, L, 0); p.bezierCurveTo(L * .7, -W * .5, L * .25, -W * .62, 0, 0); }
    p.closePath(); const q = g.createLinearGradient(0, -W * .55, 0, W * .55);
    q.addColorStop(0, hsl(h, sa, l * 1.22)); q.addColorStop(.48, hsl(h + 3, sa, l * 1.06)); q.addColorStop(.52, hsl(h, sa, l * .84)); q.addColorStop(1, hsl(h - 3, sa, l * .97));
    g.fillStyle = q; g.fill(p); g.shadowColor = 'transparent';
    g.strokeStyle = hsl(h - 6, sa * .8, l * 1.45); g.globalAlpha = .55; g.lineWidth = Math.max(1, W * .045); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .94, 0); g.stroke();
    if (W > T * .03) { g.globalAlpha = .22; g.lineWidth *= .6; for (let i = 1; i < 6; i++) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(L * i / 7, 0); g.lineTo(L * (i / 7 + .13), k * W * .36); g.stroke(); } } g.restore();
  }
  function tallo(p, w, col) { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 1; i < p.length; i++) { g.lineWidth = w * (1 - .8 * i / p.length); g.beginPath(); g.moveTo(...p[i - 1]); g.lineTo(...p[i]); g.stroke(); } }
  // la base de la rama está abajo-centro de la celda
  function curva(x, y, a, L, n, dob) { const p = [[x, y]]; for (let i = 0; i < n; i++) { a += dob / n + r(-.09, .09); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; p.push([x, y]); } p.a = a; return p; }
  function celda(cx, cy, f) { g.save(); g.beginPath(); g.rect(cx * T + 6, cy * T + 6, T - 12, T - 12); g.clip(); g.translate(cx * T, cy * T); f(); g.restore(); }
  const B = -Math.PI / 2;
  function frondosa({ n = 9, L = .30, w = .1, l = .13, h, sa, lu, tipo, hojas = 10, cae = 0, disp = 1.15 }) {
    const eje = curva(T * .5, T * .97, B + r(-.08, .08), T * .70, 10, r(-.25, .25)), sub = [];
    for (let i = 0; i < n; i++) { const q = eje[1 + Math.floor((i + .5) / n * 9.4)], k = i & 1 ? 1 : -1, t = i / n; sub.push(curva(q[0], q[1], B + k * r(.55, disp) * (1 - .45 * t), T * L * r(.8, 1.25) * (1.1 - .45 * t), 6, k * cae)); } sub.push(eje);
    sub.forEach(p => tallo(p, T * .011, hsl(32, 22, 24)));
    const H = []; sub.forEach(p => { for (let i = 0; i < hojas; i++) { const q = p[Math.min(p.length - 1, 1 + Math.floor(i / hojas * p.length))]; H.push([q[0] + r(-1, 1) * T * .02, q[1] + r(-1, 1) * T * .02, r(0, 6.28), i / hojas]); } });
    H.sort(() => R() - .5); H.forEach(([x, y, a, t], i) => { const prof = .62 + .5 * i / H.length, b = tipo === 'cae' ? Math.PI / 2 + r(-.55, .55) : a * .55 + (B - 1.7) + 0; hoja(x, y, tipo === 'cae' ? b : a, T * l * r(.7, 1.2), T * w * r(.75, 1.15), h + r(-9, 9), sa + r(-8, 8), lu * prof * r(.86, 1.16), tipo); });
  }
  function acicular({ n, L, h, sa, lu, cae, dens, larg, gros }) {
    const eje = curva(T * .5, T * .97, B + r(-.1, .1), T * .62, 9, r(-.3, .3)); const sub = [eje];
    for (let i = 0; i < n; i++) { const q = eje[1 + Math.floor((i + .5) / n * 8.4)], k = i & 1 ? 1 : -1, t = i / n; sub.push(curva(q[0], q[1], B + k * r(.35, 1.15) * (1 - .4 * t), T * L * r(.7, 1.2), 7, k * cae * r(.5, 1.2))); }
    sub.forEach(p => tallo(p, T * .009, hsl(28, 25, 20)));
    for (let paso = 0; paso < 3; paso++) for (const p of sub) for (let i = 1; i < p.length; i++) for (let j = 0; j < dens; j++) {
      const t = R(), x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t, a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) + r(-1, 1) * .85, l = T * larg * r(.6, 1.2);
      g.strokeStyle = hsl(h + r(-10, 10), sa + r(-8, 8), lu * (.55 + .3 * paso) * r(.8, 1.25)); g.lineWidth = T * gros; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l + l * .18 * cae); g.stroke();
    }
  }
  for (const v of [0, 1]) {
    celda(v, 0, () => frondosa({ n: 13 + v, L: .30, l: .115, w: .021, h: 90, sa: 25, lu: 33, tipo: 'cae', hojas: 15, cae: .8 }));
    celda(2 + v, 0, () => acicular({ n: 17, L: .36, h: 86, sa: 24, lu: 27, cae: .8, dens: 13, larg: .07, gros: .0032 }));
    celda(v, 1, () => acicular({ n: 21, L: .28, h: 100, sa: 30, lu: 21, cae: -.3, dens: 28, larg: .038, gros: .009 }));
    celda(2 + v, 1, () => frondosa({ n: 13, L: .34, l: .066, w: .027, h: 84, sa: 40, lu: 33, hojas: 24 }));
    celda(v, 2, () => frondosa({ n: 14, L: .33, l: .055, w: .027, h: 94, sa: 38, lu: 28, hojas: 28 }));
    celda(2 + v, 2, () => frondosa({ n: 12, L: .33, l: .088, w: .09, h: 86, sa: 38, lu: 32, tipo: 'lob', hojas: 14 }));
    celda(v, 3, () => { for (let k = 0; k < 13; k++) { const p = curva(T * r(.22, .78), T * r(.78, .98), B + r(-.1, .1), T * r(.55, .85), 12, r(-.12, .12)); tallo(p, T * .005, hsl(60, 35, 30)); p.forEach((q, i) => { for (let j = 0; j < 4; j++) hoja(q[0], q[1] - R() * T * .05, B + (j & 1 ? 1 : -1) * r(.25, .75), T * .078, T * .0145, 78 + r(-8, 8), 42, 35 * r(.7, 1.15)); }); } });
    celda(2 + v, 3, () => { const x0 = T * .5; for (let k = 0; k < 2; k++) for (let i = 0; i < 88; i++) { const t = i / 88, y = T * (.985 - t * .95), l = T * .47 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .8)), .7); for (const s of [-1, 1]) hoja(x0, y, B + s * (1.12 - .55 * t + r(-.09, .09)), l * r(.88, 1.05), T * .0175, 82 + r(-7, 7), 34, (22 + 9 * k) * r(.8, 1.15)); } g.strokeStyle = hsl(62, 32, 42); g.lineWidth = T * .012; g.beginPath(); g.moveTo(x0, T * .99); g.lineTo(x0, T * .05); g.stroke(); });
  }
  return c;
}

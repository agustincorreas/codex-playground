// Generador procedural de árboles típicos de la pampa bonaerense.
// Corre en el navegador (sin modelos descargados) y también en el horneado de impostores.
import * as THREE from 'three';

export function azar(s) { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// celda = [columna, fila] en el atlas de follaje 4×4 (dos variantes por especie: col, col+1)
export const ESPECIES = [
  { n: 'Eucalipto', H: 22, r: .38, corteza: 'euca', celda: [0, 0], base: .34, niv1: 15, niv2: 7, ang: 40, sube: .24, gn: .2, largo: t => .30 * Math.sin(Math.PI * Math.min(1, .18 + t * .78)), hojas: 7, tam: [1.2, 1.9], cae: .6, variantes: 2 },
  { n: 'Casuarina', H: 19, r: .30, corteza: 'pino', celda: [2, 0], base: .16, niv1: 30, niv2: 7, ang: 56, sube: .16, gn: .10, largo: t => .27 * Math.pow(1 - t, .6) * (.55 + .45 * Math.min(1, t * 5)) + .04, hojas: 7, tam: [1.1, 1.8], cae: .5, variantes: 2 },
  { n: 'Ciprés', H: 15, r: .20, corteza: 'pino', celda: [0, 1], base: .02, niv1: 64, niv2: 3, ang: 32, sube: .5, gn: .05, largo: t => .125 * Math.pow(Math.max(0, 1 - t), .55) * (.7 + .3 * Math.min(1, t * 6)) + .012, hojas: 5, tam: [1.0, 1.5], cae: -.7, variantes: 1 },
  { n: 'Fresno', H: 11, r: .19, corteza: 'pardo', celda: [2, 1], base: .20, niv1: 15, niv2: 7, ang: 50, sube: .14, gn: .2, largo: t => .40 * Math.sin(Math.PI * Math.min(1, .30 + t * .62)), hojas: 8, tam: [.8, 1.35], cae: .15, variantes: 2 },
  { n: 'Paraíso', H: 8, r: .19, corteza: 'pardo', celda: [0, 2], base: .30, niv1: 13, niv2: 7, ang: 62, sube: .10, gn: .22, largo: t => .50 * (.62 + .3 * t) * (t > .92 ? .7 : 1), hojas: 6, tam: [1.0, 1.5], cae: .2, variantes: 1 },
  { n: 'Plátano', H: 16, r: .36, corteza: 'platano', celda: [2, 2], base: .19, niv1: 18, niv2: 8, ang: 52, sube: .13, gn: .2, largo: t => .42 * Math.sin(Math.PI * Math.min(1, .28 + t * .64)), hojas: 9, tam: [1.0, 1.65], cae: .15, variantes: 2 },
  { n: 'Sauce', H: 12, r: .30, corteza: 'pardo', celda: [0, 3], base: .22, niv1: 15, niv2: 8, ang: 48, sube: .10, gn: .18, largo: t => .40 * Math.sin(Math.PI * Math.min(1, .32 + t * .6)), hojas: 5, tam: [1.8, 3.2], cae: 2.4, variantes: 1 },
  { n: 'Palmera', H: 8.5, r: .34, corteza: 'palma', celda: [2, 3], palma: true, variantes: 1 },
  { n: 'Ligustro', H: 5.5, r: .10, corteza: 'pardo', celda: [0, 2], base: .05, niv1: 22, niv2: 6, ang: 50, sube: .2, gn: .2, largo: t => .42 * Math.sin(Math.PI * Math.min(1, .3 + t * .62)), hojas: 7, tam: [.7, 1.1], cae: .05, variantes: 2, oscuro: .82 },
  { n: 'Pino', H: 17, r: .30, corteza: 'pino', celda: [2, 0], base: .34, niv1: 26, niv2: 7, ang: 70, sube: .10, gn: .13, largo: t => .30 * Math.pow(1 - t * .86, .8), hojas: 6, tam: [1.0, 1.6], cae: -.15, variantes: 2, oscuro: .86 },
];
export const MODELOS = []; ESPECIES.forEach((e, i) => { e.id = i; e.modelos = []; for (let v = 0; v < e.variantes; v++) { e.modelos.push(MODELOS.length); MODELOS.push({ esp: i, v }); } });

const V = THREE.Vector3, UP = new V(0, 1, 0);
export function generar(im, detalle = 1) {
  const { esp, v } = MODELOS[im], S = ESPECIES[esp], R = azar(101 + im * 37), H = S.H;
  const ramas = [], hojas = []; const r = (a, b) => a + (b - a) * R();
  function rama(o, d, L, r0, r1, seg, gn, sube, niv) {
    const pts = [o.clone()], rad = [r0]; let p = o.clone(), q = d.clone().normalize();
    for (let i = 1; i <= seg; i++) {
      q.x += (R() - .5) * gn; q.y += (R() - .5) * gn * .6 + sube / seg; q.z += (R() - .5) * gn; q.normalize();
      p = p.clone().addScaledVector(q, L / seg); pts.push(p); rad.push(r0 + (r1 - r0) * Math.pow(i / seg, .85));
    }
    ramas.push({ pts, rad, niv }); return { pts, rad };
  }
  const en = (b, t) => { const f = Math.min(.9999, t) * (b.pts.length - 1), i = Math.floor(f), k = f - i; return { p: b.pts[i].clone().lerp(b.pts[i + 1], k), d: b.pts[i + 1].clone().sub(b.pts[i]).normalize(), r: b.rad[i] + (b.rad[i + 1] - b.rad[i]) * k }; };
  const lado = (d, ang, az) => { const a = Math.abs(d.y) > .95 ? new V(1, 0, 0) : UP.clone().cross(d).normalize(), b = d.clone().cross(a).normalize(); return d.clone().multiplyScalar(Math.cos(ang)).addScaledVector(a, Math.sin(ang) * Math.cos(az)).addScaledVector(b, Math.sin(ang) * Math.sin(az)).normalize(); };

  if (S.palma) {
    const t = rama(new V(0, -.2, 0), new V(.03, 1, .02), 4.4, .46, .40, 7, .02, 0, 0), c = t.pts.at(-1);
    for (let i = 0; i < 74; i++) { const az = i * 2.39996, e = 1.4 - 1.75 * Math.pow(i / 74, .9) + r(-.08, .08); hojas.push({ fronda: 1, p: c.clone(), az, e, L: r(3.3, 4.1), w: .95, v: i % 2 }); }
  } else {
    const tr = rama(new V(0, -.25, 0), new V(r(-.05, .05), 1, r(-.05, .05)), H * .97, S.r, S.r * .07, 14, S.gn * .55, .1, 0);
    let az = R() * 6;
    for (let i = 0; i < S.niv1; i++) {
      const u = (i + R() * .8) / S.niv1, t = S.base + (1 - S.base) * u, b = en(tr, t); az += 2.39996 + r(-.35, .35);
      const ang = THREE.MathUtils.degToRad(S.ang * (1.12 - .55 * u) + r(-9, 9)), L = Math.max(.5, H * S.largo(u) * (S.id === 2 ? r(.8, 1.15) : r(.55, 1.22)));
      const r1 = Math.min(b.r * .62, .025 * L + .012), b1 = rama(b.p, lado(b.d, ang, az), L, r1, r1 * .16, 6, S.gn * 1.3, S.sube * 1.6, 1);
      const n2 = Math.round(S.niv2 * (.6 + .5 * L / (H * .3)));
      let a2 = R() * 6;
      for (let j = 0; j < n2; j++) {
        const s = .22 + .78 * (j + R() * .9) / n2, c = en(b1, Math.min(1, s)); a2 += 2.4 + r(-.5, .5);
        const L2 = L * r(.26, .48) * (1.15 - .55 * s) + .25, b2 = rama(c.p, lado(c.d, THREE.MathUtils.degToRad(r(32, 62)), a2), L2, Math.max(.007, c.r * .55), .004, 3, S.gn * 1.5, S.sube, 2);
        if (S.id !== 2 && S.id !== 8 && R() < .13) continue;
        const nh = Math.max(2, Math.round(S.hojas * detalle * (.7 + .4 * L2)));
        for (let k = 0; k < nh; k++) { const h = en(b2, .15 + .85 * (k + R()) / nh); hojas.push({ p: h.p, d: lado(h.d, r(.2, 1.0), R() * 6.28), s: r(...S.tam) * (H > 14 ? 1 : .95), v: R() < .5 ? 0 : 1 }); }
      }
      hojas.push({ p: b1.pts.at(-1).clone(), d: b1.pts.at(-1).clone().sub(b1.pts.at(-2)).normalize(), s: S.tam[1], v: 0 });
    }
    for (let k = 0; k < 4; k++) hojas.push({ p: tr.pts.at(-1).clone(), d: lado(UP, r(.1, .8), k * 1.6), s: S.tam[1], v: k & 1 });
  }
  // --- madera
  const P = [], N = [], U = [], W = [], I = [];
  for (const b of ramas) {
    if (detalle < .8 && b.niv === 2) continue;
    const ns = b.niv === 0 ? 12 : b.niv === 1 ? 6 : 3, o = P.length / 3; let L = 0;
    b.pts.forEach((p, i) => {
      if (i) L += p.distanceTo(b.pts[i - 1]);
      const d = (b.pts[i + 1] || p).clone().sub(b.pts[i - 1] || p).normalize(), a = (Math.abs(d.y) > .9 ? new V(1, 0, 0) : UP.clone()).cross(d).normalize(), c = d.clone().cross(a);
      let rr = b.rad[i]; if (b.niv === 0 && i === 0) rr *= 1.75; if (b.niv === 0 && i === 1) rr *= 1.06;
      for (let k = 0; k <= ns; k++) { const t = k / ns * 6.2832, x = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(c, Math.sin(t)); const f = b.niv ? 1 : 1 + .06 * Math.sin(t * 3 + i); P.push(p.x + x.x * rr * f, p.y + x.y * rr * f, p.z + x.z * rr * f); N.push(x.x, x.y, x.z); U.push(k / ns * (b.niv === 0 ? 2 : 1), L / (b.niv === 0 ? 1.6 : .8)); W.push(b.niv === 0 ? Math.pow(Math.max(0, p.y / H), 2) * .5 : .25 + .5 * p.y / H * (b.niv === 2 ? 1.2 : 1), i / b.pts.length); }
      if (i) for (let k = 0; k < ns; k++) { const e = o + (i - 1) * (ns + 1) + k; I.push(e, e + ns + 1, e + 1, e + 1, e + ns + 1, e + ns + 2); }
    });
  }
  const madera = new THREE.BufferGeometry(); const at = (g, n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  at(madera, 'position', P, 3); at(madera, 'normal', N, 3); at(madera, 'uv', U, 2); at(madera, 'viento', W, 2); madera.setIndex(I);
  // --- follaje: tarjetas plegadas con normales de copa
  const p = [], n = [], u = [], w = [], ix = [], cen = new V(); let rad = 0;
  hojas.forEach(h => cen.add(h.p)); cen.divideScalar(hojas.length); cen.y -= H * .06; hojas.forEach(h => rad = Math.max(rad, h.p.distanceTo(cen)));
  const [cx, cy] = S.celda, E = .006;
  for (const h of hojas) {
    const o = p.length / 3, u0 = (cx + h.v) / 4 + E, u1 = (cx + h.v + 1) / 4 - E, v0 = 1 - (cy + 1) / 4 + E, v1 = 1 - cy / 4 - E;
    if (h.fronda) {
      const seg = 7, ca = Math.cos(h.az), sa = Math.sin(h.az); let e = h.e, q = h.p.clone();
      for (let i = 0; i <= seg; i++) {
        const t = i / seg, dir = new V(ca * Math.cos(e), Math.sin(e), sa * Math.cos(e)), sd = new V(-sa, 0, ca), nn = sd.clone().cross(dir).normalize(); if (nn.y < 0) nn.negate();
        for (const s of [-1, 0, 1]) { const x = q.clone().addScaledVector(sd, s * h.w * .5).addScaledVector(nn, -Math.abs(s) * .16); p.push(x.x, x.y, x.z); const m = nn.clone().addScaledVector(sd, s * .5).lerp(new V(ca, .9, sa), .4).normalize(); n.push(m.x, m.y, m.z); u.push(u0 + (u1 - u0) * (s + 1) / 2, v0 + (v1 - v0) * t); w.push(.15 + t * .8, h.az, .62 + .38 * THREE.MathUtils.clamp(.6 + h.e, 0, 1)); }
        if (i) for (const k of [0, 1]) { const a = o + (i - 1) * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
        q.addScaledVector(dir, h.L / seg); e -= .17 + t * .1;
      } continue;
    }
    const d = h.d.clone(); d.y -= S.cae * r(.6, 1.2); d.normalize();
    const out = h.p.clone().sub(cen).normalize(), sd = d.clone().cross(new V(R() - .5, R() - .5, R() - .5)).normalize(), fn = sd.clone().cross(d).normalize(); if (fn.dot(out) < 0) fn.negate();
    const k = h.s, ao = Math.min(1, .16 + .95 * Math.pow(h.p.distanceTo(cen) / rad, 1.25)) * r(.8, 1.1) * (.82 + .18 * Math.min(1, (h.p.y - cen.y) / rad + .6)) * (S.oscuro || 1), fase = R() * 6.28;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const s = j - 1, t = i / 2, x = h.p.clone().addScaledVector(d, (t - .06) * k).addScaledVector(sd, s * k * .5).addScaledVector(fn, -(Math.abs(s) * .20 + Math.pow(t, 2) * .16) * k);
      p.push(x.x, x.y, x.z); const m = out.clone().multiplyScalar(.62).addScaledVector(fn, 1).addScaledVector(sd, s * .7); m.y += .2; m.normalize(); n.push(m.x, m.y, m.z);
      u.push(u0 + (u1 - u0) * j / 2, v0 + (v1 - v0) * t); w.push(.3 + .6 * h.p.y / H + t * .35, fase, ao);
    }
    for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const a = o + i * 3 + j; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  const fol = new THREE.BufferGeometry(); at(fol, 'position', p, 3); at(fol, 'normal', n, 3); at(fol, 'uv', u, 2); at(fol, 'viento', w, 3); fol.setIndex(ix);
  return { madera, follaje: fol, H, corteza: S.corteza, esp };
}

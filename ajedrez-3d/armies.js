/* Ejércitos: cada pieza es una miniatura armada con primitivas de Three.js.
   Depende de detail.js. Las figuras se construyen mirando hacia +Z y de pie sobre y = 0.
   window.Armies = { list, byId, build(armyId, type, side, alt), spawn(proto), kit }
   Cada figura tiene esqueleto: los grupos creados con bone() son articulaciones y la malla se deforma con ellas. */
(function (root) {
  'use strict';
  var T = THREE;
  var PI = Math.PI;

  // ---------- Materiales y primitivas ----------
  var matCache = {}, aspero = 'tela', skinHex = -1; // aspero: qué es un material áspero si no se aclara (tela o sillar)
  function M(color, o) {
    o = o || {};
    var sk = color === skinHex, r = sk ? 0.52 : o.r == null ? 0.62 : o.r, m = o.m || 0;
    var kd = o.k || (sk ? 'piel' : m ? 'metal' : color === WOOD ? 'madera' : r >= 0.95 && aspero === 'tela' ? 'pelo' : r >= 0.72 ? aspero : 'liso');
    var k = color + '|' + r + '|' + m + '|' + kd;
    if (!matCache[k]) {
      matCache[k] = new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), roughness: r, metalness: m });
      matCache[k].userData.k = Detail.KIND[kd];
    }
    return matCache[k];
  }
  function metal(c) { return M(c, { r: 0.3, m: 0.8 }); }
  function add(g, geo, m, x, y, z) {
    var o = new T.Mesh(geo, m);
    o.position.set(x || 0, y || 0, z || 0);
    g.add(o);
    return o;
  }
  // cyl y cone: "y" es la base. box y sph: "y" es el centro.
  function cyl(g, rt, rb, h, m, x, y, z, seg) { if (seg >= 10 && seg < 20) seg = LOW ? 12 : 20; else if (LOW && !seg) seg = 10; return add(g, new T.CylinderGeometry(rt, rb, h, seg || 18), m, x, (y || 0) + h / 2, z); }
  function cone(g, r, h, m, x, y, z, seg) { if (seg >= 10) seg = LOW ? 12 : 20; return add(g, new T.ConeGeometry(r, h, seg || 12), m, x, (y || 0) + h / 2, z); }
  function box(g, w, h, d, m, x, y, z) { return add(g, new T.BoxGeometry(w, h, d), m, x, y, z); }
  function sph(g, r, m, x, y, z, sx, sy, sz) {
    var o = add(g, new T.SphereGeometry(r, r > 0.05 ? (LOW ? 12 : 18) : LOW ? 6 : 9, r > 0.05 ? (LOW ? 8 : 12) : LOW ? 4 : 6), m, x, y, z);
    if (sx) o.scale.set(sx, sy, sz);
    return o;
  }
  function dome(g, r, m, x, y, z) { return add(g, new T.SphereGeometry(r, 18, 8, 0, PI * 2, 0, PI / 2), m, x, y, z); }
  function disc(g, r, t, m, x, y, z) { // disco de pie, de cara a +Z
    var o = add(g, new T.CylinderGeometry(r, r, t, 16), m, x, y, z);
    o.rotation.x = PI / 2;
    return o;
  }
  function torus(g, r, t, arc, m, x, y, z) { return add(g, new T.TorusGeometry(r, t, t < 0.008 && r > 0.02 ? 4 : LOW ? 4 : 6, LOW ? (r > 0.05 ? 14 : 8) : r > 0.05 ? 22 : 11, arc || PI * 2), m, x, y, z); }
  function sub(g, x, y, z) { var s = new T.Group(); s.position.set(x || 0, y || 0, z || 0); g.add(s); return s; }

  // Tronco de cono entre dos puntos: brazos, patas, cuellos.
  var UP = new T.Vector3(0, 1, 0);
  function limb(g, ax, ay, az, bx, by, bz, ra, rb, m, seg) {
    var a = new T.Vector3(ax, ay, az), d = new T.Vector3(bx, by, bz).sub(a), l = d.length();
    var o = add(g, new T.CylinderGeometry(rb, ra, l, seg || 10), m, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    o.quaternion.setFromUnitVectors(UP, d.normalize());
    return o;
  }
  function lathe(g, pts, m, sz, seg) {
    var o = add(g, new T.LatheGeometry(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 20), m, 0, 0, 0);
    if (sz) o.scale.z = sz;
    return o;
  }
  var LOW = Detail.LOW;
  function smooth(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function gs(x, y, x0, y0, sx, sy) { var a = (x - x0) / sx, b = (y - y0) / sy; return Math.exp(-a * a - b * b); }
  // Volumen orgánico: une secciones [x, y, z, ancho, fondo] con una curva suave. Músculos, botas, cuellos, caballos.
  function loft(g, pts, m, seg, subs) {
    seg = seg || 12; subs = subs || 3; if (LOW) { seg = Math.max(4, Math.round(seg * 0.62)); subs = Math.max(1, subs - 1); }
    var rows = [], n = pts.length, i, j, k, q, A = new T.Vector3(), S = new T.Vector3(), F = new T.Vector3(), Tn = new T.Vector3(), pos = [], idx = [];
    function cr(a, b, c, d, t) { return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
    for (i = 0; i < n - 1; i++) for (j = 0; j < subs + (i === n - 2 ? 1 : 0); j++) {
      var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)], row = [];
      for (k = 0; k < 5; k++) row.push(cr(a[k], b[k], c[k], d[k], j / subs)); rows.push(row);
    }
    var R = rows.length, flip = false;
    rows.forEach(function (r, i) {
      var p0 = rows[Math.max(0, i - 1)], p1 = rows[Math.min(R - 1, i + 1)];
      Tn.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize();
      S.set(1, 0, 0).addScaledVector(Tn, -Tn.x); if (S.lengthSq() < 0.05) S.set(0, 0, 1).addScaledVector(Tn, -Tn.z); S.normalize();
      F.crossVectors(Tn, S); if (F.z + F.y * 0.5 < 0) F.negate();
      if (!i) flip = A.crossVectors(S, F).dot(Tn) < 0;
      for (j = 0; j < seg; j++) { q = j / seg * PI * 2; A.set(r[0], r[1], r[2]).addScaledVector(S, Math.cos(q) * r[3]).addScaledVector(F, Math.sin(q) * r[4]); pos.push(A.x, A.y, A.z); }
      if (!i || i === R - 1) { r.cap = [r[0] + Tn.x * r[4] * (i ? 0.45 : -0.45), r[1] + Tn.y * r[4] * (i ? 0.45 : -0.45), r[2] + Tn.z * r[4] * (i ? 0.45 : -0.45)]; }
    });
    function tri(a, b, c) { if (flip) idx.push(a, c, b); else idx.push(a, b, c); }
    for (i = 0; i < R - 1; i++) for (j = 0; j < seg; j++) { var v0 = i * seg + j, v1 = i * seg + (j + 1) % seg; tri(v0, v1, v0 + seg); tri(v1, v1 + seg, v0 + seg); }
    var c0 = R * seg, L = (R - 1) * seg; pos.push.apply(pos, rows[0].cap); pos.push.apply(pos, rows[R - 1].cap);
    for (j = 0; j < seg; j++) { tri(c0, (j + 1) % seg, j); tri(c0 + 1, L + j, L + (j + 1) % seg); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return add(g, geo, m, 0, 0, 0);
  }

  // ---------- Cabeza esculpida (centrada en 0, alto ≈ 0.18) ----------
  function face(a, e, fem) { // punto de la superficie para una dirección (azimut desde +z, latitud)
    var ce = Math.cos(e), x = Math.sin(a) * ce * 0.073, y = Math.sin(e) * 0.094, z = Math.cos(a) * ce * 0.083, t = smooth(-0.004, -0.088, y), f = smooth(0, 0.04, z), ax = Math.abs(x);
    x *= 1 - (fem ? 0.36 : 0.24) * t; z *= z > 0 ? 1 + 0.1 * t : 1 - 0.38 * t;
    if (z < 0) z *= 1.06; ax = Math.abs(x);
    var u = Math.min(1, Math.max(0, (0.02 - y) / 0.04)), k = fem ? 0.78 : 1, wn = 0.0065 + 0.0065 * u;
    z += f * (Math.exp(-(x * x) / (wn * wn)) * (0.004 + 0.018 * u * k) * smooth(-0.031, -0.021, y) * smooth(0.034, 0.012, y)
      + (fem ? 0.0015 : 0.005) * Math.exp(-Math.pow((y - 0.027) / 0.008, 2) - Math.pow(ax / 0.045, 4))
      - 0.0115 * gs(ax, y, 0.029, 0.01, 0.0165, 0.0105) + 0.005 * gs(ax, y, 0.043, -0.013, 0.016, 0.013) - (fem ? 0.002 : 0.005) * gs(ax, y, 0.042, -0.045, 0.014, 0.018)
      + 0.0035 * gs(ax, y, 0.0105, -0.0225, 0.005, 0.0055) + (fem ? 0.0062 : 0.0045) * gs(x, y, 0, -0.0425, 0.018, 0.0085)
      - 0.0045 * Math.exp(-Math.pow((y + 0.0425) / 0.0026, 2) - Math.pow(x / 0.019, 2)) - 0.003 * gs(x, y, 0, -0.056, 0.016, 0.005) + 0.008 * gs(x, y, 0, -0.074, 0.017, 0.012));
    return [x, y, z];
  }
  var COLS = [], ROWS = [];
  (function () { var i; for (i = -9; i <= 9; i++) COLS.push(i * 0.075); [0.8, 0.98, 1.2, 1.5, 1.85, 2.2, 2.6].forEach(function (v) { COLS.push(v); COLS.unshift(-v); }); COLS.push(PI); COLS.unshift(-PI); if (LOW) COLS = COLS.filter(function (v, i) { return i % 2 === 0; });
    [-PI / 2, -1.25, -1.05, -0.92, -0.82].forEach(function (v) { ROWS.push(v); }); for (i = 0; i <= 26; i++) ROWS.push(-0.74 + i * 0.046); [0.58, 0.75, 0.95, 1.15, 1.35, PI / 2].forEach(function (v) { ROWS.push(v); }); if (LOW) ROWS = ROWS.filter(function (v, i, r) { return i % 2 === 0 || i === r.length - 1; }); })();
  // fn(x, y, z) → { off, tint, on }: desplaza hacia afuera, tiñe y decide si hay superficie (piel, pelo, barba)
  function shell(g, m, fem, fn) {
    var W = COLS.length, pos = [], tint = [], on = [], idx = [], i, j;
    ROWS.forEach(function (e) { COLS.forEach(function (a) {
      var p = face(a, e, fem), q = fn(p[0], p[1], p[2], a), l = Math.hypot(p[0], p[1], p[2]) || 1, k = 1 + q.off / l;
      pos.push(p[0] * k, p[1] * k - (q.down || 0), p[2] * k); tint.push(q.tint[0], q.tint[1], q.tint[2]); on.push(q.on);
    }); });
    for (i = 0; i < ROWS.length - 1; i++) for (j = 0; j < W - 1; j++) { var a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (!(on[a] || on[b] || on[c] || on[d])) continue; if (i) idx.push(a, b, c); if (i < ROWS.length - 2) idx.push(b, d, c); else idx.push(b, d, c); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('tint', new T.Float32BufferAttribute(tint, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return add(g, geo, m, 0, 0, 0);
  }
  function hairCap(h, col, fem, vol) { // pelo pegado al cráneo, con volumen
    vol = vol || 0.011;
    shell(h, M(col, { r: 0.75, k: 'pelo' }), fem, function (x, y, z, a) {
      var aa = Math.abs(a), k = Math.max(smooth(0.048, 0.064, y + 0.006 * Math.sin(x * 160)), smooth(1.25, 1.55, aa) * smooth(-0.075, -0.05, y)), w = 0.85 + 0.3 * Math.sin(x * 230 + y * 60);
      return { off: -0.004 + (vol + 0.003 * Math.sin(a * 17 + y * 40)) * k, tint: [w, w, w], on: k > 0.02 };
    });
  }
  function head(h, skin, fem, o, eyeC) {
    shell(h, skin, fem, function (x, y, z) {
      var f = z > 0 ? 1 : 0, ax = Math.abs(x), lip = f * gs(x, y, 0, -0.0425, 0.0165, 0.0065), ln = f * Math.exp(-Math.pow((y + 0.0425) / 0.002, 2) - Math.pow(x / 0.018, 2)), ch = f * gs(ax, y, 0.042, -0.014, 0.016, 0.014), sk = f * gs(ax, y, 0.029, 0.01, 0.015, 0.009), st = fem || o.beard != null ? 0 : f * smooth(-0.02, -0.045, y) * 0.16;
      var d = (1 - 0.55 * ln) * (1 - 0.3 * sk) * (1 - st) * (1 - 0.18 * smooth(-0.07, -0.09, y));
      return { off: 0, on: 1, tint: [d * (1 + ch * 0.06), d * (1 - lip * (fem ? 0.55 : 0.3) - ch * 0.1), d * (1 - lip * (fem ? 0.5 : 0.3) - ch * 0.1)] };
    });
    var brow = M(o.beard != null ? o.beard : o.hair || 0x2a1c14, { r: 0.95, k: 'pelo' });
    [-1, 1].forEach(function (d) {
      sph(h, 0.0118, M(0xe9e2d6, { r: 0.18 }), d * 0.029, 0.0095, 0.0615); sph(h, 0.0062, M(eyeC, { r: 0.12 }), d * 0.0285, 0.0092, 0.0685, 1, 1, 0.82); sph(h, 0.0032, M(0x070504, { r: 0.08 }), d * 0.0285, 0.0092, 0.0716, 1, 1, 0.8);
      var lid = add(h, new T.SphereGeometry(0.0131, 12, 6, 0, PI * 2, 0, PI * 0.43), skin, d * 0.029, 0.0098, 0.0612); lid.rotation.x = 0.1;
      if (fem) { lid = torus(h, 0.0131, 0.0009, PI * 0.8, M(0x120c0a), d * 0.029, 0.0098, 0.0612); lid.rotation.x = -PI / 2 + 0.38; lid.rotation.z = -PI * 0.9; }
      loft(h, [[d * 0.013, 0.0265, 0.0805, 0.0028, 0.002], [d * 0.028, 0.031, 0.0785, 0.0036, 0.0026], [d * 0.046, 0.0265, 0.066, 0.002, 0.0015]], brow, 6, 2).scale.y = 1;
      sph(h, 0.0165, skin, d * 0.0735, 0.0, -0.006, 0.42, 1.15, 0.8).rotation.z = -d * 0.15; sph(h, 0.0085, M(0x7a4634, { r: 0.6 }), d * 0.0785, 0.001, -0.003, 0.4, 1.1, 0.8);
    });
    if (/galea|jingasa|kabuto|vikingo|capacete|piel|chaman|galera|shako|bicornio/.test(o.hat)) hairCap(h, o.hair || (o.beard != null && o.beard) || 0x2a1c14, fem, 0.007);
    if (o.beard != null) shell(h, M(o.beard, { r: 0.95, k: 'pelo' }), fem, function (x, y, z) {
      var ax = Math.abs(x), k = Math.max(smooth(-0.02, -0.044, y + ax * 0.12) * (1 - 1.25 * gs(x, y, 0, -0.0425, 0.0155, 0.0075)), Math.exp(-Math.pow((y + 0.0315) / 0.0055, 2) - Math.pow(x / 0.023, 4))) * smooth(-0.03, 0.005, z), w = 0.8 + 0.35 * Math.sin(x * 260 + y * 90);
      return { off: -0.004 + 0.0125 * Math.max(0, k) + 0.012 * smooth(-0.05, -0.085, y) * k, down: 0.02 * smooth(-0.045, -0.085, y) * Math.max(0, k), tint: [w, w, w], on: k > 0.05 };
    });
  }
  // Puño cerrado alrededor de un asta vertical que pasa por el origen
  function fist(g, d, skin) {
    var h = sub(g, d * 0.213, 0.39, 0.108), i, m;
    loft(h, [[0, 0.002, -0.034, 0.017, 0.02], [d * 0.007, 0.001, -0.016, 0.018, 0.024], [d * 0.011, 0, 0.004, 0.012, 0.024]], skin, 10, 2);
    for (i = 0; i < 4; i++) { m = torus(h, 0.0158 - (i === 3 ? 0.0015 : 0), 0.0071 - i * 0.0004, 0, skin, d * 0.001, 0.0195 - i * 0.0128, 0.004); m.rotation.x = PI / 2; }
    loft(h, [[-d * 0.006, 0.02, -0.024, 0.008, 0.008], [-d * 0.014, 0.026, -0.006, 0.0078, 0.0078], [-d * 0.008, 0.024, 0.014, 0.006, 0.006]], skin, 7, 2);
  }
  function pauldron(g, x, y, d, m, trim) { // hombrera de láminas superpuestas
    for (var i = 0; i < 3; i++) {
      var o = add(g, new T.SphereGeometry(0.056 + i * 0.0035, LOW ? 9 : 14, LOW ? 3 : 5, 0, PI * 2, 0, PI * 0.47), m, x + d * 0.003 * i, y - 0.004 - i * 0.02, 0); o.scale.set(1, 0.72, 1.05); o.rotation.z = -d * 0.28;
      if (trim) { o = torus(g, 0.0565 + i * 0.0035, 0.0028, 0, trim, x + d * 0.003 * i, y - 0.002 - i * 0.02, 0); o.rotation.set(PI / 2, -d * 0.28, 0); }
    }
  }

  // Tela con pliegues que se marcan hacia abajo. band: color de la guarda inferior.
  function cloth(g, rt, rb, h, folds, depth, m, y, o) {
    o = o || {};
    var len = o.len || PI * 2, seg = Math.max(LOW ? 18 : 28, Math.round(folds * (LOW ? 4 : 7) * len / (PI * 2))), hs = LOW ? 4 : 10;
    var geo = new T.CylinderGeometry(1, 1, h, seg, hs, true, o.start == null ? PI : o.start, len), ps = geo.attributes.position, tint = new Float32Array(ps.count * 3);
    for (var i = 0; i < ps.count; i++) {
      var x = ps.getX(i), z = ps.getZ(i), t = Math.max(0, 0.5 - ps.getY(i) / h), an = Math.atan2(x, z);
      // pliegues desparejos: uno principal, otro que lo quiebra, y sombra en los valles
      var fo = Math.cos(an * folds + Math.sin(an * 2 + folds) * 0.7) * 0.75 + Math.cos(an * Math.round(folds * 1.6) + 1.3 + t * 1.5) * 0.35;
      var r = (rt + (rb - rt) * Math.pow(t, o.flare || 1.15)) * (1 + depth * 1.25 * t * fo), sh = 1 - 0.34 * Math.min(1, t * 2.2) * (0.5 - 0.5 * fo);
      tint[i * 3] = tint[i * 3 + 1] = tint[i * 3 + 2] = sh;
      ps.setXYZ(i, x * r, ps.getY(i), z * r * (o.sz || 1));
    }
    geo.setAttribute('tint', new T.BufferAttribute(tint, 3)); geo.computeVertexNormals();
    if (o.band != null) geo.userData.band = { y: -h / 2 + h / hs + 0.001, c: o.band };
    return add(g, geo, m, 0, y + h / 2, o.z || 0);
  }

  // Articulación con pivote en (x, y, z). Devuelve un grupo que conserva las coordenadas del padre.
  function bone(g, name, x, y, z) {
    var b = sub(g, x, y, z); b.userData.bone = name;
    return sub(b, -x, -y, -z);
  }

  var DARK = 0x22201f, WOOD = 0x6f4a2a, GOLD = 0xd9a92b, STEEL = 0xb9bec6;

  // ---------- Tocados ----------
  // h está centrado en la cabeza (radio 0.085).
  function malla(c) { return M(c == null ? 0x8a8f98 : c, { r: 0.42, m: 0.85, k: 'malla' }); }
  // Pluma: cálamo claro, barbas anchas que se curvan hacia atrás y punta oscura
  function plume(g, y0, len, w, col, i) {
    var bend = -len * (0.16 + 0.05 * (i % 3)), tip = new T.Color(col).multiplyScalar(0.45).getHex();
    loft(g, [[0, y0, 0, 0.004, 0.003], [0, y0 + len * 0.18, bend * 0.05, w * 0.7, 0.003], [0, y0 + len * 0.55, bend * 0.35, w, 0.003], [0, y0 + len * 0.84, bend * 0.75, w * 0.85, 0.003]], M(col, { r: 0.8, k: 'pelo' }), 6, 2);
    loft(g, [[0, y0 + len * 0.8, bend * 0.7, w * 0.88, 0.0035], [0, y0 + len * 0.93, bend * 0.9, w * 0.62, 0.003], [0, y0 + len, bend, 0.004, 0.002]], M(tip, { r: 0.8, k: 'pelo' }), 6, 2);
    loft(g, [[0, y0 - 0.02, 0.003, 0.002, 0.002], [0, y0 + len * 0.55, bend * 0.35 + 0.003, 0.002, 0.002], [0, y0 + len * 0.95, bend * 0.92 + 0.003, 0.001, 0.001]], M(0xf3ead2), 4, 2);
  }
  // Tela que envuelve la cabeza y deja libre la cara
  function wrap(h, m, vol, low, fem) {
    shell(h, m, fem, function (x, y, z, a) {
      var k = Math.max(smooth(0.042, 0.055, y), smooth(0.85, 1.05, Math.abs(a)) * smooth(low - 0.01, low + 0.01, y)), w = 1 - 0.16 * (0.5 + 0.5 * Math.sin(a * 13 + y * 30));
      return { off: -0.004 + (vol + 0.0035 * Math.sin(a * 13 + y * 30)) * k, tint: [w, w, w], on: k > 0.02 };
    });
  }
  function lappets(h, m, edge) {
    [-1, 1].forEach(function (d) {
      loft(h, [[d * 0.074, 0.03, 0.0, 0.012, 0.03], [d * 0.092, -0.04, 0.004, 0.012, 0.036], [d * 0.082, -0.1, 0.045, 0.02, 0.014], [d * 0.066, -0.19, 0.082, 0.022, 0.006]], m, 10, 3);
      for (var i = 0; i < 4; i++) box(h, 0.046 - i * 0.001, 0.007, 0.017, edge, d * (0.079 - i * 0.004), -0.108 - i * 0.022, 0.056 + i * 0.0085);
    });
    loft(h, [[0, 0.03, -0.06, 0.08, 0.03], [0, -0.06, -0.085, 0.092, 0.022], [0, -0.15, -0.095, 0.07, 0.016], [0, -0.21, -0.1, 0.035, 0.012]], m, 14, 3);
  }

  // Todos los sombreros se construyen con la cabeza en el origen.
  function hat(h, style, C, o) {
    var a = M(C.a), b = M(C.b), gold = metal(GOLD), steel = metal(STEEL), dark = M(DARK), i, m;
    function hair(col) { hairCap(h, col, o.lower === 'dress'); if (o.lower === 'dress') loft(h, [[0, 0.02, -0.075, 0.055, 0.03], [0, -0.06, -0.09, 0.062, 0.026], [0, -0.17, -0.1, 0.05, 0.02], [0, -0.26, -0.105, 0.02, 0.01]], M(col, { r: 0.75, k: 'pelo' }), 14, 3); }
    function crown(y, r) {
      cyl(h, r, r * 0.9, 0.05, gold, 0, y, 0, 10);
      for (i = 0; i < 6; i++) cone(h, 0.016, 0.05, gold, Math.sin(i * PI / 3) * r * 0.9, y + 0.05, Math.cos(i * PI / 3) * r * 0.9, 5);
    }
    function feathers(n, len, col, spread, back) {
      for (i = 0; i < n; i++) {
        var ang = (i - (n - 1) / 2) * spread;
        var fg = sub(h, 0, 0.03, back); fg.rotation.z = -ang; plume(fg, 0.065, len * 1.12, 0.021, col, i);
      }
    }
    switch (style) {
      case 'galea':
        dome(h, 0.096, steel, 0, 0.005, 0);
        m = torus(h, 0.094, 0.006, PI, metal(GOLD), 0, 0.008, 0); m.rotation.x = PI / 2;
        for (i = 0; i < 11; i++) { // cresta de crines en abanico
          var ca = (i - 5) * 0.27, cg = sub(h, 0, 0.005, 0); if (o.crestT) cg.rotation.z = -ca; else cg.rotation.x = -ca;
          loft(cg, [[0, 0.09, 0, o.crestT ? 0.017 : 0.009, 0.014], [0, 0.13, 0, o.crestT ? 0.02 : 0.013, 0.017], [0, 0.17, 0, o.crestT ? 0.021 : 0.014, 0.019]], M(i % 2 ? C.a : (o.crest || 0xc03a2c), { r: 0.95 }), 8, 2);
        }
        [-1, 1].forEach(function (d) { loft(h, [[d * 0.084, 0.012, 0.022, 0.004, 0.026], [d * 0.077, -0.03, 0.028, 0.004, 0.028], [d * 0.062, -0.062, 0.046, 0.004, 0.02], [d * 0.05, -0.078, 0.056, 0.003, 0.01]], steel, 8, 2); });
        cyl(h, 0.095, 0.125, 0.03, steel, 0, -0.055, -0.03, 14).scale.z = 0.7;
        break;
      case 'jingasa':
        cone(h, 0.16, 0.075, M(o.hatC || DARK, { r: 0.35 }), 0, 0.04, 0, 14);
        sph(h, 0.014, gold, 0, 0.075, 0.07);
        break;
      case 'kabuto':
        dome(h, 0.1, M(o.hatC || DARK, { r: 0.3 }), 0, 0.005, 0);
        add(h, new T.CylinderGeometry(0.1, 0.17, 0.07, 14, 1, true, PI / 3, PI * 4 / 3), M(o.hatC || DARK, { r: 0.3, side: 1 }), 0, -0.02, 0);
        m = torus(h, o.horns || 0.085, 0.011, PI, gold, 0, 0.15 + (o.horns || 0.085) * 0.5, 0.075);
        m.rotation.z = PI;
        sph(h, 0.02, gold, 0, 0.075, 0.09);
        break;
      case 'capucha':
        m = M(o.hatC || 0xe9e2d0, { r: 0.85 }); wrap(h, m, 0.016, -0.1);
        loft(h, [[0, -0.045, -0.03, 0.075, 0.062], [0, -0.085, -0.02, 0.088, 0.08], [0, -0.13, -0.012, 0.13, 0.1], [0, -0.165, -0.008, 0.16, 0.112]], m, 22, 2);
        break;
      case 'mono':
        hair(0x1b1716); sph(h, 0.045, M(0x1b1716), 0, 0.1, -0.03);
        m = torus(h, 0.086, 0.011, 0, M(o.hatC || 0xf2efe6), 0, 0.03, 0); m.rotation.x = PI / 2;
        break;
      case 'laurel':
        hair(0x4a3423);
        m = torus(h, 0.088, 0.014, 0, gold, 0, 0.035, 0); m.rotation.x = PI / 2 - 0.25;
        break;
      case 'tiara':
        hair(o.hair || 0x3a271b); sph(h, 0.05, M(o.hair || 0x3a271b), 0, 0.06, -0.07);
        m = torus(h, 0.08, 0.012, 0, gold, 0, 0.05, 0); m.rotation.x = PI / 2 - 0.3;
        sph(h, 0.016, b, 0, 0.085, 0.065);
        break;
      case 'nemes':
        m = M(o.hatC || GOLD, { r: 0.75 }); wrap(h, m, 0.013, -0.06); lappets(h, m, b);
        m = torus(h, 0.083, 0.0065, PI, b, 0, 0.046, -0.002); m.rotation.x = PI / 2 - 0.12;
        sph(h, 0.014, gold, 0, 0.06, 0.085);
        break;
      case 'pschent':
        cyl(h, 0.105, 0.088, 0.1, M(0xb3261e), 0, 0.03, 0, 12);
        sph(h, 0.058, M(0xf3efe2), 0, 0.17, -0.01, 1, 1.9, 1);
        m = M(GOLD, { r: 0.75 }); wrap(h, m, 0.011, -0.06); lappets(h, m, b);
        sph(h, 0.016, gold, 0, 0.07, 0.095);
        break;
      case 'nefertiti':
        cyl(h, 0.115, 0.082, 0.17, b, 0, 0.03, -0.01, 12);
        cyl(h, 0.103, 0.097, 0.025, gold, 0, 0.1, -0.01, 12);
        hair(DARK);
        break;
      case 'vikingo':
        dome(h, 0.096, steel, 0, 0.005, 0);
        cone(h, 0.03, 0.05, steel, 0, 0.09, 0, 8);
        box(h, 0.022, 0.08, 0.02, steel, 0, -0.005, 0.09);
        m = torus(h, 0.095, 0.012, 0, o.crownV ? gold : M(0x6b5a48), 0, 0.012, 0); m.rotation.x = PI / 2;
        if (o.crownV) crown(0.03, 0.098);
        break;
      case 'trenzas':
        hair(0xd9b45a);
        [-1, 1].forEach(function (d) { for (i = 0; i < 9; i++) sph(h, 0.019 - i * 0.0009, M(0xd9b45a, { r: 0.95 }), d * (0.078 + (i % 2) * 0.007), -0.035 - i * 0.021, 0.012 + i * 0.006, 1, 1.1, 0.85); });
        m = torus(h, 0.086, 0.011, 0, gold, 0, 0.035, 0); m.rotation.x = PI / 2;
        break;
      case 'capacete':
        dome(h, 0.093, steel, 0, 0.01, 0);
        cyl(h, 0.15, 0.15, 0.012, steel, 0, 0.012, 0, 14);
        break;
      case 'yelmo':
        cyl(h, 0.098, 0.098, 0.2, steel, 0, -0.1, 0, 12);
        box(h, 0.12, 0.016, 0.02, dark, 0, 0.02, 0.092);
        box(h, 0.018, 0.12, 0.02, gold, 0, -0.015, 0.094);
        cyl(h, 0.02, 0.03, 0.11, b, 0, 0.1, 0, 6);
        break;
      case 'mitra':
        m = cone(h, 0.1, 0.22, M(0xf3efe2), 0, 0.04, 0, 4); m.scale.z = 0.55; m.rotation.y = 0;
        cyl(h, 0.092, 0.092, 0.03, gold, 0, 0.035, 0, 12);
        box(h, 0.02, 0.12, 0.01, gold, 0, 0.12, 0.03);
        break;
      case 'coronaR':
        hair(o.hair || 0x7a4a22);
        cyl(h, 0.1, 0.13, 0.2, M(0xf3efe2, { side: 1 }), 0, -0.2, -0.045, 10);
        crown(0.06, 0.07);
        break;
      case 'corona':
        hair(o.hair || 0x4a3423);
        crown(0.055, 0.082);
        sph(h, 0.07, b, 0, 0.085, 0, 1, 0.7, 1);
        break;
      case 'piel':
        dome(h, 0.098, M(o.hatC || C.a), 0, 0.01, 0);
        cone(h, 0.045, 0.09, b, 0, 0.09, 0, 8);
        m = torus(h, 0.098, 0.026, 0, M(0x5a4130, { r: 0.95 }), 0, 0.02, 0); m.rotation.x = PI / 2;
        if (o.goldTop) sph(h, 0.022, gold, 0, 0.19, 0);
        break;
      case 'chaman':
        m = torus(h, 0.095, 0.026, 0, M(0x5a4130, { r: 0.95 }), 0, 0.03, 0); m.rotation.x = PI / 2;
        dome(h, 0.094, M(0x5a4130, { r: 0.95 }), 0, 0.02, 0);
        feathers(5, 0.14, 0xf0ead8, 0.42, -0.04);
        break;
      case 'bogtag':
        hair(DARK);
        cyl(h, 0.045, 0.06, 0.24, b, 0, 0.06, 0, 8);
        cyl(h, 0.085, 0.045, 0.05, b, 0, 0.3, 0, 8);
        cyl(h, 0.062, 0.062, 0.02, gold, 0, 0.07, 0, 8);
        sph(h, 0.02, gold, 0, 0.37, 0);
        break;
      case 'cinta':
        hair(DARK);
        m = torus(h, 0.087, 0.012, 0, b, 0, 0.03, 0); m.rotation.x = PI / 2;
        feathers(3, 0.1, C.a, 0.35, -0.06);
        break;
      case 'plumas':
        hair(DARK);
        cyl(h, 0.09, 0.09, 0.03, gold, 0, 0.02, 0, 12);
        feathers(o.featherN || 7, o.featherL || 0.17, o.featherC || C.a, 0.3, -0.045);
        break;
      case 'penacho':
        hair(DARK);
        cyl(h, 0.092, 0.092, 0.04, gold, 0, 0.02, 0, 12);
        feathers(11, 0.3, C.a, 0.24, -0.05);
        feathers(7, 0.15, C.b, 0.3, -0.035);
        sph(h, 0.02, M(0x29b6c9), 0, 0.045, 0.085);
        break;
      case 'galera':
        cyl(h, 0.078, 0.07, 0.14, dark, 0, 0.04, 0, 12);
        cyl(h, 0.115, 0.115, 0.012, dark, 0, 0.035, 0, 12);
        cyl(h, 0.018, 0.026, 0.1, M(o.plume || 0xf2f2f2), 0.05, 0.13, 0.05, 6);
        disc(h, 0.022, 0.008, M(0x74acdf), 0, 0.1, 0.076);
        break;
      case 'shako':
        cyl(h, 0.082, 0.09, 0.15, M(o.hatC || DARK), 0, 0.035, 0, 12);
        box(h, 0.12, 0.012, 0.06, dark, 0, 0.04, 0.09);
        cyl(h, 0.02, 0.03, 0.13, b, 0, 0.18, 0.06, 6);
        disc(h, 0.026, 0.008, gold, 0, 0.11, 0.088);
        break;
      case 'chambergo':
        hair(DARK);
        cyl(h, 0.15, 0.15, 0.012, dark, 0, 0.045, 0, 14);
        cyl(h, 0.07, 0.085, 0.07, dark, 0, 0.05, 0, 12);
        m = torus(h, 0.084, 0.008, 0, b, 0, 0.065, 0); m.rotation.x = PI / 2;
        break;
      case 'bicornio':
        sph(h, 0.1, dark, 0, 0.085, 0, 1.75, 0.75, 0.6);
        m = torus(h, 0.1, 0.008, PI, gold, 0, 0.09, 0); m.scale.set(1.75, 0.75, 1);
        disc(h, 0.024, 0.008, M(0x74acdf), 0.05, 0.1, 0.06);
        cyl(h, 0.015, 0.025, 0.1, M(0xf2f2f2), 0, 0.14, 0, 6);
        break;
      default:
        break;
    }
  }

  // ---------- Armas (mano derecha) ----------
  function weapon(b, kind, C, o) {
    var w = sub(b, kind === 'arco' ? -0.215 : 0.215, 0, 0.108), steel = metal(STEEL), gold = metal(GOLD), wood = M(WOOD), dark = M(DARK), m, g2;
    var top = o.top;
    switch (kind) {
      case 'lanza': case 'lanzaP':
        cyl(w, 0.011, 0.011, 0.82, wood, 0, 0.01, 0, 6);
        cone(w, 0.023, 0.09, steel, 0, 0.83, 0, 6);
        if (kind === 'lanzaP') box(w, 0.13, 0.07, 0.006, M(o.pennant || C.b), 0.075, 0.76, 0);
        break;
      case 'espada':
        m = add(w, new T.CylinderGeometry(0.008, 0.021, 0.36, 4), steel, 0, 0.59, 0); m.scale.z = 0.35;
        sph(w, 0.018, gold, 0, 0.32, 0);
        box(w, 0.11, 0.02, 0.026, gold, 0, 0.405, 0);
        cyl(w, 0.013, 0.013, 0.07, dark, 0, 0.33, 0, 6);
        break;
      case 'daga':
        m = add(w, new T.CylinderGeometry(0.003, 0.016, 0.17, 4), steel, 0, 0.5, 0); m.scale.z = 0.4;
        box(w, 0.06, 0.014, 0.02, gold, 0, 0.415, 0); cyl(w, 0.011, 0.011, 0.055, dark, 0, 0.36, 0, 6); sph(w, 0.014, gold, 0, 0.355, 0);
        break;
      case 'katana':
        g2 = sub(w, 0, 0.36, 0); g2.rotation.x = 0.45;
        box(g2, 0.018, 0.38, 0.008, steel, 0, 0.24, 0);
        cyl(g2, 0.028, 0.028, 0.01, gold, 0, 0.04, 0, 8);
        cyl(g2, 0.012, 0.012, 0.08, dark, 0, -0.04, 0, 6);
        break;
      case 'sable':
        g2 = sub(w, 0, 0.36, 0); g2.rotation.x = 0.3; g2.rotation.z = -0.1;
        box(g2, 0.02, 0.34, 0.008, steel, 0, 0.22, 0);
        m = torus(g2, 0.03, 0.007, PI, gold, 0, 0.02, 0.015); m.rotation.y = PI / 2;
        cyl(g2, 0.012, 0.012, 0.07, dark, 0, -0.03, 0, 6);
        break;
      case 'hacha':
        cyl(w, 0.012, 0.012, o.big ? 0.62 : 0.5, wood, 0, 0.18, 0, 6);
        var ax = new T.Shape(), k = o.big ? 1.35 : 1; ax.moveTo(0, 0.025 * k); ax.quadraticCurveTo(0.05 * k, 0.03 * k, 0.1 * k, 0.085 * k); ax.quadraticCurveTo(0.125 * k, 0, 0.1 * k, -0.075 * k); ax.quadraticCurveTo(0.05 * k, -0.025 * k, 0, -0.025 * k);
        [1, o.big ? -1 : 0].forEach(function (d) { if (!d) return; m = add(w, new T.ExtrudeGeometry(ax, { depth: 0.012, bevelEnabled: false, curveSegments: 6 }), steel, 0, o.big ? 0.72 : 0.62, d * -0.006); if (d < 0) m.rotation.y = PI; });
        break;
      case 'arco':
        g2 = sub(w, 0, 0.39, -0.02); g2.rotation.y = -PI / 2;
        m = torus(g2, 0.2, 0.011, PI, wood, 0, 0, 0); m.rotation.z = -PI / 2;
        cyl(g2, 0.004, 0.004, 0.4, M(0xeee8d8), 0, -0.2, 0, 4);
        break;
      case 'macuahuitl':
        box(w, 0.05, 0.3, 0.016, wood, 0, 0.56, 0);
        cyl(w, 0.012, 0.012, 0.1, wood, 0, 0.32, 0, 6);
        box(w, 0.014, 0.25, 0.024, M(0x16161c, { r: 0.2 }), -0.03, 0.57, 0);
        box(w, 0.014, 0.25, 0.024, M(0x16161c, { r: 0.2 }), 0.03, 0.57, 0);
        break;
      case 'mosquete':
        cyl(w, 0.012, 0.012, 0.52, dark, 0, 0.16, 0, 6);
        box(w, 0.03, 0.16, 0.04, wood, 0, 0.2, 0);
        cyl(w, 0.005, 0.005, 0.14, steel, 0, 0.68, 0, 5);
        break;
      case 'naginata':
        cyl(w, 0.011, 0.011, 0.74, dark, 0, 0.01, 0, 6);
        m = box(w, 0.032, 0.19, 0.008, steel, 0.012, 0.84, 0); m.rotation.z = -0.12;
        cyl(w, 0.018, 0.018, 0.02, gold, 0, 0.74, 0, 6);
        break;
      case 'cayado':
        cyl(w, 0.012, 0.012, 0.74, gold, 0, 0.01, 0, 6);
        m = torus(w, 0.04, 0.012, PI, gold, 0.04, 0.75, 0);
        box(w, 0.012, 0.03, 0.012, M(C.b), 0, 0.3, 0); box(w, 0.014, 0.03, 0.014, M(C.b), 0, 0.5, 0);
        break;
      case 'baston':
        cyl(w, 0.013, 0.013, 0.82, o.staffGold ? gold : wood, 0, 0.01, 0, 6);
        g2 = sub(w, 0, 0.85, 0);
        if (top === 'aguila') {
          sph(g2, 0.035, gold, 0, 0.03, 0.01); cone(g2, 0.012, 0.03, gold, 0, 0.02, 0.04, 5).rotation.x = PI / 2;
          box(g2, 0.2, 0.035, 0.015, gold, 0, 0.045, 0);
          box(g2, 0.15, 0.015, 0.015, gold, 0, -0.03, 0);
          box(g2, 0.12, 0.13, 0.006, M(C.a), 0, -0.1, 0);
        } else if (top === 'cruz') {
          box(g2, 0.026, 0.16, 0.026, gold, 0, 0.07, 0); box(g2, 0.11, 0.026, 0.026, gold, 0, 0.09, 0);
        } else if (top === 'sol') {
          disc(g2, 0.075, 0.012, gold, 0, 0.06, 0); disc(g2, 0.04, 0.02, M(C.b), 0, 0.06, 0);
        } else if (top === 'ankh') {
          torus(g2, 0.04, 0.013, 0, gold, 0, 0.07, 0); box(g2, 0.11, 0.022, 0.022, gold, 0, 0.02, 0);
        } else if (top === 'cuervo') {
          sph(g2, 0.04, M(0x15151a, { r: 0.4 }), 0, 0.035, 0, 0.9, 1, 1.5);
          cone(g2, 0.014, 0.04, M(0x3a3a3a), 0, 0.025, 0.065, 5).rotation.x = PI / 2;
          box(g2, 0.12, 0.012, 0.012, wood, 0, -0.01, 0);
        } else if (top === 'tug') {
          sph(g2, 0.03, gold, 0, 0.04, 0); cyl(g2, 0.055, 0.02, 0.13, M(0x1b1716), 0, -0.12, 0, 8);
        } else if (top === 'tambor') {
          disc(g2, 0.07, 0.03, M(0xe9d9b0), 0, 0.05, 0); m = torus(g2, 0.07, 0.01, 0, M(C.b), 0, 0.05, 0);
        }
        break;
      default: break;
    }
  }

  // ---------- Escudos (brazo izquierdo) ----------
  function shield(b, kind, C, o) {
    var s = sub(b, -0.215, 0.42, 0.13), c1 = M(o.sh1 || C.a), c2 = M(o.sh2 || C.b), gold = metal(GOLD), i, m;
    switch (kind) {
      case 'scutum':
        m = add(s, new T.CylinderGeometry(0.17, 0.17, 0.33, 14, 1, true, -0.68, 1.36), M(o.sh1 || C.a, { side: 1, r: 0.6 }), 0, 0, -0.14);
        for (i = -1; i <= 1; i += 2) { m = box(s, 0.075, 0.018, 0.01, gold, i * 0.062, 0, 0.022); m.rotation.y = i * 0.35; box(s, 0.012, 0.13, 0.01, gold, i * 0.03, 0, 0.03); }
        [0.16, -0.16].forEach(function (y) { add(s, new T.CylinderGeometry(0.175, 0.175, 0.016, 14, 1, true, -0.68, 1.36), M(GOLD, { side: 1, r: 0.35, m: 0.8 }), 0, y, -0.14); });
        sph(s, 0.034, gold, 0, 0, 0.034);
        break;
      case 'redondo':
        disc(s, 0.15, 0.022, c1, 0, 0, 0);
        for (i = 0; i < 4; i++) { m = add(s, new T.CylinderGeometry(0.146, 0.146, 0.028, 6, 1, false, i * PI / 2, PI / 4), c2, 0, 0, 0); m.rotation.x = PI / 2; }
        torus(s, 0.15, 0.011, 0, metal(0x8a8f98), 0, 0, 0);
        for (i = 0; i < 8; i++) sph(s, 0.009, metal(0xd0d4da), Math.sin(i * PI / 4) * 0.15, Math.cos(i * PI / 4) * 0.15, 0.012);
        sph(s, 0.035, metal(STEEL), 0, 0, 0.015);
        break;
      case 'heater':
        var hs = new T.Shape(); hs.moveTo(-0.105, 0.13); hs.lineTo(0.105, 0.13); hs.lineTo(0.105, 0.02); hs.quadraticCurveTo(0.1, -0.1, 0, -0.17); hs.quadraticCurveTo(-0.1, -0.1, -0.105, 0.02); hs.lineTo(-0.105, 0.13);
        add(s, new T.ExtrudeGeometry(hs, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 8 }), c1, 0, 0, -0.01);
        box(s, 0.2, 0.042, 0.042, c2, 0, 0.035, 0); box(s, 0.042, 0.26, 0.042, c2, 0, -0.01, 0);
        break;
      case 'egipcio':
        box(s, 0.18, 0.2, 0.024, M(0xc9a06a), 0, -0.05, 0);
        disc(s, 0.09, 0.024, M(0xc9a06a), 0, 0.05, 0);
        box(s, 0.18, 0.025, 0.03, c2, 0, -0.05, 0);
        break;
      case 'chimalli':
        disc(s, 0.15, 0.024, c1, 0, 0, 0); disc(s, 0.1, 0.03, c2, 0, 0, 0); disc(s, 0.045, 0.036, gold, 0, 0, 0);
        for (i = -2; i <= 2; i++) box(s, 0.03, 0.1, 0.01, i % 2 ? c1 : c2, i * 0.045, -0.18 + Math.abs(i) * 0.015, 0);
        break;
      default: break;
    }
  }

  // ---------- Soldado genérico ----------
  var TORSO = [[0.098, 0.33], [0.108, 0.37], [0.124, 0.43], [0.14, 0.5], [0.141, 0.54], [0.118, 0.58], [0.06, 0.605], [0.04, 0.61]];
  function around(b, n, r, y, sz, fn) {
    for (var i = 0; i < n; i++) {
      var an = i / n * PI * 2 + PI / n, o = fn(Math.sin(an) * r, y, Math.cos(an) * r * sz);
      o.rotation.y = an;
    }
  }
  function detail(b, kind, C, o) {
    var gold = metal(GOLD), i, row;
    if (kind === 'seg') {
      [[0.121, 0.405], [0.132, 0.45], [0.143, 0.495]].forEach(function (q) { cyl(b, q[0] + 0.004, q[0], 0.034, metal(0xc9ced6), 0, q[1], 0, 20).scale.z = 0.84; });
      around(b, 12, 0.142, 0.27, 0.95, function (x, y, z) { return box(b, 0.036, 0.13, 0.012, M(0x7a4a28), x, y, z); });
      around(b, 12, 0.147, 0.215, 0.95, function (x, y, z) { return box(b, 0.028, 0.02, 0.014, gold, x, y, z); });
    } else if (kind === 'lamel') {
      for (row = 0; row < 4; row++) {
        var rr = [0.112, 0.124, 0.137, 0.145][row], c = row % 2 ? C.b : (o.armor == null ? C.a : o.armor);
        around(b, 18, rr, 0.375 + row * 0.05, 0.84, function (x, y, z) { var pl = box(b, rr * 0.335, 0.05, 0.009, M(c, { r: 0.38 }), x, y, z); box(b, 0.006, 0.006, 0.012, M(row % 2 ? DARK : 0xd9c9a0), x * 1.02, y + 0.012, z * 1.02); return pl; });
      }
      if (o.lower !== 'none') around(b, 8, 0.15, 0.27, 0.95, function (x, y, z) { return box(b, 0.085, 0.13, 0.014, M(o.armor == null ? C.a : o.armor, { r: 0.45 }), x, y, z); });
      [-1, 1].forEach(function (sd) { // hombreras cuadradas
        for (i = 0; i < 3; i++) box(b, 0.03, 0.04, 0.12, M(i % 2 ? C.b : C.a, { r: 0.45 }), sd * (0.185 + i * 0.006), 0.545 - i * 0.042, 0).rotation.z = sd * 0.25;
      });
    } else if (kind === 'malla') {
      // la malla de anillos la dibuja el material; acá va el faldón y el cuello
      if (o.lower !== 'none') cloth(b, 0.112, 0.158, 0.13, 9, 0.05, malla(o.armor), 0.245, { sz: 0.9 });
      torus(b, 0.062, 0.012, 0, malla(o.armor), 0, 0.592, 0).rotation.x = PI / 2;
    } else if (kind === 'botones') {
      box(b, 0.1, 0.17, 0.012, M(o.plastron == null ? C.b : o.plastron), 0, 0.47, 0.115).rotation.x = 0.1;
      for (i = 0; i < 4; i++) { sph(b, 0.01, gold, -0.036, 0.41 + i * 0.042, 0.118 + i * 0.004); sph(b, 0.01, gold, 0.036, 0.41 + i * 0.042, 0.118 + i * 0.004); }
      cyl(b, 0.055, 0.06, 0.035, M(o.plastron == null ? C.b : o.plastron), 0, 0.59, 0, 12);
    } else if (kind === 'cruz') {
      [1, -1].forEach(function (d) {
        box(b, 0.036, 0.2, 0.014, M(o.cruz == null ? C.b : o.cruz), 0, 0.46, d * 0.116); box(b, 0.14, 0.036, 0.014, M(o.cruz == null ? C.b : o.cruz), 0, 0.485, d * 0.116);
      });
    }
  }

  // Proporciones humanas: piernas largas, cabeza chica. En la montura (lower: 'none') solo va el torso.
  function soldier(g, o, C) {
    var s = o.s || 1, root = new T.Group(), afoot = o.lower !== 'none';
    root.scale.set(s * 0.93, s, s * 0.93); root.position.set(0, o.y || 0, o.z || 0); g.add(root);
    var tunicC = o.tunic == null ? C.a : o.tunic, tunic = M(tunicC, { r: 0.85 });
    var armor = o.armorCloth ? M(o.armor == null ? C.a : o.armor, { r: 0.8 }) : metal(o.armor == null ? STEEL : o.armor);
    var skin = M(C.skin, { r: 0.55 }), trimC = o.trim == null ? C.b : o.trim, dark = M(DARK), m, i;
    var hips = bone(root, afoot ? 'cuerpo' : 'jinete', 0, afoot ? 0.36 : 0.34, 0), up = sub(hips, 0, afoot ? 0.1 : 0, 0), b = bone(up, 'torso', 0, 0.35, 0);
    if (afoot) {
      var gown = o.lower === 'robe' || o.lower === 'dress', dr = o.lower === 'dress';
      var leg = M(o.legs == null ? (gown ? tunicC : DARK) : o.legs, { r: 0.7 }), boot = M(o.boots == null ? 0x3a261a : o.boots, { r: 0.55 });
      [['L', -0.062], ['R', 0.062]].forEach(function (q) {
        var x = q[1], th = bone(hips, 'pierna' + q[0], x, 0.36, 0), sh = bone(th, 'pantorrilla' + q[0], x, 0.19, 0);
        loft(th, [[x * 0.88, 0.405, -0.002, 0.058, 0.064], [x * 0.95, 0.33, 0.004, 0.057, 0.062], [x, 0.25, 0.006, 0.048, 0.052], [x, 0.185, 0.004, 0.041, 0.043]], leg, 12, 2);
        sph(th, 0.03, leg, x, 0.192, 0.02, 1, 1.15, 0.8);
        loft(sh, [[x, 0.205, 0.002, 0.04, 0.041], [x, 0.155, -0.008, 0.041, 0.047], [x, 0.105, -0.007, 0.034, 0.037], [x, 0.05, -0.005, 0.027, 0.03]], leg, 12, 2);
        // bota: caña, pie con empeine y suela
        loft(sh, [[x, 0.135, -0.007, 0.041, 0.045], [x, 0.09, -0.006, 0.036, 0.04], [x, 0.045, -0.006, 0.033, 0.037], [x, 0.03, -0.004, 0.031, 0.036]], boot, 12, 2);
        loft(sh, [[x, 0.028, -0.036, 0.023, 0.022], [x, 0.034, -0.008, 0.029, 0.031], [x * 1.04, 0.027, 0.03, 0.031, 0.024], [x * 1.08, 0.019, 0.062, 0.029, 0.017], [x * 1.08, 0.015, 0.085, 0.018, 0.012]], boot, 12, 2);
        loft(sh, [[x, 0.006, -0.05, 0.02, 0.006], [x, 0.006, -0.01, 0.029, 0.006], [x * 1.05, 0.006, 0.04, 0.032, 0.006], [x * 1.08, 0.006, 0.088, 0.018, 0.006]], M(0x17110d, { r: 0.7 }), 10, 1);
      });
      if (gown) cloth(hips, 0.1, dr ? 0.25 : 0.19, 0.44, dr ? 11 : 9, 0.07, tunic, 0.03, { band: trimC, flare: dr ? 1.35 : 1 }).geometry.userData.skin = 'falda';
      else cloth(hips, 0.108, 0.16, 0.18, 10, 0.08, tunic, 0.28, { band: o.trim == null ? null : trimC, sz: 0.92 }).geometry.userData.skin = 'falda';
    }
    // Torso con pecho, cintura y espalda
    var fem = o.lower === 'dress', prof = new T.SplineCurve(TORSO.map(function (q) { return new T.Vector2(q[0], q[1]); })).getPoints(LOW ? 10 : 20);
    m = add(b, new T.LatheGeometry(prof, LOW ? 18 : 32), o.det === 'malla' ? malla(o.armor) : armor, 0, 0, 0);
    (function () {
      var ps = m.geometry.attributes.position, tn = new Float32Array(ps.count * 3), bare = (o.armor === C.skin || (o.armor === GOLD && !o.det)) && !fem;
      for (var i = 0; i < ps.count; i++) {
        var x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i) * 0.8, ax = Math.abs(x), f = z > 0 ? 1 : 0, gr = 0;
        if (fem) { x *= 0.9 - 0.1 * Math.exp(-Math.pow((y - 0.395) / 0.04, 2)); z += f * 0.024 * gs(ax, y, 0.047, 0.478, 0.034, 0.032); }
        else {
          x *= 1 + 0.07 * smooth(0.44, 0.54, y); z += f * 0.011 * gs(ax, y, 0.055, 0.508, 0.042, 0.03) - (1 - f) * 0.006 * Math.exp(-ax * ax / 0.0004);
          if (bare) { gr = f * Math.max(Math.exp(-Math.pow(x / 0.006, 2)) * smooth(0.54, 0.5, y), Math.exp(-Math.pow((y - 0.476 - ax * 0.12) / 0.006, 2)) * smooth(0.1, 0.07, ax), 0.7 * Math.max(Math.exp(-Math.pow((y - 0.44) / 0.005, 2)), Math.exp(-Math.pow((y - 0.405) / 0.005, 2))) * smooth(0.06, 0.03, ax)); z -= gr * 0.004; }
        }
        ps.setXYZ(i, x, y, z); tn[i * 3] = tn[i * 3 + 1] = tn[i * 3 + 2] = 1 - gr * 0.22;
      }
      m.geometry.setAttribute('tint', new T.BufferAttribute(tn, 3)); m.geometry.computeVertexNormals();
    })();
    if (o.det) detail(b, o.det, C, o);
    if (o.belt != null) { cyl(b, 0.116, 0.114, 0.034, M(o.belt, { r: 0.5 }), 0, 0.34, 0).scale.z = 0.88; box(b, 0.036, 0.03, 0.014, metal(GOLD), 0, 0.357, 0.104); }
    if (o.sash != null) { m = torus(b, 0.152, 0.017, 0, M(o.sash), 0, 0.465, 0); m.rotation.set(PI / 2, 0.82, 0); m.scale.set(0.98, 0.84, 1); }
    if (o.collar != null) { cyl(b, 0.085, 0.158, 0.05, metal(o.collar), 0, 0.553, 0, 20).scale.z = 0.86; cyl(b, 0.159, 0.159, 0.012, M(C.b), 0, 0.547, 0, 20).scale.z = 0.86; }
    if (o.poncho != null) {
      cloth(b, 0.07, 0.262, 0.34, 7, 0.08, M(o.poncho, { r: 0.95, k: 'tela' }), 0.27, { band: o.ponchoTrim || DARK, sz: 0.85 });
      cloth(b, 0.123, 0.2, 0.03, 7, 0.05, M(o.ponchoTrim || DARK), 0.43, { sz: 0.86 });
    }
    // Brazos: hombro, codo y muñeca
    var sleeve = M(o.sleeve == null ? tunicC : o.sleeve, { r: 0.8 }), fore = o.bare ? skin : sleeve, hand = {};
    [['R', 1], ['L', -1]].forEach(function (q) {
      var d = q[1], ar = bone(b, 'brazo' + q[0], d * 0.158, 0.545, 0), fo = bone(ar, 'ante' + q[0], d * 0.212, 0.415, 0);
      loft(ar, [[d * 0.152, 0.552, 0, 0.042, 0.046], [d * 0.172, 0.51, 0.002, 0.043, 0.046], [d * 0.194, 0.46, 0.003, 0.037, 0.041], [d * 0.212, 0.41, 0, 0.032, 0.034]], sleeve, 12, 2);
      loft(fo, [[d * 0.212, 0.419, -0.012, 0.032, 0.032], [d * 0.214, 0.411, 0.022, 0.036, 0.035], [d * 0.214, 0.401, 0.058, 0.029, 0.028], [d * 0.213, 0.393, 0.086, 0.021, 0.0205]], fore, 12, 2);
      fist(fo, d, skin);
      if (!o.bare && o.sleeve !== C.skin) { m = torus(fo, 0.023, 0.006, 0, o.epaul ? M(C.b) : sleeve, d * 0.213, 0.394, 0.08); m.scale.set(1.05, 1, 1); }
      else { m = cyl(fo, 0.027, 0.032, 0.034, M(0x5a3a24, { r: 0.5 }), 0, 0, 0, 12); m.position.set(d * 0.214, 0.399, 0.062); m.rotation.x = PI / 2 + 0.2; } // muñequera
      if (o.epaul) { sph(ar, 0.053, metal(GOLD), d * 0.165, 0.566, 0, 1.15, 0.38, 1); around(ar, 14, 0.052, 0.536, 1, function (x, y, z) { return cyl(ar, 0.006, 0.0065, 0.036, metal(GOLD), x + d * 0.17, y - 0.012, z, 5); }); }
      else if (o.shoulder != null || !o.armorCloth) pauldron(ar, d * 0.16, 0.55, d, o.shoulder != null ? metal(o.shoulder) : armor, metal(o.trim === GOLD || o.armor === GOLD ? 0x8a6418 : 0x6c727c));
      else loft(ar, [[d * 0.146, 0.586, 0, 0.016, 0.02], [d * 0.153, 0.571, 0, 0.036, 0.042], [d * 0.167, 0.535, 0.001, 0.048, 0.052], [d * 0.184, 0.488, 0.003, 0.0465, 0.05]], armor, 14, 2);
      hand[q[0]] = fo;
    });
    // Cabeza
    loft(b, [[0, 0.56, -0.01, 0.075, 0.05], [0, 0.585, -0.006, 0.043, 0.041], [0, 0.61, -0.002, 0.033, 0.036], [0, 0.645, 0.002, 0.034, 0.037]], skin, 14, 3);
    var hb = bone(b, 'cabeza', 0, 0.605, 0), hs = sub(hb, 0, 0.612, 0); hs.scale.setScalar(0.79); var h = sub(hs, 0, -0.605, 0);
    head(sub(h, 0, 0.68, 0), skin, fem, o, C.skin === 0xe8bc9a || C.skin === 0xe9c0a0 ? 0x3f6a86 : 0x3a2212);
    hat(sub(h, 0, 0.68, 0), o.hat, C, o);
    if (o.cape != null) {
      var cp = bone(b, 'capa', 0, 0.56, -0.07), len = afoot ? 0.6 : 0.42;
      cloth(cp, 0.128, o.lower === 'dress' ? 0.29 : 0.24, len, 9, 0.09, M(o.cape, { side: 1, r: 0.9 }), 0.58 - len, { start: PI - 1.25, len: 2.5, band: o.capeTrim == null ? GOLD : o.capeTrim, z: -0.012, flare: 1.1 }).geometry.userData.skin = 'capa';
      sph(b, 0.02, metal(GOLD), -0.1, 0.57, 0.075); sph(b, 0.02, metal(GOLD), 0.1, 0.57, 0.075);
      limb(b, -0.1, 0.57, 0.075, 0.1, 0.57, 0.075, 0.006, 0.006, metal(GOLD), 5);
    }
    if (o.banner != null) {
      cyl(b, 0.008, 0.008, 0.52, dark, 0, 0.42, -0.14, 6); box(b, 0.13, 0.012, 0.012, dark, 0, 0.94, -0.14);
      box(b, 0.12, 0.27, 0.008, M(o.banner), 0, 0.8, -0.14); disc(b, 0.036, 0.012, M(o.banner2 == null ? 0xf2efe6 : o.banner2), 0, 0.84, -0.14);
    }
    if (o.quiver) { m = cyl(b, 0.034, 0.028, 0.22, M(0x6a4326), 0.05, 0.38, -0.13, 10); m.rotation.z = -0.35; for (i = 0; i < 4; i++) { m = cyl(b, 0.004, 0.004, 0.09, M(WOOD), 0.085 + (i % 2) * 0.02, 0.56 + i * 0.006, -0.14 + (i > 1 ? 0.02 : 0), 4); m.rotation.z = -0.35; box(b, 0.014, 0.03, 0.004, M(C.b), 0.1 + (i % 2) * 0.02, 0.645, -0.14 + (i > 1 ? 0.02 : 0)); } }
    if (o.weapon === 'arco') weapon(bone(hand.L, 'armaL', -0.215, 0.39, 0.108), 'arco', C, o); // el arco va en la izquierda; la derecha tensa
    else if (o.weapon) weapon(bone(hand.R, 'arma', 0.215, 0.39, 0.108), o.weapon, C, o);
    if (o.shield) shield(hand.L, o.shield, C, o);
    return root;
  }

  // ---------- Monturas ----------
  function horseBody(g0, coat, maneC, clothC, trimC) {
    var c = M(coat, { r: 0.6 }), mane = M(maneC, { r: 0.95 }), hoof = M(DARK), leather = M(0x5a3420, { r: 0.5 }), gold = metal(GOLD), i, g = bone(g0, 'cuerpo', 0, 0.43, 0), nk = bone(g, 'cuello', 0, 0.48, 0.18), tl = bone(g, 'cola', 0, 0.5, -0.28);
    loft(g, [[0, 0.475, -0.305, 0.05, 0.055], [0, 0.465, -0.26, 0.108, 0.118], [0, 0.452, -0.17, 0.134, 0.145], [0, 0.43, -0.04, 0.127, 0.134], [0, 0.427, 0.07, 0.13, 0.142], [0, 0.45, 0.17, 0.114, 0.15], [0, 0.47, 0.245, 0.065, 0.095]], c, 20, 3);
    // Patas: muslo y caña articulados por separado
    [[-0.075, 0.19], [0.075, 0.19], [-0.08, -0.2], [0.08, -0.2]].forEach(function (p, n) {
      var x = p[0], z = p[1], hd = z < 0, kz = z + (hd ? -0.05 : 0.01), th = bone(g, 'pata' + n, x, 0.4, z), sh = bone(th, 'cana' + n, x, 0.2, kz);
      loft(th, hd ? [[x * 0.95, 0.46, z + 0.01, 0.05, 0.1], [x * 1.02, 0.37, z + 0.015, 0.05, 0.088], [x, 0.27, z - 0.02, 0.034, 0.052], [x, 0.195, kz, 0.026, 0.034]] : [[x * 0.95, 0.45, z, 0.045, 0.08], [x * 1.05, 0.36, z + 0.004, 0.045, 0.062], [x, 0.27, z + 0.006, 0.033, 0.04], [x, 0.195, kz, 0.028, 0.031]], c, 12, 2);
      loft(sh, [[x, 0.21, kz, 0.027, 0.031], [x, 0.165, kz + (hd ? 0.012 : -0.002), 0.019, 0.023], [x, 0.1, z - 0.003, 0.018, 0.022], [x, 0.072, z - 0.004, 0.024, 0.027], [x, 0.045, z + 0.008, 0.021, 0.024]], c, 10, 2);
      loft(sh, [[x, 0.05, z + 0.008, 0.026, 0.028], [x, 0.025, z + 0.014, 0.031, 0.035], [x, 0.003, z + 0.019, 0.034, 0.04]], hoof, 12, 1);
    });
    loft(nk, [[0, 0.455, 0.15, 0.078, 0.13], [0, 0.55, 0.205, 0.064, 0.108], [0, 0.65, 0.262, 0.049, 0.078], [0, 0.73, 0.302, 0.042, 0.06], [0, 0.765, 0.33, 0.032, 0.04]], c, 14, 3);
    loft(nk, [[0, 0.76, 0.312, 0.036, 0.04], [0, 0.742, 0.352, 0.046, 0.056], [0, 0.705, 0.4, 0.04, 0.047], [0, 0.66, 0.445, 0.031, 0.034], [0, 0.625, 0.48, 0.033, 0.033], [0, 0.605, 0.502, 0.024, 0.022]], c, 14, 3);
    [-1, 1].forEach(function (d) { sph(nk, 0.03, c, d * 0.022, 0.7, 0.355, 0.8, 1.1, 1.1); });
    [-1, 1].forEach(function (d) {
      cone(nk, 0.02, 0.065, c, d * 0.034, 0.785, 0.3, 6).rotation.z = -d * 0.15;
      sph(nk, 0.012, M(0x120c0a, { r: 0.15 }), d * 0.05, 0.725, 0.365); sph(nk, 0.008, hoof, d * 0.02, 0.622, 0.512);
      limb(nk, d * 0.042, 0.645, 0.445, d * 0.09, 0.6, 0.12, 0.007, 0.007, leather, 5); // riendas
      sph(nk, 0.012, gold, d * 0.044, 0.645, 0.445);
    });
    for (i = 0; i < 15; i++) { // crines en mechones que caen de un lado
      var my = 0.815 - i * 0.024, mz = 0.288 - i * 0.0135, w = 0.013 + (i % 3) * 0.003;
      loft(nk, [[0, my, mz, 0.01, 0.018], [0.03 + (i % 2) * 0.006, my - 0.012, mz - 0.006, w, 0.014], [0.062, my - 0.07 - (i % 4) * 0.008, mz + 0.004, 0.01, 0.014], [0.07, my - 0.125 - (i % 3) * 0.012, mz + 0.012, 0.003, 0.005]], mane, 6, 2);
    }
    for (i = -1; i <= 1; i++) loft(nk, [[0, 0.81, 0.305, 0.012, 0.012], [i * 0.012, 0.795, 0.35, 0.012, 0.009], [i * 0.017, 0.745, 0.388, 0.003, 0.003]], mane, 6, 2);
    for (i = -2; i <= 2; i++) loft(tl, [[0, 0.51, -0.285, 0.014, 0.014], [i * 0.01, 0.47, -0.36, 0.017, 0.02], [i * 0.017, 0.33, -0.395 - (i % 2) * 0.01, 0.018, 0.02], [i * 0.012, 0.15 + Math.abs(i) * 0.03, -0.385, 0.004, 0.005]], mane, 7, 3);
    var band = torus(nk, 0.048, 0.007, 0, leather, 0, 0.655, 0.43); band.rotation.x = -0.75;
    if (clothC != null) {
      var bl = cloth(g, 0.146, 0.2, 0.2, 8, 0.05, M(clothC, { r: 0.9, side: 1 }), 0.37, { band: trimC, sz: 1.05, z: -0.03 });
      bl.scale.z = 1; dome(g, 0.15, M(clothC, { r: 0.9 }), 0, 0.5, -0.03).scale.set(0.98, 0.62, 1.05);
      sph(g, 0.09, leather, 0, 0.585, -0.02, 1, 0.35, 1.2);
      for (i = -2; i <= 2; i++) sph(g, 0.012, gold, i * 0.045, 0.52 - (2 - Math.abs(i)) * 0.022, 0.285 - Math.abs(i) * 0.018);
    }
  }

  // o: { coat, mane, cloth, trim, rider, chariot }
  function mounted(g, o, C) {
    var k = sub(g, 0, 0, 0);
    if (o.chariot) {
      var hg = sub(k, 0, 0, 0.17); hg.scale.setScalar(0.78);
      horseBody(hg, o.coat, o.mane, null, null);
      var ct = bone(k, 'jinete', 0, 0.14, -0.27);
      var gold = metal(GOLD), wood = M(WOOD);
      box(ct, 0.3, 0.03, 0.27, wood, 0, 0.2, -0.25);
      box(ct, 0.3, 0.17, 0.02, M(C.b), 0, 0.3, -0.12); box(ct, 0.3, 0.02, 0.024, gold, 0, 0.39, -0.12);
      box(ct, 0.02, 0.15, 0.25, M(C.b), -0.15, 0.29, -0.24); box(ct, 0.02, 0.15, 0.25, M(C.b), 0.15, 0.29, -0.24);
      [-0.18, 0.18].forEach(function (x) {
        var wk = bone(ct, 'rueda' + (x < 0 ? 0 : 1), x, 0.14, -0.27), w = add(wk, new T.CylinderGeometry(0.14, 0.14, 0.024, 14), gold, x, 0.14, -0.27); for (var sp = 0; sp < 3; sp++) box(wk, 0.03, 0.03, 0.27, wood, x, 0.14, -0.27).rotation.x = sp * PI / 3; w.rotation.z = PI / 2;
        var hub = add(wk, new T.CylinderGeometry(0.035, 0.035, 0.04, 8), wood, x, 0.14, -0.27); hub.rotation.z = PI / 2;
      });
      box(ct, 0.016, 0.016, 0.3, wood, 0, 0.25, 0.02);
      soldier(ct, Object.assign({ s: 0.72, y: 0.215, z: -0.27 }, o.rider), C);
      k.scale.setScalar(0.92);
    } else {
      horseBody(k, o.coat, o.mane, o.cloth == null ? C.a : o.cloth, o.trim == null ? C.b : o.trim);
      var k2 = k.children[0].children[0], legC = M(o.rider.legs == null ? DARK : o.rider.legs);
      [-1, 1].forEach(function (d) { var bt = M(0x2a1a12, { r: 0.5 });
        loft(k2, [[d * 0.05, 0.6, -0.02, 0.05, 0.055], [d * 0.12, 0.575, 0.035, 0.05, 0.052], [d * 0.168, 0.525, 0.085, 0.041, 0.042], [d * 0.18, 0.485, 0.09, 0.036, 0.037], [d * 0.182, 0.43, 0.066, 0.034, 0.037], [d * 0.182, 0.36, 0.046, 0.026, 0.028]], legC, 12, 3);
        loft(k2, [[d * 0.182, 0.44, 0.069, 0.039, 0.042], [d * 0.182, 0.39, 0.053, 0.035, 0.037], [d * 0.182, 0.335, 0.045, 0.028, 0.031]], bt, 12, 2);
        loft(k2, [[d * 0.182, 0.325, 0.022, 0.02, 0.02], [d * 0.184, 0.328, 0.055, 0.027, 0.025], [d * 0.188, 0.318, 0.095, 0.026, 0.018], [d * 0.19, 0.314, 0.125, 0.015, 0.011]], bt, 10, 2);
        torus(k2, 0.034, 0.004, 0, metal(0x8a8f98), d * 0.186, 0.335, 0.08); limb(k2, d * 0.184, 0.37, 0.078, d * 0.15, 0.55, 0.02, 0.005, 0.005, M(0x4a2f1c, { r: 0.6 }), 5); });
      soldier(k2, Object.assign({ s: 0.74, y: 0.56 - 0.34 * 0.74, lower: 'none' }, o.rider), C);
      k.scale.setScalar(0.9);
    }
  }

  function jaguar(g, C) {
    var kk = sub(g, 0, 0, 0), k = bone(kk, 'cuerpo', 0, 0.3, 0), hd = bone(k, 'cuello', 0, 0.36, 0.2), tl = bone(k, 'cola', 0, 0.32, -0.3), c = M(0xd08f30, { r: 0.7, k: 'jaguar' }), spot = M(0x2a1a0e, { r: 0.8 }), pale = M(0xeedcb0, { r: 0.8, k: 'pelo' }), gold = metal(GOLD), m, i, q = 7;
    function rnd() { q = (q * 16807) % 2147483647; return q / 2147483647; }
    // Agazapado, a punto de saltar.
    loft(k, [[0, 0.3, -0.31, 0.06, 0.06], [0, 0.3, -0.25, 0.112, 0.112], [0, 0.297, -0.15, 0.122, 0.126], [0, 0.3, -0.02, 0.112, 0.112], [0, 0.315, 0.1, 0.12, 0.125], [0, 0.33, 0.2, 0.11, 0.115], [0, 0.345, 0.27, 0.06, 0.07]], c, 18, 3);
    sph(k, 0.1, pale, 0, 0.25, 0.02, 0.8, 0.75, 2);
    [-1, 1].forEach(function (d) {
      var fz = d > 0 ? 0.3 : 0.25, x = d * 0.085, n = d < 0 ? 0 : 1, f1 = bone(k, 'pata' + n, x, 0.31, 0.17), f2 = bone(f1, 'cana' + n, x, 0.17, fz - 0.06), b1 = bone(k, 'pata' + (n + 2), d * 0.1, 0.25, -0.2), b2 = bone(b1, 'cana' + (n + 2), d * 0.1, 0.1, -0.3);
      loft(f1, [[x * 0.9, 0.35, 0.16, 0.05, 0.075], [x, 0.29, 0.175, 0.056, 0.066], [x, 0.22, fz - 0.085, 0.045, 0.05], [x, 0.155, fz - 0.052, 0.038, 0.041]], c, 12, 3); loft(f2, [[x, 0.185, fz - 0.064, 0.038, 0.041], [x, 0.11, fz - 0.028, 0.036, 0.039], [x, 0.045, fz - 0.002, 0.034, 0.036]], c, 12, 2);
      sph(f2, 0.044, pale, x, 0.026, fz + 0.025, 1, 0.6, 1.35);
      loft(b1, [[d * 0.075, 0.33, -0.2, 0.045, 0.085], [d * 0.095, 0.25, -0.19, 0.056, 0.09], [d * 0.1, 0.17, -0.225, 0.043, 0.06], [d * 0.1, 0.09, -0.298, 0.03, 0.034]], c, 12, 3); loft(b2, [[d * 0.1, 0.115, -0.305, 0.028, 0.032], [d * 0.1, 0.07, -0.268, 0.028, 0.032], [d * 0.1, 0.03, -0.222, 0.032, 0.034]], c, 12, 2);
      sph(b2, 0.044, pale, d * 0.1, 0.026, -0.185, 1, 0.6, 1.35);
      for (i = -1; i <= 1; i++) { cone(f2, 0.007, 0.026, spot, x + i * 0.02, 0.012, fz + 0.076, 5).rotation.x = PI / 2; }
      // cara
      sph(hd, 0.032, c, d * 0.067, 0.515, 0.25, 1, 1.05, 0.55); sph(hd, 0.02, spot, d * 0.067, 0.515, 0.263, 1, 1, 0.5);
      sph(hd, 0.017, M(0xe8d23a, { r: 0.2 }), d * 0.04, 0.462, 0.355, 1.2, 0.8, 0.7); sph(hd, 0.0085, M(0x0d0906, { r: 0.1 }), d * 0.041, 0.462, 0.3665);
      sph(hd, 0.033, pale, d * 0.024, 0.405, 0.385, 1, 0.8, 1); cone(hd, 0.008, 0.032, M(0xfffbef, { r: 0.3 }), d * 0.022, 0.355, 0.398, 5).rotation.x = PI;
      m = box(hd, 0.034, 0.009, 0.012, spot, d * 0.04, 0.485, 0.35); m.rotation.z = d * 0.35;
    });
    limb(hd, 0, 0.35, 0.18, 0, 0.44, 0.26, 0.1, 0.085, c, 14);
    sph(hd, 0.092, c, 0, 0.45, 0.285, 1.02, 0.95, 1); sph(hd, 0.03, pale, 0, 0.372, 0.37, 1.1, 0.7, 1);
    sph(hd, 0.017, M(0x6a2a24), 0, 0.43, 0.418, 1.2, 0.8, 0.8);
    var tail = [[0, 0.32, -0.31], [0, 0.27, -0.42], [0.04, 0.33, -0.5], [0.07, 0.45, -0.5], [0.05, 0.54, -0.45]];
    for (i = 0; i < 4; i++) { limb(tl, tail[i][0], tail[i][1], tail[i][2], tail[i + 1][0], tail[i + 1][1], tail[i + 1][2], 0.026 - i * 0.002, 0.024 - i * 0.002, i === 3 ? spot : c, 8); sph(tl, 0.024 - i * 0.002, i > 1 ? spot : c, tail[i + 1][0], tail[i + 1][1], tail[i + 1][2]); }
    // las rosetas las pinta el material
    m = torus(k, 0.104, 0.018, 0, gold, 0, 0.385, 0.215); m.rotation.x = -0.75;
    disc(k, 0.032, 0.014, M(C.b), 0, 0.31, 0.3).rotation.x = PI / 2 - 0.3;
    for (i = -3; i <= 3; i++) { var fg = sub(hd, 0, 0.47, 0.215); fg.rotation.set(-0.25, 0, -i * 0.27); plume(fg, 0.075, 0.23 - Math.abs(i) * 0.014, 0.021, i % 2 ? C.b : C.a, i + 3); }
    kk.scale.setScalar(1.22); kk.position.z = 0.02;
  }

  // ---------- Torres ----------
  // Sillares salientes repartidos al azar (siempre igual) para que la piedra no quede lisa.
  function stones(g, color, n, seed, place) {
    var q = seed;
    function rnd() { q = (q * 16807) % 2147483647; return q / 2147483647; }
    for (var i = 0; i < n; i++) {
      var c = new T.Color(color).multiplyScalar(0.8 + rnd() * 0.35).getHex(), p = place(rnd(), rnd());
      var m = box(g, 0.07 + rnd() * 0.04, 0.035 + rnd() * 0.015, 0.016, M(c, { r: 0.95 }), p[0], p[1], p[2]);
      m.rotation.y = p[3] || 0;
    }
  }
  function wallStones(g, color, n, seed, half, y0, y1) {
    stones(g, color, n, seed, function (a, b) {
      var f = Math.floor(a * 4), t = (a * 4 - f - 0.5) * half * 1.6, y = y0 + b * (y1 - y0);
      return f === 0 ? [t, y, half, 0] : f === 1 ? [half, y, t, PI / 2] : f === 2 ? [t, y, -half, 0] : [-half, y, t, PI / 2];
    });
  }

  var towers = {
    romana: function (g, C) {
      var st = M(0xb9b1a0, { r: 0.9 }), i;
      cyl(g, 0.22, 0.27, 0.58, st, 0, 0, 0, 20); cyl(g, 0.29, 0.24, 0.09, st, 0, 0.58, 0, 20);
      stones(g, 0xb9b1a0, 34, 77, function (a, b) { var an = 0.5 + a * (PI * 2 - 1), y = 0.05 + b * 0.5, r = 0.272 - y * 0.086; return [Math.sin(an) * r, y, Math.cos(an) * r, an]; });
      for (i = 0; i < 8; i++) box(g, 0.085, 0.09, 0.085, st, Math.sin(i * PI / 4) * 0.245, 0.715, Math.cos(i * PI / 4) * 0.245).rotation.y = i * PI / 4;
      box(g, 0.1, 0.17, 0.03, M(DARK), 0, 0.085, 0.258);
      box(g, 0.15, 0.2, 0.012, M(C.a), 0, 0.38, 0.262); box(g, 0.17, 0.02, 0.016, metal(GOLD), 0, 0.485, 0.262);
      cyl(g, 0.01, 0.01, 0.34, M(WOOD), 0, 0.67, 0, 5);
      box(g, 0.16, 0.1, 0.008, M(C.a), 0.085, 0.95, 0); sph(g, 0.022, metal(GOLD), 0, 1.02, 0);
    },
    castillo: function (g, C) {
      var st = M(0xa7a6a0, { r: 0.9 }), i;
      box(g, 0.46, 0.6, 0.46, st, 0, 0.3, 0); wallStones(g, 0xa7a6a0, 26, 91, 0.231, 0.28, 0.56);
      for (i = 0; i < 4; i++) {
        var x = i % 2 ? 0.23 : -0.23, z = i < 2 ? 0.23 : -0.23;
        cyl(g, 0.085, 0.085, 0.76, st, x, 0, z, 8); cone(g, 0.11, 0.17, M(C.b), x, 0.76, z, 8);
      }
      [[0, 0.2], [0, -0.2], [0.2, 0], [-0.2, 0]].forEach(function (p) { box(g, 0.1, 0.08, 0.1, st, p[0], 0.64, p[1]); });
      box(g, 0.13, 0.2, 0.03, M(DARK), 0, 0.1, 0.225); disc(g, 0.065, 0.03, M(DARK), 0, 0.2, 0.225);
      box(g, 0.03, 0.09, 0.02, M(DARK), 0, 0.42, 0.232);
      cyl(g, 0.01, 0.01, 0.4, M(WOOD), 0, 0.6, 0, 5);
      box(g, 0.2, 0.13, 0.008, M(C.a), 0.105, 0.93, 0);
      box(g, 0.2, 0.03, 0.012, M(C.b), 0.105, 0.93, 0); box(g, 0.03, 0.13, 0.012, M(C.b), 0.105, 0.93, 0);
    },
    pagoda: function (g, C) {
      var wall = M(0xf2efe6), roof = M(0x2b303b, { r: 0.5 }), i, m;
      add(g, new T.CylinderGeometry(0.36, 0.41, 0.12, 4), M(0x8d8a84, { r: 0.9 }), 0, 0.06, 0).rotation.y = PI / 4;
      for (i = 0; i < 3; i++) {
        var w = 0.4 - i * 0.085, y = 0.12 + i * 0.25;
        box(g, w, 0.17, w, wall, 0, y + 0.085, 0);
        box(g, w * 0.3, 0.1, w + 0.01, M(C.b), 0, y + 0.06, 0);
        m = cone(g, (w + 0.16) / Math.SQRT2, 0.12, roof, 0, y + 0.165, 0, 4); m.rotation.y = PI / 4;
        m = add(g, new T.CylinderGeometry((w + 0.1) / Math.SQRT2, (w + 0.24) / Math.SQRT2, 0.035, 4), roof, 0, y + 0.165, 0); m.rotation.y = PI / 4;
        for (var c4 = 0; c4 < 4; c4++) { var sx = c4 % 2 ? 1 : -1, sz = c4 < 2 ? 1 : -1, e = (w + 0.22) / 2; sph(g, 0.02, metal(GOLD), sx * e, y + 0.165, sz * e); }
        for (c4 = -1; c4 <= 1; c4 += 2) { box(g, 0.012, 0.17, w + 0.012, M(0x4a2f22), c4 * w * 0.42, y + 0.085, 0); box(g, w + 0.012, 0.17, 0.012, M(0x4a2f22), 0, y + 0.085, c4 * w * 0.42); }
      }
      cyl(g, 0.012, 0.012, 0.1, metal(GOLD), 0, 0.88, 0, 5); sph(g, 0.028, metal(GOLD), 0, 0.99, 0);
    },
    obelisco: function (g, C) {
      var sand = M(0xdcc48e, { r: 0.85, k: 'piedra' }), m;
      box(g, 0.54, 0.1, 0.54, sand, 0, 0.05, 0); box(g, 0.38, 0.08, 0.38, sand, 0, 0.14, 0);
      m = add(g, new T.CylinderGeometry(0.078, 0.15, 0.68, 4), sand, 0, 0.52, 0); m.rotation.y = PI / 4;
      m = cone(g, 0.078, 0.11, metal(GOLD), 0, 0.86, 0, 4); m.rotation.y = PI / 4;
      for (var row = 0; row < 7; row++) for (var gl = 0; gl < 4; gl++) { // jeroglíficos
        var hw = 0.099 - row * 0.0068, an = gl * PI / 2, gw = [0.05, 0.02, 0.06, 0.03][(row + gl) % 4];
        m = box(g, gw, row % 2 ? 0.02 : 0.036, 0.008, M(row % 3 ? C.b : GOLD), Math.sin(an) * hw, 0.25 + row * 0.082, Math.cos(an) * hw); m.rotation.y = an;
      }
      box(g, 0.39, 0.02, 0.39, metal(GOLD), 0, 0.185, 0);
    },
    drakkar: function (g, C) {
      var k = sub(g, 0, 0, 0), wood = M(0x6b4423, { r: 0.8, k: 'madera' }), m, i;
      sph(k, 1, wood, 0, 0.19, 0, 0.19, 0.13, 0.44);
      box(k, 0.3, 0.02, 0.6, M(0x8a6238), 0, 0.24, 0);
      m = cyl(k, 0.028, 0.045, 0.3, wood, 0, 0.18, 0.4, 8); m.rotation.x = 0.5;
      sph(k, 0.05, metal(GOLD), 0, 0.5, 0.5, 0.8, 1, 1.3); cone(k, 0.02, 0.06, metal(GOLD), 0, 0.53, 0.5, 5);
      m = cyl(k, 0.02, 0.045, 0.28, wood, 0, 0.18, -0.4, 8); m.rotation.x = -0.5;
      cyl(k, 0.016, 0.016, 0.66, wood, 0, 0.22, 0, 6); box(k, 0.52, 0.022, 0.022, wood, 0, 0.84, 0);
      box(k, 0.48, 0.36, 0.01, M(0xf0ead8), 0, 0.65, 0.012);
      for (i = -1; i <= 1; i++) box(k, 0.07, 0.36, 0.014, M(C.b), i * 0.17, 0.65, 0.012);
      for (i = -1; i <= 1; i++) {
        [-1, 1].forEach(function (sd) {
          var d = add(k, new T.CylinderGeometry(0.062, 0.062, 0.02, 12), M(i ? C.b : GOLD), sd * 0.19, 0.24, i * 0.18); d.rotation.z = PI / 2;
        });
      }
      k.scale.setScalar(0.86);
    },
    yurta: function (g, C) {
      var felt = M(0xece5d3, { r: 0.9, k: 'tela' });
      cyl(g, 0.3, 0.3, 0.3, felt, 0, 0, 0, 16); cyl(g, 0.305, 0.305, 0.045, M(C.a), 0, 0.2, 0, 16);
      cone(g, 0.345, 0.2, felt, 0, 0.3, 0, 16); cyl(g, 0.07, 0.085, 0.045, M(C.b), 0, 0.47, 0, 10);
      box(g, 0.13, 0.21, 0.03, M(C.b), 0, 0.105, 0.295); box(g, 0.09, 0.17, 0.034, M(C.a), 0, 0.1, 0.295);
      cyl(g, 0.012, 0.012, 0.44, M(WOOD), 0, 0.5, 0, 5);
      sph(g, 0.034, metal(GOLD), 0, 0.96, 0); cyl(g, 0.06, 0.02, 0.14, M(0x1b1716), 0, 0.79, 0, 8);
      box(g, 0.15, 0.09, 0.008, M(C.a), 0.085, 0.7, 0);
    },
    piramide: function (g0, C) {
      var g = sub(g0, 0, 0, 0); g.scale.set(0.84, 1, 0.84);
      var st = M(0xb8a88c, { r: 0.9 }), i, m;
      for (i = 0; i < 4; i++) wallStones(g, 0xb8a88c, 12, 31 + i * 7, 0.331 - i * 0.07, 0.03 + i * 0.13, 0.1 + i * 0.13);
      for (i = 0; i < 11; i++) box(g, 0.15, 0.02, 0.035, M(0xe6dabf), 0, 0.03 + i * 0.047, 0.345 - i * 0.021);
      for (i = 0; i < 4; i++) box(g, 0.66 - i * 0.14, 0.13, 0.66 - i * 0.14, st, 0, 0.065 + i * 0.13, 0);
      m = box(g, 0.13, 0.6, 0.03, M(0xd8cbb0, { r: 0.9 }), 0, 0.26, 0.235); m.rotation.x = -0.42;
      box(g, 0.18, 0.14, 0.18, M(C.b), 0, 0.59, 0); box(g, 0.21, 0.05, 0.21, M(C.a), 0, 0.685, 0);
      box(g, 0.06, 0.09, 0.02, M(DARK), 0, 0.565, 0.092);
      box(g, 0.15, 0.07, 0.03, M(C.a), 0, 0.745, 0);
    },
    mangrullo: function (g, C) {
      var k = sub(g, 0, 0, 0), wood = M(0x7a5a3a, { r: 0.8, k: 'madera' }), i, m;
      [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(function (p) { cyl(k, 0.022, 0.026, 0.86, wood, p[0], 0, p[1], 6); });
      [0.18, 0.36].forEach(function (y) {
        box(k, 0.36, 0.02, 0.02, wood, 0, y, 0.17); box(k, 0.36, 0.02, 0.02, wood, 0, y, -0.17);
        box(k, 0.02, 0.02, 0.36, wood, 0.17, y, 0); box(k, 0.02, 0.02, 0.36, wood, -0.17, y, 0);
      });
      m = box(k, 0.42, 0.018, 0.018, wood, 0, 0.27, 0.172); m.rotation.z = 0.46;
      m = box(k, 0.42, 0.018, 0.018, wood, 0, 0.27, -0.172); m.rotation.z = -0.46;
      box(k, 0.46, 0.03, 0.46, wood, 0, 0.52, 0);
      box(k, 0.44, 0.02, 0.02, wood, 0, 0.66, 0.2); box(k, 0.44, 0.02, 0.02, wood, 0, 0.66, -0.2);
      box(k, 0.02, 0.02, 0.44, wood, 0.2, 0.66, 0); box(k, 0.02, 0.02, 0.44, wood, -0.2, 0.66, 0);
      m = cone(k, 0.38, 0.17, M(0xc9a85a, { r: 0.95 }), 0, 0.84, 0, 4); m.rotation.y = PI / 4;
      cyl(k, 0.009, 0.009, 0.3, wood, 0, 0.98, 0, 5);
      box(k, 0.2, 0.036, 0.008, M(0x74acdf), 0.105, 1.25, 0); box(k, 0.2, 0.036, 0.008, M(0xf5f5f5), 0.105, 1.214, 0); box(k, 0.2, 0.036, 0.008, M(0x74acdf), 0.105, 1.178, 0);
      sph(k, 0.012, metal(GOLD), 0.105, 1.214, 0.006);
      for (i = 0; i < 5; i++) box(k, 0.12, 0.014, 0.014, wood, 0, 0.06 + i * 0.1, 0.2);
      k.scale.setScalar(0.8);
    }
  };

  // ---------- Definición de ejércitos ----------
  var WHITE = 0xf1ece0;
  var list = [
    { id: 'roma', suelo: 0x8a8a4e, name: 'Roma', pais: 'Italia', lema: 'Las legiones del Imperio', pal: { a: 0xa8251d, b: 0xd9a92b }, alt: { a: 0x3d4496, b: 0xd9d4c4 }, skin: 0xdba87f,
      units: ['', 'Legionario', 'Équite', 'Aquilífero', 'Torre de vigía', 'Emperatriz', 'César'], tower: 'romana',
      fig: function (C) { return {
        p: { hat: 'galea', weapon: 'lanza', shield: 'scutum', legs: C.skin, bare: 1, det: 'seg' },
        n: { coat: 0x6b4a32, mane: 0x2a1c14, rider: { hat: 'galea', crestT: true, weapon: 'lanza', cape: C.a, bare: 1, det: 'seg', legs: C.skin } },
        b: { hat: 'galea', crest: 0x7a5a3a, weapon: 'baston', top: 'aguila', staffGold: true, cape: 0x7a5a3a, capeTrim: 0x4a3423, legs: C.skin, bare: 1, det: 'seg' },
        q: { lower: 'dress', tunic: WHITE, armor: WHITE, armorCloth: true, weapon: 'daga', hat: 'tiara', cape: C.a, collar: GOLD, bare: 1, trim: GOLD },
        k: { lower: 'robe', tunic: WHITE, armor: GOLD, hat: 'laurel', cape: 0x6a2c8f, weapon: 'espada', sleeve: WHITE, bare: 1, trim: 0x6a2c8f }
      }; } },
    { id: 'japon', suelo: 0x7a8a4a, name: 'Japón', pais: 'Japón', lema: 'Samuráis del shogunato', pal: { a: 0x25252f, b: 0xc5202f }, alt: { a: 0x8c1c2b, b: 0xd9a92b }, skin: 0xe9c6a2,
      units: ['', 'Ashigaru', 'Samurái', 'Monje guerrero', 'Castillo', 'Onna-musha', 'Shōgun'], tower: 'pagoda',
      fig: function (C) { return {
        p: { hat: 'jingasa', hatC: C.a, weapon: 'lanza', armor: C.a, armorCloth: true, banner: C.b, det: 'lamel' },
        n: { coat: 0x2c2a2a, mane: 0x111111, cloth: C.b, trim: GOLD, rider: { hat: 'kabuto', hatC: C.a, armor: C.a, armorCloth: true, weapon: 'katana', banner: C.b, det: 'lamel' } },
        b: { lower: 'robe', tunic: 0xe9e2d0, armor: 0xd98a2b, armorCloth: true, sleeve: 0xe9e2d0, hat: 'capucha', weapon: 'naginata' },
        q: { lower: 'dress', tunic: C.b, armor: C.a, armorCloth: true, det: 'lamel', hat: 'mono', weapon: 'naginata', belt: GOLD, trim: GOLD },
        k: { lower: 'robe', tunic: C.a, armor: C.b, hat: 'kabuto', hatC: C.a, horns: 0.12, weapon: 'katana', banner: C.b, banner2: GOLD, trim: GOLD, det: 'lamel', armorCloth: true }
      }; } },
    { id: 'egipto', suelo: 0xd2b070, name: 'Egipto', pais: 'Egipto', lema: 'El ejército del faraón', pal: { a: 0xefe5cf, b: 0x1f5fa8 }, alt: { a: 0x1c8a80, b: 0xd9a92b }, skin: 0xb9774f,
      units: ['', 'Lancero', 'Carro de guerra', 'Sacerdote', 'Obelisco', 'Reina', 'Faraón'], tower: 'obelisco',
      fig: function (C) { return {
        p: { boots: C.skin, hat: 'nemes', hatC: WHITE, weapon: 'lanza', shield: 'egipcio', armor: C.skin, armorCloth: true, sleeve: C.skin, belt: GOLD, legs: C.skin, tunic: C.a },
        n: { chariot: true, coat: 0xd8d0c0, mane: 0x8a7a66, rider: { hat: 'nemes', quiver: 1, weapon: 'arco', armor: C.skin, armorCloth: true, sleeve: C.skin, belt: GOLD, legs: C.skin, tunic: C.a } },
        b: { lower: 'robe', tunic: C.a, armor: C.skin, armorCloth: true, sleeve: C.skin, cape: 0xd3a04a, weapon: 'baston', top: 'ankh', staffGold: true, collar: GOLD },
        q: { lower: 'dress', tunic: C.a, armor: C.a, armorCloth: true, sleeve: C.skin, weapon: 'daga', hat: 'nefertiti', collar: GOLD, belt: GOLD },
        k: { lower: 'robe', tunic: C.a, armor: C.skin, armorCloth: true, sleeve: C.skin, hat: 'pschent', collar: GOLD, belt: C.b, weapon: 'cayado', trim: GOLD }
      }; } },
    { id: 'vikingos', suelo: 0xdfe7ec, name: 'Vikingos', pais: 'Escandinavia', lema: 'Incursores del norte', pal: { a: 0x6a4a30, b: 0xa8251d }, alt: { a: 0x2f4f5f, b: 0xd9b84a }, skin: 0xe8bc9a,
      units: ['', 'Hirdman', 'Jinete', 'Vidente', 'Drakkar', 'Escudera', 'Rey del mar'], tower: 'drakkar',
      fig: function (C) { return {
        p: { hat: 'vikingo', weapon: 'hacha', shield: 'redondo', sh1: C.b, sh2: 0xe9dfc8, armor: 0x8a8f98, beard: 0xb8793a, det: 'malla', legs: 0x5a4632 },
        n: { coat: 0x8a6a4a, mane: 0x3a2a1c, rider: { hat: 'vikingo', weapon: 'lanza', shield: 'redondo', sh1: C.b, sh2: 0xe9dfc8, armor: 0x8a8f98, beard: 0xb8793a, det: 'malla', legs: 0x5a4632 } },
        b: { lower: 'robe', tunic: 0x3b404b, armor: 0x3b404b, armorCloth: true, hat: 'capucha', hatC: 0x3b404b, weapon: 'baston', top: 'cuervo', beard: 0xd8d8d8 },
        q: { lower: 'dress', tunic: C.b, armor: 0x8a8f98, det: 'malla', hat: 'trenzas', weapon: 'espada', shield: 'redondo', sh1: C.a, sh2: GOLD },
        k: { tunic: C.b, armor: 0x8a8f98, det: 'malla', legs: 0x5a4632, hat: 'vikingo', crownV: true, cape: 0x8a7a66, weapon: 'hacha', big: true, beard: 0xc8862f, belt: GOLD }
      }; } },
    { id: 'inglaterra', suelo: 0x5f8446, name: 'Inglaterra', pais: 'Inglaterra', lema: 'Caballeros y arqueros medievales', pal: { a: 0xe9e6dc, b: 0xc8202f }, alt: { a: 0xc8202f, b: 0xe0b030 }, skin: 0xe9c0a0,
      units: ['', 'Arquero', 'Caballero', 'Obispo', 'Torreón', 'Reina', 'Rey'], tower: 'castillo',
      fig: function (C) { return {
        p: { hat: 'capacete', weapon: 'arco', armor: C.a, armorCloth: true, det: 'cruz', quiver: 1, belt: 0x4a3423, tunic: 0x4f6b3a, sleeve: 0x4f6b3a, legs: 0x4a3a2a },
        n: { coat: 0xddd8ce, mane: 0xbdb6a8, rider: { hat: 'yelmo', weapon: 'lanzaP', shield: 'heater', armor: C.a, armorCloth: true, det: 'cruz', shoulder: STEEL, legs: 0x8a8f98, sleeve: 0x8a8f98 } },
        b: { lower: 'robe', tunic: C.a, armor: C.b, armorCloth: true, hat: 'mitra', weapon: 'baston', top: 'cruz', staffGold: true, trim: GOLD },
        q: { lower: 'dress', tunic: C.b, armor: C.b, armorCloth: true, weapon: 'daga', hat: 'coronaR', cape: C.a, trim: GOLD, belt: GOLD },
        k: { tunic: C.b, armor: STEEL, hat: 'corona', cape: C.b, weapon: 'espada', shield: 'heater', beard: 0x6a4424, sleeve: 0x8a8f98, legs: 0x8a8f98, belt: GOLD, trim: GOLD }
      }; } },
    { id: 'mongolia', suelo: 0xb09c50, name: 'Mongolia', pais: 'Mongolia', lema: 'La horda de las estepas', pal: { a: 0x1f5aa0, b: 0xe08a1e }, alt: { a: 0x9c2f1f, b: 0xe8d08a }, skin: 0xdcab7a,
      units: ['', 'Arquero', 'Arquero a caballo', 'Chamán', 'Yurta', 'Katun', 'Gran Kan'], tower: 'yurta',
      fig: function (C) { return {
        p: { hat: 'piel', weapon: 'arco', quiver: 1, armor: C.a, armorCloth: true, belt: C.b, trim: C.b, legs: 0x5a4130 },
        n: { coat: 0x9a7a52, mane: 0x2a1c14, cloth: C.b, trim: C.a, rider: { hat: 'piel', weapon: 'arco', quiver: 1, armor: C.a, armorCloth: true, belt: C.b, trim: C.b, legs: 0x5a4130 } },
        b: { lower: 'robe', tunic: 0x5a4130, armor: 0x5a4130, armorCloth: true, hat: 'chaman', weapon: 'baston', top: 'tambor', belt: C.b },
        q: { lower: 'dress', tunic: C.b, armor: C.b, armorCloth: true, weapon: 'daga', hat: 'bogtag', collar: GOLD, trim: C.a, belt: C.a },
        k: { lower: 'robe', tunic: C.a, armor: GOLD, hat: 'piel', goldTop: true, cape: 0x6a5240, weapon: 'sable', beard: 0x1b1716, trim: GOLD, det: 'lamel', capeTrim: 0x4a3423 }
      }; } },
    { id: 'aztecas', suelo: 0x4c7436, name: 'Aztecas', pais: 'México', lema: 'Guerreros de Tenochtitlan', pal: { a: 0x1f8a5a, b: 0xd9481c }, alt: { a: 0xd6a81e, b: 0x1b8fae }, skin: 0xb0714a,
      units: ['', 'Guerrero', 'Jaguar', 'Sacerdote', 'Pirámide', 'Señora', 'Tlatoani'], tower: 'piramide',
      fig: function (C) { return {
        p: { hat: 'cinta', weapon: 'macuahuitl', shield: 'chimalli', tunic: WHITE, armor: WHITE, armorCloth: true, sleeve: C.skin, legs: C.skin, belt: C.b, trim: C.a, boots: C.skin },
        n: { jaguar: true },
        b: { lower: 'robe', tunic: 0x26262b, armor: 0x26262b, armorCloth: true, hat: 'plumas', featherC: C.b, weapon: 'baston', top: 'sol', collar: GOLD },
        q: { lower: 'dress', tunic: C.b, armor: WHITE, armorCloth: true, weapon: 'daga', hat: 'plumas', featherN: 5, featherL: 0.13, collar: GOLD, trim: C.a, sleeve: C.skin },
        k: { boots: C.skin, trim: C.b, tunic: WHITE, armor: GOLD, hat: 'penacho', cape: C.a, weapon: 'macuahuitl', shield: 'chimalli', legs: C.skin, sleeve: C.skin, belt: C.b }
      }; } },
    { id: 'argentina', suelo: 0x9a9460, name: 'Argentina', pais: 'Argentina', lema: 'El Ejército de los Andes', pal: { a: 0x1d2f6f, b: 0xc8202f }, alt: { a: 0x5f9fd8, b: 0xf2f2f2 }, skin: 0xe2b48e,
      units: ['', 'Patricio', 'Granadero a caballo', 'Gaucho lancero', 'Mangrullo', 'Capitana', 'Libertador'], tower: 'mangrullo',
      fig: function (C) { return {
        p: { hat: 'galera', weapon: 'mosquete', armor: C.a, armorCloth: true, sash: 0xf2f2f2, legs: 0xf2f2f2, belt: 0xf2f2f2, det: 'botones', boots: DARK },
        n: { coat: 0x4a3526, mane: 0x1b1716, cloth: C.a, trim: C.b, rider: { hat: 'shako', hatC: C.a, weapon: 'sable', armor: C.a, armorCloth: true, epaul: 1, det: 'botones', belt: 0xf2f2f2, legs: 0xf2f2f2 } },
        b: { tunic: 0x4a3a2a, armor: 0xf2f2f2, armorCloth: true, poncho: C.b, ponchoTrim: 0x1b1716, hat: 'chambergo', weapon: 'lanzaP', pennant: 0x74acdf, legs: 0x4a3a2a, beard: 0x2a1c14 },
        q: { lower: 'dress', tunic: C.a, armor: C.a, armorCloth: true, hat: 'tiara', hair: 0x2a1c14, sash: 0x74acdf, weapon: 'sable', epaul: 1, det: 'botones', trim: C.b },
        k: { armor: C.a, armorCloth: true, hat: 'bicornio', epaul: 1, det: 'botones', sash: 0x74acdf, belt: 0xf2f2f2, weapon: 'sable', legs: 0xf2f2f2, cape: C.a, boots: DARK, trim: GOLD }
      }; } }
  ];
  var byId = {};
  list.forEach(function (a) { byId[a.id] = a; });

  var SCALE = [0, 0.84, 1, 0.98, 1, 1.05, 1.14];
  var KEYS = ['', 'p', 'n', 'b', 'r', 'q', 'k'];

  // Une todas las mallas en una sola: el color y el acabado (tela, metal, piel...) quedan en los vértices.
  // Si la figura tiene articulaciones, cada vértice anota a qué hueso sigue.
  var finish = {};
  function finishMat(skinned) { var k = !!skinned; return finish[k] || (finish[k] = Detail.uber(k)); }
  var bandC = new T.Color(), NAMES = [['position', 3], ['normal', 3], ['color', 3], ['fin', 3], ['skinIndex', 4], ['skinWeight', 4]];
  function bake(root, bones, ao) { // bones: null o lista que se completa con { name, parent, p }
    root.updateMatrixWorld(true);
    var bk = { a: [[], [], [], [], [], []] }, index = {};
    if (bones) { bones.push({ name: 'raiz', parent: -1, p: new T.Vector3() });
      (function find(o, par) {
        if (o.userData.bone) { if (index[o.userData.bone] == null) index[o.userData.bone] = bones.length; o.userData.idx = bones.length; bones.push({ name: o.userData.bone, parent: par, p: new T.Vector3().setFromMatrixPosition(o.matrixWorld) }); par = bones.length - 1; }
        o.children.forEach(function (c) { find(c, par); });
      })(root, 0); }
    (function walk(o, bi) {
      if (bones && o.userData.bone) bi = o.userData.idx;
      o.children.forEach(function (c) { walk(c, bi); });
      if (!o.isMesh) return;
      var ud = o.geometry.userData, geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), band = ud.band;
      if (ud.flat) geo.computeVertexNormals();
      var ps = geo.attributes.position, n = ps.count, col = new Float32Array(n * 3), fin = new Float32Array(n * 3), tint = geo.attributes.tint && geo.attributes.tint.array, c = o.material.color, i, j;
      for (i = 0; i < n; i++) { fin[i * 3] = o.material.userData.k; fin[i * 3 + 1] = o.material.roughness; fin[i * 3 + 2] = o.material.metalness; }
      for (i = 0; i < n; i += 3) {
        var use = band && ps.getY(i) + ps.getY(i + 1) + ps.getY(i + 2) < band.y * 3 ? bandC.set(band.c).convertSRGBToLinear() : c;
        for (j = i; j < i + 3; j++) { col[j * 3] = use.r; col[j * 3 + 1] = use.g; col[j * 3 + 2] = use.b; }
      }
      if (tint) for (i = 0; i < n * 3; i++) col[i] *= tint[i];
      var si, sw;
      if (bones) {
        si = new Float32Array(n * 4); sw = new Float32Array(n * 4);
        var hh = ud.skin ? o.geometry.parameters.height : 1;
        for (i = 0; i < n; i++) {
          si[i * 4] = bi; sw[i * 4] = 1;
          if (!ud.skin) continue;
          var t = 0.5 - ps.getY(i) / hh; // 0 arriba, 1 en el ruedo
          if (ud.skin === 'capa') { si[i * 4 + 1] = index.torso; sw[i * 4 + 1] = 1 - smooth(0, 0.5, t); sw[i * 4] = 1 - sw[i * 4 + 1]; }
          else { var side = smooth(-0.09, 0.09, ps.getX(i)), q = smooth(0.05, 0.9, t) * 0.85; si[i * 4 + 1] = index.piernaL; si[i * 4 + 2] = index.piernaR; sw[i * 4] = 1 - q; sw[i * 4 + 1] = q * (1 - side); sw[i * 4 + 2] = q * side; }
        }
      }
      geo.applyMatrix4(o.matrixWorld);
      if (ao) for (i = 0; i < n; i++) { // sombra de contacto pintada, como el lavado de las miniaturas
        var k0 = 0.62 + 0.38 * Math.min(1, Math.max(0, (geo.attributes.position.getY(i) - 0.0) / 0.32));
        col[i * 3] *= k0; col[i * 3 + 1] *= k0; col[i * 3 + 2] *= k0;
      }
      [geo.attributes.position.array, geo.attributes.normal.array, col, fin, si, sw].forEach(function (a, q) { if (a) bk.a[q].push(a); });
    })(root, 0);
    var g = new T.BufferGeometry();
    NAMES.forEach(function (nm, q) {
      if (!bk.a[q].length) return;
      var len = 0, off = 0; bk.a[q].forEach(function (a) { len += a.length; });
      var A = q === 4 ? new Uint16Array(len) : new Float32Array(len); bk.a[q].forEach(function (a) { A.set(a, off); off += a.length; });
      g.setAttribute(nm[0], new T.BufferAttribute(A, nm[1]));
    });
    return [{ geo: g, mat: finishMat(bones) }];
  }
  function merge(group, ao) {
    var out = new T.Group();
    bake(group, null, ao).forEach(function (q) { var m = new T.Mesh(q.geo, q.mat); m.castShadow = m.receiveShadow = true; out.add(m); });
    return out;
  }

  // side: 1 blancas, -1 negras. alt: usar la paleta alternativa (cuando ambos bandos eligen el mismo ejército).
  // Devuelve un prototipo; cada pieza del tablero sale de spawn().
  function build(armyId, type, side, alt) {
    var A = byId[armyId] || list[0], pal = alt ? A.alt : A.pal;
    skinHex = A.skin; aspero = 'tela';
    var C = { a: pal.a, b: pal.b, skin: A.skin }, g = new T.Group(), i, q = type * 97 + 13, m;
    function rnd() { q = (q * 16807) % 2147483647; return q / 2147483647; }
    // Peana baja: marca el bando y acompaña a la figura, que camina sobre ella.
    var rim = M(side === 1 ? 0xf1e9d6 : 0x17171d, { r: 0.35 }), royal = type >= 5;
    lathe(g, [[0, 0], [0.37, 0], [0.375, 0.012], [0.365, 0.026], [0.335, 0.03], [0.33, 0.024]], rim, 0, 36);
    m = add(g, new T.TorusGeometry(0.352, 0.011, 8, 36), royal ? metal(GOLD) : M(C.a, { r: 0.4 }), 0, 0.028, 0); m.rotation.x = PI / 2;
    cyl(g, 0.332, 0.332, 0.024, M(royal ? 0xb08a34 : A.suelo, { r: 1 }), 0, 0.003, 0, 24);
    for (i = 0; i < 9 && !royal; i++) {
      var an = rnd() * PI * 2, r = 0.25 + rnd() * 0.06, tone = new T.Color(A.suelo).multiplyScalar(0.65 + rnd() * 0.35);
      cone(g, 0.01, 0.02 + rnd() * 0.02, M(tone.getHex(), { r: 1 }), Math.sin(an) * r, 0.026, Math.cos(an) * r, 4);
    }
    var base = merge(g), fig = new T.Group(), o = A.fig(C)[KEYS[type]] || {}, kind = 'pie', w = o.weapon || (o.rider && o.rider.weapon);
    if (type === 4) { // las torres avanzan sobre un carro de asedio
      kind = 'torre'; var wood = M(0x5a3d26, { r: 0.8, k: 'madera' }), tw = sub(fig, 0, 0.13, 0); tw.scale.setScalar(0.86);
      aspero = 'sillar'; towers[A.tower](tw, C); aspero = 'tela'; box(fig, 0.52, 0.05, 0.56, wood, 0, 0.105, 0);
      for (i = -2; i <= 2; i++) box(fig, 0.008, 0.054, 0.565, M(0x3a2616), i * 0.1, 0.105, 0);
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c, n) {
        var x = c[0] * 0.275, z = c[1] * 0.19, wh = bone(fig, 'rueda' + n, x, 0.085, z);
        m = add(wh, new T.CylinderGeometry(0.085, 0.085, 0.036, 14), wood, x, 0.085, z); m.rotation.z = PI / 2;
        m = add(wh, new T.CylinderGeometry(0.028, 0.028, 0.05, 8), metal(0x6b6f76), x, 0.085, z); m.rotation.z = PI / 2;
        for (var e = 0; e < 2; e++) box(wh, 0.042, 0.15, 0.018, M(0x3a2616), x, 0.085, z).rotation.x = e * PI / 2;
      });
    } else if (type === 2) { if (o.jaguar) { kind = 'felino'; jaguar(fig, C); } else { kind = o.chariot ? 'carro' : 'jinete'; mounted(fig, o, C); } }
    else soldier(fig, Object.assign({ s: SCALE[type] }, o), C);
    var bones = [], parts = bake(fig, bones, true), top = 0;
    // El modelado pone el arma en +x; mirando hacia +z eso es la izquierda, así que se espeja.
    bones.forEach(function (b) { b.p.x = -b.p.x; });
    parts.forEach(function (p) {
      ['position', 'normal'].forEach(function (nm) { var a = p.geo.attributes[nm].array; for (var e = 0; e < a.length; e += 3) a[e] = -a[e]; });
      ['position', 'normal', 'color', 'fin', 'skinIndex', 'skinWeight'].forEach(function (nm) {
        var at = p.geo.attributes[nm], a = at.array, z = at.itemSize, e, f, t;
        for (e = 0; e < a.length; e += z * 3) for (f = 0; f < z; f++) { t = a[e + z + f]; a[e + z + f] = a[e + 2 * z + f]; a[e + 2 * z + f] = t; }
      });
    });
    parts.forEach(function (p) { p.geo.computeBoundingBox(); top = Math.max(top, p.geo.boundingBox.max.y); });
    var style = kind === 'torre' ? 'roca' : kind === 'felino' ? 'zarpa' : w === 'arco' ? 'flecha' : w === 'mosquete' ? 'disparo' : /^(lanza|lanzaP|naginata|daga)$/.test(w) ? 'estocada' : 'corte';
    return { base: base, parts: parts, bones: bones, info: { h: top + 0.026, kind: kind, attack: style, weapon: w || '', armed: !!w, shield: !!(o.shield || (o.rider && o.rider.shield)), gown: o.lower === 'robe' || o.lower === 'dress', leg: 0.36 * (type === 2 ? 1 : SCALE[type]) } };
  }
  function spawn(pr) {
    var fig = new T.Group(), rig = {}, bs = [], inv = [], meshes = [];
    pr.bones.forEach(function (b) {
      var o = new T.Bone(), par = b.parent < 0 ? null : pr.bones[b.parent];
      o.position.copy(b.p); if (par) { o.position.sub(par.p); bs[b.parent].add(o); } else fig.add(o);
      o.userData.y0 = o.position.y; if (!rig[b.name]) rig[b.name] = o; bs.push(o); inv.push(new T.Matrix4().makeTranslation(-b.p.x, -b.p.y, -b.p.z));
    });
    var sk = new T.Skeleton(bs, inv);
    pr.parts.forEach(function (p) { var m = new T.SkinnedMesh(p.geo, p.mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bind(sk, new T.Matrix4()); fig.add(m); meshes.push(m); });
    fig.position.y = 0.026;
    return { fig: fig, rig: rig, skeleton: sk, base: pr.base.clone(), info: pr.info };
  }
  function discard(pr) { pr.parts.forEach(function (p) { p.geo.dispose(); }); pr.base.children.forEach(function (m) { m.geometry.dispose(); }); }

  // Edificio suelto, para el paisaje.
  function structure(armyId) {
    var A = byId[armyId], g = new T.Group(), was = aspero; aspero = 'sillar';
    towers[A.tower](g, { a: A.pal.a, b: A.pal.b, skin: A.skin });
    aspero = was; return merge(g);
  }

  root.Armies = { list: list, byId: byId, build: build, spawn: spawn, discard: discard, structure: structure,
    kit: { M: M, loft: loft, cloth: cloth, disc: disc, torus: torus, metal: metal, add: add, cyl: cyl, cone: cone, box: box, sph: sph, limb: limb, sub: sub, merge: merge } };
})(window);

/* Imperios en jaque: actuación de las miniaturas. Marcha, guardia, golpes, defensas y caídas.
   window.Actors = { pose(o, p), keys(p0, p1, k), gait(o, dist, run), idle(o, t), moves, deaths }
   Una pose es un mapa canal → ángulo. Ángulos en x: positivo inclina hacia adelante lo que apunta arriba,
   y hacia atrás lo que cuelga (piernas y brazos avanzan con valores negativos). */
(function () {
  'use strict';
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, max = Math.max;
  // canal: [hueso, eje]
  var CH = {
    bx: ['cuerpo', 'x'], bz: ['cuerpo', 'z'], jx: ['jinete', 'x'], jz: ['jinete', 'z'],
    t: ['torso', 'x'], ty: ['torso', 'y'], tz: ['torso', 'z'], h: ['cabeza', 'x'], hy: ['cabeza', 'y'], hz: ['cabeza', 'z'], cape: ['capa', 'x'],
    aR: ['brazoR', 'x'], aRz: ['brazoR', 'z'], fR: ['anteR', 'x'], w: ['arma', 'x'], wz: ['arma', 'z'],
    aL: ['brazoL', 'x'], aLz: ['brazoL', 'z'], fL: ['anteL', 'x'], wL: ['armaL', 'x'],
    pR: ['piernaR', 'x'], pRz: ['piernaR', 'z'], kR: ['pantorrillaR', 'x'], pL: ['piernaL', 'x'], pLz: ['piernaL', 'z'], kL: ['pantorrillaL', 'x'],
    n: ['cuello', 'x'], nz: ['cuello', 'z'], tail: ['cola', 'x'], tailz: ['cola', 'z'],
    p0: ['pata0', 'x'], p1: ['pata1', 'x'], p2: ['pata2', 'x'], p3: ['pata3', 'x'], c0: ['cana0', 'x'], c1: ['cana1', 'x'], c2: ['cana2', 'x'], c3: ['cana3', 'x'],
    r0: ['rueda0', 'x'], r1: ['rueda1', 'x'], r2: ['rueda2', 'x'], r3: ['rueda3', 'x']
  }, NAMES = Object.keys(CH);

  // Altura de cadera que deja apoyado el pie más bajo: nadie flota ni se hunde.
  function hip(p) {
    function leg(a, k) { var th = 0.47 * cos(a), sh = 0.53 * cos(a + k); return max(th + 0.06, th + sh); }
    return max(leg(p.pL || 0, p.kL || 0), leg(p.pR || 0, p.kR || 0)) - 1;
  }
  function pose(o, p) { // aplica y recuerda la pose
    var rig = o.userData.rig, i, c, b; o.userData.pose = p;
    for (i = 0; i < NAMES.length; i++) { c = CH[NAMES[i]]; b = rig[c[0]]; if (b) b.rotation[c[1]] = p[NAMES[i]] || 0; }
    b = rig.cuerpo;
    if (b) { var by = p.by != null ? p.by : o.userData.kind === 'pie' ? hip(p) : 0; b.position.y = b.userData.y0 * (1 + by); }
  }
  function keys(a, b, k) { // mezcla dos poses
    var out = {}, q; for (q in a) out[q] = a[q] * (1 - k); for (q in b) out[q] = (out[q] || 0) + b[q] * k;
    if (a.by == null && b.by == null) delete out.by;
    else out.by = (a.by == null ? hip(a) : a.by) * (1 - k) + (b.by == null ? hip(b) : b.by) * k;
    return out;
  }

  // ---------- Marcha: la fase sale de la distancia recorrida, así el pie no patina ----------
  function stride(o, run) { var u = o.userData; return u.kind === 'pie' ? u.leg * (u.gown ? 1.15 : 1.35 + run * 1.1) : u.kind === 'felino' ? 0.85 : 0.95 + run * 0.35; } // un ciclo = dos pasos
  function gait(o, dist, run, amt) {
    var u = o.userData, ph = dist / stride(o, run) * PI * (u.kind === 'pie' ? 1 : 2), p = {}, s = sin(ph), c = cos(ph), w = u.weapon;
    if (u.kind === 'torre') { p.r0 = p.r1 = p.r2 = p.r3 = dist / 0.085; return p; }
    if (u.kind === 'pie') {
      var A = (u.gown ? 0.34 : 0.44 + run * 0.3) * amt, B = (u.gown ? 0.45 : 0.75 + run * 0.75) * amt, long = /^(lanza|lanzaP|naginata|baston|cayado|mosquete)$/.test(w);
      p.pL = -A * s - 0.08 * run; p.pR = A * s - 0.08 * run; p.kL = 0.06 + B * max(0, c); p.kR = 0.06 + B * max(0, -c);
      p.aL = (u.shield || w === 'arco' ? 0.25 : 0.85) * A * s; p.fL = u.shield ? 0 : (0.75 - run * 0.55) * amt; p.aLz = 0.06;
      p.aR = -A * s * (long ? 0.35 : 0.7) + (long ? 0.1 : 0); p.fR = (long ? 0.1 : 0.45 - run * 0.3) * amt; p.w = (long ? run * 0.75 : 0.5) * amt;
      p.t = (0.05 + run * 0.2) * amt; p.ty = -0.13 * s * amt; p.h = -p.t * 0.7; p.hy = -p.ty; p.tz = 0.03 * s * amt;
      p.cape = (0.18 + run * 0.5 + 0.07 * sin(ph * 2)) * amt; p.by = hip(p) + run * 0.07 * Math.abs(c) * amt;
      return p;
    }
    // Cuatro patas: paso alternado al andar, galope con las manos y los pies agrupados al correr
    var off = run > 0.4 ? [0, 0.7, PI * 0.95, PI * 0.95 + 0.7] : [0, PI, PI * 1.5, PI * 0.5], M = (0.36 + run * 0.4) * amt;
    for (var i = 0; i < 4; i++) { var f = ph + off[i], back = i > 1; p['p' + i] = -M * sin(f); p['c' + i] = (back ? -0.5 : 1) * (0.1 + (0.6 + run * 0.6) * max(0, cos(f))) * amt; }
    p.bx = 0.07 * run * sin(ph + 0.6) * amt; p.by = (0.03 + run * 0.1) * max(0, sin(ph + 1.9)) * amt; p.n = (0.1 + 0.12 * sin(ph + 0.4)) * amt; p.tail = 0.5 * run * amt; p.tailz = 0.12 * s;
    p.r0 = p.r1 = dist / 0.14; p.jx = -p.bx * 0.6 + 0.12 * run * amt; p.t = 0.05 * run * sin(ph + 2.2); p.cape = 0.5 * run * amt;
    if (/^lanza/.test(w)) p.w = 0.9 * run * amt;
    return p;
  }
  function idle(o, t) { // respiran, miran alrededor, el caballo mueve la cola
    var u = o.userData, a = t * 1.5 + u.seed * 9, b = t * 0.31 + u.seed * 17, look = Math.pow(sin(b), 3) * 0.5, br = sin(a);
    if (u.kind === 'torre') return;
    pose(o, { t: 0.018 * br, h: -0.02 * br, hy: look, aR: 0.02 * br, aL: 0.03 * br, tz: 0.012 * sin(b * 1.7), cape: 0.05 + 0.03 * sin(a * 0.7), tailz: 0.25 * sin(a * 0.8), tail: 0.06 * br, n: 0.05 * sin(b * 2.3), nz: u.kind === 'pie' ? 0 : 0.08 * look });
  }

  // ---------- Combate ----------
  var L1 = { pL: -0.32, kL: 0.35, pR: 0.28, kR: 0.22 }, L2 = { pL: -0.62, kL: 0.55, pR: 0.55, kR: 0.08 };
  function P() { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); }
  var moves = {
    corte: { ready: P(L1, { aR: -0.95, fR: -0.15, w: 0.4, aRz: -0.15, aL: -0.65, fL: 0.6, t: 0.1, ty: -0.25, hy: 0.25, cape: 0.1 }),
      wind: P(L1, { aR: -2.35, fR: -0.55, w: -0.1, aRz: -0.45, aL: -0.9, fL: 0.3, t: -0.12, ty: -0.5, hy: 0.45, cape: 0.15 }),
      hit: P(L2, { aR: -1.15, fR: 0.9, w: 1.35, aRz: 0.25, aL: 0.3, fL: 0.3, t: 0.3, ty: 0.45, hy: -0.4, cape: 0.5 }) },
    estocada: { ready: P(L1, { aR: 0.45, fR: -0.5, w: 1.45, aL: -0.75, fL: 0.6, aLz: -0.35, t: 0.1, ty: -0.35, hy: 0.35, cape: 0.1 }),
      wind: P(L1, { aR: 0.95, fR: -0.95, w: 1.5, aL: -0.9, fL: 0.1, aLz: -0.3, t: 0, ty: -0.6, hy: 0.55, cape: 0.1 }),
      hit: P(L2, { aR: -1.1, fR: 1.0, w: 1.4, aL: 0.35, fL: 0.4, t: 0.26, ty: 0.4, hy: -0.35, cape: 0.5 }) },
    disparo: { ready: P(L1, { aR: -0.95, fR: 0.45, w: 2.05, aL: -1.15, fL: 0.35, aLz: -0.5, t: 0.02, ty: -0.3, hy: 0.3, h: 0.06 }) },
    flecha: { ready: P(L1, { aL: -1.45, fL: 1.35, wL: 0.1, aR: -1.35, fR: 1.1, aRz: 0.3, ty: -0.3, hy: 0.3 }),
      wind: P(L1, { aL: -1.5, fL: 1.42, wL: 0.12, aR: -0.75, fR: -0.75, aRz: -0.75, t: -0.05, ty: -0.6, hy: 0.6 }) },
    escudo: P(L1, { aL: -1.1, fL: 1.05, aLz: -0.5, aR: 0.15, fR: 0.2, w: 0.7, t: -0.12, ty: -0.35, hy: 0.3, h: 0.12 }),
    parada: P(L1, { aR: -1.35, fR: 0.25, w: 0.75, aRz: 0.35, wz: 0.7, aL: -0.3, fL: 0.2, t: -0.16, ty: 0.15, h: 0.05 }),
    retroceso: P({ pL: -0.15, kL: 0.4, pR: 0.35, kR: 0.3, aR: -0.4, aRz: -0.5, fR: 0.3, w: 0.4, aL: -0.6, aLz: 0.5, fL: 0.2, t: -0.3, ty: 0.25, h: 0.15, cape: 0.2 }),
    festejo: { aR: -2.75, fR: 1.15, w: 1.5, aRz: -0.15, t: -0.08, h: -0.2, aL: -0.4, fL: -0.6 }
  };
  // Cada muerte es una lista de [segundos, pose]; la última queda como cadáver.
  var deaths = {
    atras: [[0.16, P(moves.retroceso, { t: -0.5, h: -0.3, w: 0.6 })],
      [0.3, { pL: -0.55, kL: 1.05, pR: -0.35, kR: 1.0, t: -0.35, bx: -0.35, h: 0.35, aR: -0.7, aRz: -0.8, fR: 0.6, w: 0.5, aL: -0.9, aLz: 0.8, fL: 0.6 }],
      [0.34, { by: -0.66, cape: -0.06, bx: -1.52, pL: -0.5, kL: 0.95, pR: -0.12, kR: 0.2, h: -0.15, aR: -0.35, aRz: -1.2, fR: 1.3, w: -0.95, aL: -0.2, aLz: 1.25, fL: 1.3 }],
      [0.3, { by: -0.68, cape: -0.08, bx: -1.55, pL: -0.22, pLz: 0.2, kL: 0.42, pR: 0, pRz: -0.16, kR: 0.05, h: 0.05, hy: 0.6, aR: -0.1, aRz: -1.25, fR: 1.5, w: -1.4, aL: 0, aLz: 1.35, fL: 1.5 }]],
    rodillas: [[0.18, P(L1, { t: 0.55, h: 0.4, aR: -0.2, fR: 0.4, w: 0.9, aL: -0.75, fL: -0.35, aLz: -0.55 })],
      [0.42, { pL: 0.05, kL: 1.5, pR: 0.0, kR: 1.5, t: 0.35, h: 0.5, aR: 0.1, fR: 0.8, w: 0.6, aRz: -0.2, aL: -0.7, fL: -0.35, aLz: -0.5 }],
      [0.35, { pL: 0.05, kL: 1.52, pR: 0.0, kR: 1.52, t: 0.1, h: -0.25, hz: 0.2, aR: 0.05, fR: 1.1, w: 0.4, aRz: -0.25, aL: -0.4, fL: 0.5, aLz: 0.1 }],
      [0.36, { by: -0.72, bx: 1.5, pL: 0.08, kL: 0.7, pR: 0, kR: 0.5, t: 0.05, h: -0.1, aR: -2.2, aRz: -0.5, fR: 1.1, w: 1.1, aL: -0.5, aLz: 0.7, fL: 0.9 }],
      [0.25, { by: -0.75, bx: 1.55, pL: 0.02, pLz: 0.14, kL: 0.06, pR: 0, pRz: -0.1, kR: 0.04, h: -0.1, hy: -0.7, aR: -2.4, aRz: -0.5, fR: 1.3, w: 1.1, aL: 0.1, aLz: 0.5, fL: 1.3 }]],
    lado: [[0.18, P(moves.retroceso, { ty: 0.6, hy: 0.4, hz: 0.3 })],
      [0.36, { pL: -0.35, kL: 1.15, pR: 0.25, kR: 1.0, bz: 0.35, bx: -0.1, t: 0.2, tz: 0.25, h: 0.3, aR: -0.7, aRz: 0.2, fR: 0.5, w: 0.7, aL: -0.4, aLz: 0.9, fL: 0.8 }],
      [0.32, { by: -0.68, bz: 1.5, pL: -0.5, kL: 0.9, pR: -0.25, kR: 0.55, t: 0.15, h: 0.15, hz: 0.2, aR: -0.9, fR: 0.7, aRz: 0.4, w: 0.4, aL: -1.5, fL: 1.2 }],
      [0.25, { by: -0.7, bz: 1.55, pL: -0.35, kL: 0.65, pR: -0.1, kR: 0.35, t: 0.08, h: 0.05, hz: 0.25, aR: -0.7, fR: 1.0, aRz: 0.5, w: 0.3, aL: -1.9, fL: 1.4 }]],
    montado: [[0.32, { bx: -0.62, by: 0.12, n: -0.35, p0: -1.0, c0: 1.3, p1: -0.8, c1: 1.5, p2: 0.55, p3: 0.5, t: -0.35, jx: 0.25, aR: -1.5, aRz: -0.7, aL: -1.3, aLz: 0.7, h: 0.2, tail: 0.6 }],
      [0.4, { bx: -0.1, by: -0.3, bz: 0.75, n: 0.3, p0: -0.5, c0: 1.2, p1: -0.3, c1: 1.0, p2: -0.6, c2: 0.8, p3: -0.4, c3: 0.7, jz: 0.45, t: 0.2, aR: -1.0, aRz: -0.9, aL: -1.4, aLz: 0.5 }],
      [0.28, { by: -0.66, bz: 1.5, n: 0.45, nz: 0.12, p0: -0.5, c0: 0.8, p1: -0.3, c1: 0.5, p2: 0.25, c2: 0.5, p3: 0.4, c3: 0.3, jz: 0.15, jx: 0.2, t: 0.15, h: 0.2, aR: -0.8, aRz: -0.4, aL: -1.7, fL: 0.9, w: 0.5 }],
      [0.35, { by: -0.68, bz: 1.55, n: 0.62, nz: 0.18, p0: -0.3, c0: 0.45, p1: -0.12, c1: 0.3, p2: 0.2, c2: 0.3, p3: 0.35, c3: 0.15, jz: 0.1, jx: 0.25, t: 0.1, h: 0.3, aR: -0.5, aRz: -0.3, aL: -1.9, fL: 1.2, w: 0.4 }]]
  };
  window.Actors = { pose: pose, keys: keys, gait: gait, stride: stride, idle: idle, moves: moves, deaths: deaths, P: P };
})();

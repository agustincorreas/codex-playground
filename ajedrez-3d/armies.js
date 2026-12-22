/* Ejércitos: cada pieza es una miniatura armada con primitivas de Three.js.
   Las figuras se construyen mirando hacia +Z y de pie sobre y = 0.
   window.Armies = { list, byId, build(armyId, type, side, alt) } */
(function (root) {
  'use strict';
  var T = THREE;
  var PI = Math.PI;

  // ---------- Materiales y primitivas ----------
  var matCache = {};
  function M(color, o) {
    o = o || {};
    var r = o.r == null ? 0.62 : o.r, m = o.m || 0, k = color + '|' + r + '|' + m + '|' + (o.side ? 1 : 0);
    if (!matCache[k]) {
      matCache[k] = new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), roughness: r, metalness: m, side: o.side ? T.DoubleSide : T.FrontSide });
    }
    return matCache[k];
  }
  function metal(c) { return M(c, { r: 0.32, m: 0.35 }); }
  function add(g, geo, m, x, y, z) {
    var o = new T.Mesh(geo, m);
    o.position.set(x || 0, y || 0, z || 0);
    g.add(o);
    return o;
  }
  // cyl y cone: "y" es la base. box y sph: "y" es el centro.
  function cyl(g, rt, rb, h, m, x, y, z, seg) { return add(g, new T.CylinderGeometry(rt, rb, h, seg || 14), m, x, (y || 0) + h / 2, z); }
  function cone(g, r, h, m, x, y, z, seg) { return add(g, new T.ConeGeometry(r, h, seg || 12), m, x, (y || 0) + h / 2, z); }
  function box(g, w, h, d, m, x, y, z) { return add(g, new T.BoxGeometry(w, h, d), m, x, y, z); }
  function sph(g, r, m, x, y, z, sx, sy, sz) {
    var o = add(g, new T.SphereGeometry(r, 14, 10), m, x, y, z);
    if (sx) o.scale.set(sx, sy, sz);
    return o;
  }
  function dome(g, r, m, x, y, z) { return add(g, new T.SphereGeometry(r, 14, 8, 0, PI * 2, 0, PI / 2), m, x, y, z); }
  function disc(g, r, t, m, x, y, z) { // disco de pie, de cara a +Z
    var o = add(g, new T.CylinderGeometry(r, r, t, 16), m, x, y, z);
    o.rotation.x = PI / 2;
    return o;
  }
  function torus(g, r, t, arc, m, x, y, z) { return add(g, new T.TorusGeometry(r, t, 6, 14, arc || PI * 2), m, x, y, z); }
  function sub(g, x, y, z) { var s = new T.Group(); s.position.set(x || 0, y || 0, z || 0); g.add(s); return s; }

  var DARK = 0x22201f, WOOD = 0x6f4a2a, GOLD = 0xd9a92b, STEEL = 0xb9bec6;

  // ---------- Tocados ----------
  // h está centrado en la cabeza (radio 0.085).
  function hat(h, style, C, o) {
    var a = M(C.a), b = M(C.b), gold = metal(GOLD), steel = metal(STEEL), dark = M(DARK), i, m;
    function hair(col) { sph(h, 0.092, M(col), 0, 0.012, -0.022); }
    function crown(y, r) {
      cyl(h, r, r * 0.9, 0.05, gold, 0, y, 0, 10);
      for (i = 0; i < 6; i++) cone(h, 0.016, 0.05, gold, Math.sin(i * PI / 3) * r * 0.9, y + 0.05, Math.cos(i * PI / 3) * r * 0.9, 5);
    }
    function feathers(n, len, col, spread, back) {
      for (i = 0; i < n; i++) {
        var ang = (i - (n - 1) / 2) * spread;
        m = box(h, 0.034, len, 0.012, M(col), Math.sin(ang) * (0.07 + len / 2), 0.03 + Math.cos(ang) * (0.07 + len / 2), back);
        m.rotation.z = -ang;
      }
    }
    switch (style) {
      case 'galea':
        dome(h, 0.096, steel, 0, 0.005, 0);
        box(h, 0.03, 0.035, 0.012, steel, 0, 0.0, 0.092);
        m = o.crestT ? box(h, 0.25, 0.085, 0.03, b, 0, 0.125, 0) : box(h, 0.03, 0.085, 0.22, M(o.crest || C.a), 0, 0.125, -0.01);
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
        m = dome(h, 0.105, M(o.hatC || 0xe9e2d0), 0, -0.01, -0.012);
        m.rotation.x = -0.45;
        cyl(h, 0.1, 0.13, 0.07, M(o.hatC || 0xe9e2d0), 0, -0.12, -0.02, 10);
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
        dome(h, 0.094, M(o.hatC || GOLD), 0, 0.005, 0);
        box(h, 0.17, 0.17, 0.035, M(o.hatC || GOLD), 0, -0.06, -0.075);
        box(h, 0.045, 0.15, 0.03, b, -0.082, -0.09, 0.03); box(h, 0.045, 0.15, 0.03, b, 0.082, -0.09, 0.03);
        sph(h, 0.014, gold, 0, 0.06, 0.085);
        break;
      case 'pschent':
        cyl(h, 0.105, 0.088, 0.1, M(0xb3261e), 0, 0.03, 0, 12);
        sph(h, 0.058, M(0xf3efe2), 0, 0.17, -0.01, 1, 1.9, 1);
        box(h, 0.17, 0.17, 0.03, M(GOLD), 0, -0.06, -0.08);
        box(h, 0.04, 0.14, 0.03, b, -0.082, -0.09, 0.03); box(h, 0.04, 0.14, 0.03, b, 0.082, -0.09, 0.03);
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
        cyl(h, 0.024, 0.018, 0.2, M(0xd9b45a), -0.085, -0.22, 0.02, 6); cyl(h, 0.024, 0.018, 0.2, M(0xd9b45a), 0.085, -0.22, 0.02, 6);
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
    var w = sub(b, 0.215, 0, 0.1), steel = metal(STEEL), gold = metal(GOLD), wood = M(WOOD), dark = M(DARK), m, g2;
    var top = o.top;
    switch (kind) {
      case 'lanza': case 'lanzaP':
        cyl(w, 0.011, 0.011, 0.82, wood, 0, 0.01, 0, 6);
        cone(w, 0.023, 0.09, steel, 0, 0.83, 0, 6);
        if (kind === 'lanzaP') box(w, 0.13, 0.07, 0.006, M(o.pennant || C.b), 0.075, 0.76, 0);
        break;
      case 'espada':
        box(w, 0.03, 0.32, 0.01, steel, 0, 0.57, 0);
        box(w, 0.11, 0.02, 0.026, gold, 0, 0.405, 0);
        cyl(w, 0.013, 0.013, 0.07, dark, 0, 0.33, 0, 6);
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
        box(w, o.big ? 0.15 : 0.11, o.big ? 0.13 : 0.1, 0.014, steel, 0.055, o.big ? 0.72 : 0.62, 0);
        break;
      case 'arco':
        g2 = sub(w, 0, 0.44, 0.03); g2.rotation.y = -PI / 2;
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
    var s = sub(b, -0.215, 0.42, 0.13), c1 = M(o.sh1 || C.a), c2 = M(o.sh2 || C.b), gold = metal(GOLD), i;
    switch (kind) {
      case 'scutum':
        box(s, 0.21, 0.33, 0.028, c1, 0, 0, 0);
        box(s, 0.21, 0.02, 0.034, gold, 0, 0.1, 0); box(s, 0.21, 0.02, 0.034, gold, 0, -0.1, 0);
        sph(s, 0.032, gold, 0, 0, 0.018);
        break;
      case 'redondo':
        disc(s, 0.155, 0.024, c2, 0, 0, 0); disc(s, 0.11, 0.03, c1, 0, 0, 0);
        sph(s, 0.035, metal(STEEL), 0, 0, 0.015);
        break;
      case 'heater':
        box(s, 0.2, 0.25, 0.026, c1, 0, 0, 0);
        box(s, 0.2, 0.045, 0.032, c2, 0, 0.02, 0); box(s, 0.045, 0.25, 0.032, c2, 0, 0, 0);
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
  function soldier(g, o, C) {
    var s = o.s || 1, b = new T.Group();
    b.scale.setScalar(s); b.position.set(0, o.y || 0, o.z || 0); g.add(b);
    var tunic = M(o.tunic == null ? C.a : o.tunic);
    var armor = o.armorCloth ? M(o.armor == null ? C.a : o.armor) : metal(o.armor == null ? STEEL : o.armor);
    var skin = M(C.skin), trim = M(o.trim == null ? C.b : o.trim), m;
    if (o.lower === 'robe') { cyl(b, 0.105, 0.2, 0.36, tunic, 0, 0, 0); cyl(b, 0.202, 0.202, 0.028, trim, 0, 0, 0); }
    else if (o.lower === 'dress') { cyl(b, 0.1, 0.26, 0.37, tunic, 0, 0, 0); cyl(b, 0.262, 0.262, 0.03, trim, 0, 0, 0); }
    else if (o.lower !== 'none') {
      var leg = M(o.legs == null ? DARK : o.legs);
      cyl(b, 0.046, 0.05, 0.22, leg, -0.065, 0, 0, 8); cyl(b, 0.046, 0.05, 0.22, leg, 0.065, 0, 0, 8);
      cyl(b, 0.115, 0.17, 0.15, tunic, 0, 0.2, 0);
    }
    cyl(b, 0.14, 0.11, 0.24, armor, 0, 0.34, 0);
    if (o.belt != null) cyl(b, 0.12, 0.118, 0.035, M(o.belt), 0, 0.335, 0);
    if (o.sash != null) { m = box(b, 0.05, 0.3, 0.26, M(o.sash), 0, 0.46, 0); m.rotation.z = 0.75; m.scale.z = 1.02; }
    if (o.collar != null) cyl(b, 0.155, 0.12, 0.04, metal(o.collar), 0, 0.555, 0);
    if (o.poncho != null) { cyl(b, 0.09, 0.27, 0.3, M(o.poncho), 0, 0.29, 0, 4).rotation.y = PI / 4; cyl(b, 0.272, 0.272, 0.02, M(o.ponchoTrim || DARK), 0, 0.29, 0, 4).rotation.y = PI / 4; }
    var sh = o.shoulder != null ? metal(o.shoulder) : armor;
    sph(b, 0.055, sh, -0.165, 0.55, 0); sph(b, 0.055, sh, 0.165, 0.55, 0);
    var armM = M(o.sleeve == null ? (o.tunic == null ? C.a : o.tunic) : o.sleeve);
    cyl(b, 0.033, 0.03, 0.2, armM, 0.195, 0.36, 0.04, 8).rotation.x = -0.4;
    cyl(b, 0.033, 0.03, 0.2, armM, -0.195, 0.36, 0.04, 8).rotation.x = -0.4;
    sph(b, 0.033, skin, 0.2, 0.37, 0.09); sph(b, 0.033, skin, -0.2, 0.37, 0.09);
    cyl(b, 0.04, 0.045, 0.05, skin, 0, 0.57, 0, 8);
    sph(b, 0.085, skin, 0, 0.68, 0);
    sph(b, 0.012, M(DARK), -0.03, 0.69, 0.078); sph(b, 0.012, M(DARK), 0.03, 0.69, 0.078);
    if (o.beard != null) sph(b, 0.06, M(o.beard), 0, 0.625, 0.045, 1, 1.1, 0.8);
    hat(sub(b, 0, 0.68, 0), o.hat, C, o);
    if (o.cape != null) add(b, new T.CylinderGeometry(0.135, o.lower === 'dress' ? 0.3 : 0.25, 0.54, 12, 1, true, PI - 1.3, 2.6), M(o.cape, { side: 1 }), 0, 0.33, -0.015);
    if (o.banner != null) { cyl(b, 0.008, 0.008, 0.52, M(DARK), 0, 0.42, -0.14, 5); box(b, 0.12, 0.27, 0.008, M(o.banner), 0, 0.8, -0.14); box(b, 0.12, 0.04, 0.01, M(o.banner2 == null ? 0xf2efe6 : o.banner2), 0, 0.84, -0.14); }
    if (o.weapon) weapon(b, o.weapon, C, o);
    if (o.shield) shield(b, o.shield, C, o);
    return b;
  }

  // ---------- Monturas ----------
  function horseBody(g, coat, maneC, clothC, trimC) {
    var c = M(coat), mane = M(maneC), m;
    sph(g, 0.15, c, 0, 0.42, 0, 1, 1, 1.9);
    [[-0.085, 0.18], [0.085, 0.18], [-0.085, -0.18], [0.085, -0.18]].forEach(function (p) {
      cyl(g, 0.034, 0.028, 0.34, c, p[0], 0, p[1], 8); cyl(g, 0.032, 0.034, 0.035, M(DARK), p[0], 0, p[1], 8);
    });
    m = cyl(g, 0.07, 0.105, 0.28, c, 0, 0.46, 0.27, 10); m.rotation.x = 0.6;
    m = box(g, 0.095, 0.11, 0.24, c, 0, 0.74, 0.39); m.rotation.x = 0.55;
    cone(g, 0.022, 0.06, c, -0.035, 0.8, 0.3, 5); cone(g, 0.022, 0.06, c, 0.035, 0.8, 0.3, 5);
    m = box(g, 0.03, 0.26, 0.06, mane, 0, 0.66, 0.2); m.rotation.x = 0.6;
    m = cyl(g, 0.015, 0.04, 0.26, mane, 0, 0.26, -0.33, 6); m.rotation.x = 0.35;
    sph(g, 0.012, M(DARK), -0.05, 0.77, 0.4); sph(g, 0.012, M(DARK), 0.05, 0.77, 0.4);
    if (clothC != null) {
      box(g, 0.32, 0.14, 0.25, M(clothC), 0, 0.48, 0);
      box(g, 0.325, 0.025, 0.255, M(trimC), 0, 0.41, 0);
    }
  }

  // o: { coat, mane, cloth, trim, rider, chariot }
  function mounted(g, o, C) {
    var k = sub(g, 0, 0, 0);
    if (o.chariot) {
      var hg = sub(k, 0, 0, 0.17); hg.scale.setScalar(0.78);
      horseBody(hg, o.coat, o.mane, null, null);
      var gold = metal(GOLD), wood = M(WOOD);
      box(k, 0.3, 0.03, 0.27, wood, 0, 0.2, -0.25);
      box(k, 0.3, 0.17, 0.02, M(C.b), 0, 0.3, -0.12); box(k, 0.3, 0.02, 0.024, gold, 0, 0.39, -0.12);
      box(k, 0.02, 0.15, 0.25, M(C.b), -0.15, 0.29, -0.24); box(k, 0.02, 0.15, 0.25, M(C.b), 0.15, 0.29, -0.24);
      [-0.18, 0.18].forEach(function (x) {
        var w = add(k, new T.CylinderGeometry(0.14, 0.14, 0.024, 14), gold, x, 0.14, -0.27); w.rotation.z = PI / 2;
        var hub = add(k, new T.CylinderGeometry(0.035, 0.035, 0.04, 8), wood, x, 0.14, -0.27); hub.rotation.z = PI / 2;
      });
      box(k, 0.016, 0.016, 0.3, wood, 0, 0.25, 0.02);
      soldier(k, Object.assign({ s: 0.72, y: 0.215, z: -0.27 }, o.rider), C);
      k.scale.setScalar(0.92);
    } else {
      horseBody(k, o.coat, o.mane, o.cloth == null ? C.a : o.cloth, o.trim == null ? C.b : o.trim);
      var legC = M(o.rider.legs == null ? DARK : o.rider.legs);
      cyl(k, 0.04, 0.035, 0.2, legC, -0.165, 0.36, 0.02, 6); cyl(k, 0.04, 0.035, 0.2, legC, 0.165, 0.36, 0.02, 6);
      soldier(k, Object.assign({ s: 0.74, y: 0.56 - 0.34 * 0.74, lower: 'none' }, o.rider), C);
      k.scale.setScalar(0.9);
    }
  }

  function jaguar(g, C) {
    var k = sub(g, 0, 0, 0), c = M(0xdba63a), spot = M(0x2a1c10), pale = M(0xf2dfae), m, i;
    sph(k, 1, c, 0, 0.3, -0.02, 0.125, 0.115, 0.27);
    [[-0.075, 0.17], [0.075, 0.17], [-0.075, -0.2], [0.075, -0.2]].forEach(function (p) {
      cyl(k, 0.04, 0.034, 0.24, c, p[0], 0, p[1], 8); sph(k, 0.042, pale, p[0], 0.02, p[1] + 0.02, 1, 0.5, 1.2);
    });
    sph(k, 0.1, c, 0, 0.42, 0.29); sph(k, 0.052, pale, 0, 0.385, 0.375, 1.1, 0.8, 1);
    sph(k, 0.016, spot, 0, 0.405, 0.425);
    sph(k, 0.032, c, -0.07, 0.51, 0.26); sph(k, 0.032, c, 0.07, 0.51, 0.26);
    sph(k, 0.014, M(0x1d8f4e), -0.04, 0.45, 0.375); sph(k, 0.014, M(0x1d8f4e), 0.04, 0.45, 0.375);
    m = cyl(k, 0.02, 0.024, 0.3, c, 0, 0.3, -0.36, 6); m.rotation.x = -0.75;
    sph(k, 0.026, spot, 0, 0.54, -0.5);
    var sp = [[0.1, 0.36, 0.08], [-0.1, 0.35, 0.02], [0.11, 0.3, -0.08], [-0.11, 0.31, -0.14], [0.06, 0.41, -0.02], [-0.05, 0.41, 0.1], [0.04, 0.4, -0.16], [-0.07, 0.39, -0.1], [0.1, 0.25, 0.14], [-0.1, 0.25, -0.02]];
    for (i = 0; i < sp.length; i++) sph(k, 0.024, spot, sp[i][0], sp[i][1], sp[i][2], 1, 0.6, 1);
    m = cyl(k, 0.105, 0.105, 0.035, metal(GOLD), 0, 0, 0, 12); m.rotation.x = PI / 2 - 0.5; m.position.set(0, 0.36, 0.2);
    for (i = -2; i <= 2; i++) { m = box(k, 0.03, 0.2, 0.012, M(i % 2 ? C.b : C.a), i * 0.045, 0.6 - Math.abs(i) * 0.02, 0.2); m.rotation.z = -i * 0.22; m.rotation.x = -0.25; }
    k.scale.setScalar(1.28);
  }

  // ---------- Torres ----------
  var towers = {
    romana: function (g, C) {
      var st = M(0xb9b1a0, { r: 0.9 }), i;
      cyl(g, 0.22, 0.27, 0.58, st, 0, 0, 0, 10); cyl(g, 0.29, 0.24, 0.09, st, 0, 0.58, 0, 10);
      for (i = 0; i < 8; i++) box(g, 0.085, 0.09, 0.085, st, Math.sin(i * PI / 4) * 0.245, 0.715, Math.cos(i * PI / 4) * 0.245).rotation.y = i * PI / 4;
      box(g, 0.1, 0.17, 0.03, M(DARK), 0, 0.085, 0.258);
      box(g, 0.15, 0.2, 0.012, M(C.a), 0, 0.38, 0.262); box(g, 0.17, 0.02, 0.016, metal(GOLD), 0, 0.485, 0.262);
      cyl(g, 0.01, 0.01, 0.34, M(WOOD), 0, 0.67, 0, 5);
      box(g, 0.16, 0.1, 0.008, M(C.a), 0.085, 0.95, 0); sph(g, 0.022, metal(GOLD), 0, 1.02, 0);
    },
    castillo: function (g, C) {
      var st = M(0xa7a6a0, { r: 0.9 }), i;
      box(g, 0.46, 0.6, 0.46, st, 0, 0.3, 0);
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
      box(g, 0.58, 0.12, 0.58, M(0x8d8a84, { r: 0.9 }), 0, 0.06, 0);
      for (i = 0; i < 3; i++) {
        var w = 0.4 - i * 0.085, y = 0.12 + i * 0.25;
        box(g, w, 0.17, w, wall, 0, y + 0.085, 0);
        box(g, w * 0.3, 0.1, w + 0.01, M(C.b), 0, y + 0.06, 0);
        m = cone(g, (w + 0.2) / Math.SQRT2, 0.11, roof, 0, y + 0.16, 0, 4); m.rotation.y = PI / 4;
      }
      cyl(g, 0.012, 0.012, 0.1, metal(GOLD), 0, 0.88, 0, 5); sph(g, 0.028, metal(GOLD), 0, 0.99, 0);
    },
    obelisco: function (g, C) {
      var sand = M(0xdcc48e, { r: 0.85 }), m;
      box(g, 0.54, 0.1, 0.54, sand, 0, 0.05, 0); box(g, 0.38, 0.08, 0.38, sand, 0, 0.14, 0);
      m = add(g, new T.CylinderGeometry(0.078, 0.15, 0.68, 4), sand, 0, 0.52, 0); m.rotation.y = PI / 4;
      m = cone(g, 0.078, 0.11, metal(GOLD), 0, 0.86, 0, 4); m.rotation.y = PI / 4;
      box(g, 0.2, 0.03, 0.2, M(C.b), 0, 0.3, 0); box(g, 0.155, 0.025, 0.155, M(C.b), 0, 0.62, 0);
      box(g, 0.39, 0.02, 0.39, metal(GOLD), 0, 0.185, 0);
    },
    drakkar: function (g, C) {
      var k = sub(g, 0, 0, 0), wood = M(0x6b4423), m, i;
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
      var felt = M(0xece5d3, { r: 0.9 });
      cyl(g, 0.3, 0.3, 0.3, felt, 0, 0, 0, 16); cyl(g, 0.305, 0.305, 0.045, M(C.a), 0, 0.2, 0, 16);
      cone(g, 0.345, 0.2, felt, 0, 0.3, 0, 16); cyl(g, 0.07, 0.085, 0.045, M(C.b), 0, 0.47, 0, 10);
      box(g, 0.13, 0.21, 0.03, M(C.b), 0, 0.105, 0.295); box(g, 0.09, 0.17, 0.034, M(C.a), 0, 0.1, 0.295);
      cyl(g, 0.012, 0.012, 0.44, M(WOOD), 0, 0.5, 0, 5);
      sph(g, 0.034, metal(GOLD), 0, 0.96, 0); cyl(g, 0.06, 0.02, 0.14, M(0x1b1716), 0, 0.79, 0, 8);
      box(g, 0.15, 0.09, 0.008, M(C.a), 0.085, 0.7, 0);
    },
    piramide: function (g, C) {
      var st = M(0xb8a88c, { r: 0.9 }), i, m;
      for (i = 0; i < 4; i++) box(g, 0.66 - i * 0.14, 0.13, 0.66 - i * 0.14, st, 0, 0.065 + i * 0.13, 0);
      m = box(g, 0.13, 0.6, 0.03, M(0xd8cbb0, { r: 0.9 }), 0, 0.26, 0.235); m.rotation.x = -0.42;
      box(g, 0.18, 0.14, 0.18, M(C.b), 0, 0.59, 0); box(g, 0.21, 0.05, 0.21, M(C.a), 0, 0.685, 0);
      box(g, 0.06, 0.09, 0.02, M(DARK), 0, 0.565, 0.092);
      box(g, 0.15, 0.07, 0.03, M(C.a), 0, 0.745, 0);
    },
    mangrullo: function (g, C) {
      var k = sub(g, 0, 0, 0), wood = M(0x7a5a3a, { r: 0.9 }), i, m;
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
    { id: 'roma', name: 'Roma', pais: 'Italia', lema: 'Las legiones del Imperio', pal: { a: 0xa8251d, b: 0xd9a92b }, alt: { a: 0x3d4496, b: 0xd9d4c4 }, skin: 0xdba87f,
      units: ['', 'Legionario', 'Équite', 'Aquilífero', 'Torre de vigía', 'Emperatriz', 'César'], tower: 'romana',
      fig: function (C) { return {
        p: { hat: 'galea', weapon: 'lanza', shield: 'scutum', legs: C.skin },
        n: { coat: 0x6b4a32, mane: 0x2a1c14, rider: { hat: 'galea', crestT: true, weapon: 'lanza', cape: C.a } },
        b: { hat: 'galea', crest: 0x7a5a3a, weapon: 'baston', top: 'aguila', staffGold: true, cape: 0x7a5a3a, legs: C.skin },
        q: { lower: 'dress', tunic: WHITE, armor: WHITE, armorCloth: true, hat: 'tiara', cape: C.a, collar: GOLD },
        k: { lower: 'robe', tunic: WHITE, armor: GOLD, hat: 'laurel', cape: 0x6a2c8f, weapon: 'espada', sleeve: WHITE }
      }; } },
    { id: 'japon', name: 'Japón', pais: 'Japón', lema: 'Samuráis del shogunato', pal: { a: 0x25252f, b: 0xc5202f }, alt: { a: 0x8c1c2b, b: 0xd9a92b }, skin: 0xe9c6a2,
      units: ['', 'Ashigaru', 'Samurái', 'Monje guerrero', 'Castillo', 'Onna-musha', 'Shōgun'], tower: 'pagoda',
      fig: function (C) { return {
        p: { hat: 'jingasa', hatC: C.a, weapon: 'lanza', armor: C.a, banner: C.b },
        n: { coat: 0x2c2a2a, mane: 0x111111, cloth: C.b, trim: GOLD, rider: { hat: 'kabuto', hatC: C.a, armor: C.a, weapon: 'katana', banner: C.b } },
        b: { lower: 'robe', tunic: 0xe9e2d0, armor: 0xd98a2b, armorCloth: true, sleeve: 0xe9e2d0, hat: 'capucha', weapon: 'naginata' },
        q: { lower: 'dress', tunic: C.b, armor: C.a, hat: 'mono', weapon: 'naginata', belt: GOLD, trim: GOLD },
        k: { lower: 'robe', tunic: C.a, armor: C.b, hat: 'kabuto', hatC: C.a, horns: 0.12, weapon: 'katana', banner: C.b, banner2: GOLD, trim: GOLD, shoulder: GOLD }
      }; } },
    { id: 'egipto', name: 'Egipto', pais: 'Egipto', lema: 'El ejército del faraón', pal: { a: 0xefe5cf, b: 0x1f5fa8 }, alt: { a: 0x1c8a80, b: 0xd9a92b }, skin: 0xb9774f,
      units: ['', 'Lancero', 'Carro de guerra', 'Sacerdote', 'Obelisco', 'Reina', 'Faraón'], tower: 'obelisco',
      fig: function (C) { return {
        p: { hat: 'nemes', hatC: WHITE, weapon: 'lanza', shield: 'egipcio', armor: C.skin, armorCloth: true, sleeve: C.skin, belt: GOLD, legs: C.skin, tunic: C.a },
        n: { chariot: true, coat: 0xd8d0c0, mane: 0x8a7a66, rider: { hat: 'nemes', weapon: 'arco', armor: C.skin, armorCloth: true, sleeve: C.skin, belt: GOLD, legs: C.skin, tunic: C.a } },
        b: { lower: 'robe', tunic: C.a, armor: C.skin, armorCloth: true, sleeve: C.skin, cape: 0xd3a04a, weapon: 'baston', top: 'ankh', staffGold: true, collar: GOLD },
        q: { lower: 'dress', tunic: C.a, armor: C.a, armorCloth: true, sleeve: C.skin, hat: 'nefertiti', collar: GOLD, belt: GOLD },
        k: { lower: 'robe', tunic: C.a, armor: C.skin, armorCloth: true, sleeve: C.skin, hat: 'pschent', collar: GOLD, belt: C.b, weapon: 'cayado', trim: GOLD }
      }; } },
    { id: 'vikingos', name: 'Vikingos', pais: 'Escandinavia', lema: 'Incursores del norte', pal: { a: 0x6a4a30, b: 0xa8251d }, alt: { a: 0x2f4f5f, b: 0xd9b84a }, skin: 0xe8bc9a,
      units: ['', 'Hirdman', 'Jinete', 'Vidente', 'Drakkar', 'Escudera', 'Rey del mar'], tower: 'drakkar',
      fig: function (C) { return {
        p: { hat: 'vikingo', weapon: 'hacha', shield: 'redondo', sh1: C.b, sh2: 0xe9dfc8, armor: 0x8a8f98, beard: 0xb8793a },
        n: { coat: 0x8a6a4a, mane: 0x3a2a1c, rider: { hat: 'vikingo', weapon: 'lanza', shield: 'redondo', sh1: C.b, sh2: 0xe9dfc8, armor: 0x8a8f98, beard: 0xb8793a } },
        b: { lower: 'robe', tunic: 0x3b404b, armor: 0x3b404b, armorCloth: true, hat: 'capucha', hatC: 0x3b404b, weapon: 'baston', top: 'cuervo', beard: 0xd8d8d8 },
        q: { lower: 'dress', tunic: C.b, armor: 0x8a8f98, hat: 'trenzas', weapon: 'espada', shield: 'redondo', sh1: C.a, sh2: GOLD },
        k: { tunic: C.b, armor: 0x8a8f98, hat: 'vikingo', crownV: true, cape: 0x8a7a66, weapon: 'hacha', big: true, beard: 0xc8862f, belt: GOLD }
      }; } },
    { id: 'inglaterra', name: 'Inglaterra', pais: 'Inglaterra', lema: 'Caballeros y arqueros medievales', pal: { a: 0xe9e6dc, b: 0xc8202f }, alt: { a: 0xc8202f, b: 0xe0b030 }, skin: 0xe9c0a0,
      units: ['', 'Arquero', 'Caballero', 'Obispo', 'Torreón', 'Reina', 'Rey'], tower: 'castillo',
      fig: function (C) { return {
        p: { hat: 'capacete', weapon: 'arco', armor: C.a, armorCloth: true, sash: C.b, tunic: 0x4f6b3a, sleeve: 0x4f6b3a, legs: 0x4a3a2a },
        n: { coat: 0xddd8ce, mane: 0xbdb6a8, rider: { hat: 'yelmo', weapon: 'lanzaP', shield: 'heater', armor: STEEL, sleeve: 0x8a8f98 } },
        b: { lower: 'robe', tunic: C.a, armor: C.b, armorCloth: true, hat: 'mitra', weapon: 'baston', top: 'cruz', staffGold: true, trim: GOLD },
        q: { lower: 'dress', tunic: C.b, armor: C.b, armorCloth: true, hat: 'coronaR', cape: C.a, trim: GOLD, belt: GOLD },
        k: { tunic: C.b, armor: STEEL, hat: 'corona', cape: C.b, weapon: 'espada', shield: 'heater', beard: 0x6a4424, sleeve: 0x8a8f98 }
      }; } },
    { id: 'mongolia', name: 'Mongolia', pais: 'Mongolia', lema: 'La horda de las estepas', pal: { a: 0x1f5aa0, b: 0xe08a1e }, alt: { a: 0x9c2f1f, b: 0xe8d08a }, skin: 0xdcab7a,
      units: ['', 'Arquero', 'Arquero a caballo', 'Chamán', 'Yurta', 'Katun', 'Gran Kan'], tower: 'yurta',
      fig: function (C) { return {
        p: { hat: 'piel', weapon: 'arco', armor: C.a, armorCloth: true, belt: C.b },
        n: { coat: 0x9a7a52, mane: 0x2a1c14, cloth: C.b, trim: C.a, rider: { hat: 'piel', weapon: 'arco', armor: C.a, armorCloth: true, belt: C.b } },
        b: { lower: 'robe', tunic: 0x5a4130, armor: 0x5a4130, armorCloth: true, hat: 'chaman', weapon: 'baston', top: 'tambor', belt: C.b },
        q: { lower: 'dress', tunic: C.b, armor: C.b, armorCloth: true, hat: 'bogtag', collar: GOLD, trim: C.a, belt: C.a },
        k: { lower: 'robe', tunic: C.a, armor: GOLD, hat: 'piel', goldTop: true, cape: 0x6a5240, weapon: 'sable', beard: 0x1b1716, trim: GOLD }
      }; } },
    { id: 'aztecas', name: 'Aztecas', pais: 'México', lema: 'Guerreros de Tenochtitlan', pal: { a: 0x1f8a5a, b: 0xd9481c }, alt: { a: 0xd6a81e, b: 0x1b8fae }, skin: 0xb0714a,
      units: ['', 'Guerrero', 'Jaguar', 'Sacerdote', 'Pirámide', 'Señora', 'Tlatoani'], tower: 'piramide',
      fig: function (C) { return {
        p: { hat: 'cinta', weapon: 'macuahuitl', shield: 'chimalli', tunic: WHITE, armor: WHITE, armorCloth: true, sleeve: C.skin, legs: C.skin, belt: C.b },
        n: { jaguar: true },
        b: { lower: 'robe', tunic: 0x26262b, armor: 0x26262b, armorCloth: true, hat: 'plumas', featherC: C.b, weapon: 'baston', top: 'sol', collar: GOLD },
        q: { lower: 'dress', tunic: C.b, armor: WHITE, armorCloth: true, hat: 'plumas', featherN: 5, featherL: 0.13, collar: GOLD, trim: C.a, sleeve: C.skin },
        k: { tunic: WHITE, armor: GOLD, hat: 'penacho', cape: C.a, weapon: 'macuahuitl', shield: 'chimalli', legs: C.skin, sleeve: C.skin, belt: C.b }
      }; } },
    { id: 'argentina', name: 'Argentina', pais: 'Argentina', lema: 'El Ejército de los Andes', pal: { a: 0x1d2f6f, b: 0xc8202f }, alt: { a: 0x5f9fd8, b: 0xf2f2f2 }, skin: 0xe2b48e,
      units: ['', 'Patricio', 'Granadero a caballo', 'Gaucho lancero', 'Mangrullo', 'Capitana', 'Libertador'], tower: 'mangrullo',
      fig: function (C) { return {
        p: { hat: 'galera', weapon: 'mosquete', armor: C.a, armorCloth: true, sash: 0xf2f2f2, legs: 0xf2f2f2, belt: 0xf2f2f2 },
        n: { coat: 0x4a3526, mane: 0x1b1716, cloth: C.a, trim: C.b, rider: { hat: 'shako', hatC: C.a, weapon: 'sable', armor: C.a, armorCloth: true, shoulder: GOLD, belt: C.b, legs: 0xf2f2f2 } },
        b: { tunic: 0x4a3a2a, armor: 0xf2f2f2, armorCloth: true, poncho: C.b, ponchoTrim: 0x1b1716, hat: 'chambergo', weapon: 'lanzaP', pennant: 0x74acdf, legs: 0x4a3a2a, beard: 0x2a1c14 },
        q: { lower: 'dress', tunic: C.a, armor: C.a, armorCloth: true, hat: 'tiara', hair: 0x2a1c14, sash: 0x74acdf, weapon: 'sable', shoulder: GOLD, trim: C.b },
        k: { armor: C.a, armorCloth: true, hat: 'bicornio', shoulder: GOLD, sash: 0x74acdf, belt: 0xf2f2f2, weapon: 'sable', legs: 0xf2f2f2, cape: C.a, collar: GOLD }
      }; } }
  ];
  var byId = {};
  list.forEach(function (a) { byId[a.id] = a; });

  var SCALE = [0, 0.8, 1, 1.04, 1, 1.14, 1.26];
  var KEYS = ['', 'p', 'n', 'b', 'r', 'q', 'k'];

  // Une todas las mallas que comparten material: de ~30 mallas por pieza a unas 6.
  function merge(group) {
    group.updateMatrixWorld(true);
    var buckets = {}, out = new T.Group();
    group.traverse(function (o) {
      if (!o.isMesh) return;
      var geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      geo.applyMatrix4(o.matrixWorld);
      var k = o.material.uuid;
      (buckets[k] = buckets[k] || { mat: o.material, pos: [], nor: [] });
      buckets[k].pos.push(geo.attributes.position.array); buckets[k].nor.push(geo.attributes.normal.array);
    });
    Object.keys(buckets).forEach(function (k) {
      var bk = buckets[k], n = 0, i, off = 0;
      for (i = 0; i < bk.pos.length; i++) n += bk.pos[i].length;
      var P = new Float32Array(n), N = new Float32Array(n);
      for (i = 0; i < bk.pos.length; i++) { P.set(bk.pos[i], off); N.set(bk.nor[i], off); off += bk.pos[i].length; }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3));
      var mesh = new T.Mesh(g, bk.mat); mesh.castShadow = true; mesh.receiveShadow = true;
      out.add(mesh);
    });
    return out;
  }

  // side: 1 blancas, -1 negras. alt: usar la paleta alternativa (cuando ambos bandos eligen el mismo ejército).
  function build(armyId, type, side, alt) {
    var A = byId[armyId] || list[0], pal = alt ? A.alt : A.pal;
    var C = { a: pal.a, b: pal.b, skin: A.skin };
    var g = new T.Group();
    var baseM = side === 1 ? M(0xf0e8d4, { r: 0.45 }) : M(0x1d1d24, { r: 0.4 });
    cyl(g, 0.36, 0.4, 0.09, baseM, 0, 0, 0, 24);
    cyl(g, 0.398, 0.392, 0.032, type >= 5 ? metal(GOLD) : M(C.a), 0, 0.022, 0, 24);
    if (type === 6) cyl(g, 0.3, 0.33, 0.03, metal(GOLD), 0, 0.09, 0, 24);
    var fig = sub(g, 0, type === 6 ? 0.12 : 0.09, 0), F = A.fig(C), o = F[KEYS[type]];
    if (type === 4) towers[A.tower](fig, C);
    else if (type === 2) { if (o.jaguar) jaguar(fig, C); else mounted(fig, o, C); }
    else soldier(fig, Object.assign({ s: SCALE[type] }, o), C);
    var out = merge(g);
    var bb = new T.Box3().setFromObject(out);
    out.userData.height = bb.max.y;
    return out;
  }

  root.Armies = { list: list, byId: byId, build: build };
})(window);

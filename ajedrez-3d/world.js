/* Mundo: tablero, plataforma, cielo, terreno y paisaje de cada ejército.
   window.World = { create(renderer, scene) } → { set(id), update(dt, t, r), lite(on) } */
(function (root) {
  'use strict';
  var T = THREE, K = Armies.kit, M = K.M, PI = Math.PI;
  var FLOOR = -0.42, GROUND = -1.15;

  // Cada tierra: cielo (arriba, horizonte), luz, terreno, colores del tablero, vegetación y clima.
  var LANDS = {
    roma: { top: 0x3f86cf, hor: 0xf4dfb8, sun: 0xffe6b8, sunI: 1.75, az: 0.7, el: 0.75, amb: 0.75, g1: 0x8f9a4a, g2: 0xb7a45a, light: 0xeee3cd, dark: 0x9c4a3a, frame: 0x6e4632, rock: 0x9aa07a, hill: 9, tree: 'cipres', n: 46, mark: 'columnas', air: 'polen', cloud: 0.5 },
    japon: { top: 0x7f93d0, hor: 0xffd3cd, sun: 0xffe0cc, sunI: 1.6, az: -0.8, el: 0.7, amb: 0.8, g1: 0x7f9a52, g2: 0xa9b56a, light: 0xf0e6da, dark: 0x4a5560, frame: 0x3a2420, rock: 0x7b8aa6, hill: 8, tree: 'cerezo', n: 40, mark: 'torii', air: 'petalos', cloud: 0.6 },
    egipto: { top: 0x4a9bdc, hor: 0xfbe6b4, sun: 0xfff0c8, sunI: 2, az: 0.5, el: 0.9, amb: 0.7, g1: 0xdcb878, g2: 0xe9cc92, light: 0xf2e4c2, dark: 0x2f6f92, frame: 0x8a6a3c, rock: 0xd8b67c, hill: 4, tree: 'palmera', n: 16, mark: 'piramides', air: 'polvo', cloud: 0.1 },
    vikingos: { top: 0x0d1c3c, hor: 0x5d8f9c, sun: 0xdbe8ff, sunI: 1.45, az: -0.6, el: 0.8, amb: 0.75, g1: 0xdfe8ef, g2: 0xc4d4e0, light: 0xe6ebee, dark: 0x3d5a70, frame: 0x3a2c24, rock: 0x6d8296, snow: 0.25, hill: 16, tree: 'pino', n: 54, mark: 'runas', air: 'nieve', cloud: 0.2, night: 1 },
    inglaterra: { top: 0x7597b8, hor: 0xe3e6e2, sun: 0xfff4e0, sunI: 1.5, az: 0.9, el: 0.75, amb: 0.85, g1: 0x5d8a44, g2: 0x7fa356, light: 0xebe6d8, dark: 0x3f6650, frame: 0x47301f, rock: 0x7f9a78, hill: 7, tree: 'roble', n: 38, mark: 'castillo', air: '', cloud: 0.95 },
    mongolia: { top: 0x2f78c8, hor: 0xf7dfa8, sun: 0xffe2a6, sunI: 1.8, az: -0.5, el: 0.6, amb: 0.7, g1: 0xb8a552, g2: 0x98964a, light: 0xf0e2c0, dark: 0x3c6496, frame: 0x6a3f22, rock: 0xa4935e, hill: 10, tree: 'mata', n: 90, mark: 'yurtas', air: 'polen', cloud: 0.45 },
    aztecas: { top: 0x2f8cb4, hor: 0xf4ecc0, sun: 0xffefc4, sunI: 1.75, az: 0.6, el: 0.85, amb: 0.75, g1: 0x4c7f38, g2: 0x7a9a48, light: 0xeee2c4, dark: 0x2f7a5c, frame: 0x5a4030, rock: 0x4f7f58, hill: 12, tree: 'ceiba', n: 60, mark: 'templo', air: 'polen', cloud: 0.55 },
    argentina: { top: 0x3f86d6, hor: 0xe6f0f5, sun: 0xfff3d8, sunI: 1.8, az: -0.7, el: 0.75, amb: 0.75, g1: 0xa8a05c, g2: 0xc2b272, light: 0xf0ece0, dark: 0x4f7fae, frame: 0x5c3a26, rock: 0x8a7f86, snow: 0.45, hill: 27, tree: 'mata', n: 80, mark: 'mangrullo', air: '', cloud: 0.5 },
    sala: { top: 0x0a1517, hor: 0x1a3437, sun: 0xffdfae, sunI: 1.6, az: 0.6, el: 0.95, amb: 0.6, g1: 0x122528, g2: 0x0f1f22, light: 0xe8dcc0, dark: 0x2f5a55, frame: 0x33211a, air: 'brasas', cloud: 0, bare: 1 }
  };

  function noise(x, z) {
    return Math.sin(x * 0.13 + 1.7) * Math.cos(z * 0.11 - 0.6) * 0.55 + Math.sin(x * 0.31 + z * 0.27) * 0.28 + Math.sin(x * 0.71 - z * 0.63 + 2) * 0.13;
  }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  // ---------- Vegetación (una de cada tipo; después se repite con instancias) ----------
  function flat(o) { o.geometry.userData.flat = true; return o; }
  function plant(kind) {
    var g = new T.Group(), wood = M(0x5e4028, { r: 1 }), i, a;
    function leaf(r, c, x, y, z, sy) { var o = flat(K.add(g, new T.IcosahedronGeometry(r, 1), M(c, { r: 1 }), x, y, z)); o.scale.y = sy || 0.8; o.rotation.y = x * 5; }
    if (kind === 'cipres') { K.cyl(g, 0.09, 0.12, 0.6, wood, 0, 0, 0, 6); leaf(0.55, 0x3f5c30, 0, 2.1, 0, 3.1); leaf(0.48, 0x4a6a36, 0.08, 1.7, 0.05, 2.6); }
    else if (kind === 'cerezo') {
      K.limb(g, 0, 0, 0, 0.12, 1.1, 0, 0.17, 0.11, wood, 7); K.limb(g, 0.12, 1, 0, 0.8, 1.9, 0.2, 0.09, 0.04, wood, 6); K.limb(g, 0.1, 1, 0, -0.6, 1.9, -0.2, 0.09, 0.04, wood, 6);
      [[0.8, 2.1, 0.2, 0.75], [-0.65, 2.1, -0.2, 0.8], [0.1, 2.5, 0.1, 0.85], [0.2, 2, 0.8, 0.6], [0.05, 2.05, -0.8, 0.62]].forEach(function (q, n) { leaf(q[3], n % 2 ? 0xf6b8c8 : 0xffd2dc, q[0], q[1], q[2], 0.75); });
    } else if (kind === 'palmera') {
      K.limb(g, 0, 0, 0, 0.15, 1.3, 0, 0.13, 0.1, M(0x8a6a44, { r: 1 }), 7); K.limb(g, 0.15, 1.3, 0, 0.45, 2.7, 0, 0.1, 0.075, M(0x8a6a44, { r: 1 }), 7);
      for (i = 0; i < 9; i++) { a = i / 9 * PI * 2; var c = Math.cos(a), s = Math.sin(a); [[0, 0.55, 0.18], [0.55, 1.05, -0.02], [1.05, 1.4, -0.42]].forEach(function (q, n) { var y0 = n ? [0, 0.18, 0.02][n] : 0; var l = K.limb(g, 0.45 + c * q[0], 2.7 + y0, s * q[0], 0.45 + c * q[1], 2.7 + q[2] + (n === 2 ? 0 : 0), s * q[1], 0.13 - n * 0.03, 0.1 - n * 0.045, M(i % 2 ? 0x4f8a3a : 0x3f7a34, { r: 1 }), 4); l.scale.x = 1; l.scale.z = 0.35; }); }
    } else if (kind === 'pino') {
      K.cyl(g, 0.1, 0.14, 0.6, wood, 0, 0, 0, 6);
      for (i = 0; i < 4; i++) { flat(K.cone(g, 0.95 - i * 0.2, 0.95, M(0x2f4f45, { r: 1 }), 0, 0.4 + i * 0.55, 0, 8)); flat(K.cone(g, 0.72 - i * 0.16, 0.66, M(0xeaf2f6, { r: 1 }), 0, 0.72 + i * 0.55, 0, 8)); }
    } else if (kind === 'roble') {
      K.limb(g, 0, 0, 0, 0, 1.3, 0, 0.24, 0.16, wood, 7);
      [[0, 2.3, 0, 1.05], [0.8, 1.9, 0.2, 0.75], [-0.75, 1.95, 0.1, 0.8], [0.1, 1.9, 0.8, 0.7], [0, 1.9, -0.8, 0.75]].forEach(function (q, n) { leaf(q[3], [0x4c7a38, 0x5d8c42, 0x456f34][n % 3], q[0], q[1], q[2], 0.8); });
    } else if (kind === 'ceiba') {
      K.limb(g, 0, 0, 0, 0, 2.4, 0, 0.26, 0.15, M(0x7a6248, { r: 1 }), 7);
      [[0, 2.9, 0, 1], [1, 2.6, 0.2, 0.8], [-1, 2.65, -0.1, 0.85], [0.1, 2.6, 1, 0.8], [-0.1, 2.6, -1, 0.8]].forEach(function (q, n) { leaf(q[3], [0x2f6b34, 0x3f8040, 0x28603a][n % 3], q[0], q[1], q[2], 0.5); });
      for (i = 0; i < 6; i++) { a = i / 6 * PI * 2; K.limb(g, 0, 0.05, 0, Math.cos(a) * 0.7, 0.55, Math.sin(a) * 0.7, 0.1, 0.02, M(0x58a048, { r: 1 }), 4); }
    } else { // mata de pasto alto
      for (i = 0; i < 9; i++) { a = i * 2.4; K.limb(g, Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08, Math.cos(a) * 0.34, 0.5 + (i % 3) * 0.14, Math.sin(a) * 0.34, 0.035, 0.004, M(i % 2 ? 0xd2bf74 : 0xa9a050, { r: 1 }), 4); }
    }
    return K.merge(g);
  }

  // ---------- Hitos del horizonte ----------
  function landmark(kind) {
    var g = new T.Group(), i, m, st = M(0xe6dcc6, { r: 0.9 });
    function put(o, x, z, s, ry) { o.position.set(x, GROUND, z); o.scale.setScalar(s); o.rotation.y = ry || 0; g.add(o); }
    if (kind === 'columnas') {
      var c = new T.Group();
      for (i = 0; i < 6; i++) {
        var hgt = i === 4 ? 2.2 : 4, x = i * 1.7;
        K.box(c, 1, 0.3, 1, st, x, 0.15, 0); K.cyl(c, 0.32, 0.38, hgt, st, x, 0.3, 0, 12);
        if (hgt > 3) K.box(c, 0.95, 0.28, 0.95, st, x, 4.4, 0);
      }
      K.box(c, 6.1, 0.55, 0.95, st, 2.55, 4.8, 0); m = K.box(c, 2.4, 0.55, 0.95, st, 9.6, 0.28, 1.4); m.rotation.y = 0.5;
      put(K.merge(c), -11, -20, 1.15, 0.15);
      var c2 = new T.Group();
      for (i = 0; i < 9; i++) { K.box(c2, 0.8, 5, 1, st, i * 3, 2.5, 0); K.box(c2, 3.2, 0.9, 1, st, i * 3, 6, 0); m = K.add(c2, new T.TorusGeometry(1.15, 0.35, 5, 10, PI), st, i * 3 + 1.5, 4.7, 0); }
      put(K.merge(c2), 14, -42, 1.2, -0.35);
    } else if (kind === 'torii') {
      var t = new T.Group(), red = M(0xc8402c, { r: 0.6 }), blk = M(0x26242a);
      K.limb(t, -1.6, 0, 0, -1.45, 3.6, 0, 0.2, 0.17, red, 10); K.limb(t, 1.6, 0, 0, 1.45, 3.6, 0, 0.2, 0.17, red, 10);
      K.box(t, 4.2, 0.22, 0.24, red, 0, 2.9, 0); K.box(t, 4.9, 0.26, 0.34, red, 0, 3.7, 0); K.box(t, 5.3, 0.14, 0.44, blk, 0, 3.9, 0); K.box(t, 0.4, 0.6, 0.12, M(GOLDC), 0, 3.3, 0);
      put(K.merge(t), -7, -15.5, 1.25, 0.25);
      var f = new T.Group(); flat(K.add(f, new T.CylinderGeometry(0.9, 9, 11, 22, 1), M(0x6c7fa8, { r: 1 }), 0, 5.5, 0)); K.add(f, new T.CylinderGeometry(0.93, 3.4, 3.4, 22, 1), M(0xf6f6fa, { r: 1 }), 0, 9.35, 0);
      put(K.merge(f), 30, -100, 2.1);
      put(Armies.structure('japon'), 15, -24, 6.5, -0.4);
    } else if (kind === 'piramides') {
      [[-20, -52, 15], [4, -66, 19], [27, -56, 11]].forEach(function (q) { var y = new T.Group(); m = flat(K.cone(y, 1, 1, M(0xe0bd7e, { r: 1 }), 0, 0, 0, 4)); m.rotation.y = PI / 4 + 0.2; m = flat(K.cone(y, 0.16, 0.16, M(0xf3e3bc, { r: 1 }), 0, 0.845, 0, 4)); m.rotation.y = PI / 4 + 0.2; put(K.merge(y), q[0], q[1], q[2]); });
      put(Armies.structure('egipto'), -10, -15, 6); put(Armies.structure('egipto'), 10, -15, 6);
    } else if (kind === 'runas') {
      for (i = 0; i < 9; i++) { var a = PI * (0.15 + i / 8 * 0.7), r = new T.Group(); flat(K.add(r, new T.CylinderGeometry(0.35, 0.6, 2.6 + (i % 3) * 0.6, 5), M(0x77808a, { r: 1 }), 0, 1.3, 0)); K.box(r, 0.09, 0.9, 0.06, M(0x7fe0e8), 0, 1.6, 0.47); K.box(r, 0.4, 0.08, 0.06, M(0x7fe0e8), 0.05, 1.7, 0.47); put(K.merge(r), Math.cos(a) * 16, -Math.sin(a) * 16, 1, PI / 2 - a + PI); g.children[g.children.length - 1].rotation.y = a - PI / 2; }
      put(Armies.structure('vikingos'), 12, -22, 7, 2.4);
    } else if (kind === 'castillo') { put(Armies.structure('inglaterra'), -10, -34, 15, 0.35); }
    else if (kind === 'yurtas') { [[-9, -17, 5], [8, -20, 5.5], [15, -14, 4.4], [-17, -11, 4.6], [0, -30, 6]].forEach(function (q, n) { put(Armies.structure('mongolia'), q[0], q[1], q[2], n - 1); }); }
    else if (kind === 'templo') { put(Armies.structure('aztecas'), 0, -36, 19); put(Armies.structure('aztecas'), 24, -28, 10, -0.5); }
    else if (kind === 'mangrullo') { put(Armies.structure('argentina'), -10, -16, 5.5, 0.4); }
    return g;
  }
  var GOLDC = 0xd9a92b;

  // ---------- Tablero ----------
  function css(h, k) { var c = new T.Color(h); return 'rgb(' + [c.r, c.g, c.b].map(function (v) { return Math.round(Math.max(0, Math.min(1, v * k)) * 255); }).join(',') + ')'; }
  function boardTexture(L, aniso) {
    var S = 176, c = document.createElement('canvas'), x, rn = rng(99), i, j;
    c.width = c.height = S * 8; x = c.getContext('2d');
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var base = (r + f) % 2 ? L.dark : L.light, px = f * S, py = r * S, lite = !((r + f) % 2);
      x.save(); x.beginPath(); x.rect(px, py, S, S); x.clip();
      x.fillStyle = css(base, 0.94 + rn() * 0.12); x.fillRect(px, py, S, S);
      for (i = 0; i < 9; i++) { // nubes del mármol
        var gx = px + rn() * S, gy = py + rn() * S, gr = 20 + rn() * 60, gd = x.createRadialGradient(gx, gy, 0, gx, gy, gr);
        gd.addColorStop(0, rn() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.09)'); gd.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gd; x.fillRect(px, py, S, S);
      }
      for (i = 0; i < 4; i++) { // vetas
        var vx = px + rn() * S, vy = py + rn() * S, an = 0.7 + rn() * 0.6;
        x.beginPath(); x.moveTo(vx, vy);
        for (j = 0; j < 9; j++) { an += (rn() - 0.5) * 0.9; vx += Math.cos(an) * 17; vy += Math.sin(an) * 17; x.lineTo(vx, vy); }
        x.strokeStyle = lite ? 'rgba(110,90,70,' + (0.1 + rn() * 0.16) + ')' : 'rgba(255,255,255,' + (0.07 + rn() * 0.14) + ')'; x.lineWidth = 0.7 + rn() * 1.5; x.stroke();
      }
      x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 3; x.strokeRect(px, py, S, S);
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 1.5; x.strokeRect(px + 3, py + 3, S - 6, S - 6);
      x.restore();
    }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = aniso; return t;
  }
  function frameTexture(L, aniso) {
    var S = 1024, c = document.createElement('canvas'), x, rn = rng(5), i, u = S / 9.4;
    c.width = c.height = S; x = c.getContext('2d'); x.fillStyle = css(L.frame, 1); x.fillRect(0, 0, S, S);
    for (i = 0; i < 420; i++) { x.fillStyle = rn() > 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,220,170,.05)'; var y = rn() * S; x.fillRect(0, y, S, 1 + rn() * 3); }
    x.strokeStyle = '#d6ae52'; x.lineWidth = 3; x.strokeRect(9, 9, S - 18, S - 18); x.lineWidth = 9; x.strokeRect(0.665 * u, 0.665 * u, S - 1.33 * u, S - 1.33 * u);
    x.fillStyle = '#e6c06a'; x.font = '600 36px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    function put(ch, a, b, flip) { x.save(); x.translate(a, b); if (flip) x.rotate(PI); x.fillText(ch, 0, 2); x.restore(); }
    for (i = 0; i < 8; i++) {
      var p = (0.7 + i + 0.5) * u, q = 0.35 * u;
      put('abcdefgh'[i], p, S - q); put('abcdefgh'[i], p, q, true); put(String(8 - i), q, p); put(String(8 - i), S - q, p, true);
    }
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (d) { x.save(); x.translate(S / 2 + d[0] * (S / 2 - 0.35 * u), S / 2 + d[1] * (S / 2 - 0.35 * u)); x.rotate(PI / 4); x.fillStyle = '#d6ae52'; x.fillRect(-13, -13, 26, 26); x.fillStyle = css(L.dark, 1); x.fillRect(-7, -7, 14, 14); x.restore(); });
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = aniso; return t;
  }

  var SKY_F = [
    'uniform vec3 top, hor, sunC; uniform vec3 sunD; uniform float cloud, night, time; varying vec3 vD;',
    'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
    'float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }',
    'float fb(vec2 p){ return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17; }',
    'void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.7));',
    ' float s=max(dot(d,sunD),0.); c+=sunC*(pow(s,350.)*1.2+pow(s,12.)*.16)*(1.-night*.6);',
    ' if(y>.01){ vec2 p=d.xz/(y+.16)*1.5+time*.006; float k=smoothstep(.48,.8,fb(p))*cloud*smoothstep(.02,.2,y); c=mix(c,mix(vec3(1.),hor,.25)*(1.-night*.6),k*.85);',
    '  if(night>0.){ vec2 q=d.xz/(y+.3)*60.; vec2 g=floor(q); float st=step(.985,h(g))*smoothstep(.45,.1,length(fract(q)-.5)); c+=st*.8;',
    '   float w=sin(d.x*5.+sin(d.z*3.+time*.15)*1.4+time*.08); float au=pow(max(0.,1.-abs(w)),3.)*smoothstep(.12,.35,y)*smoothstep(.95,.4,y); c+=(vec3(.12,.85,.5)*au+vec3(.35,.2,.7)*au*y)*.75*(.6+.4*fb(vec2(d.x*30.,time*.3))); } }',
    ' gl_FragColor=vec4(c,1.); }'
  ].join('\n');

  function create(renderer, scene) {
    var aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), pm = new T.PMREMGenerator(renderer), envRT = null, cur = null;
    var hemi = new T.HemisphereLight(0xffffff, 0x445544, 0.3), sun = new T.DirectionalLight(0xffffff, 1.6), group = null, pts = null, fixed = new T.Group();
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025;
    var sc = sun.shadow.camera; sc.left = -8.5; sc.right = 8.5; sc.top = 8.5; sc.bottom = -8.5; sc.near = 1; sc.far = 40;
    scene.add(hemi, sun, fixed);
    scene.fog = new T.Fog(0xffffff, 40, 160);

    var u = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunC: { value: new T.Color() }, sunD: { value: new T.Vector3() }, cloud: { value: 0 }, night: { value: 0 }, time: { value: 0 } };
    var sky = new T.Mesh(new T.SphereGeometry(190, 32, 20), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: SKY_F }));
    sky.renderOrder = -1; scene.add(sky);

    // Tablero y plataforma
    var topM = new T.MeshStandardMaterial({ roughness: 0.34, envMapIntensity: 0.5 }), frM = new T.MeshStandardMaterial({ roughness: 0.5, envMapIntensity: 0.6 }), sideM = new T.MeshStandardMaterial({ roughness: 0.6 });
    var board = new T.Mesh(new T.PlaneGeometry(8, 8), topM); board.rotation.x = -PI / 2; board.receiveShadow = true; fixed.add(board);
    var frame = new T.Mesh(new T.PlaneGeometry(9.4, 9.4), frM); frame.rotation.x = -PI / 2; frame.position.y = -0.012; frame.receiveShadow = true; fixed.add(frame);
    var body = new T.Mesh(new T.BoxGeometry(9.4, 0.4, 9.4), sideM); body.position.y = -0.215; body.castShadow = body.receiveShadow = true; fixed.add(body);
    // Plataforma de losas gastadas
    var pc = document.createElement('canvas'); pc.width = 1024; pc.height = 860; var px = pc.getContext('2d'), pr = rng(23);
    px.fillStyle = '#4a463f'; px.fillRect(0, 0, 1024, 860);
    for (var py = 0, row = 0; py < 860; py += 86, row++) for (var qx = row % 2 ? -64 : 0; qx < 1024; qx += 128) {
      px.fillStyle = css(0x8a8375, 0.78 + pr() * 0.34); px.fillRect(qx + 3, py + 3, 122, 80);
      for (var sp = 0; sp < 22; sp++) { px.fillStyle = pr() > 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.07)'; px.fillRect(qx + 5 + pr() * 108, py + 5 + pr() * 68, 2 + pr() * 9, 2 + pr() * 6); }
      px.fillStyle = 'rgba(255,255,255,.14)'; px.fillRect(qx + 3, py + 3, 122, 2);
    }
    var pt = new T.CanvasTexture(pc); pt.encoding = T.sRGBEncoding; pt.anisotropy = aniso;
    var stoneM = new T.MeshStandardMaterial({ map: pt, roughness: 0.95, envMapIntensity: 0.7 }), edgeM = new T.MeshStandardMaterial({ color: new T.Color(0x6e685c).convertSRGBToLinear(), roughness: 0.95, envMapIntensity: 0.7 });
    [[13.6, 0.36, 11.4, FLOOR - 0.18], [14.6, 0.5, 12.4, FLOOR - 0.5]].forEach(function (q) { var b = new T.Mesh(new T.BoxGeometry(q[0], q[1], q[2]), [edgeM, edgeM, stoneM, edgeM, edgeM, edgeM]); b.position.y = q[3]; b.receiveShadow = true; fixed.add(b); });

    function environment(L) {
      var s = new T.Scene(), geo = new T.SphereGeometry(30, 24, 16), n = geo.attributes.position.count, col = new Float32Array(n * 3), a = new T.Color(L.top).convertSRGBToLinear(), b = new T.Color(L.hor).convertSRGBToLinear(), g = new T.Color(L.g1).convertSRGBToLinear().multiplyScalar(0.5), c = new T.Color();
      if (L.bare || L.night) { var fill = new T.Color(0x56666c).convertSRGBToLinear(); a.lerp(fill, 0.6); b.lerp(fill, 0.6); }
      for (var i = 0; i < n; i++) { var y = geo.attributes.position.getY(i) / 30; if (y < 0) c.copy(b).lerp(g, Math.min(1, -y * 5)); else c.copy(b).lerp(a, Math.min(1, y * 1.5)); c.toArray(col, i * 3); }
      geo.setAttribute('color', new T.BufferAttribute(col, 3));
      s.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      [[8, 14, 6, 9], [-12, 9, -8, 5]].forEach(function (q) { var m = new T.Mesh(new T.BoxGeometry(6, 1, 6), new T.MeshBasicMaterial({ color: new T.Color(L.sun).multiplyScalar(q[3]) })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); s.add(m); });
      // (sin materiales transparentes: el mapa de entorno usa el canal alfa para la intensidad)
      var rt = pm.fromScene(s, 0.03); if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture;
    }

    function terrain(L) {
      var geo = new T.PlaneGeometry(320, 320, 90, 90); geo.rotateX(-PI / 2);
      var ps = geo.attributes.position, col = new Float32Array(ps.count * 3), a = new T.Color(L.g1).convertSRGBToLinear(), b = new T.Color(L.g2).convertSRGBToLinear(), c = new T.Color(), i;
      for (i = 0; i < ps.count; i++) { // más resolución cerca del tablero
        var x = ps.getX(i), z = ps.getZ(i), k = Math.pow(Math.max(Math.abs(x), Math.abs(z)) / 160, 0.8); x *= k; z *= k;
        var r = Math.hypot(x, z), h = L.bare ? 0 : noise(x, z) * Math.min(1, Math.max(0, (r - 11) / 14)) * (1 + r / 45);
        ps.setXYZ(i, x, GROUND + h * 1.1, z);
        c.copy(a).lerp(b, 0.5 + 0.5 * noise(x * 2.3 + 9, z * 2.1)); var s = 0.9 + 0.2 * noise(x * 7, z * 6); col[i * 3] = c.r * s; col[i * 3 + 1] = c.g * s; col[i * 3 + 2] = c.b * s;
      }
      geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
      var m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: L.night ? 0.45 : 0.65 })); m.receiveShadow = true; group.add(m);
    }
    function groundY(x, z) { var r = Math.hypot(x, z); return GROUND + noise(x, z) * Math.min(1, Math.max(0, (r - 11) / 14)) * (1 + r / 45) * 1.1 - 0.06; }

    function mountains(L) {
      var rn = rng(41), pos = [], col = [], rock = new T.Color(L.rock).convertSRGBToLinear(), snow = new T.Color(0xf4f8fc).convertSRGBToLinear(), i;
      for (i = 0; i < 34; i++) {
        var a = i / 34 * PI * 2 + rn() * 0.12, d = 96 + rn() * 34, h = L.hill * (0.55 + rn() * 0.85), w = 15 + rn() * 14 + h * 0.4;
        var g = new T.ConeGeometry(w, h, 9, 5), p = g.attributes.position, j, v = [], q;
        for (j = 0; j < p.count; j++) { // mismo desplazamiento para vértices coincidentes
          var hx = Math.sin(p.getX(j) * 12.9 + p.getZ(j) * 7.3 + i) * 0.5, y = p.getY(j) + h / 2;
          if (y > h * 0.96) hx = 0;
          p.setXYZ(j, p.getX(j) * (1 + hx * 0.3) + Math.cos(a) * d, y + hx * h * 0.09 + GROUND - 1, p.getZ(j) * (1 + hx * 0.3) + Math.sin(a) * d);
        }
        g = g.toNonIndexed(); p = g.attributes.position;
        for (j = 0; j < p.count; j += 3) {
          q = (p.getY(j) + p.getY(j + 1) + p.getY(j + 2)) / 3 - GROUND;
          v = L.snow && q > L.hill * L.snow * (0.85 + rn() * 0.3) ? snow : rock; var s = 0.85 + rn() * 0.25;
          for (var t = 0; t < 3; t++) { pos.push(p.getX(j + t), p.getY(j + t), p.getZ(j + t)); col.push(v.r * s, v.g * s, v.b * s); }
        }
      }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
      group.add(new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
    }

    function forest(L) {
      var tpl = plant(L.tree), rn = rng(17), ms = [], o = new T.Object3D(), low = L.tree === 'mata';
      for (var i = 0; i < L.n; i++) {
        var a = rn() * PI * 2, d = low ? 10 + Math.pow(rn(), 1.6) * 40 : 15 + Math.pow(rn(), 1.3) * 42, x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (!low && z < 0 && Math.abs(x) < 11 && d < 40) x += x < 0 ? -12 : 12; // deja libre la vista al hito
        o.position.set(x, groundY(x, z), z); o.rotation.y = rn() * 6; o.scale.setScalar((low ? 0.7 : 0.85) + rn() * 0.7); o.updateMatrix(); ms.push(o.matrix.clone());
      }
      tpl.children.forEach(function (c) { var im = new T.InstancedMesh(c.geometry, c.material, ms.length); ms.forEach(function (m, i) { im.setMatrixAt(i, m); }); im.frustumCulled = false; group.add(im); });
    }

    function ground(L) { // piedras y pasto cerca del tablero, para que el suelo no quede vacío
      var g = new T.Group(), rn = rng(61), i, a, d, x, z, o, c;
      for (i = 0; i < 90; i++) {
        a = rn() * PI * 2; d = 9.8 + Math.pow(rn(), 1.5) * 22; x = Math.cos(a) * d; z = Math.sin(a) * d;
        if (Math.abs(x) < 7.8 && Math.abs(z) < 6.8) continue;
        c = new T.Color(i % 3 ? L.g1 : L.rock).multiplyScalar(0.62 + rn() * 0.4); c.setRGB(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
        if (i % 3) for (var k = 0; k < 5; k++) K.limb(g, x + (rn() - 0.5) * 0.3, groundY(x, z), z + (rn() - 0.5) * 0.3, x + (rn() - 0.5) * 0.7, groundY(x, z) + 0.25 + rn() * 0.35, z + (rn() - 0.5) * 0.7, 0.04, 0.004, M(c.getHex(), { r: 1 }), 4);
        else { o = flat(K.add(g, new T.IcosahedronGeometry(0.18 + rn() * 0.4, 0), M(c.getHex(), { r: 1 }), x, groundY(x, z) + 0.05, z)); o.scale.y = 0.6; o.rotation.y = rn() * 5; }
      }
      group.add(K.merge(g));
    }

    var AIR = {
      nieve: { n: 420, c: 0xffffff, s: 0.11, v: [0.25, -0.75], w: 0.5 }, petalos: { n: 150, c: 0xffb9cb, s: 0.13, v: [0.5, -0.45], w: 0.9 },
      polvo: { n: 110, c: 0xfff0c8, s: 0.06, v: [0.9, 0.02], w: 0.3 }, polen: { n: 80, c: 0xfff6c0, s: 0.06, v: [0.2, 0.05], w: 0.5 }, brasas: { n: 60, c: 0xffa044, s: 0.05, v: [0.08, 0.35], w: 0.4 }
    };
    function air(L) {
      var A = AIR[L.air]; pts = null; if (!A) return;
      var p = new Float32Array(A.n * 3), rn = rng(3);
      for (var i = 0; i < A.n; i++) { p[i * 3] = (rn() - 0.5) * 30; p[i * 3 + 1] = rn() * 13 - 1; p[i * 3 + 2] = (rn() - 0.5) * 30; }
      var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'), gd = x.createRadialGradient(16, 16, 0, 16, 16, 16); gd.addColorStop(0, '#fff'); gd.addColorStop(0.5, 'rgba(255,255,255,.8)'); gd.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gd; x.fillRect(0, 0, 32, 32);
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
      pts = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), color: A.c, size: A.s, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
      pts.userData = A; pts.frustumCulled = false; group.add(pts);
    }

    function dispose(g) { g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.isPoints) { o.material.map.dispose(); o.material.dispose(); } }); scene.remove(g); }

    return {
      FLOOR: FLOOR, sun: sun,
      animated: function () { return !!pts || cur === 'vikingos'; },
      set: function (id) {
        if (!LANDS[id]) id = 'sala';
        if (id === cur) return; cur = id;
        var L = LANDS[id];
        if (group) dispose(group);
        group = new T.Group(); scene.add(group);
        u.top.value.set(L.top); u.hor.value.set(L.hor); u.sunC.value.set(L.sun); u.cloud.value = L.cloud; u.night.value = L.night || 0;
        sun.position.set(Math.sin(L.az) * Math.cos(L.el) * 18, Math.sin(L.el) * 18, Math.cos(L.az) * Math.cos(L.el) * 18);
        u.sunD.value.set(sun.position.x, sun.position.y * 0.55, -Math.abs(sun.position.z) * 1.6).normalize();
        sun.color.set(L.sun).convertSRGBToLinear(); sun.intensity = L.sunI; hemi.intensity = L.amb * 0.35;
        hemi.color.set(L.hor).convertSRGBToLinear(); hemi.groundColor.set(L.g1).convertSRGBToLinear();
        scene.fog.color.set(L.hor); if (L.bare) scene.fog.color.set(0x12282b);
        environment(L); terrain(L);
        if (!L.bare) { mountains(L); forest(L); ground(L); group.add(landmark(L.mark)); }
        air(L);
        [topM, frM].forEach(function (m) { if (m.map) m.map.dispose(); });
        topM.map = boardTexture(L, aniso); frM.map = frameTexture(L, aniso); topM.needsUpdate = frM.needsUpdate = true;
        sideM.color.set(L.frame).convertSRGBToLinear();
      },
      fog: function (r) { var bare = cur === 'sala'; scene.fog.near = r + (bare ? 8 : 24); scene.fog.far = r + (bare ? 42 : 190); },
      update: function (dt, t) {
        u.time.value = t; if (!pts) return;
        var A = pts.userData, p = pts.geometry.attributes.position, a = p.array;
        for (var i = 0; i < a.length; i += 3) {
          a[i] += (A.v[0] + Math.sin(t * 1.3 + i) * A.w) * dt; a[i + 1] += (A.v[1] + Math.sin(t * 0.9 + i * 2) * A.w * 0.25) * dt; a[i + 2] += Math.cos(t + i) * A.w * dt;
          if (a[i + 1] < -1) a[i + 1] = 12; else if (a[i + 1] > 12) a[i + 1] = -1;
          if (a[i] > 15) a[i] = -15; else if (a[i] < -15) a[i] = 15;
        }
        p.needsUpdate = true;
      }
    };
  }
  root.World = { create: create, lands: LANDS };
})(window);

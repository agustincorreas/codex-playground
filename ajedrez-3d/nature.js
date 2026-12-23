/* Naturaleza y restos de batalla: relieve, suelo, pasto, árboles, rocas, fogatas y humo.
   window.Nature = { create(time) } → { height, land, soil, grass, trees, rocks, props, smoke } */
(function (root) {
  'use strict';
  var T = THREE, K = Armies.kit, M = K.M, PI = Math.PI, GROUND = -1.15;
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function ss(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function lin(c) { return new T.Color(c).convertSRGBToLinear(); }
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vn(x, y) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g; }
  function ridge(x, y) { var wx = vn(x * 2.7 + 9, y * 2.7) - 0.5, wy = vn(x * 2.7, y * 2.7 + 21) - 0.5; x += wx * 0.55; y += wy * 0.55; var s = 0, a = 0.55, w = 1; for (var i = 0; i < 5; i++) { var n = 1 - Math.abs(vn(x, y) * 2 - 1); n *= n; s += n * a * w; w = Math.min(1, n * 1.6); a *= 0.5; x = x * 2.03 + 17; y = y * 2.03 + 5; } return s; }

  // Altura del terreno: llano junto al tablero, lomas alrededor y sierras al fondo.
  function height(L, x, z) {
    if (L.bare) return GROUND;
    var r = Math.hypot(x, z), h = (vn(x * 0.09 + 40, z * 0.09 + 8) - 0.5) * 2 * ss(10, 26, r) * (1 + r / 40) + (vn(x * 0.4, z * 0.4) - 0.5) * 0.24 * ss(9, 12, r), e = ss(70, 116, r);
    if (e > 0) h += e * L.hill * (L.suelo === 'arena' ? 0.4 + 1.6 * Math.pow(vn(x * 0.035, z * 0.05), 1.5) : 0.06 + 1.5 * Math.pow(ridge(x * 0.02 + 3, z * 0.02 + 9), 1.7));
    return GROUND + h;
  }

  var LAND_F = [
    'uniform vec3 g1, g2, soil, rock; uniform vec4 lk; varying vec3 vW; varying vec3 vWN;', // lk: tipo de suelo, altura de nieve, plano, -
    'float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }',
    'float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }'
  ].join('\n');
  function landMaterial() {
    var un = { g1: { value: new T.Color() }, g2: { value: new T.Color() }, soil: { value: new T.Color() }, rock: { value: new T.Color() }, lk: { value: new T.Vector4() } };
    var m = new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.65 }); m.extensions = { derivatives: true }; m.userData.un = un;
    m.onBeforeCompile = function (s) {
      Object.keys(un).forEach(function (k) { s.uniforms[k] = un[k]; });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = position; vWN = normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + Detail.GLSL + '\n' + LAND_F)
        .replace('#include <color_fragment>', [
          'vec2 p = vW.xz; float px = length(fwidth(p)), dH = 0., rg = 1.;',
          'float a1 = n2(p * .21 + 3.), a2 = n2(p * .9), a3 = mix(.5, n2(p * 4.3), 1. - smoothstep(.1, .5, px)), a4 = mix(.5, n2(p * 21.), 1. - smoothstep(.02, .09, px)), a5 = mix(.5, n2(p * 70.), 1. - smoothstep(.006, .03, px));',
          'vec3 c = mix(g1, g2, smoothstep(.25, .75, a1 * .6 + a2 * .4)); vec2 q = max(abs(p) - vec2(7.3, 6.2), 0.); float borde = length(q);',
          'if (lk.x < .5) {', // pasto con claros de tierra pisoteada
          '  float t = smoothstep(.5, .68, a1 * .45 + a2 * .35 + a3 * .2) * .75; t = max(t, (1. - smoothstep(.4, 3.6, borde + (a2 - .5) * 3. + (a3 - .5) * 1.5)) * .92) * (1. - smoothstep(30., 70., length(p)));',
          '  c *= .62 + .45 * a3 + .3 * (a4 - .5) + .25 * (a5 - .5); vec3 e = soil * (.6 + .4 * a3 + .45 * (a4 - .5) + .3 * (a5 - .5)); float pie = smoothstep(.74, .8, a4) * (1. - smoothstep(.02, .06, px)); e = mix(e, rock * .9, pie); c = mix(c, e, t); dH = a3 * .06 + a4 * .035 + a5 * .008 + pie * .02;',
          '} else if (lk.x < 1.5) {', // arena con ondas de viento
          '  float on = sin((p.x * .8 + p.y * .45) * 11. + a2 * 7. + a1 * 9.) * (1. - smoothstep(.04, .2, px)); c *= .84 + .2 * a2 + .07 * on + .1 * (a5 - .5); c = mix(c, soil, smoothstep(.62, .85, a1 * .5 + a3 * .5) * .4); dH = on * .014 + a3 * .03 + a5 * .003;',
          '} else {', // nieve con barro asomando
          '  float t = (1. - smoothstep(.3, 3., borde + (a2 - .5) * 4. + (a3 - .5) * 2.)) * .8; t = max(t, smoothstep(.6, .74, a1 * .4 + a2 * .3 + a3 * .3) * .55); c *= .88 + .14 * a2 + .04 * (a5 - .5); c = mix(c, soil * (.5 + .5 * a4), t); dH = a2 * .1 + a3 * .035 + a4 * .012 * t; rg = mix(.55, 1., t);',
          '}',
          'float pend = 1. - normalize(vWN).y, al = vW.y + 1.15, lejos = smoothstep(68., 96., length(p));',
          'float b1 = n2(p * .13 + vW.y * .3), b2 = n2(vec2(p.x + p.y, vW.y * 2.2) * .55), b3 = n2(p * .6) * .6 + n2(p * 1.9) * .4;',
          'float ro = lejos * smoothstep(.1, .3, pend + (b1 - .5) * .22); vec3 rc = rock * (.5 + .5 * b2 + .35 * (b3 - .5)); c = mix(c, rc, ro * (1. - lk.z)); dH += ro * (b2 * .7 + b3 * .5) * lejos;',
          'if (lk.y > 0.) c = mix(c, vec3(.6, .67, .76) * (.86 + .2 * b3), smoothstep(-1.5, 2.5, al - lk.y + (b1 - .5) * 9. - pend * 9.) * lejos);',
          'diffuseColor.rgb = c;'].join('\n'))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rg;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = bumpN(-vViewPosition, normal, dH);');
    };
    return m;
  }
  var SOILS = { arena: 1, nieve: 2 };
  function land(L, mat, small) {
    var A = small ? 130 : 210, R = small ? 58 : 96, pos = [0, height(L, 0, 0), 0], idx = [], i, j;
    for (i = 1; i <= R; i++) { var r = 168 * Math.pow(i / R, 1.75) + 3 * i / R; for (j = 0; j < A; j++) { var a = j / A * PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, height(L, x, z), z); } }
    for (j = 0; j < A; j++) idx.push(0, 1 + (j + 1) % A, 1 + j);
    for (i = 0; i < R - 1; i++) for (j = 0; j < A; j++) { var p = 1 + i * A + j, q = 1 + i * A + (j + 1) % A; idx.push(p, q, p + A, q, q + A, p + A); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    var un = mat.userData.un; un.g1.value.copy(lin(L.g1)); un.g2.value.copy(lin(L.g2)); un.soil.value.copy(lin(L.soil || 0x6e5638)); un.rock.value.copy(lin(L.rock || 0x777777));
    un.lk.value.set(SOILS[L.suelo] || 0, L.snow ? L.hill * L.snow : 0, L.suelo === 'arena' ? 0.7 : 0, 0); mat.envMapIntensity = L.night ? 0.45 : 0.65;
    var m = new T.Mesh(g, mat); m.receiveShadow = true; return m;
  }

  // ---------- Hojas: tarjetas recortadas con una textura dibujada acá mismo ----------
  function leafTexture(kind) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), rn = rng(kind.length * 31 + 7), i, S = 128; c.width = c.height = S;
    function grey(v) { v = Math.round(v * 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
    if (kind === 'palma') {
      x.strokeStyle = grey(0.75); x.lineWidth = 5; x.beginPath(); x.moveTo(64, 128); x.lineTo(64, 4); x.stroke();
      for (i = 0; i < 26; i++) { var y = 122 - i * 4.6, w = 60 * Math.pow(Math.sin(PI * Math.min(1, (i + 3) / 29)), 0.6); [-1, 1].forEach(function (d) { x.strokeStyle = grey(0.65 + rn() * 0.35); x.lineWidth = 3.4; x.beginPath(); x.moveTo(64, y); x.lineTo(64 + d * w, y - 16 - rn() * 6); x.stroke(); }); }
    } else if (kind === 'aguja') {
      x.strokeStyle = grey(0.5); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 128); x.lineTo(64, 10); x.stroke();
      for (i = 0; i < 9; i++) [-1, 1].forEach(function (d) { var y = 120 - i * 12, w = 58 - i * 5.2; x.strokeStyle = grey(0.6); x.lineWidth = 3; x.beginPath(); x.moveTo(64, y); x.lineTo(64 + d * w, y - 20); x.stroke(); for (var k = 0; k < 11; k++) { var t = k / 10; x.strokeStyle = grey(0.6 + rn() * 0.4); x.lineWidth = 2.6; x.beginPath(); x.moveTo(64 + d * w * t, y - 20 * t); x.lineTo(64 + d * (w * t + 5), y - 20 * t + (k % 2 ? 9 : -10)); x.stroke(); } });
    } else {
      var fl = kind === 'flor';
      for (i = 0; i < (fl ? 110 : 84); i++) { var a = rn() * 7, r = Math.sqrt(rn()) * 54; x.save(); x.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); x.rotate(rn() * 7); x.fillStyle = grey(0.55 + 0.45 * Math.min(1, i / 60) * (0.75 + rn() * 0.25)); x.beginPath(); x.ellipse(0, 0, fl ? 5.5 : 9.5, fl ? 5 : 4.2, 0, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = grey(0.6); x.fillRect(59, 59, 10, 10);
    }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function sway(m, time, k) { // viento
    m.onBeforeCompile = function (s) {
      s.uniforms.uT = time;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 ip = instanceMatrix[3].xyz; float wv = sin(uT * 1.7 + ip.x * .35 + ip.z * .22) * .6 + sin(uT * 3.9 + ip.x * 1.3 + position.y * 3. + position.x * 2.) * .4; transformed.x += wv * ' + k + ' * position.y; transformed.z += wv * ' + k + ' * .5 * position.y;\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;');
    };
    m.customProgramCacheKey = function () { return 'viento' + k; };
    return m;
  }
  function Cards() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  Cards.prototype.quad = function (P, N, col, k0, k1) { // P: 4 esquinas (abajo izq/der, arriba izq/der)
    var b = this.p.length / 3, self = this;
    P.forEach(function (q, n) { var k = n < 2 ? k0 : k1; self.p.push(q[0], q[1], q[2]); self.n.push(N[0], N[1], N[2]); self.u.push(n % 2, n < 2 ? 0 : 1); self.c.push(col.r * k, col.g * k, col.b * k); });
    this.i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  };
  Cards.prototype.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; };
  function blob(C, rn, x, y, z, r, sy, n, size, hex) {
    var base = lin(hex), D = new T.Vector3(), U = new T.Vector3(), V = new T.Vector3(), c = new T.Color();
    for (var i = 0; i < n; i++) {
      var t = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + rn(), q = Math.sqrt(1 - t * t), rr = r * (0.62 + rn() * 0.38), s = size * (0.75 + rn() * 0.5) * 0.5;
      D.set(Math.cos(a) * q, t, Math.sin(a) * q); U.set(rn() - 0.5, rn() - 0.5, rn() - 0.5).cross(D).normalize(); V.crossVectors(D, U).addScaledVector(D, rn() * 0.9 - 0.3).normalize();
      var px = x + D.x * rr, py = y + D.y * rr * sy, pz = z + D.z * rr, k = (0.42 + 0.58 * ss(-0.8, 0.7, D.y)) * (0.8 + rn() * 0.35);
      c.copy(base).offsetHSL((rn() - 0.5) * 0.02, 0, 0);
      D.y += 0.45; D.normalize();
      C.quad([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (e) { return [px + (U.x * e[0] + V.x * e[1]) * s, py + (U.y * e[0] + V.y * e[1]) * s, pz + (U.z * e[0] + V.z * e[1]) * s]; }), [D.x, D.y, D.z], c, k, k);
    }
  }
  function tree(kind) { // → { wood: Group, leaf: geometría, tex }
    var g = new T.Group(), bark = M(kind === 'palmera' ? 0x8a6a44 : kind === 'ceiba' ? 0x7a6248 : 0x5a4030, { r: 0.95, k: 'madera' }), C = new Cards(), rn = rng(kind.length * 97), i, j, a, tex = 'hoja';
    function br(p) { K.loft(g, p.map(function (q) { return [q[0], q[1], q[2], q[3], q[3]]; }), bark, 7, 2); }
    if (kind === 'cipres') { br([[0, -0.2, 0, 0.13], [0, 0.7, 0, 0.09]]); blob(C, rn, 0, 2.2, 0, 0.46, 3.9, 110, 0.5, 0x4a6632); }
    else if (kind === 'cerezo') {
      tex = 'flor'; br([[0, -0.2, 0, 0.24], [0.05, 0.5, 0, 0.17], [0.12, 1.1, 0.02, 0.14]]); br([[0.12, 1, 0, 0.1], [0.5, 1.5, 0.12, 0.07], [0.95, 2, 0.25, 0.03]]); br([[0.1, 1, 0, 0.1], [-0.3, 1.6, -0.1, 0.07], [-0.8, 2.05, -0.3, 0.03]]); br([[0.12, 1.05, 0, 0.08], [0.1, 1.7, 0.3, 0.05], [0.1, 2.1, 0.8, 0.02]]);
      [[0.95, 2.15, 0.25, 0.72], [-0.8, 2.2, -0.3, 0.78], [0.1, 2.65, 0.05, 0.85], [0.15, 2.1, 0.9, 0.62], [0, 2.15, -0.85, 0.65]].forEach(function (q, n) { blob(C, rn, q[0], q[1], q[2], q[3], 0.7, 30, 0.85, n % 2 ? 0xf3a9bd : 0xffcbd8); });
    } else if (kind === 'palmera') {
      tex = 'palma'; br([[0, -0.2, 0, 0.17], [0.05, 0.5, 0, 0.12], [0.2, 1.7, 0, 0.1], [0.5, 2.8, 0, 0.085]]); for (i = 0; i < 5; i++) K.sph(g, 0.08, M(0x7a4a22, { r: 0.7 }), 0.5 + Math.cos(i * 1.26) * 0.12, 2.72, Math.sin(i * 1.26) * 0.12);
      for (i = 0; i < 15; i++) {
        a = i * 2.39996; var up = 0.75 - (i / 15) * 1.0, c = Math.cos(a), s = Math.sin(a), prev = null, col = lin(i > 11 ? 0x9a8a4a : i % 2 ? 0x5a9040 : 0x477c34), L0 = 1.75;
        for (j = 0; j <= 5; j++) { var t = j / 5, d = L0 * t * (1 - 0.18 * t), y = 2.8 + up * t * 1.1 - 1.35 * t * t, w = 0.34, row = [[0.5 + c * d - s * w, y - 0.07, s * d + c * w], [0.5 + c * d + s * w, y - 0.07, s * d - c * w]]; if (prev) { C.quad([prev[0], prev[1], row[0], row[1]], [c * 0.3, 0.95, s * 0.3], col, 0.7 + t * 0.3, 0.75 + t * 0.3); var b = C.u.length - 8; C.u[b + 1] = C.u[b + 3] = (j - 1) / 5; C.u[b + 5] = C.u[b + 7] = t; } prev = row; }
      }
    } else if (kind === 'pino') {
      tex = 'aguja'; br([[0, -0.2, 0, 0.16], [0, 1.4, 0, 0.1], [0, 3.1, 0, 0.03]]); var ver = lin(0x2f5344), nv = lin(0xf2f7fb);
      for (i = 0; i < 11; i++) for (var n = 11 - Math.floor(i / 2), k = 0; k < n; k++) {
        a = k / n * PI * 2 + i * 0.7 + rn() * 0.3; var f = i / 10, R = 1.2 * Math.pow(1 - f, 0.85) + 0.16, y0 = 0.5 + f * 2.65, cc = Math.cos(a), sn = Math.sin(a), wd = R * 0.42 + 0.06, dy = R * (0.32 + rn() * 0.15), cl = ver.clone().lerp(nv, rn() < 0.6 ? 0.55 + rn() * 0.4 : 0.1);
        C.quad([[-sn * wd, y0, cc * wd], [sn * wd, y0, -cc * wd], [cc * R - sn * wd, y0 - dy, sn * R + cc * wd], [cc * R + sn * wd, y0 - dy, sn * R - cc * wd]], [cc * 0.6, 0.75, sn * 0.6], cl, 0.5, 1.05);
      }
    } else if (kind === 'roble') {
      br([[0, -0.2, 0, 0.36], [0.02, 0.3, 0, 0.23], [0, 1.3, 0, 0.19]]); br([[0, 1, 0, 0.13], [0.5, 1.6, 0.1, 0.08], [0.9, 2, 0.2, 0.03]]); br([[0, 1.1, 0, 0.13], [-0.45, 1.6, 0, 0.08], [-0.85, 2, 0.1, 0.03]]); br([[0, 1.2, 0, 0.12], [0, 2, 0, 0.07], [0, 2.4, 0, 0.03]]);
      [[0, 2.65, 0, 1], [0.9, 2.05, 0.25, 0.8], [-0.9, 2.1, 0.1, 0.82], [0.1, 2, 0.9, 0.75], [0, 2.05, -0.9, 0.78]].forEach(function (q, m) { blob(C, rn, q[0], q[1], q[2], q[3], 0.82, 34, 0.85, [0x5a8440, 0x6a9448, 0x4c7438][m % 3]); });
    } else {
      br([[0, -0.2, 0, 0.45], [0, 0.35, 0, 0.24], [0, 1.6, 0, 0.18], [0, 2.7, 0, 0.12]]); for (i = 0; i < 4; i++) { a = i * 1.57 + 0.4; br([[0, 2 + i * 0.12, 0, 0.09], [Math.cos(a) * 0.6, 2.45, Math.sin(a) * 0.6, 0.06], [Math.cos(a) * 1.15, 2.7, Math.sin(a) * 1.15, 0.02]]); }
      [[0, 3.1, 0, 0.95], [1.1, 2.75, 0.2, 0.8], [-1.1, 2.8, -0.1, 0.85], [0.1, 2.75, 1.1, 0.8], [-0.1, 2.75, -1.1, 0.8]].forEach(function (q, m) { blob(C, rn, q[0], q[1], q[2], q[3], 0.5, 32, 0.85, [0x3c7a3c, 0x4d8f48, 0x326c3e][m % 3]); });
      for (i = 0; i < 10; i++) { a = i * 2.4; blob(C, rn, Math.cos(a) * 0.7, 0.35, Math.sin(a) * 0.7, 0.3, 1, 5, 0.6, 0x58a048); }
    }
    return { wood: K.merge(g), leaf: C.geo(), tex: tex };
  }

  function tuft() { // mata de briznas curvas
    var p = [], c = [], n = [], idx = [], rn = rng(77);
    for (var i = 0; i < 8; i++) {
      var a = i * 2.4 + rn(), r = rn() * 0.14, h = 0.55 + rn() * 0.45, le = 0.12 + rn() * 0.3, w = 0.022, ca = Math.cos(a), sa = Math.sin(a), b = p.length / 3;
      [[0, 1, 0.42], [0.45, 0.85, 0.75], [0.8, 0.5, 1], [1, 0, 1.2]].forEach(function (q, k) { var d = r + le * q[0] * q[0], y = h * q[0]; (k < 3 ? [-1, 1] : [0]).forEach(function (s) { p.push(ca * d - sa * w * s * q[1], y, sa * d + ca * w * s * q[1]); c.push(q[2], q[2], q[2]); n.push(ca * 0.25, 0.95, sa * 0.25); }); });
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4, b + 4, b + 5, b + 6);
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); return g;
  }
  function rockGeo(seed) {
    var g = new T.IcosahedronGeometry(1, 3), ps = g.attributes.position, v = new T.Vector3(), rn = rng(seed), cuts = [], i;
    for (i = 0; i < 9; i++) cuts.push(new T.Vector4(rn() - 0.5, rn() - 0.4, rn() - 0.5, 0.62 + rn() * 0.25)); cuts.forEach(function (c) { var l = Math.hypot(c.x, c.y, c.z); c.x /= l; c.y /= l; c.z /= l; });
    for (i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i); cuts.forEach(function (c) { var d = v.x * c.x + v.y * c.y + v.z * c.z - c.w; if (d > 0) v.addScaledVector(c, -d * 0.9); }); v.multiplyScalar(0.94 + 0.12 * vn(v.x * 4 + 9, v.y * 4 + v.z * 3 + 5)); ps.setXYZ(i, v.x, v.y * 0.7, v.z); }
    g.computeVertexNormals(); return g;
  }

  function create(time) {
    var small = Detail.LOW, landM = landMaterial(), leafM = {}, blobT = null, smokeM = null, white = new T.Color(1, 1, 1);
    var grassM = sway(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9, envMapIntensity: 0.6 }), time, 0.16);
    function leafMat(k) { return leafM[k] || (leafM[k] = sway(new T.MeshStandardMaterial({ map: leafTexture(k), alphaTest: 0.4, vertexColors: true, side: T.DoubleSide, roughness: 0.85, envMapIntensity: 0.6 }), time, 0.012)); }
    function inst(geo, mat, ms, cols) { var im = new T.InstancedMesh(geo, mat, ms.length); ms.forEach(function (m, i) { im.setMatrixAt(i, m); im.setColorAt(i, cols ? cols[i] : white); }); // siempre con color: el material es compartido y se compila una sola vez
      im.frustumCulled = false; return im; }
    function shade(ms) { // sombra blanda de contacto
      if (!blobT) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.45, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); blobT = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); }
      var g = new T.PlaneGeometry(2, 2); g.rotateX(-PI / 2); return inst(g, blobT, ms);
    }
    function free(x, z, m) { return Math.abs(x) > 7.3 + m || Math.abs(z) > 6.2 + m; }

    function grass(L) {
      var G = new T.Group(), n = Math.round((L.suelo === 'arena' ? 260 : L.suelo === 'nieve' ? 900 : 9000) * (small ? 0.3 : 0.8)), rn = rng(29), ms = [], cs = [], o = new T.Object3D(), a = lin(L.g1), b = lin(L.g2), i, seco = lin(0xb8a060);
      for (i = 0; ms.length < n && i < n * 6; i++) {
        var an = rn() * PI * 2, d = 6.4 + Math.pow(rn(), 1.55) * 34, x = Math.cos(an) * d, z = Math.sin(an) * d; if (!free(x, z, 0.12)) continue;
        var mx = Math.max(Math.abs(x) - 7.3, Math.abs(z) - 6.2), den = vn(x * 0.55 + 3, z * 0.55) * 0.75 + vn(x * 0.21, z * 0.21) * 0.4 + ss(0, 5, mx) * 0.45; if (den < 0.62 + rn() * 0.35) continue;
        var s = (0.32 + rn() * 0.36) * (L.tree === 'mata' ? 1.35 : 1) * (1 + d / 60); o.position.set(x, height(L, x, z) - 0.03, z); o.rotation.set(0, rn() * 6.3, 0); o.scale.set(s * 1.5, s, s * 1.5); o.updateMatrix(); ms.push(o.matrix.clone());
        cs.push(a.clone().lerp(b, vn(x * 0.21 + 3, z * 0.21 + 3)).lerp(seco, rn() * (L.suelo ? 0.75 : 0.28)).multiplyScalar(0.85 + rn() * 0.45));
      }
      G.add(inst(tuft(), grassM, ms, cs));
      if (L.flor) { // flores silvestres
        var fg = new T.Group(); for (i = 0; i < 5; i++) { an = i * 1.257; K.loft(fg, [[Math.cos(an) * 0.012, 0.3, Math.sin(an) * 0.012, 0.008, 0.004], [Math.cos(an) * 0.045, 0.312, Math.sin(an) * 0.045, 0.02, 0.005]], M(0xffffff, { r: 0.7 }), 5, 1); } K.sph(fg, 0.016, M(0xe0b030, { r: 0.7 }), 0, 0.308, 0); K.limb(fg, 0, 0, 0, 0, 0.3, 0, 0.006, 0.005, M(0x4f7a38, { r: 0.8 }), 4);
        ms = []; cs = []; for (i = 0; i < 240; i++) { an = rn() * PI * 2; d = 8 + rn() * 14; x = Math.cos(an) * d; z = Math.sin(an) * d; if (!free(x, z, 0.8) || vn(x * 0.5, z * 0.5) < 0.45) continue; o.position.set(x, height(L, x, z), z); o.rotation.set((rn() - 0.5) * 0.5, rn() * 6, 0); o.scale.setScalar(0.7 + rn() * 0.7); o.updateMatrix(); ms.push(o.matrix.clone()); cs.push(lin(L.flor[i % L.flor.length])); }
        K.merge(fg).children.forEach(function (c) { G.add(inst(c.geometry, c.material, ms, cs)); });
      }
      return G;
    }
    function trees(L, ocupado) {
      var G = new T.Group(), rn = rng(17), o = new T.Object3D(), ms = [], sh = [], cs = [], i, a, d, x, z, s;
      if (L.tree === 'mata') {
        for (i = 0; i < L.n * 2; i++) { a = rn() * PI * 2; d = 10 + Math.pow(rn(), 1.5) * 45; x = Math.cos(a) * d; z = Math.sin(a) * d; if (!free(x, z, 1.5)) continue; o.position.set(x, height(L, x, z) - 0.05, z); o.rotation.y = rn() * 6; s = 0.8 + rn() * 0.8; o.scale.set(s * 1.7, s, s * 1.7); o.updateMatrix(); ms.push(o.matrix.clone()); cs.push(lin(i % 3 ? 0xc6b268 : 0x9c9448).multiplyScalar(0.8 + rn() * 0.4)); }
        G.add(inst(tuft(), grassM, ms, cs)); return G;
      }
      var t = tree(L.tree), n = Math.round(L.n * (small ? 1.1 : 1.7));
      for (i = 0; i < n; i++) {
        a = rn() * PI * 2; d = 15 + Math.pow(rn(), 1.25) * 58; x = Math.cos(a) * d; z = Math.sin(a) * d; if (z < 0 && Math.abs(x) < 11 && d < 42) x += x < 0 ? -12 : 12; // deja libre la vista al hito
        if (ocupado.some(function (b) { return x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z; })) continue;
        s = 0.9 + rn() * 0.75; o.position.set(x, height(L, x, z), z); o.rotation.set((rn() - 0.5) * 0.1, rn() * 6, (rn() - 0.5) * 0.1); o.scale.set(s, s * (0.9 + rn() * 0.25), s); o.updateMatrix(); ms.push(o.matrix.clone()); cs.push(new T.Color().setScalar(0.78 + rn() * 0.4));
        o.rotation.set(0, 0, 0); o.position.y += 0.05; o.scale.setScalar(s * (L.tree === 'cipres' ? 0.9 : 1.7)); o.updateMatrix(); sh.push(o.matrix.clone());
      }
      t.wood.children.forEach(function (c) { G.add(inst(c.geometry, c.material, ms)); }); G.add(inst(t.leaf, leafMat(t.tex), ms, cs)); G.add(shade(sh)); return G;
    }
    function rocks(L) {
      var G = new T.Group(), rn = rng(61), o = new T.Object3D(), sh = [];
      [11, 57].forEach(function (seed) {
        var h = new T.Group(), ms = [], cs = []; K.add(h, rockGeo(seed), M(0xffffff, { r: 0.95, k: 'piedra' }), 0, 0, 0);
        for (var i = 0; i < 34; i++) { var a = rn() * PI * 2, d = 8.6 + Math.pow(rn(), 1.4) * 34, x = Math.cos(a) * d, z = Math.sin(a) * d, s = 0.1 + Math.pow(rn(), 3) * 0.85 * (d > 13 ? 1.3 : 0.55); if (!free(x, z, 0.8)) continue; o.position.set(x, height(L, x, z) + s * 0.18, z); o.rotation.set(rn() * 0.4, rn() * 6, rn() * 0.4); o.scale.set(s * (0.8 + rn() * 0.6), s, s); o.updateMatrix(); ms.push(o.matrix.clone()); cs.push(lin(L.rock).lerp(lin(0x8a857c), 0.65).multiplyScalar(0.7 + rn() * 0.4)); o.rotation.set(0, 0, 0); o.position.y = height(L, x, z) + 0.03; o.scale.setScalar(s * 1.7); o.updateMatrix(); sh.push(o.matrix.clone()); }
        K.merge(h).children.forEach(function (c) { G.add(inst(c.geometry, c.material, ms, cs)); });
      });
      G.add(shade(sh)); return G;
    }

    // Restos del combate y campamento, con los colores de la tierra
    function props(L, id) {
      var g = new T.Group(), rn = rng(83), A = Armies.byId[id], pal = A.pal, wood = M(0x6a4a2e, { r: 0.85, k: 'madera' }), dkw = M(0x4a3524, { r: 0.85, k: 'madera' }), iron = M(0x7c8086, { r: 0.45, m: 0.85 }), i, j, sh = [], o = new T.Object3D();
      function at(x, z, ry, s) { var q = K.sub(g, x, height(L, x, z), z); q.rotation.y = ry || 0; q.scale.setScalar(s || 1); return q; }
      function dark(x, z, s) { o.position.set(x, height(L, x, z) + 0.035, z); o.scale.setScalar(s); o.updateMatrix(); sh.push(o.matrix.clone()); }
      function spot(m, far) { for (;;) { var a = rn() * PI * 2, d = 7 + rn() * far, x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z, m)) return [x, z]; } }
      for (i = 0; i < 46; i++) { var p = spot(0.4, 9), q = at(p[0], p[1], rn() * 6, 1), t = K.sub(q, 0, 0, 0); t.rotation.x = 0.25 + rn() * 0.6; K.limb(t, 0, -0.05, 0, 0, 0.42, 0, 0.007, 0.007, wood, 5); for (j = 0; j < 3; j++) { var pl = K.box(t, 0.032, 0.09, 0.003, M(i % 2 ? 0xe8e2d2 : pal.b, { r: 0.8 }), 0, 0.37, 0); pl.rotation.y = j * PI / 3; } }
      for (i = 0; i < 13; i++) { p = spot(0.7, 7); q = at(p[0], p[1], rn() * 6); t = K.sub(q, 0, 0, 0); var caido = i % 3 === 0; t.rotation.x = caido ? PI / 2 - 0.04 : 0.15 + rn() * 0.4; if (caido) t.position.y = 0.04; K.limb(t, 0, -0.1, 0, 0, 1.25, 0, 0.016, 0.014, wood, 6); K.cone(t, 0.035, 0.16, iron, 0, 1.25, 0, 6); if (i % 4 === 1) { var fl = K.loft(t, [[0.01, 1.16, 0, 0.006, 0.09], [0.14, 1.12, 0.02, 0.005, 0.085], [0.27, 1.13, -0.015, 0.004, 0.06]], M(pal.a, { r: 0.85 }), 8, 3); fl.rotation.z = -0.1; } }
      for (i = 0; i < 8; i++) { p = spot(0.8, 5); q = at(p[0], p[1], rn() * 6); t = K.sub(q, 0, 0.05, 0); t.rotation.x = -PI / 2 + (rn() - 0.5) * 0.35; K.disc(t, 0.24, 0.03, M(i % 2 ? pal.a : pal.b, { r: 0.7 }), 0, 0, 0); K.torus(t, 0.24, 0.014, 0, iron, 0, 0, 0); K.sph(t, 0.055, iron, 0, 0, 0.015); dark(p[0], p[1], 0.4); }
      // caballetes de estacas
      [[-10.6, -4.4], [-10.9, -0.6], [-10.5, 3.6], [10.7, -3.8], [10.9, 0.4], [10.5, 4.5]].forEach(function (c, n) {
        q = at(c[0], c[1], (rn() - 0.5) * 0.3 + PI / 2); K.limb(q, -1.3, 0.38, 0, 1.3, 0.38, 0, 0.055, 0.05, dkw, 8);
        for (j = 0; j < 7; j++) { var x = -1.1 + j * 0.37; [1, -1].forEach(function (d) { if (rn() < 0.12) return; var e = [x + (rn() - 0.5) * 0.08, 0.72 + rn() * 0.12, d * 0.4]; K.limb(q, x, 0, -d * 0.36, e[0], e[1], e[2], 0.034, 0.03, wood, 6); K.limb(q, e[0], e[1], e[2], e[0], e[1] + 0.13, e[2] + d * 0.12, 0.03, 0.002, M(0xc9a878, { r: 0.8, k: 'madera' }), 6); }); }
        dark(c[0], c[1], 1.3);
      });
      // barriles, canastos y rueda rota
      [[9.2, 7.2], [9.75, 6.9], [9.4, 7.75], [-9.3, -7.3], [-9.8, -7.6]].forEach(function (c, n) { q = at(c[0], c[1], n); K.loft(q, [[0, 0, 0, 0.17, 0.17], [0, 0.28, 0, 0.215, 0.215], [0, 0.56, 0, 0.17, 0.17]], wood, 16, 3); [0.1, 0.44].forEach(function (y) { K.torus(q, 0.198, 0.011, 0, iron, 0, y, 0).rotation.x = PI / 2; }); dark(c[0], c[1], 0.45); });
      q = at(-8.9, 7.3, 0.6); t = K.sub(q, 0, 0.36, 0); t.rotation.x = -0.5; K.torus(t, 0.42, 0.035, 5.2, wood, 0, 0, 0); for (j = 0; j < 7; j++) K.limb(t, 0, 0, 0, Math.cos(j * 0.8) * 0.41, Math.sin(j * 0.8) * 0.41, 0, 0.02, 0.018, wood, 6); K.sph(t, 0.075, dkw, 0, 0, 0); dark(-8.9, 7.3, 0.6);
      // fogata
      q = at(9.6, -7.6, 0); for (j = 0; j < 11; j++) K.sph(q, 0.085, M(0x77716a, { r: 0.95, k: 'piedra' }), Math.cos(j * 0.571) * 0.42, 0.03, Math.sin(j * 0.571) * 0.42, 1.1, 0.75, 1); for (j = 0; j < 6; j++) K.limb(q, Math.cos(j * 1.05) * 0.34, 0.02, Math.sin(j * 1.05) * 0.34, 0, 0.34, 0, 0.035, 0.028, M(0x1d1613, { r: 0.95, k: 'madera' }), 6); dark(9.6, -7.6, 0.8);
      // carpas con banderas
      [[-16, 5.5, 0.9], [-17.5, -1.5, 1.4], [16.5, 6.5, -0.9], [17.5, -0.5, -1.6], [15.5, -9.5, -0.4]].forEach(function (c, n) {
        q = at(c[0], c[1], c[2], 1.1); var lona = M(n % 2 ? 0xd9ccb0 : 0xcbbd9e, { r: 0.85 }), dos = M(n % 2 ? pal.a : pal.b, { r: 0.85 });
        K.cloth(q, 0.1, 1.25, 1.75, 9, 0.035, lona, 0, { flare: 1.35 }); K.cloth(q, 0.125, 0.5, 0.62, 9, 0.035, dos, 1.15, { flare: 1.2 }); K.limb(q, 0, 1.6, 0, 0, 2.5, 0, 0.022, 0.016, wood, 6); K.loft(q, [[0.02, 2.36, 0, 0.005, 0.1], [0.22, 2.33, 0.04, 0.005, 0.1], [0.46, 2.36, -0.03, 0.004, 0.07]], dos, 8, 3);
        K.loft(q, [[0, 0.02, 1.2, 0.3, 0.02], [0, 0.5, 0.9, 0.17, 0.02], [0, 0.95, 0.6, 0.02, 0.01]], M(0x1a1512, { r: 0.9 }), 8, 3); for (j = 0; j < 8; j++) K.limb(q, Math.cos(j * 0.785) * 0.95, 0.55, Math.sin(j * 0.785) * 0.95, Math.cos(j * 0.785) * 1.75, 0, Math.sin(j * 0.785) * 1.75, 0.008, 0.008, wood, 4); dark(c[0], c[1], 2.2);
      });
      var G = K.merge(g); G.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; }); G.add(shade(sh)); return G;
    }
    function smoke(L) { // fuego y humo calculados en la placa de video
      var rn = rng(5), p = [], q = [], k = [];
      function col(x, z, n, H, size, kind, rad) { for (var i = 0; i < n; i++) { p.push(x + (rn() - 0.5) * rad, height(L, x, z) + 0.12, z + (rn() - 0.5) * rad); q.push(rn(), 0.75 + rn() * 0.5, H, size); k.push(kind); } }
      col(9.6, -7.6, 26, 4.2, 0.75, 0, 0.2); col(9.6, -7.6, 22, 0.85, 0.34, 1, 0.34); [[-34, -46], [40, -38], [-52, 22]].forEach(function (c) { col(c[0], c[1], 30, 24, 7, 0, 3); });
      if (!smokeM) smokeM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time, px: { value: 600 }, luz: { value: 1 } },
        vertexShader: 'attribute vec4 par; attribute float kind; uniform float t, px; varying float vA, vK, vL; void main(){ float sp = kind > .5 ? 1.1 : (par.z > 10. ? .035 : .16); float l = fract(par.x + t * sp * par.y); vec3 q = position; q.y += l * par.z; float w = kind > .5 ? .05 : par.z * .3; q.x += w * l * l + sin(l * 7. + par.x * 40. + t * .3) * par.z * .035 * l; q.z += cos(l * 5. + par.x * 30.) * par.z * .03 * l; vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; float s = kind > .5 ? par.w * (1. - l * .75) : par.w * (.3 + l * 1.1); gl_PointSize = min(s * px / -mv.z, 220.); vA = kind > .5 ? (1. - l) * .85 : smoothstep(0., .12, l) * pow(1. - l, 1.4) * .34; vA *= smoothstep(1., 3., -mv.z); vK = kind; vL = l; }',
        fragmentShader: 'uniform float luz; varying float vA, vK, vL; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = vA * smoothstep(1., .0, d); vec3 c = vK > .5 ? mix(vec3(1., .82, .35), vec3(.95, .25, .05), vL * 1.2) : vec3(.42 + .25 * vL) * luz; gl_FragColor = vec4(c, a); }' });
      smokeM.uniforms.luz.value = L.night ? 0.55 : 1;
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('par', new T.Float32BufferAttribute(q, 4)); g.setAttribute('kind', new T.Float32BufferAttribute(k, 1));
      var m = new T.Points(g, smokeM); m.frustumCulled = false; m.userData.keep = true; m.renderOrder = 2; return m;
    }
    return { height: height, land: function (L) { return land(L, landM, small); }, grass: grass, trees: trees, rocks: rocks, props: props, smoke: smoke, view: function (px) { if (smokeM) smokeM.uniforms.px.value = px; } };
  }
  root.Nature = { create: create };
})(window);

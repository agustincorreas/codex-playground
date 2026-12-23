/* Mundo: tablero, plataforma, cielo, terreno y paisaje de cada ejército.
   Depende de nature.js (relieve, plantas, restos de batalla).
   window.World = { create(renderer, scene) } → { set(id), update(dt, t, r), lite(on) } */
(function (root) {
  'use strict';
  var T = THREE, K = Armies.kit, M = K.M, PI = Math.PI;
  var FLOOR = -0.42, GROUND = -1.15;

  // Cada tierra: cielo (arriba, horizonte), luz, terreno, colores del tablero, vegetación y clima.
  var LANDS = {
    roma: { flor: [0xd8402c, 0xf2e6a0], top: 0x3f86cf, hor: 0xf4dfb8, sun: 0xffe6b8, sunI: 1.75, az: 0.7, el: 0.75, amb: 0.75, g1: 0x8f9a4a, g2: 0xb7a45a, light: 0xeee3cd, dark: 0x9c4a3a, frame: 0x6e4632, rock: 0x9aa07a, hill: 9, tree: 'cipres', n: 46, mark: 'columnas', air: 'polen', cloud: 0.5 },
    japon: { flor: [0xffd2e0, 0xffffff], top: 0x7f93d0, hor: 0xffd3cd, sun: 0xffe0cc, sunI: 1.6, az: -0.8, el: 0.7, amb: 0.8, g1: 0x7f9a52, g2: 0xa9b56a, light: 0xf0e6da, dark: 0x4a5560, frame: 0x3a2420, rock: 0x7b8aa6, hill: 8, tree: 'cerezo', n: 40, mark: 'torii', air: 'petalos', cloud: 0.6 },
    egipto: { suelo: 'arena', soil: 0xb8935a, top: 0x4a9bdc, hor: 0xfbe6b4, sun: 0xfff0c8, sunI: 2, az: 0.5, el: 0.9, amb: 0.7, g1: 0xdcb878, g2: 0xe9cc92, light: 0xf2e4c2, dark: 0x2f6f92, frame: 0x8a6a3c, rock: 0xd8b67c, hill: 4, tree: 'palmera', n: 16, mark: 'piramides', air: 'polvo', cloud: 0.1 },
    vikingos: { suelo: 'nieve', soil: 0x54483c, top: 0x0d1c3c, hor: 0x5d8f9c, sun: 0xdbe8ff, sunI: 1.45, az: -0.6, el: 0.8, amb: 0.75, g1: 0xdfe8ef, g2: 0xc4d4e0, light: 0xe6ebee, dark: 0x3d5a70, frame: 0x3a2c24, rock: 0x6d8296, snow: 0.25, hill: 16, tree: 'pino', n: 54, mark: 'runas', air: 'nieve', cloud: 0.2, night: 1 },
    inglaterra: { flor: [0xffffff, 0xf0d040, 0xb08ad8], top: 0x7597b8, hor: 0xe3e6e2, sun: 0xfff4e0, sunI: 1.5, az: 0.9, el: 0.75, amb: 0.85, g1: 0x5d8a44, g2: 0x7fa356, light: 0xebe6d8, dark: 0x3f6650, frame: 0x47301f, rock: 0x7f9a78, hill: 7, tree: 'roble', n: 38, mark: 'castillo', air: '', cloud: 0.95 },
    mongolia: { flor: [0xf0d060], top: 0x2f78c8, hor: 0xf7dfa8, sun: 0xffe2a6, sunI: 1.8, az: -0.5, el: 0.6, amb: 0.7, g1: 0xb8a552, g2: 0x98964a, light: 0xf0e2c0, dark: 0x3c6496, frame: 0x6a3f22, rock: 0xa4935e, hill: 10, tree: 'mata', n: 90, mark: 'yurtas', air: 'polen', cloud: 0.45 },
    aztecas: { soil: 0x5c4026, flor: [0xe8542c, 0xf2c030], top: 0x2f8cb4, hor: 0xf4ecc0, sun: 0xffefc4, sunI: 1.75, az: 0.6, el: 0.85, amb: 0.75, g1: 0x4c7f38, g2: 0x7a9a48, light: 0xeee2c4, dark: 0x2f7a5c, frame: 0x5a4030, rock: 0x4f7f58, hill: 12, tree: 'ceiba', n: 60, mark: 'templo', air: 'polen', cloud: 0.55 },
    argentina: { soil: 0x86704c, top: 0x3f86d6, hor: 0xe6f0f5, sun: 0xfff3d8, sunI: 1.8, az: -0.7, el: 0.75, amb: 0.75, g1: 0xa8a05c, g2: 0xc2b272, light: 0xf0ece0, dark: 0x4f7fae, frame: 0x5c3a26, rock: 0x8a7f86, snow: 0.45, hill: 27, tree: 'mata', n: 80, mark: 'mangrullo', air: '', cloud: 0.5 },
    sala: { top: 0x0a1517, hor: 0x1a3437, sun: 0xffdfae, sunI: 1.6, az: 0.6, el: 0.95, amb: 0.6, g1: 0x122528, g2: 0x0f1f22, light: 0xe8dcc0, dark: 0x2f5a55, frame: 0x33211a, air: 'brasas', cloud: 0, bare: 1 }
  };

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function flat(o) { o.geometry.userData.flat = true; return o; }

  // ---------- Hitos del horizonte ----------
  function landmark(L, nat) {
    var kind = L.mark;
    var g = new T.Group(), i, m, st = M(0xe6dcc6, { r: 0.9, k: 'piedra' });
    function put(o, x, z, s, ry) { o.position.set(x, nat.height(L, x, z) - 0.1, z); o.scale.setScalar(s); o.rotation.y = ry || 0; g.add(o); }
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
      var f = new T.Group(), pr = []; // el Fuji, con la nieve que baja en lenguas
      for (i = 0; i <= 26; i++) { var q = i / 26; pr.push(new T.Vector2(0.95 + 10 * Math.pow(1 - q, 1.9), q * 11)); }
      pr.push(new T.Vector2(0.55, 10.75), new T.Vector2(0, 10.6));
      m = K.add(f, new T.LatheGeometry(pr, 90), M(0xffffff, { r: 1, k: 'liso' }), 0, 0, 0);
      var ps = m.geometry.attributes.position, tn = new Float32Array(ps.count * 3), rk = new T.Color(0x6c7fa8).convertSRGBToLinear();
      for (i = 0; i < ps.count; i++) { var an = Math.atan2(ps.getX(i), ps.getZ(i)), yy = ps.getY(i), ln = Math.sin(an * 11) * 0.5 + Math.sin(an * 23 + 1) * 0.35 + Math.sin(an * 5 + 2) * 0.4, sw = Math.min(1, Math.max(0, (yy - 6.7 - ln * 1.1) * 1.6)), k = 1 + 0.035 * ln * (1 - yy / 11); ps.setX(i, ps.getX(i) * k); ps.setZ(i, ps.getZ(i) * k); tn[i * 3] = rk.r + (0.95 - rk.r) * sw; tn[i * 3 + 1] = rk.g + (0.96 - rk.g) * sw; tn[i * 3 + 2] = rk.b + (1 - rk.b) * sw; }
      m.geometry.setAttribute('tint', new T.BufferAttribute(tn, 3)); m.geometry.computeVertexNormals();
      put(K.merge(f), 30, -100, 2.1);
      put(Armies.structure('japon'), 15, -24, 6.5, -0.4);
    } else if (kind === 'piramides') {
      [[-20, -52, 15], [4, -66, 19], [27, -56, 11]].forEach(function (q) { var y = new T.Group(); var hil = 34; for (i = 0; i < hil; i++) { var w = 1.36 * (1 - i / hil), cas = i > hil * 0.8; m = K.box(y, w, 1 / hil, w, M(cas ? 0xefe0ba : i % 3 ? 0xdcb878 : 0xcfa968, { r: 0.95, k: 'piedra' }), 0, (i + 0.5) / hil, 0); m.rotation.y = 0.2; } put(K.merge(y), q[0], q[1], q[2]); });
      put(Armies.structure('egipto'), -10, -15, 6); put(Armies.structure('egipto'), 10, -15, 6);
    } else if (kind === 'runas') {
      for (i = 0; i < 9; i++) { var a = PI * (0.15 + i / 8 * 0.7), r = new T.Group(); flat(K.add(r, new T.CylinderGeometry(0.35, 0.6, 2.6 + (i % 3) * 0.6, 5), M(0x77808a, { r: 1, k: 'piedra' }), 0, 1.3, 0)); K.box(r, 0.09, 0.9, 0.06, M(0x7fe0e8), 0, 1.6, 0.47); K.box(r, 0.4, 0.08, 0.06, M(0x7fe0e8), 0.05, 1.7, 0.47); put(K.merge(r), Math.cos(a) * 16, -Math.sin(a) * 16, 1, PI / 2 - a + PI); g.children[g.children.length - 1].rotation.y = a - PI / 2; }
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
    'float fb(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=n(p)*a; p=p*2.07+vec2(3.1,1.7); a*=.5; } return s; }',
    'void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 me=mix(mix(hor,top,.5),vec3(dot(mix(hor,top,.5),vec3(.33))),.25)*1.12; float g=pow(smoothstep(0.,.62,y),.7); vec3 c=mix(mix(hor,me,smoothstep(0.,.45,g)),top,smoothstep(.3,1.,g));',
    ' float s=max(dot(d,sunD),0.); c+=sunC*(pow(s,350.)*1.2+pow(s,12.)*.16)*(1.-night*.6);',
    ' if(y>.01){ vec2 p=d.xz/(y+.16)*1.5+time*.006; float de=fb(p), k=smoothstep(.62-cloud*.24,.78-cloud*.2,de)*min(1.,cloud*1.6)*smoothstep(.02,.2,y); vec2 sl=normalize(sunD.xz+.001)*.22; float lu=clamp(.5+(de-fb(p+sl))*2.6,0.,1.); vec3 som=mix(hor,top,.35)*.72; c=mix(c,mix(som,mix(vec3(1.),sunC,.35)*1.03,lu)*(1.-night*.6),min(1.,k*1.05)*.92); c+=sunC*pow(s,24.)*k*.18;',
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

    var nat = Nature.create(u.time), size = new T.Vector2();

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
      if (pr() > 0.55) { px.strokeStyle = 'rgba(20,16,10,.5)'; px.lineWidth = 1.4; px.beginPath(); var ex = qx + 8 + pr() * 100, ey = py + 4; px.moveTo(ex, ey); while (ey < py + 80) { ex += (pr() - 0.5) * 22; ey += 6 + pr() * 12; px.lineTo(ex, Math.min(ey, py + 82)); } px.stroke(); } // grietas
      if (pr() > 0.5) { var mx = qx + pr() * 122, my = py + 3 + (pr() > 0.5 ? 78 : 0), mr = 12 + pr() * 26, mg = px.createRadialGradient(mx, my, 0, mx, my, mr); mg.addColorStop(0, 'rgba(84,98,48,.6)'); mg.addColorStop(1, 'rgba(84,98,48,0)'); px.fillStyle = mg; px.fillRect(mx - mr, my - mr, mr * 2, mr * 2); } // musgo
    }
    var pt = new T.CanvasTexture(pc); pt.encoding = T.sRGBEncoding; pt.anisotropy = aniso;
    var stoneM = new T.MeshStandardMaterial({ map: pt, bumpMap: pt, bumpScale: 0.035, roughness: 0.95, envMapIntensity: 0.7 }), edgeM = new T.MeshStandardMaterial({ color: new T.Color(0x6e685c).convertSRGBToLinear(), roughness: 0.95, envMapIntensity: 0.7 });
    [[13.6, 0.36, 11.4, FLOOR - 0.18], [14.6, 0.5, 12.4, FLOOR - 0.5]].forEach(function (q) { var b = new T.Mesh(new T.BoxGeometry(q[0], q[1], q[2]), [edgeM, edgeM, stoneM, edgeM, edgeM, edgeM]); b.position.y = q[3]; b.receiveShadow = true; fixed.add(b); });

    var kerb = new T.Group(), kr = rng(71); // cordón de bloques irregulares
    [[6.8, 5.7, FLOOR - 0.17, 0.4], [7.3, 6.2, FLOOR - 0.5, 0.5]].forEach(function (q) {
      [[q[0], q[1], 0], [q[1], q[0], 1]].forEach(function (e) { [-1, 1].forEach(function (d) { for (var a = -e[0]; a < e[0] - 0.05;) { var w = Math.min(e[0] - a, 0.55 + kr() * 0.6), c = new T.Color(0x8d8677).multiplyScalar(0.8 + kr() * 0.35).getHex(), b = K.box(kerb, e[2] ? 0.34 : w - 0.03, q[3] - 0.02 + kr() * 0.025, e[2] ? w - 0.03 : 0.34, M(c, { r: 0.95, k: 'piedra' }), e[2] ? d * (e[1] - 0.12) : a + w / 2, q[2], e[2] ? a + w / 2 : d * (e[1] - 0.12)); b.rotation.y = (kr() - 0.5) * 0.03; a += w; } }); });
    });
    kerb = K.merge(kerb); kerb.children.forEach(function (m) { m.receiveShadow = true; }); fixed.add(kerb);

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

    function dispose(g) { g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isPoints && !o.userData.keep) { o.material.map.dispose(); o.material.dispose(); } }); scene.remove(g); }

    return {
      FLOOR: FLOOR, sun: sun,
      animated: function () { return true; },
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
        environment(L); group.add(nat.land(L));
        if (!L.bare) { 
          var lm = landmark(L, nat); group.add(lm); lm.updateMatrixWorld(true);
          var ocupado = lm.children.map(function (c) { return new T.Box3().setFromObject(c).expandByScalar(1.6); });
          group.add(nat.trees(L, ocupado), nat.rocks(L), nat.grass(L), nat.props(L, id), nat.smoke(L));
        }
        air(L);
        [topM, frM].forEach(function (m) { if (m.map) m.map.dispose(); });
        topM.map = boardTexture(L, aniso); frM.map = frameTexture(L, aniso); topM.needsUpdate = frM.needsUpdate = true;
        sideM.color.set(L.frame).convertSRGBToLinear();
      },
      fog: function (r) { var bare = cur === 'sala'; scene.fog.near = r + (bare ? 8 : 24); scene.fog.far = r + (bare ? 42 : 190); },
      update: function (dt, t) {
        u.time.value = t; nat.view(renderer.getDrawingBufferSize(size).y * 1.2); if (!pts) return;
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

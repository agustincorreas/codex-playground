// Relieve, máscaras de uso del suelo, material del terreno y pasto instanciado.
import * as THREE from 'three';
import { U } from './materiales.js';
import { azar } from './arboles.js';

export const B = { e0: -720, e1: 780, n0: -640, n1: 640 }, P2 = 2, NX = 751, NY = 641;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const sdRect = (e, n, [ce, cn, w, d, rot], m = 0) => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = Math.abs((e - ce) * c + (n - cn) * s) - w / 2 - m, y = Math.abs(-(e - ce) * s + (n - cn) * c) - d / 2 - m; return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0); };
const dSeg = (e, n, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1)); return Math.hypot(e - a[0] - x * t, n - a[1] - y * t); };
export const dentro = (e, n, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > n) !== (P[j][1] > n) && e < (P[j][0] - P[i][0]) * (n - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
export const dPoli = (e, n, P) => { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, dSeg(e, n, P[i], P[(i + 1) % P.length])); return m; };

export class Terreno {
  constructor(sitio, rel) {
    this.s = sitio; this.rel = rel; this.fino = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) this.fino[j * NX + i] = this.grueso(B.e0 + i * P2, B.n0 + j * P2);
    this.nivel = {}; this.duros = [];
    const c = sitio.club;
    for (const h of sitio.casas) this.plataforma(h.id, [...h.v.map(v => v.slice(0, 5)), ...(h.pileta ? [h.pileta] : []), ...(h.deck ? [h.deck] : []), ...['galpon', 'galpon2', 'pergola', 'patio', 'camino'].filter(k => h[k]).map(k => h[k])]);
    this.plataforma('club', [c.clubhouse]); this.plataforma('quincho', [c.quincho]); this.plataforma('vestuario', [c.vestuario]);
    c.servicio.forEach((r, i) => this.plataforma('serv' + i, [r])); const L = this.cajaL = [-151, -66.5, 21, 17, 0];
    this.plataforma('piletaL', [L]); this.duros.pop(); this.plataforma('piletaR', [c.deck_rect]);
    this.plataforma('tenis', [...c.tenis, c.tenis_pasto]); this.plataforma('paddle', c.paddle);
    this.plataforma('porteria', [sitio.portal.porteria]);
  }
  grueso(e, n) { // Catmull-Rom sobre la grilla de 50 m
    const { h, k, d } = this.rel, p = 2 * h / (k - 1), x = clamp((e + h) / p, 0, k - 1.001), y = clamp((h - n) / p, 0, k - 1.001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const g = (a, b) => d[clamp(b, 0, k - 1) * k + clamp(a, 0, k - 1)], w = t => [(-t + 2 * t * t - t * t * t) / 2, (2 - 5 * t * t + 3 * t * t * t) / 2, (t + 4 * t * t - 3 * t * t * t) / 2, (t * t * t - t * t) / 2], wx = w(u), wy = w(v); let s = 0;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) s += wx[a] * wy[b] * g(i + a - 1, j + b - 1); return s;
  }
  altura(e, n) {
    const x = (e - B.e0) / P2, y = (n - B.n0) / P2; if (x < 0 || y < 0 || x >= NX - 1 || y >= NY - 1) return this.grueso(e, n);
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = this.fino, k = j * NX + i;
    // mismos triángulos que la malla (diagonal i+1,j → i,j+1)
    return u + v <= 1 ? f[k] + (f[k + 1] - f[k]) * u + (f[k + NX] - f[k]) * v : f[k + NX + 1] + (f[k + NX] - f[k + NX + 1]) * (1 - u) + (f[k + 1] - f[k + NX + 1]) * (1 - v);
  }
  plataforma(id, rs, fin = 7) {
    const [e, n, w, d] = rs[0]; let h = 0; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) h += this.altura(e + a * w * .4, n + b * d * .4) / 5; this.nivel[id] = h; this.duros.push(...rs);
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, y, w, d] of rs) { const r = Math.hypot(w, d) / 2 + fin + 3; a0 = Math.min(a0, x - r); a1 = Math.max(a1, x + r); b0 = Math.min(b0, y - r); b1 = Math.max(b1, y + r); }
    for (let j = Math.max(0, Math.floor((b0 - B.n0) / P2)); j <= Math.min(NY - 1, (b1 - B.n0) / P2); j++) for (let i = Math.max(0, Math.floor((a0 - B.e0) / P2)); i <= Math.min(NX - 1, (a1 - B.e0) / P2); i++) {
      const E = B.e0 + i * P2, N = B.n0 + j * P2; let q = 1e9; for (const r of rs) q = Math.min(q, sdRect(E, N, r)); const t = 1 - suave(2.9, 2.9 + fin, q), k = j * NX + i; this.fino[k] += (h - this.fino[k]) * t;
    }
  }
  mascaras(arboles, seco) {
    const W = this.mw = 1500, H = this.mh = 1280, K = this.mk = 2, w2 = W * K, h2 = H * K, A = new Uint8Array(w2 * h2 * 4), b = new Uint8Array(W * H * 4), s = this.s; this.A = A; this.Bm = b;
    for (let i = 0; i < A.length; i += 4) A[i] = 255;
    const px = (E, N, r, f) => { const x0 = Math.max(0, Math.floor((E[0] - r - B.e0) * K)), x1 = Math.min(w2 - 1, Math.ceil((E[1] + r - B.e0) * K)), y0 = Math.max(0, Math.floor((N[0] - r - B.n0) * K)), y1 = Math.min(h2 - 1, Math.ceil((N[1] + r - B.n0) * K)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f((y * w2 + x) * 4, B.e0 + (x + .5) / K, B.n0 + (y + .5) / K, x, y); };
    const seg = (a, q, hw) => px([Math.min(a[0], q[0]), Math.max(a[0], q[0])], [Math.min(a[1], q[1]), Math.max(a[1], q[1])], 8, (o, e, n, x, y) => {
      const d = dSeg(e, n, a, q); if (d >= 8) return; const v = Math.round(d / 8 * 255), l = ((y >> 1) * W + (x >> 1)) * 4; if (d - hw < A[o] / 255 * 8 - (b[l + 3] || 0) / 255 * 8) b[l + 3] = Math.max(1, Math.round(hw / 8 * 255)); if (v < A[o]) A[o] = v;
    });
    const calles = [...s.calles.map(c => [c.p, (c.i ? c.a * .8 : c.a) / 2]), ...s.entradas.map(c => [c.p, c.a / 2])];
    for (const [p, hw] of calles) { const q = suavizar(p); for (let i = 1; i < q.length; i++) { const m = 9, a = q[i - 1], z = q[i]; if (Math.max(a[0], z[0]) < B.e0 - m || Math.min(a[0], z[0]) > B.e1 + m || Math.max(a[1], z[1]) < B.n0 - m || Math.min(a[1], z[1]) > B.n1 + m) continue; seg(a, z, hw); } }
    for (const [sp, e, n, h] of arboles) { const r = Math.max(1.6, h * (sp === 2 ? .12 : .30)); px([e, e], [n, n], r, (o, E, N) => { const d = Math.hypot(E - e, N - n) / r; if (d < 1) A[o + 2] = Math.min(255, A[o + 2] + 190 * (1 - d * d)); }); }
    for (const r of this.duros) { const q = Math.hypot(r[2], r[3]) / 2; px([r[0], r[0]], [r[1], r[1]], q + 1, (o, E, N) => { const d = sdRect(E, N, r); if (d < .8) A[o + 3] = Math.max(A[o + 3], 255 * clamp((.8 - d) / .6)); }); }
    { const P = s.club.pileta_L; px([-161, -140], [-75, -58], 1, (o, E, N) => { if (dentro(E, N, P) || dPoli(E, N, P) < .5) A[o + 3] = 255; }); }
    const c = s.club, claros = [...s.casas.flatMap(h => [[h.v[0][0], h.v[0][1], 26], ...(h.pileta ? [[h.pileta[0], h.pileta[1], 14]] : [])]), [c.clubhouse[0], c.clubhouse[1], 44], [-152, -66, 34], [-98, -57, 24], [-140, -85, 24], [-250, -88, 20], [-180, -200, 34], [-315, -124, 24], [-190, -60, 34], [243, -236, 24]];
    for (const [e, n, r] of claros) px([e, e], [n, n], r + 12, (o, E, N) => { const v = 255 * (1 - suave(r - 6, r + 12, Math.hypot(E - e, N - n))); if (v > A[o + 1]) A[o + 1] = v; });
    const cv = new OffscreenCanvas(750, 640).getContext('2d', { willReadFrequently: true }); cv.drawImage(seco, 0, 0); const dr = cv.getImageData(0, 0, 750, 640).data, C = s.campo;
    let e0 = 1e9, e1 = -1e9, n0 = 1e9, n1 = -1e9; for (const [e, n] of C) { e0 = Math.min(e0, e); e1 = Math.max(e1, e); n0 = Math.min(n0, n); n1 = Math.max(n1, n); }
    const casasR = this.duros;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, e = B.e0 + x + .5, n = B.n0 + y + .5; b[o + 1] = dr[((639 - (y >> 1)) * 750 + (x >> 1)) * 4]; if (e > e0 && e < e1 && n > n0 && n < n1 && dentro(e, n, C)) b[o] = Math.min(255, 1 + dPoli(e, n, C) / 200 * 254); }
    for (const r of casasR) { const q = Math.ceil(Math.hypot(r[2], r[3]) / 2 + 4); for (let y = Math.floor(r[1] - q - B.n0); y < r[1] + q - B.n0; y++) for (let x = Math.floor(r[0] - q - B.e0); x < r[0] + q - B.e0; x++) { const d = sdRect(B.e0 + x + .5, B.n0 + y + .5, r), o = (y * W + x) * 4; if (o >= 0 && o < b.length) b[o + 2] = Math.max(b[o + 2], 255 * clamp(1 - d / 3.5)); } }
    const tx = (d, w, h, mip) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mip; t.needsUpdate = true; return t; };
    SU.mA.value = tx(A, w2, h2, true); SU.mB.value = tx(b, W, H, false);
    const f = new THREE.DataTexture(this.fino, NX, NY, THREE.RedFormat, THREE.FloatType); f.needsUpdate = true; SU.tH.value = f;
    const R = azar(9), rd = new Uint8Array(256 * 256 * 4); for (let i = 0; i < rd.length; i++) rd[i] = R() * 256; const t = new THREE.DataTexture(rd, 256, 256); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; SU.tR.value = t;
  }
  uso(e, n) { const x = Math.floor((e - B.e0) * 2), y = Math.floor((n - B.n0) * 2); if (x < 0 || y < 0 || x >= this.mw * 2 || y >= this.mh * 2) return { calle: 9, claro: 0, copa: 0, duro: 0, medio: 0 }; const o = (y * this.mw * 2 + x) * 4, l = ((y >> 1) * this.mw + (x >> 1)) * 4; return { calle: this.A[o] / 255 * 8, claro: this.A[o + 1] / 255, copa: this.A[o + 2] / 255, duro: this.A[o + 3] / 255, medio: this.Bm[l + 3] / 255 * 8, heno: this.Bm[l], seco: this.Bm[l + 1] / 255 }; }

  mallas(mat, paso) {
    const g = new THREE.Group(), T = 50; g.name = 'terreno';
    for (let cy = 0; cy < NY - 1; cy += T) for (let cx = 0; cx < NX - 1; cx += T) {
      const nx = Math.min(T, NX - 1 - cx) / paso, ny = Math.min(T, NY - 1 - cy) / paso, p = [], n = [], I = [];
      const hh = (i, j) => this.fino[clamp(j, 0, NY - 1) * NX + clamp(i, 0, NX - 1)];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = cx + i * paso, b = cy + j * paso; p.push(B.e0 + a * P2, hh(a, b), -(B.n0 + b * P2)); const dx = (hh(a + 1, b) - hh(a - 1, b)) / (2 * P2), dy = (hh(a, b + 1) - hh(a, b - 1)) / (2 * P2), l = Math.hypot(dx, dy, 1); n.push(-dx / l, 1 / l, dy / l); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setIndex(I); const m = new THREE.Mesh(q, mat); m.receiveShadow = true; g.add(m);
    }
    { // entorno lejano: grilla de 25 m hasta 6 km, con hueco sobre el predio
      const xs = [], ys = []; const eje = (a, b, o) => { for (let v = -6400; v < a - 1; v += v < -2200 ? 350 : 50) o.push(v); for (let v = a; v <= b; v += 50) o.push(v); for (let v = b + 50; v <= 6400; v += v >= 2200 ? 350 : 50) o.push(v); };
      eje(B.e0, B.e1, xs); eje(B.n0 , B.n1, ys); const p = [], n = [], I = [], k = xs.length;
      for (const y of ys) for (const x of xs) { const h = (a, b) => { const r = Math.max(Math.abs(a), Math.abs(b)); return this.grueso(clamp(a, -2199, 2199), clamp(b, -2199, 2199)) * (r > 2200 ? 1 - suave(2200, 5000, r) : 1); }; p.push(x, h(x, y), -y); const dx = (h(x + 25, y) - h(x - 25, y)) / 50, dy = (h(x, y + 25) - h(x, y - 25)) / 50, l = Math.hypot(dx, dy, 1); n.push(-dx / l, 1 / l, dy / l); }
      for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < k - 1; i++) { if (xs[i] >= B.e0 && xs[i + 1] <= B.e1 && ys[j] >= B.n0 && ys[j + 1] <= B.n1) continue; const a = j * k + i; I.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setIndex(I); const m = new THREE.Mesh(q, mat); m.receiveShadow = false; m.name = 'lejano'; m.frustumCulled = false; g.add(m);
    }
    return g;
  }
}
export function suavizar(p, paso = 4) { // Catmull-Rom remuestreado
  if (p.length < 3) return p; const c = new THREE.CatmullRomCurve3(p.map(([e, n]) => new THREE.Vector3(e, n, 0)), false, 'centripetal'); let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return c.getSpacedPoints(Math.max(2, Math.ceil(L / paso))).map(v => [v.x, v.y]);
}

export const SU = { mA: { value: null }, mB: { value: null }, tH: { value: null }, tR: { value: null }, tD: { value: null }, tN: { value: null }, med: { value: [] }, uT: U.t, uViento: U.viento, uMojado: U.mojado, uCam: U.cam };
const COMUN = /* glsl */`
uniform sampler2D mA; uniform sampler2D mB; uniform sampler2D tR; uniform float uMojado;
const vec2 ORG = vec2( ${B.e0}., ${B.n0}. ); const vec2 TAM = vec2( ${B.e1 - B.e0}., ${B.n1 - B.n0}. );
float ruido( vec2 p ) { return texture2D( tR, p / 256. ).r; }
float fbm( vec2 p ) { return ruido( p ) * .5 + texture2D( tR, p * 2.03 / 256. + .3 ).g * .3 + texture2D( tR, p * 4.1 / 256. + .7 ).b * .2; }
vec3 pasto( vec2 en, float seco, float claro, float copa, out float s ) {
  float g = fbm( en * .035 ), m = fbm( en * .4 + 9. ); s = clamp( seco * .85 + ( g - .5 ) * 1.1 + ( m - .5 ) * .75 - claro * .22 - copa * .15, 0., 1. );
  vec3 v = mix( vec3( .046, .098, .016 ), vec3( .085, .138, .026 ), g * 1.2 ), d = mix( vec3( .235, .20, .092 ), vec3( .30, .245, .125 ), m );
  return mix( v, d, smoothstep( .15, .95, s ) ) * mix( 1., .78, copa ); }`;

export function matTerreno(escalaRuido = 1) {
  const m = new THREE.MeshStandardMaterial({ name: 'terreno', roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, SU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = ( modelMatrix * vec4( position, 1. ) ).xyz; vNW = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray; varying vec3 vW; varying vec3 vNW; uniform sampler2DArray tD; uniform sampler2DArray tN; uniform vec3 med[ 6 ]; vec3 nT; float rT; float aoT;` + COMUN + /* glsl */`
      struct Capa { vec3 c; vec3 n; };
      Capa capa( int i, vec2 p, vec2 gx, vec2 gy, float esc, float mz ) {
        float li = float( i ); vec2 q = vec2( p.x * .755 - p.y * .656, p.x * .656 + p.y * .755 ) / ( esc * 1.63 ) + .37; p /= esc; gx /= esc; gy /= esc; Capa r;
        vec3 a = textureGrad( tD, vec3( p, li ), gx, gy ).rgb, b = textureGrad( tD, vec3( q, li ), gx * .6, gy * .6 ).rgb;
        vec3 na = textureGrad( tN, vec3( p, li ), gx, gy ).rgb, nb = textureGrad( tN, vec3( q, li ), gx * .6, gy * .6 ).rgb; vec2 u = nb.xy * 2. - 1.; nb.xy = vec2( u.x * .755 + u.y * .656, - u.x * .656 + u.y * .755 ) * .5 + .5;
        float k = smoothstep( .35, .65, mz + ( nb.z - na.z ) * .3 ); r.c = mix( a, b, k ) / med[ i ]; r.n = mix( na, nb, k ); return r; }`)
      .replace('#include <map_fragment>', /* glsl */`
      vec2 en = vec2( vW.x, - vW.z ), gx = dFdx( en ), gy = dFdy( en ), uvm = ( en - ORG ) / TAM; float dist = distance( vW, cameraPosition );
      vec2 bo = min( uvm, 1. - uvm ) * TAM; float fuera = 1. - smoothstep( 0., 40., min( bo.x, bo.y ) );
      vec4 A = texture2D( mA, uvm ), Bm = texture2D( mB, uvm ); float n1 = fbm( en * .9 ), n2 = fbm( en * .11 + 40. ), n3 = ruido( en * 5. );
      float hw = Bm.a * 8., dc = A.r * 8. + ( n1 - .5 ) * .9 * smoothstep( .2, 1.4, A.r * 8. ), heno = Bm.r * 200. * ( 1. - fuera ), angosto = 1. - smoothstep( 1.62, 1.8, hw ); if ( hw < .05 || fuera > .5 ) dc = 9.;
      float s; vec3 cp = pasto( en, mix( Bm.g, .35, fuera ), A.g * ( 1. - fuera ), A.b, s );
      // campos vecinos: parcelas con distintos cultivos
      if ( fuera > 0. ) { vec2 r = vec2( en.x * .841 + en.y * .541, - en.x * .541 + en.y * .841 ) / vec2( 330., 210. ); r.x += floor( r.y ) * .37; vec2 c = floor( r ), f = fract( r ); float h = fract( sin( dot( c, vec2( 127.1, 311.7 ) ) ) * 43758.5 );
        vec3 q = h < .3 ? vec3( .075, .115, .03 ) : h < .5 ? vec3( .24, .20, .10 ) : h < .68 ? vec3( .15, .115, .075 ) : h < .85 ? vec3( .11, .145, .04 ) : vec3( .19, .185, .08 ); float su = sin( ( h > .5 ? f.x * 330. : f.y * 210. ) * 1.4 );
        q *= .86 + .3 * n2 + su * .035 * ( 1. - smoothstep( 60., 500., dist ) ); vec2 bd = min( f, 1. - f ) * vec2( 330., 210. ); q = mix( vec3( .05, .07, .022 ), q, smoothstep( 1.5, 5., min( bd.x, bd.y ) + n1 * 2. ) ); cp = mix( cp, q, fuera ); }
      float hr = 0.; if ( heno > 1.5 ) { float w = heno + ( n2 - .5 ) * 5.; hr = pow( .5 + .5 * sin( w * 1.848 ), 1.6 ) * smoothstep( 2., 6., heno ); cp = mix( cp * .92, mix( vec3( .20, .165, .07 ), vec3( .335, .27, .135 ), .35 + n1 * .8 ), hr * .55 * smoothstep( .3, .6, n2 + .25 ) ); }
      float wCalle = 1. - smoothstep( hw - .55, hw + .25, dc ); if ( angosto > .5 ) wCalle = ( smoothstep( .3, .6, dc + ( n3 - .5 ) * .3 ) * .85 + .1 ) * ( 1. - smoothstep( hw - .5, hw + .1, dc ) );
      float wVera = ( 1. - smoothstep( hw - .2, hw + 1.5, dc + ( n1 - .5 ) * 2. ) ) * ( 1. - wCalle ); if ( angosto > .5 ) wVera *= .5;
      float wHoja = smoothstep( .25, .85, A.b + ( n1 - .5 ) * .9 ) * ( 1. - wCalle * .75 ) * .8; float wDuro = A.a;
      Capa g0 = capa( 0, en, gx, gy, 2.6, n1 ); Capa g1 = capa( 2, en, gx, gy, 2.2, n2 ); float ks = smoothstep( .3, .75, s );
      vec3 col = mix( g0.c, g1.c, ks ); col = mix( vec3( dot( col, vec3( .3, .6, .1 ) ) ), col, .35 ) * cp * .86; vec3 nn = mix( g0.n, g1.n, ks ); float hh = nn.z;
      { Capa g2 = capa( 1, en, gx, gy, 3.1, n3 ); float k = smoothstep( .45, .8, n2 + ( g2.n.z - hh ) * .3 ) * .5 * ( 1. - ks ); col = mix( col, mix( vec3( dot( g2.c, vec3( .33 ) ) ), g2.c, .4 ) * cp, k ); nn = mix( nn, g2.n, k ); }
      rT = .95; vec3 tierra = mix( vec3( .255, .195, .13 ), vec3( .335, .265, .185 ), n2 );
      float pel = smoothstep( .70, .84, fbm( en * .23 + 77. ) ) * ( 1. - fuera ) * .7;
      if ( wVera + pel > .01 ) { Capa v = capa( 4, en, gx, gy, 2.9, n1 ); float k = clamp( ( wVera + pel ) * ( .75 + v.n.z ), 0., 1. ); k = smoothstep( .25, .9, k ); col = mix( col, mix( v.c * tierra * .8, v.c * cp * 1.2, .35 ), k ); nn = mix( nn, v.n, k ); }
      if ( wHoja > .01 ) { Capa h = capa( 5, en, gx, gy, 1.5, n1 ); float k = smoothstep( .2, .8, wHoja + ( h.n.z - .5 ) * .6 ); col = mix( col, h.c * vec3( .098, .073, .042 ), k * .85 ); nn = mix( nn, h.n, k ); }
      float charco = 0.;
      if ( wCalle > .01 ) { Capa t = capa( 3, en, gx, gy, 2.4, n1 ); Capa t2 = capa( 4, en, gx, gy, 3.7, n2 ); float mz = smoothstep( .35, .7, n2 + ( t2.n.z - .5 ) * .5 ) * .6; vec3 c = mix( t.c, t2.c, mz * .7 ) * tierra; vec3 q = mix( t.n, t2.n, mz );
        float hu = exp( - pow( ( dc - .82 ) / .24, 2. ) ) + ( hw > 2.2 ? .7 * exp( - pow( ( dc - hw * .72 ) / .3, 2. ) ) : 0. ); hu *= .55 + .7 * n2; c *= 1.06 - hu * .2 + ( n1 - .5 ) * .22; float fil = exp( - pow( ( dc - 1.12 ) / .12, 2. ) ); c *= 1. + fil * .1;
        q.xy = mix( q.xy, vec2( .5 ), hu * .35 ); float k = smoothstep( .15, .75, wCalle + ( q.z - hh ) * .3 ); col = mix( col, c, k ); nn = mix( nn, q, k ); charco = k * smoothstep( .45, .75, hu * .8 + ( n2 - .5 ) * .9 + ( n1 - .5 ) * .4 ); }
      col = mix( col, col * .55 + tierra * .22, wDuro * .8 ); aoT = 1. - Bm.b * .3 * ( 1. - fuera );
      // al alejarse, la textura se funde con el tono medio del pasto y no se repite
      col *= .9 + .2 * n2; 
      float moj = uMojado; col *= mix( 1., .52, moj * ( .7 + .3 * wCalle ) ); rT = mix( rT, .55, moj * .8 ); charco *= smoothstep( .25, 1., moj ); col = mix( col, col * .45, charco ); rT = mix( rT, .03, charco );
      nT = vec3( ( nn.xy * 2. - 1. ) * mix( 1.15, .25, smoothstep( 15., 160., dist ) ) * ( 1. - charco ), 1. ); aoT *= mix( 1., .62 + .5 * nn.z, .8 * ( 1. - smoothstep( 20., 90., dist ) ) );
      diffuseColor.rgb = max( col, vec3( .003 ) );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rT;')
      .replace('#include <normal_fragment_maps>', 'vec3 nw = normalize( vNW + vec3( nT.x, 0., - nT.y ) ); normal = normalize( ( viewMatrix * vec4( nw, 0. ) ).xyz );')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= aoT; reflectedLight.indirectSpecular *= aoT * aoT;');
  };
  return m;
}

// ---- pasto: matas instanciadas que acompañan a la cámara y consultan las máscaras en el vértice
export function pastos(cal) {
  const g = new THREE.Group(); g.name = 'pasto';
  // [lado del parche, matas, hojas por mata, segmentos, ancho, dispersión, radio interior]
  const niv = { baja: [[13, 5200, 5, 2, .011, .12, 0], [44, 9000, 4, 1, .03, .28, 5]], alta: [[15, 17000, 6, 3, .0085, .11, 0], [46, 26000, 5, 2, .019, .22, 6], [150, 34000, 4, 1, .055, .55, 19]], ultra: [[20, 42000, 7, 3, .0075, .11, 0], [64, 62000, 6, 2, .017, .22, 8], [220, 80000, 4, 1, .055, .6, 27]] }[cal];
  niv.forEach(([L, n, nb, sg, an, disp, r0], q) => {
    const R = azar(70 + q), p = [], t = [], I = [];
    for (let b = 0; b < nb; b++) { const a = R() * 6.283, r = Math.sqrt(R()) * disp, x = Math.cos(a) * r, z = Math.sin(a) * r, f = R() * 6.283, inc = .15 + R() * .55, h = .55 + R() * .6, w = an * (.7 + R() * .6), o = p.length / 3;
      for (let i = 0; i <= sg; i++) { const v = i / sg, W = w * (1 - Math.pow(v, 1.6)) , lx = Math.cos(f) * inc * v * v * h, lz = Math.sin(f) * inc * v * v * h; for (const s of i === sg ? [0] : [-1, 1]) { p.push(x + lx * .9, v * h, z + lz * .9); t.push(v, s * W, f, R()); } }
      for (let i = 0; i < sg; i++) { const a = o + i * 2; if (i === sg - 1) I.push(a, a + 1, a + 2); else I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const G = new THREE.InstancedBufferGeometry(); G.instanceCount = n; G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); G.setAttribute('hj', new THREE.Float32BufferAttribute(t, 4)); G.setIndex(I);
    const o = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) o[i] = R(); G.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4));
    const m = new THREE.MeshStandardMaterial({ name: 'pasto' + q, roughness: .72, side: THREE.DoubleSide, envMapIntensity: .8 }); m.customProgramCacheKey = () => 'pasto';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, SU, { uL: { value: new THREE.Vector3(L, r0, an) } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 hj; attribute vec4 aO; uniform vec3 uL; uniform vec3 uCam; uniform float uT; uniform float uViento; uniform highp sampler2D tH; varying vec3 vCol; varying float vV;' + COMUN + /* glsl */`
        float H( ivec2 c ) { return texelFetch( tH, clamp( c, ivec2( 0 ), ivec2( ${NX - 1}, ${NY - 1} ) ), 0 ).r; }
        float suelo( vec2 en ) { vec2 q = ( en - ORG ) / ${P2}.; ivec2 i = ivec2( floor( q ) ); vec2 f = fract( q ); float a = H( i ), b = H( i + ivec2( 1, 0 ) ), c = H( i + ivec2( 0, 1 ) ), d = H( i + ivec2( 1, 1 ) ); return f.x + f.y <= 1. ? a + ( b - a ) * f.x + ( c - a ) * f.y : d + ( c - d ) * ( 1. - f.x ) + ( b - d ) * ( 1. - f.y ); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize( vec3( - sin( hj.z ) * hj.y / uL.z * .35 + cos( hj.z ) * .25, 1., cos( hj.z ) * hj.y / uL.z * .35 + sin( hj.z ) * .25 ) );')
        .replace('#include <begin_vertex>', /* glsl */`
        float L = uL.x; vec2 c = uCam.xz; vec2 xz = mod( aO.xy * L - c, L ) - L * .5 + c; float r = distance( xz, c ); vec2 en = vec2( xz.x, - xz.y ); vec2 uvm = ( en - ORG ) / TAM;
        vec4 A = texture2D( mA, uvm ), Bm = texture2D( mB, uvm ); float s; vec3 cp = pasto( en, Bm.g, A.g, A.b, s ); float hw = Bm.a * 8., dc = A.r * 8.; float mt = fbm( en * .35 + 3. ), pc = fbm( en * .9 );
        float heno = Bm.r * 200.; float silv = 1. - A.g; float alto = mix( .19 + .42 * smoothstep( .35, .75, mt ), .055 + .04 * mt, A.g ); 
        if ( heno > 2. ) { float hr = pow( .5 + .5 * sin( ( heno + ( fbm( en * .11 + 40. ) - .5 ) * 5. ) * 1.848 ), 1.6 ); alto = .07 + .10 * hr * mt; cp = mix( cp, vec3( .33, .265, .13 ), hr * .5 ); }
        float vivo = smoothstep( hw - .15, hw + .75, dc + ( pc - .5 ) * 1.4 ); if ( hw < 1.7 && hw > .05 && dc < .55 ) vivo = max( vivo, step( dc + ( pc - .5 ) * .4, .42 ) * .45 ); if ( hw < .05 ) vivo = 1.;
        vivo *= 1. - smoothstep( .1, .5, A.a ); vivo *= 1. - A.b * .72 * step( .35, fract( aO.z * 7.3 ) + .25 ); float espiga = step( .975, aO.w ) * silv * step( heno, 2. ) * step( .4, mt );
        alto *= mix( .65, 1.35, aO.z ) * vivo; alto *= 1. + espiga * .9; cp = mix( cp, vec3( .30, .25, .13 ), espiga * .75 );
        float ext = 1. - smoothstep( L * .5 * .72, L * .5 * .98, r ), inn = uL.y > 0. ? smoothstep( uL.y * .7, uL.y * 1.05, r ) : 1.; alto *= ext * inn; vec2 bo = min( uvm, 1. - uvm ); if ( min( bo.x, bo.y ) < .004 || alto < .018 ) alto = 0.;
        float gi = aO.w * 6.283; vec2 cs = vec2( cos( gi ), sin( gi ) ); vec3 p = position; p.xz = vec2( p.x * cs.x - p.z * cs.y, p.x * cs.y + p.z * cs.x ) * ( alto > 0. ? 1. : 0. ); 
        vec3 cu = vec3( xz.x, 0., xz.y ) - uCam; vec2 pe = normalize( vec2( - cu.z, cu.x ) + 1e-4 ); float an = hj.y * mix( .6, 1.2, clamp( alto * 3., 0., 1. ) ) * step( .0001, alto ) * ( 1. - espiga * .6 );
        vec2 fa = vec2( - sin( hj.z + gi ), cos( hj.z + gi ) ); vec2 di = normalize( mix( fa, pe * sign( dot( fa, pe ) + 1e-4 ), .55 ) );
        float bend = clamp( alto * 1.6, .12, 1. ); vec3 transformed = vec3( xz.x + position.x * 0. + ( p.x ) * mix( 1., bend, hj.x ) + di.x * an, 0., xz.y + p.z * mix( 1., bend, hj.x ) + di.y * an );
        float ola = sin( uT * 1.6 + xz.x * .35 + xz.y * .22 ) * .5 + sin( uT * 3.1 + xz.x * 1.1 + hj.w * 5. ) * .3; transformed.xz += vec2( .8, .45 ) * ola * uViento * hj.x * hj.x * alto * .28;
        transformed.y = suelo( vec2( transformed.x, - transformed.z ) ) + p.y * alto - .01; vV = hj.x; vCol = cp * mix( vec3( .95, 1., .9 ), vec3( 1.5, 1.4, 1.2 ), fract( hj.w * 3. + aO.z * 5. ) ) * mix( vec3( 1. ), vec3( 1.35, 1.2, 1.05 ), hj.x * ( .3 + s * .5 ) );`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol; varying float vV; uniform float uMojado;').replace('#include <map_fragment>', 'diffuseColor.rgb = vCol * mix( .62, 1.2, vV ) * mix( 1., .72, uMojado );').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( roughness, .35, uMojado );')
        .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
        .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3( 1.05, 1.1, .5 ) * pow( saturate( - dot( geometryViewDir, directLight.direction ) ), 3. ) * .55 * vV;
        #endif`).replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix( .6, 1.1, vV ); reflectedLight.indirectSpecular *= .3 * vV; reflectedLight.directSpecular *= .5 * vV;');
    };
    const me = new THREE.Mesh(G, m); me.frustumCulled = false; me.receiveShadow = true; me.renderOrder = -1; g.add(me);
  });
  return g;
}
// texturas del suelo como arreglo (una sola unidad de textura para 6 capas)
export async function cargarSuelo(dir, aniso) {
  const im = async u => createImageBitmap(await (await fetch(u)).blob(), { colorSpaceConversion: 'none' });
  const D = await Promise.all([0, 1, 2, 3, 4, 5].map(i => im(`assets/${dir}/suelo${i}_d.webp`))), N = await Promise.all([0, 1, 2, 3, 4, 5].map(i => im(`assets/${dir}/suelo${i}_n.webp`))), S = D[0].width, c = new OffscreenCanvas(S, S).getContext('2d', { willReadFrequently: true });
  const lin = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  for (const [L, k, srgb] of [[D, 'tD', 1], [N, 'tN', 0]]) { const d = new Uint8Array(S * S * 4 * 6); L.forEach((b, i) => { c.setTransform(1, 0, 0, -1, 0, S); c.drawImage(b, 0, 0); const q = c.getImageData(0, 0, S, S).data; d.set(q, i * S * S * 4); if (srgb) { const m = [0, 0, 0]; for (let o = 0; o < q.length; o += 4 * 97) for (let z = 0; z < 3; z++) m[z] += lin(q[o + z] / 255); const t = Math.ceil(q.length / 388); SU.med.value[i] = new THREE.Vector3(...m.map(v => v / t)); } });
    const t = new THREE.DataArrayTexture(d, S, S, 6); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; SU[k].value = t; t.onUpdate = () => { t.image.data = null; }; }
}

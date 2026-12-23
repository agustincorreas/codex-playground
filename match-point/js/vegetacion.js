// Árboles con dos niveles de detalle: malla completa cerca, impostor de 16 vistas lejos. Muebles y arbustos por cercanía.
import * as THREE from 'three';
import { MODELOS, ESPECIES, generar, azar } from './arboles.js';
import { matCorteza, matFollaje, matSombraFollaje, matImpostor, U } from './materiales.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

async function rgba(base, suf, conAlfa) {
  const im = async u => createImageBitmap(await (await fetch(u)).blob(), { colorSpaceConversion: 'none' }), [a, b] = await Promise.all([im(`assets/arbol/${base}${suf}.webp`), conAlfa && im(`assets/arbol/${base}_a${suf}.webp`)]), S = a.width, c = new OffscreenCanvas(S, S).getContext('2d', { willReadFrequently: true });
  c.setTransform(1, 0, 0, -1, 0, S); c.drawImage(a, 0, 0); const d = c.getImageData(0, 0, S, S).data; if (conAlfa) { c.drawImage(b, 0, 0); const e = c.getImageData(0, 0, S, S).data; for (let i = 0; i < d.length; i += 4) d[i + 3] = e[i]; a.close(); b.close(); }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), S, S); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; return t;
}
export class Bosque {
  constructor(cal) { this.cal = cal; this.g = new THREE.Group(); this.g.name = 'arboles'; }
  async crear(arboles, T, tam, avance) {
    const { cal } = this, suf = cal === 'baja' ? '_m' : '', [atlas, alb, nor] = await Promise.all([rgba('atlas', suf, true), rgba('alb', suf, true), rgba('nor', suf, false)]);
    const TL = new THREE.TextureLoader(), tx = (n, c) => { const t = TL.load(`assets/arbol/${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (c) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const cor = {}; for (const k of ['euca', 'pino', 'pardo', 'platano', 'palma']) cor[k] = matCorteza({ d: tx(k + '_d', 1), n: tx(k + '_n') });
    this.matF = matFollaje(atlas, cal !== 'baja'); const mS = matSombraFollaje(atlas), R = azar(77);
    this.A = arboles.map(([sp, e, n, h], i) => { const E = ESPECIES[sp], m = E.modelos[Math.floor(R() * E.modelos.length)]; return { m, e, n, y: T.altura(e, n) - .05, s: h / MODELOS_H[m], g: R() * 6.283, h, sp }; });
    this.cap = { baja: 7, alta: 26, ultra: 60 }[cal]; this.max = { baja: 22, alta: 95, ultra: 230 }[cal]; this.radio = { baja: 26, alta: 62, ultra: 105 }[cal]; this.im = [];
    for (let m = 0; m < MODELOS.length; m++) { const o = generar(m, cal === 'baja' ? .55 : 1), a = new THREE.InstancedMesh(o.madera, cor[o.corteza], this.cap), b = new THREE.InstancedMesh(o.follaje, this.matF, this.cap); b.customDepthMaterial = mS; for (const x of [a, b]) { x.castShadow = x.receiveShadow = true; x.count = 0; x.frustumCulled = false; this.g.add(x); } a.receiveShadow = true; this.im.push([a, b]); avance?.(m / MODELOS.length); await new Promise(r => setTimeout(r)); }
    const G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); G.setIndex([0, 1, 2, 0, 2, 3]);
    const N = this.A.length, iA = new Float32Array(N * 4), iB = new Float32Array(N * 3); this.A.forEach((a, i) => { iA.set([a.e, a.y, -a.n, a.s], i * 4); iB.set([a.g, a.m, 1], i * 3); }); G.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 4)); this.iB = new THREE.InstancedBufferAttribute(iB, 3); this.iB.setUsage(THREE.DynamicDrawUsage); G.setAttribute('iB', this.iB); G.instanceCount = N;
    const mat = matImpostor(alb, nor, tam, 0), M = this.imp = new THREE.Mesh(G, mat); M.customDepthMaterial = mat.sombra; M.castShadow = M.receiveShadow = true; M.frustumCulled = false; this.g.add(M);
    M.onBeforeShadow = (r, o, c, sc) => { const v = sc.userData.lejana ? 2 : 1; mat.modoSombra.value = v; mat.sombra.uniformsNeedUpdate = true; };
    this.ult = new THREE.Vector3(1e9, 0, 0); this.sel = [];
  }
  actualizar(p) {
    if (this.ult.distanceToSquared(p) < 9) return; this.ult.copy(p); const c = []; for (let i = 0; i < this.A.length; i++) { const a = this.A[i], d = Math.hypot(a.e - p.x, a.n + p.z, (p.y - a.y - a.h * .5) * .8); if (d < this.radio) c.push([d, i]); } c.sort((a, b) => a[0] - b[0]);
    for (const i of this.sel) this.iB.array[i * 3 + 2] = 1; this.sel = []; const k = new Array(MODELOS.length).fill(0), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3();
    for (const [, i] of c) { const a = this.A[i]; if (this.sel.length >= this.max || k[a.m] >= this.cap) continue; M.compose(v.set(a.e, a.y, -a.n), q.setFromAxisAngle(Y, a.g), s.setScalar(a.s)); for (const x of this.im[a.m]) x.setMatrixAt(k[a.m], M); k[a.m]++; this.iB.array[i * 3 + 2] = 0; this.sel.push(i); }
    this.im.forEach((x, m) => x.forEach(y => { y.count = k[m]; y.visible = k[m] > 0; y.instanceMatrix.needsUpdate = true; })); this.iB.needsUpdate = true;
  }
}
export const MODELOS_H = MODELOS.map(m => ESPECIES[m.esp].H);

// Objetos GLB instanciados sólo alrededor de la cámara (carga progresiva)
export class Cercanos {
  constructor(radio) { this.radio = radio; this.g = new THREE.Group(); this.g.name = 'objetos'; this.t = {}; this.ult = new THREE.Vector3(1e9, 0, 0); this.L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); }
  async tipo(n, items, cap, k = 1, nodo) {
    if (!items.length) return; const url = `assets/muebles/${n}.glb`, gl = await ((this.cache ??= {})[n] ??= this.L.loadAsync(url)), P = []; gl.scene.updateMatrixWorld(true);
    const raiz = nodo === undefined ? gl.scene : gl.scene.children[nodo % gl.scene.children.length], inv = nodo === undefined ? new THREE.Matrix4() : new THREE.Matrix4().makeTranslation(-raiz.position.x, 0, -raiz.position.z);
    raiz.traverse(o => { if (o.isMesh) { const m = new THREE.InstancedMesh(o.geometry, o.material, cap); o.material.envMapIntensity = .8; if (o.material.transparent || o.material.alphaTest) { o.material.transparent = false; o.material.alphaTest = .45; o.material.side = THREE.DoubleSide; } m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.base = inv.clone().multiply(o.matrixWorld); this.g.add(m); P.push(m); } });
    this.t[n + (nodo ?? '')] = { P, items, cap, k }; this.ult.set(1e9, 0, 0);
  }
  actualizar(p) {
    if (this.ult.distanceToSquared(p) < 25) return; this.ult.copy(p); const M = new THREE.Matrix4(), X = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3();
    for (const n in this.t) { const t = this.t[n], R = this.radio * t.k, c = []; for (const i of t.items) { const d = Math.hypot(i[0] - p.x, i[1] + p.z, i[2] - p.y); if (d < R) c.push([d, i]); } if (c.length > t.cap) c.sort((a, b) => a[0] - b[0]).length = t.cap;
      c.forEach(([, i], k) => { M.compose(v.set(i[0], i[2], -i[1]), q.setFromAxisAngle(Y, i[3] * Math.PI / 180), s.setScalar(i[4])); for (const m of t.P) m.setMatrixAt(k, X.multiplyMatrices(M, m.userData.base)); }); for (const m of t.P) { m.count = c.length; m.visible = c.length > 0; m.instanceMatrix.needsUpdate = true; } }
  }
}

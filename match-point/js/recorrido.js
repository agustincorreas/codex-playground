// Recorridos guiados: la cámara avanza sola por un camino, se detiene en cada parada y mira lo que se describe.
// Punto de camino: [este, norte, altura de los ojos sobre el suelo]; sin altura, camina (y sube escaleras). v = metros por segundo.
const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), lim = (x, a, b) => Math.min(b, Math.max(a, x)), OJO = 1.65;
const t = (P, z) => P.map(([x, y, h]) => z || h ? [317 + x, -45 + y, h] : [317 + x, -45 + y]); // coordenadas locales de la Casa de la torre
export const RECORRIDOS = [
  { id: 'casa', n: 'Casa de la torre y su parque', d: 'Por dentro, la galería, la pileta y el parque', paradas: [
    { n: 'El frente', x: 'La casa vista desde el patio de ladrillo, con la torre del tanque.', c: t([[-3, -17], [1, -14.5]]), m: t([[4, -4, 3], [-8, -4, 3], [4.7, -5, 1.8]], 1) },
    { n: 'Hall de entrada', x: 'La escalera de madera sube a la planta alta.', c: t([[4.75, -9], [4.75, -6], [4.75, -3.3]]), m: t([[7.6, 1, 2.2], [3, 2, 1.6]], 1) },
    { n: 'Living', x: 'Techo a la vista con cabriadas, hogar y biblioteca.', c: t([[4.3, -1.6], [3.4, -.9]]), m: t([[-3, -2.6, 1.3], [-1, 1.6, 1.5], [-3.5, -.5, 3]], 1) },
    { n: 'Comedor', x: 'La mesa larga, entre el living y la cocina.', c: t([[2.4, -2.6], [-4.7, -2.6], [-6.9, -2.4], [-7.1, -.4]]), m: t([[-11, 3, 1], [-8, 3.5, 1.4]], 1) },
    { n: 'Cocina', x: 'Mesada de madera, alacenas vidriadas y barra.', c: t([[-7.1, 1.4], [-8.4, 3.1], [-9.64, 3.73], [-10.2, 4.3]]), m: t([[-14, 3.5, 1.1], [-13, 7.5, 1.1]], 1) },
    { n: 'Dormitorio de planta baja', x: 'Con la cama con dosel.', v: 1.7, c: t([[-9.64, 3.73], [-8.4, 3.1], [-7.1, 1.4], [-6.9, -2.4], [-4.7, -2.6], [2.4, -2.6], [3.2, -1.2], [4.6, -.7], [6.4, -.5], [6.4, 1.1], [8.2, 1.1], [9.4, -.1], [10.1, -.75], [10.75, -.25], [10.35, .3], [9.6, 1.05]]), m: t([[12.5, -1, 1]], 1), s: 5 },
    { n: 'Planta alta', x: 'El dormitorio principal, con cabriadas, hogar y balcón.', c: t([[10.35, .3], [10.75, -.25], [10.1, -.75], [9.4, -.1], [8.2, 1.1], [6.4, 1.1], [6.4, -.5], [5.6, -2.4], [5.6, -3.9], [7.45, -4], [7.45, 1.12], [9.2, 1.12], [10, 1.5]]), m: t([[15, 5, 4.2], [11, 6, 4.4], [14, 2, 4.2]], 1) },
    { n: 'Galería', x: 'El lugar de estar al aire libre, mirando al parque.', c: t([[9.2, 1.12], [7.45, 1.12], [7.45, -4], [5.6, -3.9], [4.9, -1.5], [4.9, .5], [4.9, 2.8], [3.3, 4.2]]), m: t([[-3, 4.4, 1.2], [6, 5, 1.2], [3, 25, 1]], 1) },
    { n: 'Sendero y pileta', x: 'El camino de ladrillo baja por el parque hasta la pileta.', v: 1.7, c: t([[3, 8], [3, 20]]), m: t([[0, 29, 0], [-7, 28, .5]], 1) },
    { n: 'El parque', x: 'La pileta con su pérgola y la galería, entre los árboles.', v: 1.7, c: t([[0, 20.8], [-6, 21], [-10.8, 21.8], [-12, 24.5]]), m: t([[1, 28, 0], [-10, 6, 1.6]], 1) },
    { n: 'Desde arriba', x: 'La casa, la pileta y el parque completos.', v: 4, c: t([[-15, 31, 12], [-14, 44, 30]]), m: t([[0, 13, 0], [1, 6, 0]], 1), s: 5 } ] },
  { id: 'club', n: 'Club House', d: 'Club House, piletas, quincho, fogón y tenis', paradas: [
    { n: 'Club House', x: 'La fachada, reconstruida a partir de fotos públicas.', c: [[-177, -74], [-182, -79]], m: [[-209, -104, 2.5], [-203, -100, 2], [-160, -75, 1]] },
    { n: 'La galería del Club House', x: 'Más cerca del edificio. Por dentro no está representado.', c: [], m: [[-210, -104, 2], [-216, -98, 2]] },
    { n: 'Pileta principal', x: 'Con su forma en L.', c: [], v: 2, m: [[-152, -67, 0], [-157, -72, 0]] },
    { n: 'Quincho', x: 'El espacio para asados, al lado de la pileta.', c: [], v: 2, m: [[-138, -85, 1.8]] },
    { n: 'Segunda pileta y solárium', x: 'La pileta rectangular, con su deck.', c: [], v: 2, m: [[-97, -58, 0], [-92, -64, .5]] },
    { n: 'Fogón', x: 'El círculo del fogón, frente al campo central.', c: [], v: 2.4, m: [[-148, -23, .3], [-60, 40, 1]] },
    { n: 'El club desde el aire', x: 'El Club House, las piletas y el quincho entre los árboles.', v: 7, c: [[-138, -6, 14], [-125, 6, 42]], m: [[-175, -90, 0], [-120, -70, 0]], s: 5 },
    { n: 'Canchas de tenis', x: 'Dos canchas de polvo de ladrillo y una de pasto.', v: 14, c: [[-120, -60, 42], [-134, -150, 32], [-143, -168, 17]], m: [[-178, -200, 0], [-155, -201, 0]], s: 5 } ] },
  { id: 'barrio', n: 'Vuelta por el barrio', d: 'Un vuelo bajo siguiendo las calles', paradas: [
    { n: 'Portón de acceso', x: 'La entrada al barrio, bajo la arboleda.', c: [[262, -237], [258.5, -232]], m: [[251, -226, 2]] },
    { n: 'La entrada desde el aire', x: 'Las calles internas y las primeras casas.', v: 9, c: [[262, -240, 9], [252, -226, 26], [208, -188, 30], [182, -155, 30]], m: [[200, -70, 0]], s: 2 },
    { n: 'Campo central', x: 'El gran espacio verde, con los rollos de pasto.', v: 15, c: [[202, -67, 30], [80, -31, 28], [60, 0, 24]], m: [[-60, 60, 0], [-140, -20, 0]], s: 4 },
    { n: 'El norte del barrio', x: 'Lotes, casas y cortinas de árboles.', v: 17, c: [[34, 143, 28], [36, 175, 32], [-30, 250, 34], [-94, 243, 32]], m: [[-160, 180, 0], [-240, 215, 0]], s: 3 },
    { n: 'El oeste', x: 'La calle que bordea el barrio.', v: 18, c: [[-236, 215, 38], [-300, 205, 46], [-385, 92, 50], [-394, 20, 50]], m: [[-300, -20, 0]], s: 3 },
    { n: 'El sector deportivo', x: 'Pádel, tenis y el Club House.', v: 17, c: [[-393, -78, 48], [-340, -165, 42], [-262, -215, 34]], m: [[-200, -150, 0], [-311, -120, 0]], s: 4 },
    { n: 'Todo Match Point', x: 'El barrio completo, visto desde el sur.', v: 26, c: [[-150, -300, 60], [-40, -430, 150]], m: [[-34, 6, 0]], s: 5 } ] } ];
// tramos a pie entre árboles y edificios, calculados evitando obstáculos (tools/caminos.js)
const TRAMOS = {
  'club/1': [[-194, -90]], 'club/2': [[-152.5, -57], [-141, -58.5]],
  'club/3': [[-129.5, -69.5], [-128, -70]], 'club/4': [[-107.5, -48.5]], 'club/5': [[-141, -13]] };
for (const k in TRAMOS) { const [r, i] = k.split('/'); RECORRIDOS.find(o => o.id === r).paradas[i].c = TRAMOS[k]; }

export class Guia {
  constructor(C, R, avisar) { Object.assign(this, { C, R, avisar }); this.pausa = false; this.of = [0, 0, 0]; this.vy = 0; this.vp = 0; this.poner(0, true); }
  // empezar una parada: caminando desde donde está, o directo en el lugar (saltar)
  poner(i, saltar) {
    const C = this.C, S = this.R.paradas[i]; this.i = i; this.S = S; this.d = 0; this.q = 0; this.llego = false; const c = S.c.map(p => [p[0], p[1], p[2] || OJO]);
    if (saltar) { const k = i ? c.length - 1 : 0, p = c[k]; this.x = p[0]; this.y = p[1]; this.h = this.hS = p[2]; C.p.y = this.suelo(p[0], p[1], C.T.altura(p[0], p[1]) + (S.n === 'Planta alta' ? 3.3 : .3)); C.p.x = p[0]; C.p.z = -p[1]; this.P = c.slice(k); const m = S.m[0]; const [y, a] = this.hacia(m); C.yaw = C.yawS = this.yo = y; C.pit = C.pitS = this.po = a; this.vy = this.vp = 0; }
    else this.P = [[this.x, this.y, this.h], ...c];
    this.L = [0]; for (let k = 1; k < this.P.length; k++) { const a = this.P[k - 1], b = this.P[k]; this.L.push(this.L[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); } this.avisar?.(this);
  }
  suelo(e, n, y) { const C = this.C; return C.pisoZ?.(e, n, y) ?? C.T.altura(e, n) + C.piso(e, n); }
  en(d) { const { P, L } = this; let k = 1; while (k < P.length - 1 && L[k] < d) k++; if (P.length < 2) return P[0]; const a = P[k - 1], b = P[k], u = lim((d - L[k - 1]) / (L[k] - L[k - 1] || 1), 0, 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  hacia(m) { const C = this.C, e = C.p.x, n = -C.p.z, casa = Math.abs(m[0] - 317) < 25 && Math.abs(m[1] + 45) < 25, z = (casa ? C.T.nivel.c11 : C.T.altura(m[0], m[1])) + (m[2] || 0), dx = m[0] - e, dy = m[1] - n; return [Math.atan2(dx, dy), Math.atan2(z - (C.p.y + this.hS), Math.max(.5, Math.hypot(dx, dy)))]; }
  mirar(dx, dy, s) { this.of[0] = lim(this.of[0] - dx * s, -3.1, 3.1); this.of[1] = lim(this.of[1] + dy * s, -1.1, 1.1); this.of[2] = 2.5; }
  saltar(k) { const i = this.i + k; if (i < 0 || i >= this.R.paradas.length) return false; this.of = [0, 0, 0]; this.poner(i, true); return true; }
  actualizar(dt) { for (let r = Math.min(dt, .5); r > 1e-5; r -= .04) this.paso(Math.min(r, .04)); this.camara(); }
  paso(dt) {
    const C = this.C, S = this.S, o = this.of; if (o[2] > 0) o[2] -= dt; else { const k = Math.exp(-dt * 1.6); o[0] *= k; o[1] *= k; } if (this.pausa) { C.rapidez = 0; return; }
    const tot = this.L[this.L.length - 1], v0 = S.v || 1.35, fr = lim(Math.sqrt(2 * (v0 * .55) * Math.max(0, tot - this.d)), .12, v0); this.v = Math.min(fr, (this.v || 0) + v0 * .7 * dt); this.d = Math.min(tot, this.d + this.v * dt); const p = this.en(this.d), a = 1 - Math.exp(-dt * (this.h > 2.2 ? 3.2 : 5.5)), x0 = this.x, y0 = this.y; this.x += (p[0] - this.x) * a; this.y += (p[1] - this.y) * a; this.h += (p[2] - this.h) * a; this.hS = this.h;
    C.p.x = this.x; C.p.z = -this.y; const vuela = this.h > 2.2, z = vuela ? C.T.altura(this.x, this.y) : this.suelo(this.x, this.y, C.p.y); C.p.y += (z - C.p.y) * (1 - Math.exp(-dt * (vuela ? 1.5 : 7))); const V = Math.hypot(this.x - x0, this.y - y0) / dt; C.rapidez = vuela ? 0 : V; if (!vuela) C.paso += V * dt;
    // mirada: adelante mientras avanza; hacia la parada al llegar
    const falta = tot - this.d, ant = v0 * 1.6; let yaw, pit; if (falta > ant) { const f = this.en(this.d + Math.max(1.6, v0 * 1.5)); yaw = Math.hypot(f[0] - this.x, f[1] - this.y) > .3 ? Math.atan2(f[0] - this.x, f[1] - this.y) : this.yo; const g = this.suelo(f[0], f[1], C.p.y); pit = vuela ? -.34 : lim(Math.atan2(g - C.p.y, 2.2) * .5, -.3, .3); } else { const T = S.s || 4.2, k = Math.min(S.m.length - 1, Math.floor(this.q / T)); [yaw, pit] = this.hacia(S.m[k]); if (falta < .15) { this.q += dt; if (this.q > T * S.m.length + .6) { if (this.i < this.R.paradas.length - 1) return this.poner(this.i + 1); return this.fin?.(); } } }
    const W = 1.9, giro = (x, v, obj) => { const e = obj - x, acc = W * W * e - 2 * W * v; v = lim(v + acc * dt, -.8, .8); return [x + v * dt, v]; }; [this.yo, this.vy] = giro(this.yo, this.vy, this.yo + ang(yaw - this.yo)); [this.po, this.vp] = giro(this.po, this.vp, lim(pit, -1.2, .9));
  }
  camara() { const C = this.C; C.yaw = C.yawS = this.yo + this.of[0]; C.pit = C.pitS = lim(this.po + this.of[1], -1.4, 1.4); C.foco.set(this.x, this.y); C.cam.position.set(C.p.x, C.p.y + this.h, C.p.z); C.cam.rotation.set(C.pitS, -C.yawS, 0, 'YXZ'); }
}

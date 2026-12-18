/* Herramienta de desarrollo (Node): genera candidatos de niveles de forma
 * determinista (semilla fija por kit) y los filtra con el solver.
 *
 *   node tools/gen-levels.js <kit> [semillas=30] [desde=1]   -> escribe tools/out/kNN.json (el mejor)
 *   (los kits 1 a 5 están escritos a mano en HAND; el solver solo les calcula récord y referencia)
 *   node tools/gen-levels.js build                          -> arma js/levels.js con lo guardado en tools/out
 *
 * El juego NO usa este archivo: los niveles quedan congelados en js/levels.js.
 */
'use strict';
var fs = require('fs'), path = require('path');
var Core = require('../js/core.js');
var Solver = require('../js/solver.js');
var DIRS = Core.DIRS, DX = Core.DX, DY = Core.DY;
var OUT = path.join(__dirname, 'out');

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function rect(w, h) { var r = []; for (var y = 0; y < h; y++) r.push('#'.repeat(w)); return r; }

/* Tabla 7.5: objetivos por kit.  p = muebles ("tipo" o "tipo:sc" con los circuitos
 * de sus luces: s = sol/cálida, c = copo/fría), s = sorpresa, r = cantidad de
 * instrucciones, slack = holgura del carretel, three = rango de armados de 3★. */
var S = [
  null,
  { n: 1, name: 'Primer encastre', fixed: true },
  { n: 2, name: 'Dale una vuelta', fixed: true },
  { n: 3, name: 'Que se pueda pasar', fixed: true },
  { n: 4, name: 'La primera lucecita', fixed: true },
  { n: 5, name: 'La ficha al revés', fixed: true },
  { n: 6, name: 'Caja grande I', floor: rect(5, 5), p: 'escritorio cama estante lampara mesita mesa', s: 'sillon', r: 4, slack: 2, three: [4, 30],
    pedido: 'El escritorio completo: tres lucecitas y ni un mueble de más.' },

  { n: 7, name: 'Puertas que abren', floor: rect(5, 6), p: 'horno heladera mesada mesa mostrador', s: 'estante', r: 4, pref: ['frente', 'frente', 'frente'], slack: 3, three: [8, 60],
    pedido: 'Para la tía cocinera: que el horno se pueda abrir y la heladera quede al lado.' },
  { n: 8, name: 'No se llevan', floor: rect(5, 6), p: 'horno heladera mesada mesa estante banco', s: 'gato', r: 4, pref: ['lejos', 'frente', 'lejos'], slack: 3, three: [8, 40],
    pedido: 'Hay muebles que no se llevan: el estante lejos de la mesa, y el banco lejos de la mesada.' },
  { n: 9, name: 'Cocina en L', floor: ['######', '######', '######', '###...', '###...', '###...'], p: 'horno heladera mesada mesa lampara mostrador', s: 'gato', r: 4, slack: 2, three: [4, 30],
    pedido: 'Una cocina que dobla la esquina, con luz en los dos tramos.' },
  { n: 10, name: 'La columna', floor: ['#####', '#####', '##.##', '#####', '#####', '#####'], p: 'horno heladera mesada mesa mesita banco', s: 'estante', r: 5, slack: 2, three: [4, 24],
    pedido: 'Hay una columna justo en el medio. El cable va a tener que rodearla.' },
  { n: 11, name: 'Callejón', floor: ['...###', '...###', '...###', '######', '######', '######'], p: 'horno heladera mesada lampara silla silla mesa', s: 'mostrador', r: 5, slack: 1, three: [2, 16],
    pedido: 'La despensa del fondo no tiene salida: ahí termina el cable.' },
  { n: 12, name: 'Caja grande II', floor: rect(6, 6), p: 'horno heladera mesada mesa mostrador banco lampara', s: 'sillon', r: 6, slack: 1, three: [2, 12],
    pedido: 'La cocinita entera, lista para el almuerzo del domingo.' },

  { n: 13, name: 'Al sol', floor: rect(6, 6), p: 'banco acuario mesa vitrina escritorio estante', s: 'sillon', r: 5, pref: ['ventana', 'ventana'], slack: 2, wins: 3, three: [4, 30],
    pedido: 'Las plantas piden sol: lo que lleva ventana, va a la ventana.' },
  { n: 14, name: 'Dos luces, un mueble', floor: rect(6, 6), p: 'biblioteca acuario vitrina mesa banco sillon', s: 'gato', r: 5, slack: 2, wins: 2, three: [4, 24],
    pedido: 'El estante largo trae una lucecita en cada punta. Las dos tienen que prender.' },
  { n: 15, name: 'Carretel justo', floor: rect(6, 6), p: 'biblioteca acuario vitrina mesa banco sillon planta', s: 'gato', r: 5, slack: 1, wins: 2, three: [2, 16],
    pedido: 'Queda poco cable en el carretel. Pensá antes de tender.' },
  { n: 16, name: 'Vidriera', floor: ['######', '######', '######', '###.##', '######', '######', '######'], p: 'biblioteca vitrina acuario mesa banco mostrador sillon', s: 'estante', r: 6, pref: ['ventana', 'ventana'], slack: 1, wins: 2, three: [2, 12],
    pedido: 'Dos muebles quieren ventana y ventanas no sobran.' },
  { n: 17, name: 'Ni un cuadrito de más', floor: rect(6, 6), p: 'biblioteca acuario lampara mesa banco sillon planta silla', s: 'vitrina', r: 6, slack: 0, wins: 2, three: [1, 10],
    pedido: 'Acá el cable ocupa casi todo el piso que queda libre.' },
  { n: 18, name: 'Caja grande III', floor: rect(6, 7), p: 'biblioteca vitrina acuario escritorio mesa banco mostrador sillon', s: 'planta', r: 7, slack: 0, wins: 3, three: [1, 8],
    pedido: 'El invernadero completo: cinco luces entre las hojas.' },

  { n: 19, name: 'Sol y copo', floor: rect(6, 6), p: 'biblioteca:sc vitrina:c lampara:s mostrador sillon', s: 'mesa', r: 3, slack: 3, wins: 2, three: [10, 5000],
    pedido: 'Luz cálida para leer, luz fría para la vidriera. Cada una con su pila.' },
  { n: 20, name: 'No se cruzan', floor: rect(6, 6), p: 'biblioteca:sc escritorio:s mesita:c mostrador mesa sillon', s: 'banco', r: 4, slack: 2, wins: 2, three: [4, 30],
    pedido: 'Dos pilas, dos cables, y no pueden pisarse. Que uno no le tape el paso al otro.' },
  { n: 21, name: 'Pasillo compartido', floor: rect(6, 7), p: 'biblioteca:sc vitrina:s escritorio:c acuario:s mostrador mesa sillon', s: 'banco', r: 5, slack: 2, wins: 2, three: [2, 16],
    pedido: 'Hay un solo pasillo y dos cables. Uno va a tener que dar la vuelta.' },
  { n: 22, name: 'Mezcladas', floor: ['######', '######', '######', '##.###', '######', '######', '######'], p: 'biblioteca:sc vitrina:c escritorio:s acuario:c lampara:s mostrador mesa', s: 'banco', r: 6, slack: 1, wins: 2, three: [2, 12],
    pedido: 'Sol, copo, sol, copo… las luces vienen mezcladas.' },
  { n: 23, name: 'Dos pisos de estantes', floor: rect(7, 7), p: 'biblioteca:sc vitrina:c mesada:s escritorio:c acuario:s mesa mostrador banco', s: 'sillon', r: 6, slack: 1, wins: 3, three: [1, 10],
    pedido: 'Dos pisos de estantes y luces de los dos tipos por todos lados. Ojo con cuál va a dónde.' },
  { n: 24, name: 'Caja grande IV', floor: rect(7, 7), p: 'biblioteca:sc vitrina:s mesada:c escritorio:s lampara:c mesa mostrador banco sillon', s: 'estante', r: 7, slack: 0, wins: 3, three: [1, 8],
    pedido: 'La librería de la esquina, con todos los estantes prendidos.' },

  { n: 25, name: 'Techo inclinado', floor: ['..###..', '.#####.', '#######', '#######', '#######', '#######', '.#####.'], p: 'cama ropero biblioteca vitrina mesada mesa sillon silla', s: 'estante', r: 6, slack: 1, wins: 2, three: [1, 12],
    pedido: 'En el altillo el techo baja en las esquinas. No todo entra donde querés.' },
  { n: 26, name: 'La claraboya', floor: ['..#####', '.######', '#######', '#######', '#######', '######.', '#####..'], p: 'cama baul biblioteca vitrina mesada escritorio mesa mostrador', s: 'gato', r: 7, pref: ['ventana', 'ventana'], slack: 0, wins: 1, three: [1, 10],
    pedido: 'Hay una sola claraboya, y la vitrina la quiere para lucirse.' },
  { n: 27, name: 'Doble callejón', floor: ['..###..', '.#####.', '#######', '#######', '#######', '#######', '.#####.', '..###..'], p: 'cama ropero biblioteca:sc vitrina:s escritorio:c lampara:s mesa banco silla', s: 'mostrador', r: 7, slack: 0, wins: 2, three: [1, 8],
    pedido: 'Dos rincones sin salida, dos cables. Cada uno termina en el suyo.' },
  { n: 28, name: 'El baúl de la abuela', floor: ['..###..', '.#####.', '#######', '##.####', '#######', '#######', '.#####.', '..###..'], p: 'baul cama biblioteca:sc vitrina:c mesada:s escritorio:s acuario:c mesa silla', s: 'estante', r: 8, slack: 0, wins: 2, three: [1, 6],
    pedido: 'El baúl de la abuela va al lado de la ventana. Adentro hay fotos viejas.' },
  { n: 29, name: 'Casi imposible', floor: ['...####', '..#####', '.######', '#######', '#######', '#######', '######.', '#####..'], p: 'cama ropero baul biblioteca:sc vitrina:s mesada:c escritorio:s mesita:c mesa banco', s: 'mostrador', r: 8, slack: 0, wins: 2, three: [1, 4],
    pedido: 'Dicen que esta cajita no la arma nadie. ¿Será verdad?' },
  { n: 30, name: 'La cajita de la maestra', floor: ['..###..', '.#####.', '#######', '#######', '#######', '#######', '#######', '.#####.'], p: 'cama ropero biblioteca:sc vitrina:s mesada:c escritorio:s acuario:c lampara:s mesa mostrador', s: 'banco', r: 9, slack: 0, wins: 2, three: [1, 2],
    pedido: 'La última. La hizo la maestra del taller, y tiene una sola forma perfecta.' }
];

/* Kits hechos a mano (los tutoriales del capítulo 1). El solver les calcula el récord, el carretel
 * (récord + slack) y la solución de referencia, igual que a los generados.
 *   1  solo «contra la pared», también para la sorpresa.
 *   2  la puerta está en la pared de arriba: el estante no entra apoyado ahí, hay que GIRARLO.
 *   3  frente libre; la tercera estrella pide pasillo. La sorpresa (banco) obliga a correr algo.
 *   4  el ejemplo de la especificación, tal cual.
 *   5  la lámpara quiere ventana y las ventanas están arriba: su ficha da contra la pared si no se gira. */
var HAND = {
  1: { w: 4, h: 4, floor: rect(4, 4), door: { x: 0, y: 2, dir: 'O' }, windows: [{ x: 0, y: 0, dir: 'N' }], batteries: [], lights: [],
    pieces: [{ id: 'cama' }, { id: 'estante', rules: ['pared'] }, { id: 'sillon', rules: ['pared'] }, { id: 'silla' }],
    surprise: { id: 'gato', rules: ['pared'] },
    pedido: 'Para estrenar el taller: un cuartito chiquito donde entre todo.' },
  2: { w: 5, h: 4, floor: rect(5, 4), door: { x: 2, y: 0, dir: 'N' }, windows: [{ x: 0, y: 0, dir: 'N' }, { x: 4, y: 0, dir: 'N' }], batteries: [], lights: [],
    pieces: [{ id: 'mesa' }, { id: 'sillon', rules: ['respaldo'] }, { id: 'estante', rules: [{ junto: 'sillon' }, 'respaldo'] }, { id: 'ropero' }],
    surprise: { id: 'planta', rules: [{ junto: 'sillon' }] },
    pedido: 'Para la prima que se muda: el sillón y el estante, bien apoyados en la pared. Ojo que arriba está la puerta.' },
  3: { w: 5, h: 5, floor: rect(5, 5), door: { x: 0, y: 0, dir: 'O' }, windows: [{ x: 3, y: 0, dir: 'N' }, { x: 1, y: 0, dir: 'N' }], batteries: [], lights: [],
    pieces: [{ id: 'ropero', rules: ['frente', 'ventana'] }, { id: 'mesa', rules: [{ junto: 'silla' }] }, { id: 'sillon' },
      { id: 'estante', rules: [{ junto: 'sillon' }] }, { id: 'silla' }],
    surprise: { id: 'banco', rules: ['pared'] },
    pedido: 'Para el vecino distraído: que el ropero pueda abrir sus puertas. Y si además nadie queda encerrado, mejor.' },
  4: { w: 5, h: 5, floor: rect(5, 5), slack: 4,
    door: { x: 4, y: 4, dir: 'S' }, windows: [{ x: 2, y: 0, dir: 'N' }],
    batteries: [{ kind: 'calida', x: 0, y: 4, dir: 'O', spool: 8 }],
    lights: [{ x: 4, y: 1, dir: 'E', kind: 'calida' }],
    pieces: [
      { id: 'estante', rules: ['pared'] }, { id: 'cama', rules: ['respaldo'] }, { id: 'escritorio' },
      { id: 'silla', rules: [{ junto: 'escritorio' }] }, { id: 'lampara' }
    ],
    surprise: { id: 'gato', rules: [{ junto: 'cama' }] },
    pedido: 'Para la biblioteca de la abuela: una luz en el escritorio y otra en la lámpara.' },
  5: { w: 5, h: 5, floor: rect(5, 5), slack: 3,
    door: { x: 0, y: 4, dir: 'S' }, windows: [{ x: 1, y: 0, dir: 'N' }, { x: 3, y: 0, dir: 'N' }],
    batteries: [{ kind: 'calida', x: 4, y: 2, dir: 'E', spool: 40 }],
    lights: [{ x: 0, y: 3, dir: 'O', kind: 'calida' }],
    pieces: [
      { id: 'cama', rules: ['respaldo'] }, { id: 'mesa' }, { id: 'estante', rules: [{ junto: 'mesa' }] },
      { id: 'lampara', rules: ['ventana', { junto: 'cama' }] }, { id: 'mesita' }
    ],
    surprise: { id: 'sillon', rules: ['respaldo'] },
    pedido: 'Para leer de noche: la lámpara junto a la cama y a la ventana. Mirá para dónde apunta su ficha.' }
};

function chapterOf(n) { return Math.ceil(n / 6); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

function parsePieces(spec) {
  var seen = {}, list = [];
  spec.p.split(' ').forEach(function (tok) {
    var parts = tok.split(':'), type = parts[0];
    seen[type] = (seen[type] || 0) + 1;
    var p = { id: seen[type] > 1 ? type + seen[type] : type };
    if (seen[type] > 1) p.type = type;
    if (parts[1]) p.kinds = parts[1].split('').map(function (c) { return c === 's' ? 'calida' : 'fria'; });
    p.rules = [];
    list.push(p);
  });
  return list;
}

function wallEdges(C) {
  var out = [];
  for (var y = 0; y < C.h; y++) for (var x = 0; x < C.w; x++) for (var d = 0; d < 4; d++)
    if (C.isWall(x, y, DIRS[d])) out.push({ x: x, y: y, dir: DIRS[d] });
  return out;
}
function pick(rnd, list) { return list[Math.floor(rnd() * list.length)]; }
function shuffle(rnd, list) {
  for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
  return list;
}

/* Un intento con una semilla: devuelve { level, stats } o null. */
function attempt(spec, seed) {
  var rnd = mulberry32(seed * 7919 + spec.n * 104729);
  var ch = chapterOf(spec.n), tol = ch <= 2 ? 1 : 0;
  var two = /:/.test(spec.p);
  var hasCable = spec.n >= 4;
  var base = { w: spec.floor[0].length, h: spec.floor.length, floor: spec.floor };
  var C0 = Core.compile(clone(base));
  var edges = wallEdges(C0);
  var freeTarget = C0.floorCount;

  // --- puerta y pilas en paredes libres, en celdas distintas
  var door = pick(rnd, edges.filter(function (e) { return e.dir !== 'N'; }));
  var used = {}; used[door.y * C0.w + door.x] = true;
  var batteries = [];
  if (hasCable) {
    var kinds = two ? ['calida', 'fria'] : ['calida'];
    for (var b = 0; b < kinds.length; b++) {
      var opts = edges.filter(function (e) {
        if (used[e.y * C0.w + e.x]) return false;
        if (Math.abs(e.x - door.x) + Math.abs(e.y - door.y) < 2) return false;
        if (batteries.length && Math.abs(e.x - batteries[0].x) + Math.abs(e.y - batteries[0].y) < 4) return false;
        return true;
      });
      if (!opts.length) return null;
      var e = pick(rnd, opts);
      used[e.y * C0.w + e.x] = true;
      batteries.push({ kind: kinds[b], x: e.x, y: e.y, dir: e.dir, spool: 40 });
    }
  }
  // --- farolitos: una lucecita fija de pared por circuito, lejos de su pila
  var lights = [];
  batteries.forEach(function (bt, bi) {
    if (bi === 1 && rnd() < 0.25 && lights.length) return;
    var far = edges.filter(function (e) {
      if (used[e.y * C0.w + e.x]) return false;
      var md0 = Math.abs(e.x - bt.x) + Math.abs(e.y - bt.y);
      if (batteries.length === 2) return md0 >= 3 && md0 <= 6;      // dos cables: farolitos más cerca
      return md0 >= Math.max(3, Math.floor((C0.w + C0.h) * 0.38));
    });
    if (!far.length) return;
    var e = pick(rnd, far);
    used[e.y * C0.w + e.x] = true;
    lights.push({ x: e.x, y: e.y, dir: e.dir, kind: bt.kind });
  });
  if (hasCable && !lights.length) return null;
  var draft = clone(base);
  draft.lights = lights;
  draft.door = door; draft.windows = []; draft.batteries = batteries;
  draft.pieces = parsePieces(spec);
  draft.surprise = { id: spec.s, rules: [] };
  if (draft.pieces.some(function (p) { return p.id === spec.s; })) { draft.surprise = { id: spec.s + 'S', type: spec.s, rules: [] }; }
  draft.levelRules = [];
  draft.tol = tol;

  // --- armado semilla G: backtracking con candidatos barajados (prefiere paredes)
  var P = Solver.prepare(clone(draft), true), C = P.C;
  P.cands.forEach(function (list, i) {
    var type = P.pieces[i].type, def = Core.PIECES[type];
    list.forEach(function (c) {
      var o = Core.orient(type, c.rot), score = rnd() * 2.2, q;
      var walls = 0;
      o.cells.forEach(function (cl) { DIRS.forEach(function (d) { if (C.isWall(c.x + cl[0], c.y + cl[1], d)) walls++; }); });
      score += Math.min(walls, 3) * 0.5;
      if (def.back) { var all = true; o.back.forEach(function (bk) { if (!C.isWall(c.x + bk[0], c.y + bk[1], bk[2])) all = false; }); if (all) score += 2.5; }
      if (def.front) {
        var fr = true;
        for (q = 0; q < o.front.length; q++) if (!C.isFloor(c.x + o.front[q][0] + DX[o.front[q][2]], c.y + o.front[q][1] + DY[o.front[q][2]])) fr = false;
        if (fr) score += 2; else score -= 2;
      }
      c.score = score;
    });
    list.sort(function (a, b2) { return b2.score - a.score; });
    list.forEach(function (c, k) { c.ord = k; });
  });
  var G = null, dbg = { walk: 0, filt: 0, enumd: 0 };
  if (!hasCable) {
    Solver.enumerate(P, { maxNodes: 200000 }, function (chosen) {
      var st0 = Core.emptyState(clone(draft));
      P.pieces.forEach(function (p, k) { st0.place[p.id] = [chosen[k].x, chosen[k].y, chosen[k].rot]; });
      G = st0;
      return true;
    });
  } else {
    // Con cable: primero se tiende un cable al azar (de la pila al farolito, serpenteando)
    // y después se acomodan los muebles alrededor, con cada ficha tocando su cable.
    var pieceCells = 0;
    P.pieces.forEach(function (p) { pieceCells += Core.PIECES[p.type].cells.length; });
    var freeCells = C.floorCount - pieceCells;
    for (var tryN = 0; tryN < 200 && !G; tryN++) {
      var blocked = new Uint8Array(C.n), cab = C.kinds.map(function () { return new Uint8Array(C.n); });
      var paths = [], okWalk = true;
      var T = freeCells - Math.floor(rnd() * 4);
      // largo mínimo de cada cable (llegar a su farolito) y reparto del resto al azar
      var Lmin = C.starts.map(function (st1, bi) {
        var m = 2;
        C.lights.forEach(function (l) {
          if (l.kind === C.kinds[bi]) m = Math.abs(l.idx % C.w - st1 % C.w) + Math.abs(Math.floor(l.idx / C.w) - Math.floor(st1 / C.w)) + 1;
          else blocked[l.idx] = 1;          // no pisar el farolito del otro circuito
        });
        return m;
      });
      var extra = T - Lmin.reduce(function (a2, b3) { return a2 + b3; }, 0);
      if (extra < 0) extra = 0;
      var cut = Math.round(extra * rnd());
      var Ls = batteries.length === 2 ? [Lmin[0] + cut, Lmin[1] + extra - cut] : [Lmin[0] + extra];
      C.starts.forEach(function (st1, bi) { blocked[st1] = 1; });
      for (var bi2 = 0; bi2 < batteries.length && okWalk; bi2++) {
        var L = Ls[bi2];
        C.lights.forEach(function (l) { if (l.kind === C.kinds[bi2]) blocked[l.idx] = 0; });
        var goal = -1;
        C.lights.forEach(function (l) { if (l.kind === C.kinds[bi2]) goal = l.idx; });
        var walk = [C.starts[bi2]], steps = 0, done = false;
        (function go(cur, seenGoal) {
          if (done || steps++ > 4000) return;
          if (walk.length === L) { if (goal < 0 || seenGoal) done = true; return; }
          if (goal >= 0 && !seenGoal) {
            var md = Math.abs(goal % C.w - cur % C.w) + Math.abs(Math.floor(goal / C.w) - Math.floor(cur / C.w));
            if (walk.length + md > L) return;
          }
          var nl = shuffle(rnd, C.nb[cur].slice());
          for (var j = 0; j < nl.length && !done; j++) {
            var k = nl[j];
            if (blocked[k]) continue;
            blocked[k] = 1; walk.push(k);
            go(k, seenGoal || k === goal);
            if (!done) { walk.pop(); blocked[k] = 0; }
          }
        })(C.starts[bi2], goal === C.starts[bi2]);
        if (!done) { okWalk = false; break; }
        walk.forEach(function (k) { cab[bi2][k] = 1; });
        paths.push(walk.slice());
      }
      if (!okWalk) { if (process.env.DBG) dbg.walk++; continue; }
      var filtered = P.cands.map(function (list) {
        return list.filter(function (c) {
          for (var q = 0; q < c.cells.length; q++) if (blocked[c.cells[q]]) return false;
          for (q = 0; q < c.contacts.length; q++) if (!cab[C.kinds.indexOf(c.contacts[q].kind)][c.contacts[q].idx]) return false;
          return true;
        });
      });
      if (filtered.some(function (l) { return !l.length; })) { if (process.env.DBG) dbg.filt++; continue; }
      if (process.env.DBG) dbg.enumd++;
      Solver.enumerate(P, { maxNodes: 40000, cands: filtered, blocked: blocked }, function (chosen) {
        var st0 = Core.emptyState(clone(draft));
        P.pieces.forEach(function (p, k) { st0.place[p.id] = [chosen[k].x, chosen[k].y, chosen[k].rot]; });
        G = st0;
        return true;
      });
    }
  }
  if (!G && hasCable) {
    // plan B: que el solver encuentre un primer armado cableable con los candidatos barajados
    var t00 = Date.now();
    var s0 = Solver.solve(clone(draft), { withSurprise: true, first: true, cands: P.cands, maxNodes: 3000000, maxTotal: freeCells - 1 });
    if (process.env.DBG) console.log('    plan B:', s0.solvable, 'nodos', s0.nodes, 'pathNodes', s0.pathNodes, (Date.now() - t00) + 'ms');
    if (s0.solvable) { G = Core.emptyState(clone(draft)); G.place = s0.solution.place; }
  }
  var LG = null;
  if (G && hasCable) {
    var mg = Solver.minCableFor(clone(draft), G);
    if (!mg) G = null; else LG = mg.total;
  }
  if (!G) { if (process.env.DBG) console.log('    sin armado semilla', JSON.stringify(dbg), JSON.stringify(batteries), JSON.stringify(lights)); return null; }

  // --- ventanas
  var occG = Core.occupancy(clone(draft), G);
  var nWins = spec.wins || (1 + Math.floor(rnd() * 2));
  var wopts = edges.filter(function (e2) {
    if (e2.x === door.x && e2.y === door.y && e2.dir === door.dir) return false;
    for (var q = 0; q < batteries.length; q++) if (batteries[q].x === e2.x && batteries[q].y === e2.y && batteries[q].dir === e2.dir) return false;
    for (q = 0; q < lights.length; q++) if (lights[q].x === e2.x && lights[q].y === e2.y && lights[q].dir === e2.dir) return false;
    return true;
  });
  shuffle(rnd, wopts);
  wopts.sort(function (a, b2) {            // primero las que tocan un mueble grande y las del norte
    function sc(e3) { var id = occG[e3.y * C0.w + e3.x]; return (id ? 2 : 0) + (e3.dir === 'N' ? 1 : 0); }
    return sc(b2) - sc(a);
  });
  var wins = [], winPieces = {};
  for (var wi = 0; wi < wopts.length && wins.length < nWins; wi++) {
    var we = wopts[wi], wid = occG[we.y * C0.w + we.x] || ('free' + wi);
    if (winPieces[wid] && rnd() < 0.8) continue;
    var near = wins.some(function (o2) { return o2.dir === we.dir && Math.abs(o2.x - we.x) + Math.abs(o2.y - we.y) === 0; });
    if (near) continue;
    winPieces[wid] = true; wins.push(we);
  }
  draft.windows = wins;

  // --- instrucciones candidatas: todas las que se cumplen en G
  var vAll = clone(draft), cand = [];
  var infoList = Core.pieceList(vAll);
  var uniqueType = {};
  infoList.forEach(function (p) { uniqueType[p.type] = (uniqueType[p.type] || 0) + 1; });
  function holds(pieceId, rule) {
    var t = clone(draft), isS = pieceId === draft.surprise.id;
    var tp = isS ? t.surprise : t.pieces.filter(function (p) { return p.id === pieceId; })[0];
    tp.rules = [rule];
    var v = Core.validate(t, G);
    return v.rules.filter(function (r) { return r.piece === pieceId; })[0].ok;
  }
  infoList.forEach(function (p) {
    var def = Core.PIECES[p.type];
    ['pared', 'ventana'].forEach(function (k) { if (holds(p.id, k)) cand.push({ piece: p.id, rule: k, key: k }); });
    if (def.back && holds(p.id, 'respaldo')) cand.push({ piece: p.id, rule: 'respaldo', key: 'respaldo' });
    if (def.front && holds(p.id, 'frente')) cand.push({ piece: p.id, rule: 'frente', key: 'frente' });
    if (uniqueType[p.type] > 1) return;
    var far = [];
    infoList.forEach(function (q) {
      if (q.id === p.id || q.surprise || uniqueType[q.type] > 1) return;
      if (holds(p.id, { junto: q.id })) { if (p.surprise || p.id < q.id || Core.PIECES[p.type].cells.length < Core.PIECES[q.type].cells.length) cand.push({ piece: p.id, rule: { junto: q.id }, key: 'junto' }); }
      else if (p.surprise || p.id < q.id) far.push(q.id);
    });
    shuffle(rnd, far).slice(0, 2).forEach(function (qid) { cand.push({ piece: p.id, rule: { lejos: qid }, key: 'lejos' }); });
  });
  var sid = draft.surprise.id;
  function applyRules(chosenRules, extraPasar) {
    var t = clone(draft);
    chosenRules.forEach(function (c) {
      var tp = c.piece === sid ? t.surprise : t.pieces.filter(function (p) { return p.id === c.piece; })[0];
      tp.rules.push(c.rule);
    });
    return t;
  }
  /* Cuántos armados (con sorpresa) llegan a la tercera estrella con estas instrucciones. */
  function measure(chosenRules) {
    var t = applyRules(chosenRules);
    if (!hasCable) {
      var s3 = Solver.solve(t, { withSurprise: true, needPasar: true, maxNodes: 150000, cap: 800 });
      if (!s3.solvable && !s3.exceeded) return { n: 0 };
      return { n: s3.exhaustive ? s3.count : 1e5 + s3.nodes };
    }
    var bb = Solver.solve(t, { withSurprise: true, bnb: true, maxNodes: 150000, maxTotal: LG });
    if (!bb.solvable) return { n: bb.exceeded ? 1e7 : 0 };
    if (!bb.exhaustive) return { n: 1e6 + bb.nodes };
    var s = Solver.solve(clone(t), { withSurprise: true, maxNodes: 150000, cap: 800, maxTotal: bb.minCable + tol });
    return { n: s.exhaustive ? s.count : 1e5 + s.nodes / 100 };
  }
  var chosenRules = [], prefs = (spec.pref || []).slice(), keyCount = {};
  function conflicts(c) {
    return chosenRules.some(function (o) {
      if (o.piece !== c.piece) return false;
      if (o.key === c.key && o.key !== 'junto' && o.key !== 'lejos') return true;
      if ((o.key === 'pared' && c.key === 'respaldo') || (o.key === 'respaldo' && c.key === 'pared')) return true;
      if ((o.key === 'pared' && c.key === 'ventana') || (o.key === 'ventana' && c.key === 'pared')) return true;
      return JSON.stringify(o.rule) === JSON.stringify(c.rule);
    }) || chosenRules.some(function (o) {      // el mismo par dicho al revés
      var a = o.rule.junto || o.rule.lejos, b3 = c.rule.junto || c.rule.lejos;
      return a && b3 && a === c.piece && b3 === o.piece;
    }) || chosenRules.filter(function (o) { return o.piece === c.piece; }).length >= 2;
  }
  var obligCand = cand.filter(function (c) { return c.piece !== sid; });
  var surpCand = cand.filter(function (c) { return c.piece === sid; });
  var easy = spec.n <= 2;
  var lastN = Infinity;
  function greedy(pool, count, usePrefs, maxCount) {
    for (var round = 0; round < maxCount; round++) {
      if (round >= count && lastN <= spec.three[1]) break;        // ya está en rango: no hace falta más
      var avail = pool.filter(function (c) { return !conflicts(c); });
      if (usePrefs && prefs.length) {
        var want = prefs.shift(), sub = avail.filter(function (c) { return c.key === want; });
        if (sub.length) avail = sub;
      }
      if (!avail.length) break;
      var best = null, bestScore = Infinity, bestN = 0;
      if (easy) { best = pick(rnd, avail); }
      else {
        shuffle(rnd, avail);
        avail = avail.slice(0, 12);
        avail.forEach(function (c) {
          var m = measure(chosenRules.concat([c]));
          if (m.n === 0) return;
          // lo más restrictivo posible, pero sin bajar del mínimo de armados buscado
          var score = (m.n < spec.three[0] ? 5e7 - m.n : m.n) * (1 + 0.6 * (keyCount[c.key] || 0)) * (0.85 + rnd() * 0.3);
          if (score < bestScore) { bestScore = score; best = c; bestN = m.n; }
        });
        if (best && bestN < spec.three[0] && round >= count - 1 && lastN <= spec.three[1]) break;
      }
      if (!best) break;
      chosenRules.push(best);
      lastN = bestN;
      keyCount[best.key] = (keyCount[best.key] || 0) + 1;
    }
  }
  greedy(surpCand, 1, false, 1);
  lastN = Infinity;
  greedy(obligCand, spec.r, true, spec.r + 2);
  if (chosenRules.filter(function (c) { return c.piece !== sid; }).length < Math.min(spec.r, 2)) return null;
  var level = applyRules(chosenRules);

  // --- solver: récord, carretel y referencia
  var stats = {};
  if (hasCable) {
    var full = Solver.solve(level, { withSurprise: true, maxNodes: 4e6, bnb: true, maxTotal: LG });
    var min = null, sol = null;
    if (full.exhaustive && full.solvable) { min = full.minCable; sol = full.solution; }
    else {
      var sb = Solver.solveCableFirst(level, { withSurprise: true, maxNodes: 4e6 });
      if (!sb.solvable) return null;
      min = sb.minCable; sol = sb.solution;
    }
    if (min === null) return null;
    level = clone(level);
    level.record = min;
    level.batteries.forEach(function (bt, i) { bt.spool = sol.cables[i].length + (spec.slack || 0); });
    level.ref = sol;
  } else {
    level.record = null;
    var s4 = Solver.solve(level, { withSurprise: true, needPasar: true, first: true });
    if (!s4.solvable) return null;
    level.ref = { place: s4.solution.place, cables: [] };
  }
  var rep = Solver.analyze(clone(level));
  if (!rep.ok) return { level: level, rep: rep, bad: true };
  if (hasCable && rep.solution) { level.ref = rep.solution; }
  stats.three = rep.three; stats.count = rep.count; stats.capped = rep.capped; stats.method = rep.method; stats.nodes = rep.nodes;
  stats.min = rep.min; stats.spool = rep.spool;

  // --- desde el cap. 3: pocos armados de una estrella llegan a tres sin mover muebles
  stats.ratio = null;
  if (hasCable && rep.method === 'A') {
    var with3 = Solver.solve(clone(level), { withSurprise: true, collect: true });
    var keys = {};
    with3.arr.forEach(function (a) { if (a.min <= rep.min + tol) keys[a.key] = true; });
    var base1 = Solver.solve(clone(level), { withSurprise: false, collect: true, cap: 5000 });
    stats.count1 = base1.count; stats.capped1 = !base1.exhaustive;
    var reach = 0;
    base1.arr.forEach(function (a) { if (keys[a.key]) reach++; });
    stats.ratio = base1.count ? reach / base1.count : null;
    stats.proj = Object.keys(keys).length;
  }
  // dos circuitos: si alguno se resuelve con el cable casi sin salir de la pila (las fichas pegadas
  // a la celda de inicio), los dos cables nunca se disputan el piso y el kit no enseña nada
  stats.lazy = false;
  if (hasCable && level.batteries.length === 2) {
    level.batteries.forEach(function (bt, bi) {
      var t = clone(level);
      t.batteries[bi].spool = 2;
      if (Solver.solve(t, { withSurprise: true, first: true, maxNodes: 4e5 }).solvable) stats.lazy = true;
    });
  }
  level.n = spec.n; level.name = spec.name; level.pedido = spec.pedido;
  return { level: level, stats: stats, rep: rep };
}

function scoreOf(spec, r) {
  if (!r || r.bad) return 1e9;
  var st = r.stats, s = 0, lo = spec.three[0], hi = spec.three[1];
  if (st.three === null) { s += hi >= 5000 ? 0 : 400; }
  else {
    if (st.three < lo) s += (lo - st.three) * 60;
    if (st.three > hi) s += (st.three - hi) * (hi >= 5000 ? 0 : 6);
  }
  if (chapterOf(spec.n) >= 3 && st.ratio !== null && st.ratio >= 0.35) s += 150 + st.ratio * 100;
  if (st.method === 'B' && hi < 5000) s += 200;
  if (st.lazy) s += 400;                                       // un cable que no se tiende
  // que la sorpresa cambie algo: mejor si el récord con sorpresa no es trivial
  if (st.count1 != null && !st.capped1 && st.count1 < 6) s += (6 - st.count1) * 20;   // la primera estrella tiene que tener aire
  var nRules = r.level.pieces.reduce(function (a, p) { return a + p.rules.length; }, 0);
  s += Math.abs(nRules - spec.r) * 25;
  return s;
}

function finalize(spec, level) {
  var ch = chapterOf(spec.n);
  var out = {
    id: 'c' + ch + 'k' + spec.n, n: spec.n, ch: ch, name: spec.name, pedido: level.pedido || spec.pedido,
    w: level.w, h: level.h, floor: level.floor, door: level.door, windows: level.windows,
    batteries: level.batteries, lights: level.lights || [], pieces: level.pieces.map(function (p) {
      var o = { id: p.id };
      if (p.type) o.type = p.type;
      if (p.kinds) o.kinds = p.kinds;
      if (p.rules && p.rules.length) o.rules = p.rules;
      return o;
    }),
    surprise: level.surprise, levelRules: level.levelRules || [],
    record: level.record, tol: ch <= 2 ? 1 : 0, ref: level.ref
  };
  return out;
}

function runKit(n, seeds, from) {
  var spec = S[n], best = null, bestScore = Infinity, t0 = Date.now();
  if (spec.fixed) {
    var lv = clone(HAND[n]), slack = lv.slack || 0, hasCable = lv.batteries.length > 0, rep;
    delete lv.slack;
    lv.levelRules = []; lv.tol = 1;
    if (hasCable) {
      lv.batteries.forEach(function (bt) { bt.spool = 40; });
      var full = Solver.solve(clone(lv), { withSurprise: true, maxNodes: 4e6, bnb: true });
      if (!full.exhaustive || !full.solvable) throw new Error('kit ' + n + ' sin prueba');
      lv.record = full.minCable; lv.ref = full.solution;
      lv.batteries.forEach(function (bt, i) { bt.spool = full.solution.cables[i].length + slack; });
    } else {
      lv.record = null;
      var s4 = Solver.solve(clone(lv), { withSurprise: true, needPasar: true, first: true });
      if (!s4.solvable) throw new Error('kit ' + n + ' sin tercera estrella');
      lv.ref = { place: s4.solution.place, cables: [] };
    }
    rep = Solver.analyze(clone(lv));
    console.log('kit', n, 'a mano: récord', lv.record, 'carretel', hasCable ? lv.batteries[0].spool : '—', '3★:', rep.three, rep.ok ? 'OK' : rep.fails.join('; '));
    best = { level: lv, stats: { three: rep.three, min: lv.record, method: rep.method }, rep: rep, bad: !rep.ok };
    spec = Object.assign({}, spec, { pedido: lv.pedido });
  } else {
    for (var seed = from; seed < from + seeds; seed++) {
      var r = null;
      try { r = attempt(spec, seed); } catch (e) { console.log('  semilla', seed, 'error', e.message); }
      var sc = scoreOf(spec, r);
      if (r && !r.bad) {
        var st = r.stats;
        console.log('  kit', n, 'semilla', seed, 'score', sc.toFixed(0), '3★:', st.three, 'armados:', st.count + (st.capped ? '+' : ''),
          'mín:', st.min, 'carretel:', st.spool, 'método', st.method, 'ratio', st.ratio === null ? '-' : st.ratio.toFixed(2), 'nodos', st.nodes);
      }
      if (r && !r.bad && sc < bestScore) { bestScore = sc; best = r; best.seed = seed; }
      if (!r) console.log('  kit', n, 'semilla', seed, 'descartada'); else if (r.bad) console.log('  kit', n, 'semilla', seed, 'falla:', r.rep.fails.join('; '));
      if (bestScore === 0) break;
    }
  }
  if (!best || best.bad) { console.log('kit', n, 'SIN CANDIDATO'); return; }
  var out = finalize(spec, best.level);
  out._stats = best.stats; out._seed = best.seed; out._score = bestScore;
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'k' + String(n).padStart(2, '0') + '.json'), JSON.stringify(out));
  console.log('kit', n, 'elegida semilla', best.seed, 'score', bestScore.toFixed(0), JSON.stringify(best.stats), ((Date.now() - t0) / 1000).toFixed(1) + 's');
}

if (require.main === module) {
  var arg = process.argv[2];
  if (arg === 'build') {
    require('./build-levels.js');
  } else {
    runKit(parseInt(arg, 10), parseInt(process.argv[3] || '30', 10), parseInt(process.argv[4] || '1', 10));
  }
}
module.exports = { S: S, attempt: attempt };

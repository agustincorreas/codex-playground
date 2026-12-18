/* Prueba de niveles (Node puro, sin dependencias):
 *     node tests/solve-levels.js
 *
 * Carga los datos de los kits y las reglas, y para CADA kit afirma:
 *   A1  se puede armar sin la sorpresa, con el cable que trae el carretel
 *   A2  se puede armar con la sorpresa
 *   A3  el récord guardado es el cable mínimo con sorpresa (probado por búsqueda
 *       exhaustiva) y récord + tolerancia entra en el carretel  => la 3ª estrella existe
 *   A4  (kits sin cable) hay un armado con sorpresa por el que "se puede pasar"
 *   A5  la solución de referencia guardada vale 3 estrellas según las reglas del juego
 * y además, para que cada kit enseñe lo que dice:
 *   A6  la tercera estrella es un paso aparte: existe una victoria con sorpresa que NO es de tres
 *       estrellas (con cable: se puede tender más que récord + tolerancia; sin cable: hay un armado
 *       con sorpresa donde queda un rincón encerrado). Los kits donde eso es imposible porque no
 *       sobra piso tienen que llevar la marca `tight` (el juego ahí no promete una meta aparte),
 *       y ningún otro puede llevarla.
 *   A7  kits 2 y 5 (los que enseñan a girar): no se pueden armar sin girar ningún mueble
 *   A8  kits de dos circuitos: ningún cable se resuelve «sin salir de la pila» (2 cuadritos o menos)
 * Sale con código distinto de cero si algo falla.
 */
'use strict';
var path = require('path');
var Core = require(path.join(__dirname, '..', 'js', 'core.js'));
var Solver = require(path.join(__dirname, '..', 'js', 'solver.js'));
var Data = require(path.join(__dirname, '..', 'js', 'levels.js'));

function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
function padL(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }

var failed = 0, tightCount = 0, t0 = Date.now();
console.log('Cajitas de Luz — verificación de ' + Data.LEVELS.length + ' kits\n');
console.log(pad('#', 3) + pad('kit', 27) + pad('grilla', 7) + pad('mueb', 5) + pad('luces', 6) + pad('1★', 4) + pad('2★', 4) +
  pad('récord', 7) + pad('carretel', 9) + pad('armados', 9) + pad('de 3★', 7) + pad('método', 7) + padL('nodos', 9) + '  resultado');
console.log('-'.repeat(118));

if (Data.LEVELS.length !== 30) { console.log('FALLA: se esperaban 30 kits y hay ' + Data.LEVELS.length); failed++; }

Data.LEVELS.forEach(function (level, i) {
  var copy = JSON.parse(JSON.stringify(level));          // el juego nunca ve datos tocados por la prueba
  var rep = Solver.analyze(copy, { maxNodes: 2e6 });
  var problems = rep.fails.slice();

  // chequeos de forma de los datos
  var C = Core.compile(copy), list = Core.pieceList(copy), ids = {};
  list.forEach(function (p) {
    if (ids[p.id]) problems.push('id repetido: ' + p.id);
    ids[p.id] = true;
    if (!Core.PIECES[p.type]) problems.push('mueble desconocido: ' + p.type);
    p.rules.forEach(function (r) {
      if (r.other && !ids[r.other] && !list.some(function (q) { return q.id === r.other; })) problems.push('instrucción nombra a ' + r.other);
      if (r.other && !p.surprise && copy.surprise && r.other === copy.surprise.id) problems.push('un mueble obligatorio nombra a la sorpresa');
    });
  });
  if (!copy.surprise) problems.push('falta la sorpresa');
  if (level.n !== i + 1) problems.push('numeración');
  if (C.door < 0) problems.push('falta la puerta');
  (copy.batteries || []).concat(copy.lights || []).concat(copy.windows || []).concat([copy.door]).forEach(function (e) {
    if (!C.isWall(e.x, e.y, e.dir)) problems.push('elemento de pared fuera de una pared: ' + JSON.stringify(e));
  });

  // la referencia sin la sorpresa también tiene que ser un armado de una estrella
  if (copy.ref) {
    var st = Core.emptyState(copy);
    st.place = JSON.parse(JSON.stringify(copy.ref.place));
    delete st.place[copy.surprise.id];
    if (copy.batteries.length) st.cables = copy.ref.cables;
    if (Core.stars(copy, st) < 1) problems.push('la referencia sin sorpresa no vale 1 estrella');
  }

  // A6: ¿hay dos estrellas que no sean tres? Si no las hay, el kit tiene que decirlo (marca `tight`).
  var lw = Solver.looseWin(JSON.parse(JSON.stringify(level)));
  if (lw.exhausted) problems.push('A6: sin presupuesto para decidir');
  else if (!lw.loose && !level.tight) problems.push('A6: toda victoria con sorpresa ya es de 3 estrellas y el kit no lo avisa');
  else if (lw.loose && level.tight) problems.push('A6: el kit dice que no sobra cable, pero sí hay dos estrellas sueltas');
  if (level.tight) tightCount++;
  // A7: los kits que enseñan a girar no salen sin girar
  if (level.n === 2 || level.n === 5) {
    var L7 = JSON.parse(JSON.stringify(level)), P7 = Solver.prepare(L7, false);
    var c0 = P7.cands.map(function (l) { return l.filter(function (c) { return c.rot === 0; }); });
    if (!c0.some(function (l) { return !l.length; }) && Solver.solve(JSON.parse(JSON.stringify(level)), { withSurprise: false, cands: c0, first: true }).solvable)
      problems.push('A7: se puede armar sin girar nada');
  }
  // A8: dos circuitos de verdad
  if (copy.batteries.length === 2) {
    copy.batteries.forEach(function (b, k) {
      var L8 = JSON.parse(JSON.stringify(level));
      L8.batteries[k].spool = 2;
      if (Solver.solve(L8, { withSurprise: true, first: true, maxNodes: 4e5 }).solvable) problems.push('A8: el cable ' + b.kind + ' casi no hace falta');
    });
  }

  var ok = problems.length === 0;
  if (!ok) failed++;
  var nLeds = 0;
  list.forEach(function (p) { nLeds += p.nLeds; });
  nLeds += (copy.lights || []).length;
  console.log(
    pad(level.n, 3) + pad(level.name, 27) + pad(level.w + 'x' + level.h, 7) + pad((list.length - 1) + '+1', 5) + pad(nLeds, 6) +
    pad(rep.a1 ? 'sí' : 'NO', 4) + pad(rep.a2 ? 'sí' : 'NO', 4) +
    pad(rep.min === null ? '—' : rep.min + (level.tol ? '+' + level.tol : ''), 7) + pad(rep.spool === undefined ? '—' : rep.spool, 9) +
    pad(rep.count + (rep.capped ? '+' : ''), 9) + pad(rep.three === null ? 'muchos' : rep.three, 7) + pad(rep.method, 7) + padL(rep.nodes, 9) +
    '  ' + (ok ? 'OK' + (level.tight ? ' (justo)' : '') : 'FALLA: ' + problems.join(' | ')));
});

console.log('-'.repeat(118));
console.log('Tiempo: ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
if (failed) { console.log('\n' + failed + ' kit(s) con problemas.'); process.exit(1); }
console.log('\nLos ' + Data.LEVELS.length + ' kits son resolubles y su tercera estrella es alcanzable.');
console.log('En ' + (Data.LEVELS.length - tightCount) + ' la tercera estrella es un paso aparte de la segunda; en ' + tightCount + ' («justo») no sobra piso y llegan juntas.');

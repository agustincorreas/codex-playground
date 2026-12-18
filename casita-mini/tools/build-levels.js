/* Herramienta de desarrollo: junta los kits elegidos (tools/out/kNN.json) y
 * escribe js/levels.js, que es lo único que usa el juego. */
'use strict';
var fs = require('fs'), path = require('path');
var OUT = path.join(__dirname, 'out');
var SPECS = require('./gen-levels.js').S;

/* Curado a mano, después de jugar los candidatos (se aplica acá para que no se pierda si un kit se
 * vuelve a generar). No cambia ningún armado ni ningún récord: solo cuánto cable trae el carretel.
 *   tol    tolerancia de la tercera estrella: los exámenes (6 y 12) y los kits 10 y 11 ya no regalan un
 *          cuadrito; con el regalo, ahí cualquier armado con sorpresa era de tres estrellas
 *   slack  cuadritos de cable que se suman a cada carretel. En los kits que salieron del generador con
 *          el carretel igual al récord, cualquier armado con la sorpresa ya era de tres estrellas; con
 *          un poco de cable de más, primero se puede armar «como salga» y después emprolijar.
 * Además se calcula la marca `tight`: kits donde, con la sorpresa adentro, el piso queda tan justo que
 * el cable no tiene cómo ser más largo que el récord (ahí la tercera estrella llega junto con la
 * segunda, y el juego lo dice así en la tapa en vez de prometer otra meta).
 * tests/solve-levels.js vuelve a probar todo con estos valores. */
var CURADO = {
  6: { tol: 0 }, 10: { tol: 0 },
  11: { tol: 0, slack: [1] }, 12: { tol: 0, slack: [1] },
  18: { slack: [2] }, 26: { slack: [2] }, 27: { slack: [1, 1] }
};
var Solver = require('../js/solver.js');

var levels = [];
for (var n = 1; n <= 30; n++) {
  var f = path.join(OUT, 'k' + String(n).padStart(2, '0') + '.json');
  if (!fs.existsSync(f)) { console.log('falta el kit', n); continue; }
  var lv = JSON.parse(fs.readFileSync(f, 'utf8'));
  delete lv._stats; delete lv._seed; delete lv._score;
  if (SPECS[n] && SPECS[n].pedido) lv.pedido = SPECS[n].pedido;      // el texto del pedido se corrige en un solo lugar
  var cur = CURADO[n];
  if (cur) {
    if (cur.tol !== undefined) lv.tol = cur.tol;
    (cur.slack || []).forEach(function (extra, i) { if (lv.batteries[i]) lv.batteries[i].spool += extra; });
  }
  delete lv.tight;
  var lw = Solver.looseWin(JSON.parse(JSON.stringify(lv)));
  if (lw.exhausted) console.log('kit', n, ': no se pudo decidir si la tercera estrella es un paso aparte');
  var ordered = {};                                     // `tight` va justo antes de `ref`, para que el archivo se lea bien
  Object.keys(lv).forEach(function (k) { if (k === 'ref' && !lw.loose) ordered.tight = true; ordered[k] = lv[k]; });
  lv = ordered;
  levels.push(lv);
}
function fmt(lv) {
  var lines = ['  {'];
  Object.keys(lv).forEach(function (k, i, arr) {
    var v = lv[k], txt;
    if (k === 'floor') txt = '[' + v.map(function (r) { return JSON.stringify(r); }).join(', ') + ']';
    else if (k === 'pieces') txt = '[\n' + v.map(function (p) { return '      ' + JSON.stringify(p); }).join(',\n') + '\n    ]';
    else txt = JSON.stringify(v);
    lines.push('    ' + JSON.stringify(k) + ': ' + txt + (i < arr.length - 1 ? ',' : ''));
  });
  lines.push('  }');
  return lines.join('\n');
}
var head = fs.readFileSync(path.join(__dirname, 'levels-head.js'), 'utf8');
var body = head + '\n  var LEVELS = [\n' + levels.map(fmt).join(',\n') + '\n  ];\n\n' +
  '  var api = { CHAPTERS: CHAPTERS, LEVELS: LEVELS };\n' +
  '  root.CDLLevels = api;\n' +
  "  if (typeof module !== 'undefined' && module.exports) module.exports = api;\n" +
  "})(typeof window !== 'undefined' ? window : globalThis);\n";
fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'), body);
console.log('js/levels.js escrito con', levels.length, 'kits');

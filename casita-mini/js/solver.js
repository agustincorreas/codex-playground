/* Cajitas de Luz — solver (sin DOM; se usa desde Node para probar los niveles
 * y desde el navegador con ?verificar).
 *
 * Dos búsquedas complementarias:
 *   A) solve():  recorre TODOS los armados legales (backtracking, mueble más
 *      restringido primero) y a cada uno le calcula el cable mínimo. Si termina
 *      dentro del presupuesto, el mínimo queda probado y además se sabe cuántos
 *      armados hay.
 *   B) solveCableFirst():  para cuartos muy abiertos (demasiados armados),
 *      prueba largos de cable crecientes: tiende cada cable posible de ese largo
 *      y pregunta si los muebles entran alrededor. El primer largo que funciona
 *      es el mínimo probado.
 */
(function (root) {
  'use strict';
  var Core = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.CDLCore;
  var DIRS = Core.DIRS, DX = Core.DX, DY = Core.DY;

  function neighbours(C) {
    if (C.nb) return C.nb;
    var nb = new Array(C.n);
    for (var k = 0; k < C.n; k++) {
      var x = k % C.w, y = (k - x) / C.w, l = [];
      for (var d = 0; d < 4; d++) {
        var nx = x + DX[DIRS[d]], ny = y + DY[DIRS[d]];
        if (C.isFloor(nx, ny)) l.push(ny * C.w + nx);
      }
      nb[k] = l;
    }
    C.nb = nb;
    return nb;
  }

  /* Prepara las posiciones candidatas de cada mueble, ya filtradas por las
   * instrucciones que dependen solo de ese mueble (pared, respaldo, ventana,
   * frente sobre piso, ficha sobre piso). */
  function prepare(level, withSurprise) {
    var C = Core.compile(level);
    neighbours(C);
    var pieces = Core.pieceList(level).filter(function (p) { return withSurprise || !p.surprise; });
    var kindStart = {};
    C.kinds.forEach(function (k, i) { kindStart[k] = C.starts[i]; });
    var cands = pieces.map(function (p) {
      var out = [], seen = {};
      var has = {};
      p.rules.forEach(function (r) { has[r.key] = true; });
      for (var rot = 0; rot < 4; rot++) {
        var o = Core.orient(p.type, rot);
        for (var y = 0; y + o.h <= C.h; y++) for (var x = 0; x + o.w <= C.w; x++) {
          var cells = [], ok = true, i, q, d, own = {};
          for (i = 0; i < o.cells.length; i++) {
            var k = (y + o.cells[i][1]) * C.w + x + o.cells[i][0];
            if (!C.floor[k] || C.blocked[k]) { ok = false; break; }
            cells.push(k); own[k] = true;
          }
          if (!ok) continue;
          if (has.pared || has.ventana) {
            var wall = false, win = false;
            for (i = 0; i < o.cells.length; i++) for (d = 0; d < 4; d++) {
              var cx = x + o.cells[i][0], cy = y + o.cells[i][1];
              if (C.isWall(cx, cy, DIRS[d])) wall = true;
              if (C.isWindow(cx, cy, DIRS[d])) win = true;
            }
            if ((has.pared && !wall) || (has.ventana && !win)) continue;
          }
          if (has.respaldo) {
            if (!o.back.length) continue;
            for (q = 0; q < o.back.length; q++) if (!C.isWall(x + o.back[q][0], y + o.back[q][1], o.back[q][2])) ok = false;
            if (!ok) continue;
          }
          var reserve = [], contacts = [];
          if (has.frente) {
            if (!o.front.length) continue;
            for (q = 0; q < o.front.length; q++) {
              var fx = x + o.front[q][0] + DX[o.front[q][2]], fy = y + o.front[q][1] + DY[o.front[q][2]];
              if (!C.isFloor(fx, fy)) { ok = false; break; }
              reserve.push(fy * C.w + fx);
            }
            if (!ok) continue;
          }
          for (q = 0; q < p.nLeds; q++) {
            var L = o.leds[q], kx = x + L[0] + DX[L[2]], ky = y + L[1] + DY[L[2]];
            if (!C.isFloor(kx, ky)) { ok = false; break; }
            var kk = ky * C.w + kx, kind = p.kinds[q];
            // la ficha no puede dar justo a la pila del otro circuito
            for (var bi = 0; bi < C.starts.length; bi++) if (C.starts[bi] === kk && C.kinds[bi] !== kind) ok = false;
            for (bi = 0; bi < C.lights.length; bi++) if (C.lights[bi].idx === kk && C.lights[bi].kind !== kind) ok = false;
            if (kindStart[kind] === undefined) ok = false;
            reserve.push(kk);
            contacts.push({ idx: kk, kind: kind });
          }
          if (!ok) continue;
          var sig = cells.slice().sort().join(',') + '|' + contacts.map(function (c) { return c.idx + c.kind; }).sort().join(',') +
            '|' + reserve.slice().sort().join(',');
          if (seen[sig]) continue;
          seen[sig] = true;
          var nbrs = [], nseen = {};
          for (i = 0; i < cells.length; i++) {
            var nl = C.nb[cells[i]];
            for (q = 0; q < nl.length; q++) if (!own[nl[q]] && !nseen[nl[q]]) { nseen[nl[q]] = true; nbrs.push(nl[q]); }
          }
          out.push({ x: x, y: y, rot: rot, cells: cells, reserve: reserve, contacts: contacts, nbrs: nbrs, ord: out.length });
        }
      }
      return out;
    });
    // restricciones entre dos muebles (junto / lejos)
    var index = {};
    pieces.forEach(function (p, i) { index[p.id] = i; });
    var bin = pieces.map(function () { return []; });
    pieces.forEach(function (p, i) {
      p.rules.forEach(function (r) {
        if (r.key !== 'junto' && r.key !== 'lejos') return;
        var j = index[r.other];
        if (j === undefined) { bin[i].push({ other: -1, junto: r.key === 'junto' }); return; }
        bin[i].push({ other: j, junto: r.key === 'junto' });
        bin[j].push({ other: i, junto: r.key === 'junto' });
      });
    });
    // muebles gemelos (mismo tipo, mismas instrucciones, nadie los nombra): se fija un orden
    var referenced = {};
    pieces.forEach(function (p) { p.rules.forEach(function (r) { if (r.other) referenced[r.other] = true; }); });
    var symPrev = pieces.map(function () { return -1; }), symNext = pieces.map(function () { return -1; });
    for (var a = 0; a < pieces.length; a++) {
      if (referenced[pieces[a].id]) continue;
      for (var b2 = a + 1; b2 < pieces.length; b2++) {
        if (referenced[pieces[b2].id] || symPrev[b2] >= 0 || symNext[a] >= 0) continue;
        if (pieces[a].type === pieces[b2].type && pieces[a].surprise === pieces[b2].surprise &&
          JSON.stringify(pieces[a].rules) === JSON.stringify(pieces[b2].rules) &&
          JSON.stringify(pieces[a].kinds) === JSON.stringify(pieces[b2].kinds) && pieces[a].nLeds === pieces[b2].nLeds) {
          symPrev[b2] = a; symNext[a] = b2;
        }
      }
    }
    return { level: level, C: C, pieces: pieces, cands: cands, bin: bin, symPrev: symPrev, symNext: symNext };
  }

  /* Backtracking de colocaciones. onLeaf(chosen, occ) se llama con cada armado
   * completo; si devuelve true se corta la búsqueda.
   * opts: maxNodes, blocked (Uint8Array de celdas vedadas), cands (listas ya filtradas). */
  function enumerate(P, opts, onLeaf) {
    var C = P.C, n = P.pieces.length;
    var cands = opts.cands || P.cands;
    var order = [];
    for (var i = 0; i < n; i++) order.push(i);
    order.sort(function (a, b) {       // menos opciones primero; a igualdad, el más grande
      var sa = Core.PIECES[P.pieces[a].type].cells.length, sb = Core.PIECES[P.pieces[b].type].cells.length;
      if (opts.ledFirst) {             // primero los muebles con luz: así el cable poda antes
        var la = P.pieces[a].nLeds ? 0 : 1, lb = P.pieces[b].nLeds ? 0 : 1;
        if (la !== lb) return la - lb;
      }
      return cands[a].length - cands[b].length || sb - sa || a - b;
    });
    var check = opts.check || null;
    var occ = new Int8Array(C.n), res = new Uint8Array(C.n), chosen = new Array(n).fill(null);
    var blocked = opts.blocked || null;
    var st = { nodes: 0, exceeded: false, stopped: false };
    var maxNodes = opts.maxNodes || 2e6;
    for (i = 0; i < n; i++) if (!cands[i].length) return st;

    function rec(depth) {
      if (depth === n) { if (onLeaf(chosen, occ)) st.stopped = true; return; }
      var p = order[depth], list = cands[p], bin = P.bin[p];
      for (var ci = 0; ci < list.length; ci++) {
        var c = list[ci], cells = c.cells, ok = true, q;
        for (q = 0; q < cells.length; q++) {
          var k = cells[q];
          if (occ[k] || res[k] || (blocked && blocked[k])) { ok = false; break; }
        }
        if (!ok) continue;
        for (q = 0; q < c.reserve.length; q++) if (occ[c.reserve[q]]) { ok = false; break; }
        if (!ok) continue;
        for (q = 0; q < bin.length; q++) {
          var o = bin[q].other;
          if (o < 0) { ok = false; break; }
          if (!chosen[o]) continue;
          var adj = false;
          for (var t = 0; t < c.nbrs.length; t++) if (occ[c.nbrs[t]] === o + 1) { adj = true; break; }
          if (adj !== bin[q].junto) { ok = false; break; }
        }
        if (!ok) continue;
        var sp = P.symPrev[p], sn = P.symNext[p];
        if (sp >= 0 && chosen[sp] && chosen[sp].ord >= c.ord) continue;
        if (sn >= 0 && chosen[sn] && chosen[sn].ord <= c.ord) continue;
        st.nodes++;
        if (st.nodes > maxNodes) { st.exceeded = true; st.stopped = true; return; }
        for (q = 0; q < cells.length; q++) occ[cells[q]] = p + 1;
        for (q = 0; q < c.reserve.length; q++) res[c.reserve[q]]++;
        chosen[p] = c;
        if (!check || check(p, chosen, occ)) rec(depth + 1);
        chosen[p] = null;
        for (q = 0; q < cells.length; q++) occ[cells[q]] = 0;
        for (q = 0; q < c.reserve.length; q++) res[c.reserve[q]]--;
        if (st.stopped) return;
      }
    }
    rec(0);
    return st;
  }

  function bfs(C, free, from) {
    var dist = new Int16Array(C.n).fill(-1), queue = [from], head = 0;
    dist[from] = 0;
    while (head < queue.length) {
      var cur = queue[head++], nl = C.nb[cur];
      for (var i = 0; i < nl.length; i++) {
        var k = nl[i];
        if (free[k] && dist[k] < 0) { dist[k] = dist[cur] + 1; queue.push(k); }
      }
    }
    return dist;
  }

  var pathNodes = 0;

  /* Cota inferior de celdas que le faltan a un camino parado en `cur` para pasar por
   * todos los contactos pendientes: el más lejano; el más cercano más uno por cada
   * otro; y, para cada par (a,b), llegar a uno y cruzar hasta el otro. */
  function makeBound(dist, need, m) {
    var pair = [];
    for (var a = 0; a < m; a++) { pair.push([]); for (var b = 0; b < m; b++) pair[a].push(dist[a][need[b]]); }
    return function (cur, mask) {
      var far = 0, near = 1e9, cnt = 0, i, j;
      for (i = 0; i < m; i++) {
        if (mask & (1 << i)) continue;
        var d = dist[i][cur];
        if (d < 0) return 1e9;
        cnt++;
        if (d > far) far = d;
        if (d < near) near = d;
      }
      if (!cnt) return 0;
      var best = Math.max(far, near + cnt - 1);
      for (i = 0; i < m; i++) {
        if (mask & (1 << i)) continue;
        for (j = i + 1; j < m; j++) {
          if (mask & (1 << j)) continue;
          var v = Math.min(dist[i][cur], dist[j][cur]) + pair[i][j];
          if (v > best) best = v;
        }
      }
      return best;
    };
  }

  /* Camino simple más corto desde `start` que pase por todas las celdas `need`,
   * solo por celdas libres, con largo <= limit. Profundización iterativa. */
  function minPath(C, free, start, need, limit) {
    need = need.filter(function (k, i) { return k !== start && need.indexOf(k) === i; });
    var m = need.length, i;
    if (limit < 1 || !free[start]) return null;
    if (!m) return [start];
    var dist = [], lower = m + 1;
    for (i = 0; i < m; i++) {
      if (!free[need[i]]) return null;
      dist.push(bfs(C, free, need[i]));
      if (dist[i][start] < 0) return null;
      if (dist[i][start] + 1 > lower) lower = dist[i][start] + 1;
    }
    var needAt = new Int8Array(C.n).fill(-1);
    for (i = 0; i < m; i++) needAt[need[i]] = i;
    var full = (1 << m) - 1, used = new Uint8Array(C.n), path = [start];
    used[start] = 1;
    var remain = makeBound(dist, need, m);
    function dfs(cur, len, mask, L) {
      if (mask === full) return true;
      pathNodes++;
      var j;
      if (len + remain(cur, mask) > L) return false;
      var nl = C.nb[cur];
      for (j = 0; j < nl.length; j++) {
        var k = nl[j];
        if (!free[k] || used[k]) continue;
        used[k] = 1; path.push(k);
        if (dfs(k, len + 1, needAt[k] >= 0 ? mask | (1 << needAt[k]) : mask, L)) return true;
        path.pop(); used[k] = 0;
      }
      return false;
    }
    for (var L = lower; L <= limit; L++) if (dfs(start, 1, 0, L)) return path.slice();
    return null;
  }

  /* Dos circuitos: caminos disjuntos con suma mínima (< bound). */
  function minTwo(C, free, sA, needA, limA, sB, needB, limB, bound, quick) {
    limA = Math.min(limA, bound - 2); limB = Math.min(limB, bound - 2);
    free[sB] = 0;
    var pa = minPath(C, free, sA, needA, limA);
    free[sB] = 1;
    if (!pa) return null;
    free[sA] = 0;
    var pb = minPath(C, free, sB, needB, Math.min(limB, bound - 1 - pa.length));
    free[sA] = 1;
    if (!pb) return null;
    var lbA = pa.length, lbB = pb.length, i;
    if (lbA + lbB >= bound) return null;
    var inA = {}, clash = false;
    for (i = 0; i < pa.length; i++) inA[pa[i]] = true;
    for (i = 0; i < pb.length; i++) if (inA[pb[i]]) clash = true;
    if (!clash || quick) return { total: lbA + lbB, paths: [pa, pb] };   // quick: solo cota inferior

    needA = needA.filter(function (k, j) { return k !== sA && needA.indexOf(k) === j; });
    var m = needA.length, full = (1 << m) - 1, best = bound, bestPaths = null;
    var dist = [], needAt = new Int8Array(C.n).fill(-1);
    free[sB] = 0;
    for (i = 0; i < m; i++) { dist.push(bfs(C, free, needA[i])); needAt[needA[i]] = i; }
    var path = [sA];
    var remain = makeBound(dist, needA, m);
    function dfs(cur, len, mask) {
      if (mask === full) {
        var saveB = free[sB]; free[sB] = 1;
        var cold = minPath(C, free, sB, needB, Math.min(limB, best - 1 - len));
        free[sB] = saveB;
        if (cold) { best = len + cold.length; bestPaths = [path.slice(), cold]; }
        return;
      }
      pathNodes++;
      var j, maxA = Math.min(limA, best - 1 - lbB);
      if (len + remain(cur, mask) > maxA) return;
      var nl = C.nb[cur];
      for (j = 0; j < nl.length; j++) {
        var k = nl[j];
        if (!free[k]) continue;
        free[k] = 0; path.push(k);
        dfs(k, len + 1, needAt[k] >= 0 ? mask | (1 << needAt[k]) : mask);
        path.pop(); free[k] = 1;
        if (best <= lbA + lbB) return;
      }
    }
    free[sA] = 0;
    dfs(sA, 1, 0);
    free[sA] = 1; free[sB] = 1;
    return bestPaths ? { total: best, paths: bestPaths } : null;
  }

  /* Cable mínimo de un armado completo. Devuelve {total, paths} o null. */
  function cableForArrangement(P, chosen, occ, bound, quick) {
    var C = P.C, level = P.level, nb = C.starts.length, i, j;
    if (!nb) return { total: 0, paths: [] };
    var free = new Uint8Array(C.n);
    for (i = 0; i < C.n; i++) free[i] = C.floor[i] && !occ[i] ? 1 : 0;
    var need = C.kinds.map(function () { return []; });
    for (i = 0; i < C.lights.length; i++) need[C.kinds.indexOf(C.lights[i].kind)].push(C.lights[i].idx);
    for (i = 0; i < chosen.length; i++) for (j = 0; chosen[i] && j < chosen[i].contacts.length; j++) {
      var ct = chosen[i].contacts[j];
      need[C.kinds.indexOf(ct.kind)].push(ct.idx);
    }
    if (nb === 1) {
      var p = minPath(C, free, C.starts[0], need[0], Math.min(level.batteries[0].spool, bound - 1));
      return p ? { total: p.length, paths: [p] } : null;
    }
    return minTwo(C, free, C.starts[0], need[0], level.batteries[0].spool, C.starts[1], need[1], level.batteries[1].spool, bound, quick);
  }

  function toSolution(P, chosen, paths) {
    var C = P.C, sol = { place: {}, cables: [] };
    P.pieces.forEach(function (p, i) { sol.place[p.id] = [chosen[i].x, chosen[i].y, chosen[i].rot]; });
    sol.cables = paths.map(function (path) { return path.map(function (k) { return [k % C.w, (k - k % C.w) / C.w]; }); });
    return sol;
  }

  /* Búsqueda A. Recorre los armados legales; el cable se verifica en cuanto se
   * coloca cada mueble con luz (cota inferior: los muebles que faltan solo pueden
   * quitar lugar) y de nuevo, exacto, con el armado completo.
   * opts: withSurprise, maxNodes, cap, first, needPasar, collect, maxPathNodes,
   *       maxTotal (cable total máximo), bnb (solo busca el mínimo: va bajando la cota),
   *       each(P, chosen, cab) se llama por cada armado válido (devolver true corta la búsqueda). */
  function solve(level, opts) {
    opts = opts || {};
    var P = prepare(level, !!opts.withSurprise), C = P.C;
    var cap = opts.cap || 5000, maxPathNodes = opts.maxPathNodes || 3e7;
    var needPasar = !!opts.needPasar || (level.levelRules || []).indexOf('pasar') >= 0;
    var hasCable = C.starts.length > 0;
    var bound = 1;                                   // se buscan cables con total < bound
    (level.batteries || []).forEach(function (b) { bound += b.spool; });
    if (opts.maxTotal != null && opts.maxTotal + 1 < bound) bound = opts.maxTotal + 1;
    var out = { solvable: false, count: 0, capped: false, minCable: null, solution: null, arr: opts.collect ? [] : null };
    pathNodes = 0;
    var stopPath = false;
    var st = enumerate(P, {
      maxNodes: opts.maxNodes || 2e6, ledFirst: hasCable, cands: opts.cands,
      check: !hasCable ? null : function (p, chosen, occ) {
        if (!P.pieces[p].nLeds || stopPath) return !stopPath;
        if (pathNodes > maxPathNodes) { stopPath = true; return false; }
        return !!cableForArrangement(P, chosen, occ, bound, true);
      }
    }, function (chosen, occ) {
      if (stopPath) return true;
      if (needPasar && !Core.passable(C, occ)) return false;
      var cab = cableForArrangement(P, chosen, occ, bound);
      if (pathNodes > maxPathNodes) { stopPath = true; return true; }
      if (!cab) return false;
      out.count++;
      if (out.minCable === null || cab.total < out.minCable) {
        out.minCable = cab.total;
        out.solution = toSolution(P, chosen, cab.paths);
      }
      if (opts.each && opts.each(P, chosen, cab) === true) return true;   // para pruebas: mirar cada armado válido
      if (opts.bnb) bound = cab.total;               // la próxima tiene que ser más corta
      if (out.arr) {
        var key = '';
        for (var i = 0; i < chosen.length; i++) if (!P.pieces[i].surprise) key += chosen[i].cells.join('.') + ';';
        out.arr.push({ key: key, min: cab.total });
      }
      if (opts.first) return true;
      if (out.count >= cap && !opts.bnb) { out.capped = true; return true; }
      return false;
    });
    out.nodes = st.nodes;
    out.pathNodes = pathNodes;
    out.exceeded = st.exceeded || stopPath;
    out.solvable = out.count > 0;
    out.exhaustive = !st.exceeded && !out.capped && !stopPath && !opts.first;
    return out;
  }

  /* Búsqueda B: cable primero, largos crecientes. Devuelve el mínimo probado. */
  function solveCableFirst(level, opts) {
    opts = opts || {};
    var P = prepare(level, opts.withSurprise !== false), C = P.C, nb = C.starts.length;
    var needPasar = (level.levelRules || []).indexOf('pasar') >= 0;
    var out = { solvable: false, minCable: null, solution: null, nodes: 0, exceeded: false, configs: 0 };
    var maxNodes = opts.maxNodes || 2e6;
    if (!nb) return out;
    // celdas que pueden ser contacto de cada circuito (para descartar puntas inútiles)
    var canContact = C.kinds.map(function () { return new Uint8Array(C.n); });
    var ledCount = C.kinds.map(function () { return 0; });
    P.pieces.forEach(function (p, i) {
      for (var q = 0; q < p.nLeds; q++) ledCount[C.kinds.indexOf(p.kinds[q])]++;
      P.cands[i].forEach(function (c) { c.contacts.forEach(function (ct) { canContact[C.kinds.indexOf(ct.kind)][ct.idx] = 1; }); });
    });
    var fixed = C.kinds.map(function () { return []; });                  // farolitos de cada circuito
    C.lights.forEach(function (l) {
      var b = C.kinds.indexOf(l.kind);
      fixed[b].push(l.idx); canContact[b][l.idx] = 1; ledCount[b]++;
    });
    var cab = C.kinds.map(function () { return new Uint8Array(C.n); });   // celdas de cada cable
    var blocked = new Uint8Array(C.n);
    var paths = C.starts.map(function (s) { return [s]; });
    var found = null;

    function feasible() {
      out.configs++;
      var cands = P.cands.map(function (list) {
        return list.filter(function (c) {
          for (var q = 0; q < c.cells.length; q++) if (blocked[c.cells[q]]) return false;
          for (q = 0; q < c.contacts.length; q++) if (!cab[C.kinds.indexOf(c.contacts[q].kind)][c.contacts[q].idx]) return false;
          return true;
        });
      });
      for (var i = 0; i < cands.length; i++) if (!cands[i].length) return false;
      var budget = maxNodes - out.nodes;
      if (budget <= 0) { out.exceeded = true; return false; }
      var st = enumerate(P, { maxNodes: budget, cands: cands, blocked: blocked }, function (chosen, occ) {
        if (needPasar && !Core.passable(C, occ)) return false;
        found = toSolution(P, chosen, paths.map(function (p) { return p.slice(); }));
        return true;
      });
      out.nodes += st.nodes;
      if (st.exceeded) out.exceeded = true;
      return !!found;
    }
    // tiende el cable b con largo exacto `len`; al completarlo sigue con el próximo circuito
    function lay(b, len, rest) {
      if (found || out.exceeded) return;
      var path = paths[b], f;
      for (f = 0; f < fixed[b].length; f++) {          // ¿todavía alcanza para llegar a cada farolito?
        if (cab[b][fixed[b][f]]) continue;
        var fk = fixed[b][f], ck = path[path.length - 1];
        var md = Math.abs(fk % C.w - ck % C.w) + Math.abs(Math.floor(fk / C.w) - Math.floor(ck / C.w));
        if (path.length + md > len) return;
      }
      if (path.length === len) {
        var tip = path[path.length - 1];
        if (ledCount[b] > 0 ? !canContact[b][tip] : len > 1) return;       // punta inútil
        if (b + 1 < nb) lay(b + 1, rest, 0);
        else feasible();
        return;
      }
      var cur = path[path.length - 1], nl = C.nb[cur];
      for (var j = 0; j < nl.length; j++) {
        var k = nl[j];
        if (blocked[k]) continue;
        blocked[k] = 1; cab[b][k] = 1; path.push(k);
        lay(b, len, rest);
        path.pop(); blocked[k] = 0; cab[b][k] = 0;
        if (found || out.exceeded) return;
      }
    }
    C.starts.forEach(function (s, i) { blocked[s] = 1; cab[i][s] = 1; });
    var sum = 0;
    level.batteries.forEach(function (b) { sum += b.spool; });
    for (var S = nb; S <= sum && !found && !out.exceeded; S++) {
      if (nb === 1) lay(0, S, 0);
      else for (var a = 1; a <= S - 1 && !found && !out.exceeded; a++) {
        if (a > level.batteries[0].spool || S - a > level.batteries[1].spool) continue;
        lay(0, a, S - a);
      }
      if (found) { out.solvable = true; out.minCable = S; out.solution = found; }
    }
    return out;
  }

  /* Informe completo de un nivel: afirma A1 a A5 de la especificación. */
  function analyze(level, opts) {
    opts = opts || {};
    var maxNodes = opts.maxNodes || 2e6;
    var hasCable = (level.batteries || []).length > 0;
    var tol = level.tol || 0;
    var rep = { id: level.id, ok: true, fails: [], nodes: 0 };
    function fail(msg) { rep.ok = false; rep.fails.push(msg); }

    // A1: resoluble sin sorpresa
    var s1 = solve(level, { withSurprise: false, first: true, maxNodes: maxNodes });
    rep.nodes += s1.nodes;
    rep.a1 = s1.solvable;
    if (!s1.solvable) fail('A1: sin sorpresa no se pudo resolver');

    // A2 + A3: con sorpresa, mínimo probado
    var s2 = solve(level, { withSurprise: true, maxNodes: maxNodes, collect: true });
    rep.nodes += s2.nodes;
    rep.method = 'A';
    rep.count = s2.count; rep.capped = !s2.exhaustive;
    var min = null, solution = s2.solution;
    if (s2.exhaustive) { min = s2.minCable; }
    else if (hasCable) {
      // demasiados armados para contarlos: se prueba solo el mínimo (ramificación y poda)
      var sm = solve(level, { withSurprise: true, maxNodes: maxNodes * 2, bnb: true });
      rep.nodes += sm.nodes;
      if (sm.exhaustive) { rep.method = 'A*'; min = sm.minCable; solution = sm.solution || solution; }
      else {
        var sb = solveCableFirst(level, { withSurprise: true, maxNodes: maxNodes * 2 });
        rep.method = 'B'; rep.nodes += sb.nodes;
        if (sb.exceeded && !sb.solvable) fail('presupuesto de nodos agotado sin prueba');
        min = sb.minCable; solution = sb.solution || solution;
      }
    } else if (!s2.solvable) {
      fail('presupuesto de nodos agotado sin prueba');
    }
    rep.a2 = s2.solvable || min !== null;
    if (!rep.a2) fail('A2: con sorpresa no se pudo resolver');
    rep.min = hasCable ? min : null;
    rep.solution = solution;
    if (hasCable) {
      var spool = 0;
      level.batteries.forEach(function (b) { spool += b.spool; });
      rep.spool = spool;
      if (level.record !== min) fail('A3: récord guardado ' + level.record + ' ≠ mínimo ' + min);
      if (min !== null && min + tol > spool) fail('A3: récord + tolerancia no entra en el carretel');
      // cuántos armados llegan a tres estrellas
      rep.three = 0;
      if (min !== null && s2.arr) s2.arr.forEach(function (a) { if (a.min <= min + tol) rep.three++; });
      if (!s2.exhaustive) rep.three = null;
    } else {
      // A4: kits sin cable, la tercera estrella pide "que se pueda pasar"
      var s4 = solve(level, { withSurprise: true, needPasar: true, maxNodes: maxNodes, cap: 5000 });
      rep.nodes += s4.nodes;
      rep.three = s4.exhaustive ? s4.count : null;
      rep.a4 = s4.solvable;
      if (!s4.solvable) fail('A4: no hay armado con sorpresa por el que se pueda pasar');
      if (!rep.solution || !s2.solvable) rep.solution = s4.solution;
      else rep.solution = s4.solution || rep.solution;
    }
    // A5: la solución de referencia guardada vale tres estrellas
    if (level.ref) {
      var state = Core.emptyState(level);
      state.place = level.ref.place;
      if (hasCable) state.cables = level.ref.cables;
      var v = Core.validate(level, state);
      rep.refStars = Core.stars(level, state, v);
      rep.a5 = rep.refStars === 3 && v.cableValid;
      if (!rep.a5) fail('A5: la referencia guardada no vale 3 estrellas (da ' + rep.refStars + ')');
    } else { rep.a5 = false; fail('A5: falta la referencia'); }
    return rep;
  }

  /* ¿Existe una victoria con sorpresa que NO sea de tres estrellas? Es decir: ¿la tercera estrella es
   * un paso aparte de la segunda?
   *   - sin cable: algún armado con sorpresa deja un rincón encerrado;
   *   - con cable: en algún armado con sorpresa se puede tender un cable válido más largo que
   *     récord + tolerancia sin pasarse de los carreteles (se prueban los dos cables a la vez).
   * Cuando la respuesta es «no», el piso libre queda tan justo que el cable no tiene cómo alargarse:
   * esos kits llevan la marca `tight` y el juego no presenta la tercera estrella como otra meta.
   * Devuelve { loose, exhausted }. */
  function looseWin(level, maxBudget) {
    var budget = maxBudget || 2e7, found = false, exceeded = false;
    if (!(level.batteries || []).length) {
      var P0 = prepare(level, true);
      var st0 = enumerate(P0, { maxNodes: 2e6 }, function (chosen, occ) { if (!Core.passable(P0.C, occ)) { found = true; return true; } return false; });
      return { loose: found, exhausted: !found && !!st0.exceeded };
    }
    var goal = level.record + (level.tol || 0) + 1, nb = level.batteries.length;
    var res = solve(level, { withSurprise: true, cap: 1e9, maxNodes: 4e6, each: function (P, chosen) {
      var C = P.C, state = Core.emptyState(level), i;
      P.pieces.forEach(function (p, k) { state.place[p.id] = [chosen[k].x, chosen[k].y, chosen[k].rot]; });
      var v = Core.validate(level, state), occ = Core.occupancy(level, state), cell = new Uint8Array(C.n);   // 1 = libre, 2 = con cable
      for (i = 0; i < C.n; i++) cell[i] = C.floor[i] && !occ[i] ? 1 : 0;
      var needs = level.batteries.map(function (b) {
        var n = [];
        v.leds.forEach(function (l) { if (l.kind === b.kind && l.contact) n.push(l.contact[1] * C.w + l.contact[0]); });
        return n;
      });
      C.starts.forEach(function (s0) { cell[s0] = 2; });
      function lay(k, lenSoFar) {                    // tiende el cable k; los anteriores ya ocupan sus celdas
        var spool = level.batteries[k].spool, need = needs[k], len = 1;
        function covered() { for (var q = 0; q < need.length; q++) if (cell[need[q]] !== 2) return false; return true; }
        return (function go(cur) {
          if (budget-- < 0) { exceeded = true; return false; }
          if (covered() && (k === nb - 1 ? lenSoFar + len >= goal : lay(k + 1, lenSoFar + len))) return true;
          if (len >= spool) return false;
          var nl = C.nb[cur];
          for (var j = 0; j < nl.length; j++) {
            var nk = nl[j];
            if (cell[nk] !== 1) continue;
            cell[nk] = 2; len++;
            var ok = go(nk);
            cell[nk] = 1; len--;
            if (ok) return true;
          }
          return false;
        })(C.starts[k]);
      }
      if (lay(0, 0)) { found = true; return true; }
      return exceeded;
    } });
    return { loose: found, exhausted: !found && (exceeded || !!res.exceeded) };
  }

  /* Cable mínimo para un armado dado (sin mover muebles). Devuelve {total, paths} o null. */
  function minCableFor(level, state, maxTotal) {
    var C = Core.compile(level);
    neighbours(C);
    if (!C.starts.length) return { total: 0, paths: [] };
    var occ = Core.occupancy(level, state), free = new Uint8Array(C.n), i;
    for (i = 0; i < C.n; i++) free[i] = C.floor[i] && !occ[i] ? 1 : 0;
    var tmp = { place: state.place, cables: Core.emptyState(level).cables, rots: {} };
    var v = Core.validate(level, tmp), need = C.kinds.map(function () { return []; });
    for (i = 0; i < v.leds.length; i++) {
      var led = v.leds[i];
      if (led.why === 'sinPoner') continue;
      if (!led.contact || led.why === 'fichaTapada') return null;
      need[C.kinds.indexOf(led.kind)].push(led.contact[1] * C.w + led.contact[0]);
    }
    var bound = 1;
    level.batteries.forEach(function (b) { bound += b.spool; });
    if (maxTotal != null && maxTotal + 1 < bound) bound = maxTotal + 1;
    var res;
    if (C.starts.length === 1) {
      var p = minPath(C, free, C.starts[0], need[0], Math.min(level.batteries[0].spool, bound - 1));
      res = p ? { total: p.length, paths: [p] } : null;
    } else {
      res = minTwo(C, free, C.starts[0], need[0], level.batteries[0].spool, C.starts[1], need[1], level.batteries[1].spool, bound);
    }
    if (res) res.cables = res.paths.map(function (path) { return path.map(function (k) { return [k % C.w, (k - k % C.w) / C.w]; }); });
    return res;
  }

  var api = { minCableFor: minCableFor, prepare: prepare, enumerate: enumerate, solve: solve, solveCableFirst: solveCableFirst, analyze: analyze, minPath: minPath, cableForArrangement: cableForArrangement, looseWin: looseWin };
  root.CDLSolver = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

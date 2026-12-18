/* Cajitas de Luz — núcleo de reglas (sin DOM; se puede usar desde Node).
 *
 * Modelo:
 *   nivel  = { w, h, floor:[filas de '#'/'.'], door, windows, batteries, pieces, surprise, levelRules, record, tol, ref }
 *   estado = { place:{ id:[x,y,rot] }, cables:[ [[x,y],...], ... ], rots:{ id:rot } }
 * Las celdas se identifican con un índice  idx = y*w + x.
 */
(function (root) {
  'use strict';

  var DIRS = ['N', 'E', 'S', 'O'];
  var DX = { N: 0, E: 1, S: 0, O: -1 };
  var DY = { N: -1, E: 0, S: 1, O: 0 };

  /* Catálogo de muebles. Celdas en orientación base (rot 0).
   * back  = lados de "respaldo",  front = lados de "frente",
   * leds  = lucecitas: [x, y, lado donde está la ficha].
   * g = género gramatical para los textos ('f' / 'm'). */
  var PIECES = {
    silla:      { n: 'silla', g: 'f', cells: [[0, 0]] },
    planta:     { n: 'planta', g: 'f', cells: [[0, 0]] },
    lampara:    { n: 'lámpara', g: 'f', cells: [[0, 0]], leds: [[0, 0, 'N']] },
    mesita:     { n: 'mesita de luz', g: 'f', cells: [[0, 0]], leds: [[0, 0, 'E']] },
    horno:      { n: 'horno', g: 'm', cells: [[0, 0]], front: [[0, 0, 'S']], leds: [[0, 0, 'S']] },
    cama:       { n: 'cama', g: 'f', cells: [[0, 0], [0, 1]], back: [[0, 0, 'N']] },
    ropero:     { n: 'ropero', g: 'm', cells: [[0, 0], [1, 0]], front: [[0, 0, 'S'], [1, 0, 'S']] },
    heladera:   { n: 'heladera', g: 'f', cells: [[0, 0], [0, 1]], front: [[0, 0, 'E'], [0, 1, 'E']] },
    acuario:    { n: 'pecera', g: 'f', cells: [[0, 0], [1, 0]], leds: [[0, 0, 'N']] },
    gato:       { n: 'gato', g: 'm', cells: [[0, 0], [0, 1]] },
    estante:    { n: 'estante', g: 'm', cells: [[0, 0], [1, 0], [2, 0]], back: [[0, 0, 'N'], [1, 0, 'N'], [2, 0, 'N']] },
    escritorio: { n: 'escritorio', g: 'm', cells: [[0, 0], [1, 0], [0, 1]], leds: [[0, 1, 'S']] },
    sillon:     { n: 'sillón', g: 'm', cells: [[0, 0], [0, 1], [1, 1]], back: [[0, 0, 'O'], [0, 1, 'O']] },
    mesa:       { n: 'mesa', g: 'f', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    biblioteca: { n: 'biblioteca', g: 'f', cells: [[0, 0], [1, 0], [2, 0], [3, 0]],
                  back: [[0, 0, 'N'], [1, 0, 'N'], [2, 0, 'N'], [3, 0, 'N']], leds: [[0, 0, 'S'], [3, 0, 'S']] },
    mesada:     { n: 'mesada', g: 'f', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], leds: [[1, 2, 'N']] },
    banco:      { n: 'banco', g: 'm', cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
    mostrador:  { n: 'mostrador', g: 'm', cells: [[0, 0], [1, 0], [2, 0], [1, 1]], front: [[1, 1, 'S']] },
    vitrina:    { n: 'vitrina', g: 'f', cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], leds: [[0, 2, 'S']] },
    baul:       { n: 'baúl', g: 'm', cells: [[0, 0], [1, 0]], front: [[0, 0, 'S'], [1, 0, 'S']] }
  };

  function rotDir(d, r) { return DIRS[(DIRS.indexOf(d) + r) % 4]; }

  /* Orientación de un mueble: celdas y atributos ya girados `rot` cuartos de vuelta
   * en sentido horario sobre su caja contenedora: (x,y) -> (h-1-y, x). */
  var orientCache = {};
  function orient(type, rot) {
    rot = ((rot % 4) + 4) % 4;
    var key = type + '|' + rot;
    if (orientCache[key]) return orientCache[key];
    var def = PIECES[type];
    var w = 0, h = 0, i;
    for (i = 0; i < def.cells.length; i++) {
      if (def.cells[i][0] + 1 > w) w = def.cells[i][0] + 1;
      if (def.cells[i][1] + 1 > h) h = def.cells[i][1] + 1;
    }
    function turn(list, withDir) {
      var out = (list || []).map(function (c) { return c.slice(); });
      var cw = w, ch = h, t;
      for (var r = 0; r < rot; r++) {
        for (var j = 0; j < out.length; j++) {
          var x = out[j][0], y = out[j][1];
          out[j][0] = ch - 1 - y; out[j][1] = x;
          if (withDir) out[j][2] = rotDir(out[j][2], 1);
        }
        t = cw; cw = ch; ch = t;
      }
      return out;
    }
    var o = {
      type: type, rot: rot,
      w: rot % 2 ? h : w, h: rot % 2 ? w : h,
      cells: turn(def.cells, false),
      back: turn(def.back, true),
      front: turn(def.front, true),
      leds: turn(def.leds, true)
    };
    orientCache[key] = o;
    return o;
  }

  /* Estructura derivada de un nivel (se calcula una vez y se guarda en level._c). */
  function compile(level) {
    if (level._c) return level._c;
    var w = level.w, h = level.h, n = w * h, x, y, i;
    var floor = new Uint8Array(n);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) floor[y * w + x] = level.floor[y].charAt(x) === '#' ? 1 : 0;
    var C = { w: w, h: h, n: n, floor: floor, floorCount: 0 };
    for (i = 0; i < n; i++) C.floorCount += floor[i];
    C.isFloor = function (cx, cy) { return cx >= 0 && cy >= 0 && cx < w && cy < h && floor[cy * w + cx] === 1; };
    C.isWall = function (cx, cy, d) { return C.isFloor(cx, cy) && !C.isFloor(cx + DX[d], cy + DY[d]); };
    C.door = level.door ? level.door.y * w + level.door.x : -1;
    C.starts = (level.batteries || []).map(function (b) { return b.y * w + b.x; });
    C.kinds = (level.batteries || []).map(function (b) { return b.kind; });
    C.blocked = new Uint8Array(n);            // celdas donde no puede ir un mueble
    if (C.door >= 0) C.blocked[C.door] = 1;
    C.starts.forEach(function (s) { C.blocked[s] = 1; });
    // farolitos: lucecitas fijas en la pared; su celda también queda libre de muebles
    C.lights = (level.lights || []).map(function (l) { return { idx: l.y * w + l.x, kind: l.kind || C.kinds[0] }; });
    C.lights.forEach(function (l) { C.blocked[l.idx] = 1; });
    C.windows = {};
    (level.windows || []).forEach(function (wd) { C.windows[(wd.y * w + wd.x) + wd.dir] = true; });
    C.isWindow = function (cx, cy, d) { return !!C.windows[(cy * w + cx) + d]; };
    try { Object.defineProperty(level, '_c', { value: C, enumerable: false, configurable: true, writable: true }); }
    catch (e) { level._c = C; }
    return C;
  }

  /* Lista de muebles de un nivel con sus datos resueltos. La sorpresa va al final. */
  function pieceList(level) {
    if (level._p) return level._p;
    var list = [];
    function add(p, surprise) {
      var type = p.type || p.id;
      var def = PIECES[type];
      var ledOn = p.led !== false && !!def.leds && (level.batteries || []).length > 0;
      var defKind = (level.batteries && level.batteries[0]) ? level.batteries[0].kind : 'calida';
      list.push({
        id: p.id, type: type, surprise: !!surprise,
        rules: (p.rules || []).map(normRule),
        nLeds: ledOn ? def.leds.length : 0,
        kinds: (def.leds || []).map(function (_, i) { return (p.kinds && p.kinds[i]) || defKind; })
      });
    }
    (level.pieces || []).forEach(function (p) { add(p, false); });
    if (level.surprise) add(level.surprise, true);
    try { Object.defineProperty(level, '_p', { value: list, enumerable: false, configurable: true, writable: true }); }
    catch (e) { level._p = list; }
    return list;
  }
  function pieceInfo(level, id) {
    var l = pieceList(level);
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  /* Regla en forma normal: { key, other } */
  function normRule(r) {
    if (typeof r === 'string') return { key: r, other: null };
    if (r.junto) return { key: 'junto', other: r.junto };
    if (r.lejos) return { key: 'lejos', other: r.lejos };
    return { key: r.key, other: r.other || null };
  }

  /* Celdas absolutas (idx) de un mueble colocado en [x,y,rot]; null si se sale de la grilla. */
  function absCells(C, type, pl) {
    var o = orient(type, pl[2]), out = [];
    for (var i = 0; i < o.cells.length; i++) {
      var x = pl[0] + o.cells[i][0], y = pl[1] + o.cells[i][1];
      if (x < 0 || y < 0 || x >= C.w || y >= C.h) return null;
      out.push(y * C.w + x);
    }
    return out;
  }

  /* Mapa de ocupación: occ[idx] = id del mueble o undefined. `skip` = id a ignorar. */
  function occupancy(level, state, skip) {
    var C = compile(level), occ = new Array(C.n), list = pieceList(level);
    for (var i = 0; i < list.length; i++) {
      var p = list[i], pl = state.place[p.id];
      if (!pl || p.id === skip) continue;
      var cells = absCells(C, p.type, pl);
      if (!cells) continue;
      for (var j = 0; j < cells.length; j++) occ[cells[j]] = p.id;
    }
    return occ;
  }

  /* ¿Se puede poner el mueble `id` en [x,y,rot]? (todo sobre piso, sin pisar otro mueble,
   * fuera de la celda de puerta y de la celda de inicio del cable) */
  function canPlace(level, state, id, x, y, rot, occ) {
    var C = compile(level), p = pieceInfo(level, id);
    if (!p) return false;
    var cells = absCells(C, p.type, [x, y, rot]);
    if (!cells) return false;
    occ = occ || occupancy(level, state, id);
    for (var i = 0; i < cells.length; i++) {
      var k = cells[i];
      if (!C.floor[k] || C.blocked[k] || (occ[k] && occ[k] !== id)) return false;
    }
    return true;
  }

  function cloneState(s) {
    var o = { place: {}, cables: [], rots: {} }, k;
    for (k in s.place) if (s.place[k]) o.place[k] = s.place[k].slice();
    for (k in (s.rots || {})) o.rots[k] = s.rots[k];
    o.cables = (s.cables || []).map(function (c) { return c.map(function (q) { return q.slice(); }); });
    return o;
  }
  function emptyState(level) {
    return {
      place: {}, rots: {},
      cables: (level.batteries || []).map(function (b) { return [[b.x, b.y]]; })
    };
  }
  /* Deja un estado guardado en condiciones de usarse con este nivel. */
  function sanitizeState(level, raw) {
    var C = compile(level), s = emptyState(level), list = pieceList(level), i;
    if (!raw || typeof raw !== 'object') return s;
    var occ = new Array(C.n);
    for (i = 0; i < list.length; i++) {
      var p = list[i], pl = raw.place && raw.place[p.id];
      if (raw.rots && typeof raw.rots[p.id] === 'number') s.rots[p.id] = ((raw.rots[p.id] | 0) % 4 + 4) % 4;
      if (!Array.isArray(pl) || pl.length < 3) continue;
      var cand = [pl[0] | 0, pl[1] | 0, ((pl[2] | 0) % 4 + 4) % 4];
      var cells = absCells(C, p.type, cand), ok = !!cells;
      for (var j = 0; ok && j < cells.length; j++) if (!C.floor[cells[j]] || C.blocked[cells[j]] || occ[cells[j]]) ok = false;
      if (!ok) continue;
      s.place[p.id] = cand;
      for (j = 0; j < cells.length; j++) occ[cells[j]] = p.id;
    }
    var used = {};
    C.starts.forEach(function (st) { used[st] = true; });
    for (i = 0; i < s.cables.length; i++) {
      var rc = raw.cables && raw.cables[i], b = level.batteries[i];
      if (!Array.isArray(rc)) continue;
      var path = s.cables[i];
      for (var q = 1; q < rc.length && path.length < b.spool; q++) {
        var c = rc[q];
        if (!Array.isArray(c)) break;
        var last = path[path.length - 1], k = c[1] * C.w + c[0];
        if (Math.abs(c[0] - last[0]) + Math.abs(c[1] - last[1]) !== 1) break;
        if (!C.isFloor(c[0], c[1]) || occ[k] || used[k]) break;
        used[k] = true;
        path.push([c[0] | 0, c[1] | 0]);
      }
    }
    return s;
  }

  /* Coloca (o mueve/gira) un mueble. Devuelve un estado nuevo, con el cable cortado
   * en la primera celda que quede tapada. Devuelve null si la posición no es legal. */
  function placePiece(level, state, id, x, y, rot) {
    if (!canPlace(level, state, id, x, y, rot)) return null;
    var C = compile(level), p = pieceInfo(level, id), s = cloneState(state);
    s.place[id] = [x, y, rot];
    s.rots[id] = rot;
    var cells = absCells(C, p.type, [x, y, rot]), set = {}, i;
    for (i = 0; i < cells.length; i++) set[cells[i]] = true;
    s.cut = false;
    for (i = 0; i < s.cables.length; i++) {
      var path = s.cables[i];
      for (var j = 1; j < path.length; j++) {
        if (set[path[j][1] * C.w + path[j][0]]) { path.length = j; s.cut = true; break; }
      }
    }
    return s;
  }
  function removePiece(state, id) {
    var s = cloneState(state);
    if (s.place[id]) s.rots[id] = s.place[id][2];
    delete s.place[id];
    return s;
  }

  /* ¿Puede pasar el cable `k` por la celda idx? (piso, sin mueble, sin otro cable) */
  function cableFreeMap(level, state, k) {
    var C = compile(level), occ = occupancy(level, state), free = new Uint8Array(C.n), i, j;
    for (i = 0; i < C.n; i++) free[i] = C.floor[i] && !occ[i] ? 1 : 0;
    for (i = 0; i < state.cables.length; i++) {
      if (i === k) continue;
      var path = state.cables[i];
      for (j = 0; j < path.length; j++) free[path[j][1] * C.w + path[j][0]] = 0;
    }
    return free;
  }
  /* Camino libre más corto desde la punta del cable k hasta (tx,ty), sin pisar su propio
   * recorrido. Devuelve la lista de celdas nuevas [[x,y],...] o null. */
  function cableRoute(level, state, k, tx, ty) {
    var C = compile(level), free = cableFreeMap(level, state, k), path = state.cables[k], i;
    if (!C.isFloor(tx, ty)) return null;
    for (i = 0; i < path.length; i++) free[path[i][1] * C.w + path[i][0]] = 0;
    var target = ty * C.w + tx;
    if (!free[target]) return null;
    var tip = path[path.length - 1], start = tip[1] * C.w + tip[0];
    var prev = new Int16Array(C.n).fill(-1), queue = [start], head = 0;
    prev[start] = start;
    while (head < queue.length) {
      var cur = queue[head++];
      if (cur === target) break;
      var cx = cur % C.w, cy = (cur - cx) / C.w;
      for (var d = 0; d < 4; d++) {
        var nx = cx + DX[DIRS[d]], ny = cy + DY[DIRS[d]];
        if (nx < 0 || ny < 0 || nx >= C.w || ny >= C.h) continue;
        var nk = ny * C.w + nx;
        if (!free[nk] || prev[nk] >= 0) continue;
        prev[nk] = cur; queue.push(nk);
      }
    }
    if (prev[target] < 0) return null;
    var out = [];
    for (var c = target; c !== start; c = prev[c]) out.push([c % C.w, (c - c % C.w) / C.w]);
    out.reverse();
    return out;
  }

  /* Validación en vivo: estado de cada instrucción y de cada lucecita. */
  function validate(level, state) {
    var C = compile(level), list = pieceList(level), occ = occupancy(level, state);
    var i, j, p;
    var v = { rules: [], levelRules: [], leds: [], cableLen: [], cableTotal: 0, cableValid: true };

    // --- cables: celda -> índice de cable, y verificación de forma
    var cableAt = new Int8Array(C.n).fill(-1);
    for (i = 0; i < (level.batteries || []).length; i++) {
      var path = (state.cables && state.cables[i]) || [], b = level.batteries[i];
      v.cableLen.push(path.length);
      v.cableTotal += path.length;
      if (!path.length || path[0][0] !== b.x || path[0][1] !== b.y || path.length > b.spool) v.cableValid = false;
      for (j = 0; j < path.length; j++) {
        var cx = path[j][0], cy = path[j][1], ck = cy * C.w + cx;
        if (!C.isFloor(cx, cy) || occ[ck] || cableAt[ck] >= 0) { v.cableValid = false; continue; }
        if (j > 0 && Math.abs(cx - path[j - 1][0]) + Math.abs(cy - path[j - 1][1]) !== 1) v.cableValid = false;
        cableAt[ck] = i;
      }
    }

    // --- geometría de cada mueble colocado
    var geo = {};
    for (i = 0; i < list.length; i++) {
      p = list[i];
      var pl = state.place[p.id];
      if (!pl) continue;
      var o = orient(p.type, pl[2]);
      geo[p.id] = { o: o, x: pl[0], y: pl[1], set: {} };
      for (j = 0; j < o.cells.length; j++) geo[p.id].set[(pl[1] + o.cells[j][1]) * C.w + pl[0] + o.cells[j][0]] = true;
    }
    function touches(a, bId) {         // ¿comparten al menos un borde?
      var g = geo[a], gb = geo[bId];
      for (var q = 0; q < g.o.cells.length; q++) {
        var x = g.x + g.o.cells[q][0], y = g.y + g.o.cells[q][1];
        for (var d = 0; d < 4; d++) {
          var nx = x + DX[DIRS[d]], ny = y + DY[DIRS[d]];
          if (nx >= 0 && ny >= 0 && nx < C.w && ny < C.h && gb.set[ny * C.w + nx]) return true;
        }
      }
      return false;
    }

    // --- instrucciones
    for (i = 0; i < list.length; i++) {
      p = list[i];
      var g = geo[p.id];
      for (j = 0; j < p.rules.length; j++) {
        var r = p.rules[j], res = { piece: p.id, key: r.key, other: r.other, surprise: p.surprise, ok: false, why: '' };
        v.rules.push(res);
        if (!g) { res.why = 'sinPoner'; continue; }
        var q, x, y, d, ok;
        if (r.key === 'pared') {
          ok = false;
          for (q = 0; q < g.o.cells.length && !ok; q++)
            for (d = 0; d < 4; d++) if (C.isWall(g.x + g.o.cells[q][0], g.y + g.o.cells[q][1], DIRS[d])) { ok = true; break; }
          res.ok = ok; if (!ok) res.why = 'sinPared';
        } else if (r.key === 'respaldo') {
          ok = g.o.back.length > 0;
          for (q = 0; q < g.o.back.length; q++) if (!C.isWall(g.x + g.o.back[q][0], g.y + g.o.back[q][1], g.o.back[q][2])) ok = false;
          res.ok = ok; if (!ok) res.why = 'respaldoSuelto';
        } else if (r.key === 'ventana') {
          ok = false;
          for (q = 0; q < g.o.cells.length && !ok; q++)
            for (d = 0; d < 4; d++) if (C.isWindow(g.x + g.o.cells[q][0], g.y + g.o.cells[q][1], DIRS[d])) { ok = true; break; }
          res.ok = ok; if (!ok) res.why = 'sinVentana';
        } else if (r.key === 'junto') {
          if (!geo[r.other]) { res.why = 'faltaOtro'; continue; }
          res.ok = touches(p.id, r.other); if (!res.ok) res.why = 'separados';
        } else if (r.key === 'lejos') {
          if (!geo[r.other]) { res.why = 'faltaOtro'; continue; }
          res.ok = !touches(p.id, r.other); if (!res.ok) res.why = 'pegados';
        } else if (r.key === 'frente') {
          ok = g.o.front.length > 0;
          for (q = 0; q < g.o.front.length; q++) {
            x = g.x + g.o.front[q][0] + DX[g.o.front[q][2]]; y = g.y + g.o.front[q][1] + DY[g.o.front[q][2]];
            if (!C.isFloor(x, y)) { ok = false; res.why = 'frentePared'; }
            else if (occ[y * C.w + x]) { ok = false; if (!res.why) res.why = 'frenteTapado'; }
          }
          res.ok = ok;
        }
      }
    }

    // --- lucecitas
    for (i = 0; i < list.length; i++) {
      p = list[i];
      for (j = 0; j < p.nLeds; j++) {
        var led = { piece: p.id, i: j, kind: p.kinds[j], surprise: p.surprise, lit: false, why: '', cell: null, contact: null, dir: null };
        v.leds.push(led);
        var gg = geo[p.id];
        if (!gg) { led.why = 'sinPoner'; continue; }
        var L = gg.o.leds[j];
        led.cell = [gg.x + L[0], gg.y + L[1]]; led.dir = L[2];
        var kx = led.cell[0] + DX[L[2]], ky = led.cell[1] + DY[L[2]];
        if (!C.isFloor(kx, ky)) { led.why = 'fichaPared'; continue; }
        led.contact = [kx, ky];
        var kk = ky * C.w + kx;
        if (occ[kk]) { led.why = 'fichaTapada'; continue; }
        var which = cableAt[kk];
        if (which < 0) { led.why = 'sinCable'; continue; }
        if (C.kinds[which] !== led.kind) { led.why = 'otroCable'; continue; }
        led.lit = true;
      }
    }

    // --- farolitos de pared: prenden si su cable pasa por la celda de adelante
    (level.lights || []).forEach(function (l, li) {
      var wl = { piece: null, wall: li, i: 0, kind: l.kind || C.kinds[0], surprise: false, lit: false, why: '',
        cell: null, contact: [l.x, l.y], dir: l.dir };
      var which = cableAt[l.y * C.w + l.x];
      if (which < 0) wl.why = 'sinCable';
      else if (C.kinds[which] !== wl.kind) wl.why = 'otroCable';
      else wl.lit = true;
      v.leds.push(wl);
    });

    // --- "que se pueda pasar": todo el piso libre conectado (incluye la puerta)
    v.pasar = passable(C, occ);
    (level.levelRules || []).forEach(function (lr) {
      if (lr === 'pasar') v.levelRules.push({ key: 'pasar', ok: v.pasar });
    });

    // --- resumen
    v.allPlaced = true; v.surprisePlaced = false; v.baseOk = true; v.surpriseOk = true;
    for (i = 0; i < list.length; i++) {
      if (list[i].surprise) v.surprisePlaced = !!state.place[list[i].id];
      else if (!state.place[list[i].id]) v.allPlaced = false;
    }
    v.rules.forEach(function (r) { if (!r.ok) { if (r.surprise) v.surpriseOk = false; else v.baseOk = false; } });
    v.leds.forEach(function (l) { if (!l.lit) { if (l.surprise) v.surpriseOk = false; else v.baseOk = false; } });
    v.levelRules.forEach(function (r) { if (!r.ok) v.baseOk = false; });
    v.won = v.allPlaced && v.baseOk && v.cableValid;
    v.wonSurprise = v.won && !!level.surprise && v.surprisePlaced && v.surpriseOk;
    return v;
  }

  function passable(C, occ) {
    var first = -1, total = 0, i;
    for (i = 0; i < C.n; i++) if (C.floor[i] && !occ[i]) { total++; if (first < 0) first = i; }
    if (total === 0) return false;
    if (C.door >= 0) first = C.door;
    var seen = new Uint8Array(C.n), stack = [first], count = 0;
    seen[first] = 1;
    while (stack.length) {
      var cur = stack.pop(); count++;
      var cx = cur % C.w, cy = (cur - cx) / C.w;
      for (var d = 0; d < 4; d++) {
        var nx = cx + DX[DIRS[d]], ny = cy + DY[DIRS[d]];
        if (nx < 0 || ny < 0 || nx >= C.w || ny >= C.h) continue;
        var nk = ny * C.w + nx;
        if (!C.floor[nk] || occ[nk] || seen[nk]) continue;
        seen[nk] = 1; stack.push(nk);
      }
    }
    return count === total;
  }

  /* Estrellas de un estado (0 a 3). `v` es opcional (resultado de validate). */
  function stars(level, state, v) {
    v = v || validate(level, state);
    if (!v.won) return 0;
    if (!v.wonSurprise) return 1;
    if (!(level.batteries || []).length) return v.pasar ? 3 : 2;
    if (level.record == null) return 2;
    return v.cableTotal <= level.record + (level.tol || 0) ? 3 : 2;
  }

  var api = {
    DIRS: DIRS, DX: DX, DY: DY, PIECES: PIECES,
    rotDir: rotDir, orient: orient, compile: compile, pieceList: pieceList, pieceInfo: pieceInfo,
    normRule: normRule, absCells: absCells, occupancy: occupancy, canPlace: canPlace,
    cloneState: cloneState, emptyState: emptyState, sanitizeState: sanitizeState,
    placePiece: placePiece, removePiece: removePiece,
    cableFreeMap: cableFreeMap, cableRoute: cableRoute,
    validate: validate, passable: passable, stars: stars
  };
  root.CDLCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

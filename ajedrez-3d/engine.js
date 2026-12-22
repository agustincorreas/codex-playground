/* Motor de ajedrez: reglas completas + búsqueda para la máquina.
   Se carga en la página (window.Chess) y también como Web Worker (new Worker('engine.js')).
   Piezas: 1 peón, 2 caballo, 3 alfil, 4 torre, 5 dama, 6 rey. Positivo = blancas, negativo = negras.
   Casilla = fila*8 + columna, con a1 = 0 y h8 = 63. */
(function (root) {
  'use strict';

  var VAL = [0, 100, 320, 330, 500, 900, 20000];
  var MATE = 100000;

  // Tablas pieza-casilla, escritas como se ve el tablero desde las blancas (primera fila = fila 8).
  var PST = [null,
    [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
     0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
     -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
     -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
     -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
     0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
     -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  ];
  var KING_END = [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
     -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50];

  var KN = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  var KG = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  var DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]];
  var ORTH = [[1,0],[-1,0],[0,1],[0,-1]];

  var CMASK = new Int8Array(64).fill(15);
  CMASK[0] = 15 & ~2; CMASK[7] = 15 & ~1; CMASK[4] = 15 & ~3;
  CMASK[56] = 15 & ~8; CMASK[63] = 15 & ~4; CMASK[60] = 15 & ~12;

  function newState() {
    var b = new Int8Array(64), back = [4, 2, 3, 5, 6, 3, 2, 4];
    for (var f = 0; f < 8; f++) {
      b[f] = back[f]; b[8 + f] = 1; b[48 + f] = -1; b[56 + f] = -back[f];
    }
    return { b: b, turn: 1, castle: 15, ep: -1, half: 0, full: 1 };
  }

  function cloneState(s) {
    return { b: Int8Array.from(s.b), turn: s.turn, castle: s.castle, ep: s.ep, half: s.half, full: s.full };
  }

  function attacked(b, sq, by) {
    var r = sq >> 3, f = sq & 7, i, d, rr, ff, p;
    var pr = r - by;
    if (pr >= 0 && pr < 8) {
      if (f > 0 && b[pr * 8 + f - 1] === by) return true;
      if (f < 7 && b[pr * 8 + f + 1] === by) return true;
    }
    for (i = 0; i < 8; i++) {
      rr = r + KN[i][0]; ff = f + KN[i][1];
      if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === 2 * by) return true;
      rr = r + KG[i][0]; ff = f + KG[i][1];
      if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === 6 * by) return true;
    }
    for (i = 0; i < 4; i++) {
      d = DIAG[i]; rr = r + d[0]; ff = f + d[1];
      while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
        p = b[rr * 8 + ff];
        if (p !== 0) { if (p === 3 * by || p === 5 * by) return true; break; }
        rr += d[0]; ff += d[1];
      }
      d = ORTH[i]; rr = r + d[0]; ff = f + d[1];
      while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
        p = b[rr * 8 + ff];
        if (p !== 0) { if (p === 4 * by || p === 5 * by) return true; break; }
        rr += d[0]; ff += d[1];
      }
    }
    return false;
  }

  function kingSq(b, color) {
    for (var i = 0; i < 64; i++) if (b[i] === 6 * color) return i;
    return -1;
  }

  function inCheck(st, color) {
    var k = kingSq(st.b, color);
    return k >= 0 && attacked(st.b, k, -color);
  }

  // Jugadas pseudo-legales (pueden dejar al rey propio en jaque).
  function gen(st, capsOnly) {
    var b = st.b, us = st.turn, mv = [], sq, p, t, r, f, i, d, rr, ff, to, q;
    function push(from, to, p, cap, promo, flag) {
      mv.push({ from: from, to: to, p: p, cap: cap, promo: promo, flag: flag });
    }
    function pawnTo(from, to, p, cap, flag) {
      var tr = to >> 3;
      if (tr === 7 || tr === 0) { for (var k = 5; k >= 2; k--) push(from, to, p, cap, k, flag); }
      else push(from, to, p, cap, 0, flag);
    }
    for (sq = 0; sq < 64; sq++) {
      p = b[sq];
      if (p * us <= 0) continue;
      t = p * us; r = sq >> 3; f = sq & 7;
      if (t === 1) {
        to = sq + 8 * us;
        if (b[to] === 0) {
          var promoRank = (to >> 3) === 7 || (to >> 3) === 0;
          if (!capsOnly || promoRank) pawnTo(sq, to, p, 0, 0);
          if (!capsOnly && r === (us === 1 ? 1 : 6) && b[to + 8 * us] === 0) push(sq, to + 8 * us, p, 0, 0, 4);
        }
        for (i = -1; i <= 1; i += 2) {
          ff = f + i;
          if (ff < 0 || ff > 7) continue;
          to = (r + us) * 8 + ff;
          if (b[to] * us < 0) pawnTo(sq, to, p, b[to], 0);
          else if (to === st.ep) push(sq, to, p, -us, 0, 1);
        }
      } else if (t === 2 || t === 6) {
        var steps = t === 2 ? KN : KG;
        for (i = 0; i < 8; i++) {
          rr = r + steps[i][0]; ff = f + steps[i][1];
          if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue;
          to = rr * 8 + ff; q = b[to];
          if (q * us > 0) continue;
          if (q !== 0 || !capsOnly) push(sq, to, p, q, 0, 0);
        }
      } else {
        for (i = 0; i < 4; i++) {
          for (var pass = 0; pass < 2; pass++) {
            if (pass === 0 && t === 4) continue;
            if (pass === 1 && t === 3) continue;
            d = pass === 0 ? DIAG[i] : ORTH[i];
            rr = r + d[0]; ff = f + d[1];
            while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
              to = rr * 8 + ff; q = b[to];
              if (q === 0) { if (!capsOnly) push(sq, to, p, 0, 0, 0); }
              else { if (q * us < 0) push(sq, to, p, q, 0, 0); break; }
              rr += d[0]; ff += d[1];
            }
          }
        }
      }
    }
    if (!capsOnly) {
      var k0 = us === 1 ? 4 : 60, kBit = us === 1 ? 1 : 4, qBit = us === 1 ? 2 : 8;
      if (b[k0] === 6 * us) {
        if ((st.castle & kBit) && b[k0 + 1] === 0 && b[k0 + 2] === 0 && b[k0 + 3] === 4 * us &&
            !attacked(b, k0, -us) && !attacked(b, k0 + 1, -us) && !attacked(b, k0 + 2, -us)) push(k0, k0 + 2, 6 * us, 0, 0, 2);
        if ((st.castle & qBit) && b[k0 - 1] === 0 && b[k0 - 2] === 0 && b[k0 - 3] === 0 && b[k0 - 4] === 4 * us &&
            !attacked(b, k0, -us) && !attacked(b, k0 - 1, -us) && !attacked(b, k0 - 2, -us)) push(k0, k0 - 2, 6 * us, 0, 0, 3);
      }
    }
    return mv;
  }

  function make(st, m) {
    var b = st.b, us = st.turn, u = { castle: st.castle, ep: st.ep, half: st.half };
    b[m.from] = 0;
    b[m.to] = m.promo ? m.promo * us : m.p;
    if (m.flag === 1) b[m.to - 8 * us] = 0;
    else if (m.flag === 2) { b[m.to + 1] = 0; b[m.to - 1] = 4 * us; }
    else if (m.flag === 3) { b[m.to - 2] = 0; b[m.to + 1] = 4 * us; }
    st.ep = m.flag === 4 ? m.from + 8 * us : -1;
    st.castle &= CMASK[m.from] & CMASK[m.to];
    st.half = (m.p === us || m.cap) ? 0 : st.half + 1;
    if (us === -1) st.full++;
    st.turn = -us;
    return u;
  }

  function unmake(st, m, u) {
    var b = st.b;
    st.turn = -st.turn;
    var us = st.turn;
    b[m.from] = m.p;
    if (m.flag === 1) { b[m.to] = 0; b[m.to - 8 * us] = -us; }
    else b[m.to] = m.cap;
    if (m.flag === 2) { b[m.to - 1] = 0; b[m.to + 1] = 4 * us; }
    else if (m.flag === 3) { b[m.to + 1] = 0; b[m.to - 2] = 4 * us; }
    st.castle = u.castle; st.ep = u.ep; st.half = u.half;
    if (us === -1) st.full--;
  }

  function legal(st) {
    var out = [], mv = gen(st, false), us = st.turn;
    for (var i = 0; i < mv.length; i++) {
      var u = make(st, mv[i]);
      if (!inCheck(st, us)) out.push(mv[i]);
      unmake(st, mv[i], u);
    }
    return out;
  }

  function key(st) {
    return Array.prototype.join.call(st.b, ',') + '|' + st.turn + '|' + st.castle + '|' + st.ep;
  }

  // Tablas por material insuficiente: solo reyes, o reyes con una única pieza menor.
  function insufficient(st) {
    var minors = 0;
    for (var i = 0; i < 64; i++) {
      var t = Math.abs(st.b[i]);
      if (t === 1 || t === 4 || t === 5) return false;
      if (t === 2 || t === 3) minors++;
    }
    return minors <= 1;
  }

  function evaluate(st) {
    var b = st.b, score = 0, npm = 0, wk = 0, bk = 0, mat = 0, i, p, t;
    for (i = 0; i < 64; i++) {
      p = b[i]; if (p === 0) continue;
      t = p > 0 ? p : -p;
      if (t === 6) { if (p > 0) wk = i; else bk = i; continue; }
      if (t > 1) npm += VAL[t];
      var v = VAL[t] + PST[t][p > 0 ? (7 - (i >> 3)) * 8 + (i & 7) : i];
      score += p > 0 ? v : -v;
      mat += p > 0 ? VAL[t] : -VAL[t];
    }
    var end = npm <= 2600;
    var kt = end ? KING_END : PST[6];
    score += kt[(7 - (wk >> 3)) * 8 + (wk & 7)] - kt[bk];
    if (end && Math.abs(mat) > 400) {
      // Empujar al rey débil al borde y acercar el rey fuerte para poder dar mate.
      var lose = mat > 0 ? bk : wk;
      var lr = lose >> 3, lf = lose & 7;
      var edge = Math.max(Math.abs(lr - 3.5), Math.abs(lf - 3.5));
      var dist = Math.abs((wk >> 3) - (bk >> 3)) + Math.abs((wk & 7) - (bk & 7));
      var bonus = edge * 14 + (14 - dist) * 5;
      score += mat > 0 ? bonus : -bonus;
    }
    return score * st.turn;
  }

  function order(mv, first) {
    for (var i = 0; i < mv.length; i++) {
      var m = mv[i], s = 0;
      if (m.cap) s = 10000 + 10 * VAL[Math.abs(m.cap)] - VAL[Math.abs(m.p)];
      if (m.promo) s += 9000 + m.promo;
      if (first && m.from === first.from && m.to === first.to && m.promo === first.promo) s = 1e6;
      m.s = s;
    }
    mv.sort(function (a, c) { return c.s - a.s; });
  }

  var nodes = 0, deadline = 0, stop = false;

  function quiesce(st, alpha, beta, qd) {
    var stand = evaluate(st);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (qd <= 0) return alpha;
    var mv = gen(st, true), us = st.turn;
    order(mv);
    for (var i = 0; i < mv.length; i++) {
      var u = make(st, mv[i]);
      if (inCheck(st, us)) { unmake(st, mv[i], u); continue; }
      var sc = -quiesce(st, -beta, -alpha, qd - 1);
      unmake(st, mv[i], u);
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  function negamax(st, depth, alpha, beta, ply) {
    if (((++nodes) & 2047) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    if (st.half >= 100) return 0;
    var us = st.turn, chk = inCheck(st, us);
    if (chk && ply < 10) depth++;
    if (depth <= 0) return quiesce(st, alpha, beta, 6);
    var mv = gen(st, false), any = false;
    order(mv);
    for (var i = 0; i < mv.length; i++) {
      var u = make(st, mv[i]);
      if (inCheck(st, us)) { unmake(st, mv[i], u); continue; }
      any = true;
      var sc = -negamax(st, depth - 1, -beta, -alpha, ply + 1);
      unmake(st, mv[i], u);
      if (stop) return 0;
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    if (!any) return chk ? -MATE + ply : 0;
    return alpha;
  }

  // Niveles: 1 Recluta (poco profundo y con errores), 2 Veterano, 3 General.
  var LEVELS = [null, { depth: 2, ms: 600, noise: 110 }, { depth: 3, ms: 1500, noise: 12 }, { depth: 6, ms: 2600, noise: 0 }];

  function search(st0, level) {
    var cfg = LEVELS[level] || LEVELS[2];
    var st = cloneState(st0);
    var moves = legal(st);
    if (!moves.length) return null;
    nodes = 0; stop = false; deadline = Date.now() + cfg.ms;
    var best = moves[Math.floor(Math.random() * moves.length)];
    for (var d = 1; d <= cfg.depth; d++) {
      order(moves, best);
      var alpha = -Infinity, cur = null, full = cfg.noise > 0;
      for (var i = 0; i < moves.length; i++) {
        var u = make(st, moves[i]);
        var sc = -negamax(st, d - 1, -MATE * 2, full ? MATE * 2 : -alpha, 1);
        unmake(st, moves[i], u);
        if (stop) break;
        if (full && Math.abs(sc) < MATE / 2) sc += (Math.random() - 0.5) * 2 * cfg.noise;
        if (sc > alpha) { alpha = sc; cur = moves[i]; }
      }
      if (stop) break;
      if (cur) best = cur;
      if (alpha > MATE / 2) break;
    }
    return { from: best.from, to: best.to, promo: best.promo };
  }

  var api = {
    newState: newState, cloneState: cloneState, legal: legal, make: make, unmake: unmake,
    inCheck: inCheck, kingSq: kingSq, key: key, insufficient: insufficient, search: search
  };

  if (typeof document === 'undefined' && typeof root.postMessage === 'function') {
    root.onmessage = function (e) {
      var d = e.data, s = d.st;
      s.b = Int8Array.from(s.b);
      root.postMessage({ id: d.id, move: search(s, d.level) });
    };
  } else {
    root.Chess = api;
  }
})(typeof self !== 'undefined' ? self : this);

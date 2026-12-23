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

  // Hash Zobrist de 64 bits (dos enteros de 32), con semilla fija.
  var seed = 20260718;
  function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; }
  function zt(n) { var a = new Int32Array(n); for (var i = 0; i < n; i++) a[i] = rnd(); return a; }
  var ZL = zt(13 * 64), ZH = zt(13 * 64), CL = zt(16), CH = zt(16), EL = zt(65), EH = zt(65), TL = rnd(), TH = rnd();

  // Recalcula lo derivado del tablero (hash y casilla de cada rey).
  function prep(s) {
    var lo = 0, hi = 0;
    s.wk = s.bk = -1;
    for (var i = 0; i < 64; i++) {
      var p = s.b[i];
      if (!p) continue;
      lo ^= ZL[(p + 6) * 64 + i]; hi ^= ZH[(p + 6) * 64 + i];
      if (p === 6) s.wk = i; else if (p === -6) s.bk = i;
    }
    if (s.turn === -1) { lo ^= TL; hi ^= TH; }
    s.lo = lo ^ CL[s.castle] ^ EL[s.ep + 1]; s.hi = hi ^ CH[s.castle] ^ EH[s.ep + 1];
    return s;
  }

  function newState() {
    var b = new Int8Array(64), back = [4, 2, 3, 5, 6, 3, 2, 4];
    for (var f = 0; f < 8; f++) {
      b[f] = back[f]; b[8 + f] = 1; b[48 + f] = -1; b[56 + f] = -back[f];
    }
    return prep({ b: b, turn: 1, castle: 15, ep: -1, half: 0, full: 1 });
  }

  function cloneState(s) {
    return prep({ b: Int8Array.from(s.b), turn: s.turn, castle: s.castle, ep: s.ep, half: s.half, full: s.full });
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
    var k = color === 1 ? st.wk : st.bk;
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
    var b = st.b, us = st.turn, lo = st.lo, hi = st.hi, k, pl = m.promo ? m.promo * us : m.p;
    var u = { castle: st.castle, ep: st.ep, half: st.half, lo: lo, hi: hi };
    function x(p, sq) { k = (p + 6) * 64 + sq; lo ^= ZL[k]; hi ^= ZH[k]; }
    b[m.from] = 0; x(m.p, m.from);
    if (m.cap && m.flag !== 1) x(m.cap, m.to);
    b[m.to] = pl; x(pl, m.to);
    if (m.flag === 1) { b[m.to - 8 * us] = 0; x(-us, m.to - 8 * us); }
    else if (m.flag === 2) { b[m.to + 1] = 0; b[m.to - 1] = 4 * us; x(4 * us, m.to + 1); x(4 * us, m.to - 1); }
    else if (m.flag === 3) { b[m.to - 2] = 0; b[m.to + 1] = 4 * us; x(4 * us, m.to - 2); x(4 * us, m.to + 1); }
    if (m.p === 6) st.wk = m.to; else if (m.p === -6) st.bk = m.to;
    st.ep = m.flag === 4 ? m.from + 8 * us : -1;
    st.castle &= CMASK[m.from] & CMASK[m.to];
    lo ^= CL[u.castle] ^ CL[st.castle] ^ EL[u.ep + 1] ^ EL[st.ep + 1] ^ TL;
    hi ^= CH[u.castle] ^ CH[st.castle] ^ EH[u.ep + 1] ^ EH[st.ep + 1] ^ TH;
    st.lo = lo; st.hi = hi;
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
    if (m.p === 6) st.wk = m.from; else if (m.p === -6) st.bk = m.from;
    st.castle = u.castle; st.ep = u.ep; st.half = u.half; st.lo = u.lo; st.hi = u.hi;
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

  // Dos posiciones son iguales si además tienen las mismas jugadas: el peón al paso solo
  // cuenta cuando de verdad se puede capturar.
  function key(st) {
    var ep = st.ep >= 0 && legal(st).some(function (m) { return m.flag === 1; }) ? st.ep : -1;
    return Array.prototype.join.call(st.b, ',') + '|' + st.turn + '|' + st.castle + '|' + ep;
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

  var PASS = [0, 8, 12, 22, 40, 70, 115, 0];
  var wp = new Int8Array(10), bpw = new Int8Array(10), wMin = new Int8Array(10), bMax = new Int8Array(10);

  function evaluate(st) {
    var b = st.b, score = 0, npm = 0, mat = 0, wB = 0, bB = 0, i, p, t, f, r;
    wp.fill(0); bpw.fill(0); wMin.fill(8); bMax.fill(-1);
    for (i = 8; i < 56; i++) {
      p = b[i]; f = (i & 7) + 1; r = i >> 3;
      if (p === 1) { wp[f]++; if (r < wMin[f]) wMin[f] = r; }
      else if (p === -1) { bpw[f]++; if (r > bMax[f]) bMax[f] = r; }
    }
    for (i = 0; i < 64; i++) {
      p = b[i]; if (p === 0) continue;
      t = p > 0 ? p : -p;
      if (t === 6) continue;
      f = (i & 7) + 1; r = i >> 3;
      if (t > 1) npm += VAL[t];
      var v = VAL[t] + PST[t][p > 0 ? (7 - r) * 8 + f - 1 : i];
      if (t === 3) { if (p > 0) wB++; else bB++; }
      else if (t === 4) {
        var own = p > 0 ? wp : bpw, opp = p > 0 ? bpw : wp;
        if (!own[f]) v += opp[f] ? 10 : 22;
      }
      score += p > 0 ? v : -v;
      mat += p > 0 ? VAL[t] : -VAL[t];
    }
    var mg = Math.min(1, npm / 6400), eg = 1 - mg;
    for (i = 8; i < 56; i++) {
      p = b[i]; if (p !== 1 && p !== -1) continue;
      f = (i & 7) + 1; r = i >> 3;
      var s = 0, mine = p > 0 ? wp : bpw;
      if (mine[f] > 1) s -= 9;
      if (!mine[f - 1] && !mine[f + 1]) s -= 13;
      var passed = true;
      for (var k = f - 1; k <= f + 1; k++) {
        if (p > 0) { for (var q = (r + 1) * 8 + k - 1; q < 56 && k > 0 && k < 9; q += 8) if (b[q] === -1) { passed = false; break; } }
        else for (var q2 = (r - 1) * 8 + k - 1; q2 >= 8 && k > 0 && k < 9; q2 -= 8) if (b[q2] === 1) { passed = false; break; }
        if (!passed) break;
      }
      if (passed) s += PASS[p > 0 ? r : 7 - r] * (0.5 + eg * 0.8);
      score += p > 0 ? s : -s;
    }
    if (wB > 1) score += 32;
    if (bB > 1) score -= 32;
    var wk = st.wk, bk = st.bk, wi = (7 - (wk >> 3)) * 8 + (wk & 7);
    score += mg * (PST[6][wi] - PST[6][bk]) + eg * (KING_END[wi] - KING_END[bk]);
    if (mg > 0.3) {
      // Escudo de peones delante del rey.
      for (i = -1; i <= 1; i++) {
        f = (wk & 7) + i;
        if (f >= 0 && f < 8 && (wk >> 3) < 2) score += mg * (b[wk + 8 + i] === 1 ? 12 : b[wk + 16 + i] === 1 ? 6 : -10);
        f = (bk & 7) + i;
        if (f >= 0 && f < 8 && (bk >> 3) > 5) score -= mg * (b[bk - 8 + i] === -1 ? 12 : b[bk - 16 + i] === -1 ? 6 : -10);
      }
    }
    if (npm <= 2600 && Math.abs(mat) > 400) {
      // Empujar al rey débil al borde y acercar el rey fuerte para poder dar mate.
      var lose = mat > 0 ? bk : wk;
      var edge = Math.max(Math.abs((lose >> 3) - 3.5), Math.abs((lose & 7) - 3.5));
      var dist = Math.abs((wk >> 3) - (bk >> 3)) + Math.abs((wk & 7) - (bk & 7));
      var bonus = edge * 14 + (14 - dist) * 5;
      score += mat > 0 ? bonus : -bonus;
    }
    return Math.round(score) * st.turn + 8;
  }

  // ---------- Búsqueda ----------
  var TT = 1 << 18, ttLo = new Int32Array(TT), ttHi = new Int32Array(TT), ttMv = new Int32Array(TT),
    ttSc = new Int32Array(TT), ttDp = new Int8Array(TT), ttFl = new Int8Array(TT);
  var killers = new Int32Array(256), histo = new Int32Array(13 * 64);
  var pathLo = [], pathHi = [];
  var nodes = 0, deadline = 0, stop = false;
  function code(m) { return m.from | (m.to << 6) | (m.promo << 12); }

  function order(mv, first, ply) {
    for (var i = 0; i < mv.length; i++) {
      var m = mv[i], c = code(m), s;
      if (c === first) s = 1e9;
      else if (m.cap) s = 1e7 + 10 * VAL[Math.abs(m.cap)] - VAL[Math.abs(m.p)] / 10 + m.promo * 100;
      else if (m.promo) s = 9e6 + m.promo;
      else if (ply >= 0 && c === killers[ply * 2]) s = 8e6;
      else if (ply >= 0 && c === killers[ply * 2 + 1]) s = 7e6;
      else s = histo[(m.p + 6) * 64 + m.to];
      m.s = s;
    }
    mv.sort(function (a, c) { return c.s - a.s; });
  }

  function tick() { if (((++nodes) & 1023) === 0 && Date.now() > deadline) stop = true; }

  function quiesce(st, alpha, beta, qd) {
    tick(); if (stop) return 0;
    var stand = evaluate(st);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd <= 0) return alpha;
    var mv = gen(st, true), us = st.turn;
    order(mv, -1, -1);
    for (var i = 0; i < mv.length; i++) {
      var m = mv[i];
      if (!m.promo && stand + VAL[Math.abs(m.cap)] + 180 < alpha) continue;
      var u = make(st, m);
      if (inCheck(st, us)) { unmake(st, m, u); continue; }
      var sc = -quiesce(st, -beta, -alpha, qd - 1);
      unmake(st, m, u);
      if (stop) return 0;
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  function repeated(st) {
    for (var i = pathLo.length - 2, n = st.half; i >= 0 && n > 0; i--, n--) if (pathLo[i] === st.lo && pathHi[i] === st.hi) return true;
    return false;
  }

  function hasPieces(st) {
    for (var i = 0; i < 64; i++) { var p = st.b[i] * st.turn; if (p > 1 && p < 6) return true; }
    return false;
  }

  function negamax(st, depth, alpha, beta, ply, nullOk) {
    tick(); if (stop) return 0;
    if (st.half >= 100 || repeated(st) || insufficient(st)) return 0;
    var us = st.turn, chk = inCheck(st, us);
    if (chk && ply < 40) depth++;
    if (depth <= 0) return quiesce(st, alpha, beta, 8);
    if (ply > 90) return evaluate(st);
    var slot = st.lo & (TT - 1), ttm = -1, sc, i, u, m;
    if (ttFl[slot] && ttLo[slot] === st.lo && ttHi[slot] === st.hi) {
      ttm = ttMv[slot];
      if (ttDp[slot] >= depth) {
        sc = ttSc[slot];
        if (sc > MATE - 200) sc -= ply; else if (sc < -MATE + 200) sc += ply;
        if (ttFl[slot] === 1 || (ttFl[slot] === 2 && sc >= beta) || (ttFl[slot] === 3 && sc <= alpha)) return sc;
      }
    }
    if (nullOk && !chk && depth >= 3 && Math.abs(beta) < MATE / 2 && hasPieces(st) && evaluate(st) >= beta) {
      var ep = st.ep, lo = st.lo, hi = st.hi, hf = st.half;
      st.lo ^= TL ^ EL[ep + 1] ^ EL[0]; st.hi ^= TH ^ EH[ep + 1] ^ EH[0]; st.ep = -1; st.turn = -us; st.half = 0;
      pathLo.push(st.lo); pathHi.push(st.hi);
      sc = -negamax(st, depth - 3, -beta, -beta + 1, ply + 1, false);
      pathLo.pop(); pathHi.pop();
      st.turn = us; st.ep = ep; st.lo = lo; st.hi = hi; st.half = hf;
      if (stop) return 0;
      if (sc >= beta) return beta;
    }
    var mv = gen(st, false), n = 0, best = -Infinity, bm = 0, a0 = alpha;
    order(mv, ttm, ply);
    for (i = 0; i < mv.length; i++) {
      m = mv[i]; u = make(st, m);
      if (inCheck(st, us)) { unmake(st, m, u); continue; }
      n++;
      pathLo.push(st.lo); pathHi.push(st.hi);
      var quiet = !m.cap && !m.promo;
      if (n === 1) sc = -negamax(st, depth - 1, -beta, -alpha, ply + 1, true);
      else {
        var red = quiet && !chk && depth >= 3 && n > 4 ? (n > 14 ? 2 : 1) : 0;
        sc = -negamax(st, depth - 1 - red, -alpha - 1, -alpha, ply + 1, true);
        if (sc > alpha && (red || sc < beta)) sc = -negamax(st, depth - 1, -beta, -alpha, ply + 1, true);
      }
      pathLo.pop(); pathHi.pop();
      unmake(st, m, u);
      if (stop) return 0;
      if (sc > best) { best = sc; bm = code(m); }
      if (sc > alpha) alpha = sc;
      if (alpha >= beta) {
        if (quiet) {
          if (killers[ply * 2] !== bm) { killers[ply * 2 + 1] = killers[ply * 2]; killers[ply * 2] = bm; }
          histo[(m.p + 6) * 64 + m.to] = Math.min(6e6, histo[(m.p + 6) * 64 + m.to] + depth * depth);
        }
        break;
      }
    }
    if (!n) return chk ? -MATE + ply : 0;
    var store = best;
    if (store > MATE - 200) store += ply; else if (store < -MATE + 200) store -= ply;
    ttLo[slot] = st.lo; ttHi[slot] = st.hi; ttMv[slot] = bm; ttSc[slot] = store; ttDp[slot] = depth;
    ttFl[slot] = best >= beta ? 2 : best <= a0 ? 3 : 1;
    return best;
  }

  // Aperturas clásicas, para que las partidas no empiecen siempre igual.
  var BOOK = [
    'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6',
    'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5', 'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4',
    'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6', 'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g7g6 b1c3 f8g7',
    'e2e4 c7c5 g1f3 e7e6 d2d4 c5d4 f3d4 b8c6 b1c3 d8c7', 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 e4e5 f6d7',
    'e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6', 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6',
    'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c7c6', 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8',
    'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5', 'd2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6',
    'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8', 'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8 f1d3 d7d5',
    'd2d4 g8f6 c2c4 e7e6 g1f3 b7b6 g2g3 c8b7 f1g2 f8e7', 'c2c4 e7e5 b1c3 g8f6 g1f3 b8c6 g2g3 d7d5 c4d5 f6d5',
    'g1f3 d7d5 g2g3 g8f6 f1g2 c7c6 e1g1 c8g4 d2d3 b8d7'
  ];
  function sqN(s) { return s.charCodeAt(0) - 97 + (s.charCodeAt(1) - 49) * 8; }
  function book(line) {
    var opts = [];
    BOOK.forEach(function (l) {
      if (l.length > line.length && l.indexOf(line) === 0) { var m = l.slice(line.length).trim().split(' ')[0]; opts.push(m); }
    });
    if (!opts.length) return null;
    var c = opts[Math.floor(Math.random() * opts.length)];
    return { from: sqN(c), to: sqN(c.slice(2)), promo: 0, score: 0, depth: 0 };
  }

  // Niveles: 1 Recluta (poco profundo y con errores), 2 Veterano, 3 General, 4 Leyenda.
  var LEVELS = [null, { depth: 1, ms: 500, noise: 120 }, { depth: 3, ms: 900, noise: 40 }, { depth: 5, ms: 1500, noise: 6 }, { depth: 40, ms: 3500, noise: 0 }];

  // o: { line: 'e2e4 e7e5', past: [[lo, hi], ...], ms: límite opcional }
  function search(st0, level, o) {
    o = o || {};
    var cfg = LEVELS[level] || LEVELS[2], st = cloneState(st0), moves = legal(st), i;
    if (!moves.length) return null;
    if (level > 1 && o.line != null) {
      var bk = book(o.line);
      if (bk && moves.some(function (m) { return m.from === bk.from && m.to === bk.to; })) return bk;
    }
    nodes = 0; stop = false; deadline = Date.now() + Math.min(cfg.ms, o.ms || 1e9);
    killers.fill(0); for (i = 0; i < histo.length; i++) histo[i] >>= 3;
    pathLo = []; pathHi = [];
    (o.past || [[st.lo, st.hi]]).forEach(function (h) { pathLo.push(h[0]); pathHi.push(h[1]); });
    var best = moves[Math.floor(Math.random() * moves.length)], bestSc = 0, done = 0, noisy = cfg.noise > 0;
    order(moves, -1, 0);
    for (var d = 1; d <= cfg.depth; d++) {
      var alpha = -MATE * 2, cur = null;
      for (i = 0; i < moves.length; i++) {
        var u = make(st, moves[i]), sc;
        pathLo.push(st.lo); pathHi.push(st.hi);
        if (noisy || i === 0) sc = -negamax(st, d - 1, -MATE * 2, noisy ? MATE * 2 : -alpha, 1, true);
        else {
          sc = -negamax(st, d - 1, -alpha - 1, -alpha, 1, true);
          if (!stop && sc > alpha) sc = -negamax(st, d - 1, -MATE * 2, -alpha, 1, true);
        }
        pathLo.pop(); pathHi.pop();
        unmake(st, moves[i], u);
        if (stop) break;
        if (noisy && Math.abs(sc) < MATE / 2) sc += (Math.random() - 0.5) * 2 * cfg.noise;
        if (sc > alpha) { alpha = sc; cur = moves[i]; }
      }
      // Una iteración cortada sirve igual si ya encontró algo mejor que la jugada principal.
      if (cur && (!stop || !noisy)) { best = cur; bestSc = alpha; }
      if (stop) break;
      done = d;
      moves.splice(moves.indexOf(best), 1); moves.unshift(best);
      if (Math.abs(alpha) > MATE / 2 || moves.length === 1) break;
    }
    return { from: best.from, to: best.to, promo: best.promo, score: Math.round(bestSc), depth: done, nodes: nodes };
  }

  var api = {
    newState: newState, cloneState: cloneState, prep: prep, legal: legal, make: make, unmake: unmake,
    inCheck: inCheck, kingSq: kingSq, key: key, insufficient: insufficient, search: search
  };

  if (typeof document === 'undefined' && typeof root.postMessage === 'function') {
    root.onmessage = function (e) {
      var d = e.data, s = d.st;
      s.b = Int8Array.from(s.b);
      root.postMessage({ id: d.id, move: search(s, d.level, d.opt) });
    };
  } else {
    root.Chess = api;
  }
})(typeof self !== 'undefined' ? self : this);

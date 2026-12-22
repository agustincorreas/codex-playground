/* Imperios en jaque: escena 3D, interacción y flujo de la partida.
   Depende de THREE (r128), Chess (engine.js) y Armies (armies.js). */
(function () {
  'use strict';
  var T = THREE;
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function $(id) { return document.getElementById(id); }

  var TYPE = ['', 'peón', 'caballo', 'alfil', 'torre', 'dama', 'rey'];
  var LET = ['', '', 'C', 'A', 'T', 'D', 'R'];
  var GLY = ['', '\u265F', '\u265E', '\u265D', '\u265C', '\u265B', '\u265A'];
  var LEVEL = ['', 'Recluta', 'Veterano', 'General'];
  var SAVE_KEY = 'imperios-en-jaque-v1';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Estado ----------
  var cfg = { mode: '1p', human: 1, level: 2, armyW: 'roma', armyB: 'japon', symbols: true };
  var draft = Object.assign({}, cfg);          // lo que se está eligiendo en el menú
  var st = Chess.newState(), hist = [], legalNow = Chess.legal(st);
  var selected = -1, busy = false, over = null, thinking = false, started = false, menuOpen = true;
  var reqId = 0, worker = null, workerDead = false, jobs = {};

  // ---------- Escena ----------
  var canvas = $('scene'), renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (err) {
    $('status-main').textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL).';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(38, 1, 1, 120);
  scene.add(new T.HemisphereLight(0xfff3dc, 0x1a2a2c, 0.72));
  var sun = new T.DirectionalLight(0xfff0d6, 0.95);
  sun.position.set(5, 11, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -8; sun.shadow.camera.right = 8; sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 30; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  var rim = new T.DirectionalLight(0x9fd0d8, 0.3); rim.position.set(-6, 5, -7); scene.add(rim);

  var FLOOR = -0.26;
  (function buildBoard() {
    var g = new T.Group(), light = new T.MeshStandardMaterial({ color: lin(0xe8dcc0), roughness: 0.55 }), dark = new T.MeshStandardMaterial({ color: lin(0x2f5a55), roughness: 0.5 });
    var tile = new T.BoxGeometry(1, 0.1, 1);
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var m = new T.Mesh(tile, (r + f) % 2 ? light : dark);
      m.position.set(f - 3.5, -0.05, 3.5 - r); m.receiveShadow = true; g.add(m);
    }
    var frame = new T.Mesh(new T.BoxGeometry(9.1, 0.24, 9.1), new T.MeshStandardMaterial({ color: lin(0x33211a), roughness: 0.6 }));
    frame.position.y = -0.14; frame.receiveShadow = true; frame.castShadow = true; g.add(frame);
    var inlay = new T.Mesh(new T.BoxGeometry(8.14, 0.02, 8.14), new T.MeshStandardMaterial({ color: lin(0xcfa64c), roughness: 0.35, metalness: 0.4 }));
    inlay.position.y = -0.028; g.add(inlay);
    var lg = new T.PlaneGeometry(0.34, 0.34);
    function label(ch, x, z, flip) {
      var c = document.createElement('canvas'); c.width = c.height = 64;
      var x2 = c.getContext('2d'); x2.fillStyle = '#cfa64c'; x2.font = '44px Georgia, serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle';
      x2.fillText(ch, 32, 35);
      var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
      var p = new T.Mesh(lg, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
      p.rotation.x = -Math.PI / 2; if (flip) p.rotation.z = Math.PI;
      p.position.set(x, -0.017, z); g.add(p);
    }
    for (var i = 0; i < 8; i++) {
      label('abcdefgh'[i], i - 3.5, 4.3, false); label('abcdefgh'[i], i - 3.5, -4.3, true);
      label(String(i + 1), -4.3, 3.5 - i, false); label(String(i + 1), 4.3, 3.5 - i, true);
    }
    var floor = new T.Mesh(new T.PlaneGeometry(70, 70), new T.ShadowMaterial({ opacity: 0.34 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true; g.add(floor);
    scene.add(g);
  })();

  var piecesGroup = new T.Group(), graveGroup = new T.Group(), marks = new T.Group();
  scene.add(marks, piecesGroup, graveGroup);
  var pieceAt = {};
  function X(sq) { return (sq & 7) - 3.5; }
  function Z(sq) { return 3.5 - (sq >> 3); }

  // ---------- Piezas ----------
  var protos = {}, badgeTex = {};
  function shown() { return menuOpen ? draft : cfg; }
  function armyId(side) { var c = shown(); return side === 1 ? c.armyW : c.armyB; }
  function isAlt(side) { var c = shown(); return side === -1 && c.armyW === c.armyB; }
  function army(side) { return Armies.byId[armyId(side)]; }
  function unitName(side, type) { return army(side).units[type]; }
  function cssColor(side) { var A = army(side), p = isAlt(side) ? A.alt : A.pal; return '#' + ('000000' + p.a.toString(16)).slice(-6); }

  function badge(side, type) {
    var k = side + '|' + type;
    if (!badgeTex[k]) {
      var c = document.createElement('canvas'); c.width = c.height = 96;
      var x = c.getContext('2d');
      x.beginPath(); x.arc(48, 48, 42, 0, Math.PI * 2); x.fillStyle = side === 1 ? '#f3ecd9' : '#15151a'; x.fill();
      x.lineWidth = 5; x.strokeStyle = '#cfa64c'; x.stroke();
      x.fillStyle = side === 1 ? '#15151a' : '#f3ecd9';
      x.font = '60px "Segoe UI Symbol","Noto Sans Symbols2","Apple Symbols","DejaVu Sans",sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(GLY[type] + '\uFE0E', 48, 51);
      var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
      badgeTex[k] = new T.SpriteMaterial({ map: tx, depthWrite: false });
    }
    var s = new T.Sprite(badgeTex[k]); s.scale.set(0.3, 0.3, 1); s.name = 'badge';
    return s;
  }
  function proto(side, type) {
    var id = armyId(side), alt = isAlt(side), k = id + '|' + alt + '|' + side + '|' + type;
    if (!protos[k]) {
      var g = Armies.build(id, type, side, alt), b = badge(side, type);
      b.position.y = g.userData.height + 0.24; g.add(b);
      protos[k] = g;
    }
    protos[k].children[protos[k].children.length - 1].visible = cfg.symbols;
    return protos[k];
  }
  function makePiece(p) {
    var side = p > 0 ? 1 : -1, o = proto(side, Math.abs(p)).clone();
    o.rotation.y = side === 1 ? Math.PI : 0;
    return o;
  }
  function clear(g) { while (g.children.length) g.remove(g.children[0]); }

  function syncScene() {
    clear(piecesGroup); clear(graveGroup); pieceAt = {};
    for (var sq = 0; sq < 64; sq++) {
      if (!st.b[sq]) continue;
      var o = makePiece(st.b[sq]);
      o.position.set(X(sq), 0, Z(sq)); o.userData.sq = sq;
      piecesGroup.add(o); pieceAt[sq] = o;
    }
    var nW = 0, nB = 0;
    hist.forEach(function (h) {
      if (!h.m.cap) return;
      var g = makePiece(h.m.cap), i;
      g.scale.setScalar(0.62);
      if (h.m.cap < 0) { i = nB++; g.position.set(5.25 + Math.floor(i / 8) * 0.62, FLOOR, 3.6 - (i % 8) * 0.62); }
      else { i = nW++; g.position.set(-5.25 - Math.floor(i / 8) * 0.62, FLOOR, -3.6 + (i % 8) * 0.62); }
      graveGroup.add(g);
    });
    updateMarks();
  }

  // ---------- Marcas sobre el tablero ----------
  var sqGeo = new T.PlaneGeometry(0.98, 0.98), dotGeo = new T.CircleGeometry(0.15, 24), ringGeo = new T.RingGeometry(0.4, 0.48, 32);
  function flat(color, op) { return new T.MeshBasicMaterial({ color: lin(color), transparent: true, opacity: op, depthWrite: false }); }
  var mLast = flat(0xcfa64c, 0.3), mSel = flat(0xf0c860, 0.6), mDot = flat(0xf0c860, 0.9), mCheck = flat(0xd0402c, 0.6);
  function mark(geo, mat, sq, y) {
    var m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(X(sq), y, Z(sq)); marks.add(m);
  }
  function updateMarks() {
    clear(marks);
    if (hist.length && (started || hist.length)) { var l = hist[hist.length - 1].m; mark(sqGeo, mLast, l.from, 0.004); mark(sqGeo, mLast, l.to, 0.004); }
    if (Chess.inCheck(st, st.turn)) mark(sqGeo, mCheck, Chess.kingSq(st.b, st.turn), 0.006);
    for (var k in pieceAt) pieceAt[k].position.y = 0;
    if (selected >= 0) {
      mark(sqGeo, mSel, selected, 0.008);
      if (pieceAt[selected]) pieceAt[selected].position.y = 0.16;
      legalNow.forEach(function (m) {
        if (m.from !== selected || (m.promo && m.promo !== 5)) return;
        mark(m.cap ? ringGeo : dotGeo, mDot, m.to, 0.012);
      });
    }
    dirty = true;
  }

  // ---------- Cámara ----------
  var cam = { az: 0, pol: 0.92, r: 14, azT: null, zoom: 1 }, dirty = true, spin = true;
  function applyCam() {
    var sp = Math.sin(cam.pol), r = cam.r * cam.zoom;
    camera.position.set(r * sp * Math.sin(cam.az), r * Math.cos(cam.pol), r * sp * Math.cos(cam.az));
    camera.lookAt(0, -0.3, 0);
    dirty = true;
  }
  function resize() {
    var w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, wide = w > 860;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    var effW = w, effH = h;
    if (menuOpen) {
      if (wide) { var mw = Math.min(420, w); effW = w - mw; camera.setViewOffset(w, h, -mw / 2, 0, w, h); }
      else { var mh = $('menu').offsetHeight; effH = Math.max(120, h - mh); camera.setViewOffset(w, h, 0, mh / 2, w, h); }
    } else {
      camera.clearViewOffset();
      effH = Math.max(160, h - (wide ? 110 : 170));
      if (wide) effW = w - 200;
    }
    cam.r = Math.max((menuOpen ? 10.8 : wide ? 12.4 : 10.3) * h / effW, 8.8 * h / effH) / 0.6886;
    camera.updateProjectionMatrix();
    applyCam();
  }
  window.addEventListener('resize', resize);

  // ---------- Entrada ----------
  var ptrs = {}, nPtr = 0, dragDist = 0, pinch0 = 0, zoom0 = 1;
  var ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pinchDist() { var k = Object.keys(ptrs); return Math.hypot(ptrs[k[0]].x - ptrs[k[1]].x, ptrs[k[0]].y - ptrs[k[1]].y) || 1; }
  function pick(e, piecesOnly) {
    var rc = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(piecesGroup.children, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      if (o.name === 'badge') continue;   // los símbolos flotantes no tapan a las piezas de atrás
      while (o && o.userData.sq == null) o = o.parent;
      if (o) return o.userData.sq;
    }
    if (piecesOnly) return -1;
    var pt = new T.Vector3();
    if (ray.ray.intersectPlane(plane, pt)) {
      var f = Math.floor(pt.x + 4), r = Math.floor(4 - pt.z);
      if (f >= 0 && f < 8 && r >= 0 && r < 8) return r * 8 + f;
    }
    return -1;
  }
  canvas.addEventListener('pointerdown', function (e) {
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ }
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; nPtr = Object.keys(ptrs).length;
    if (nPtr === 1) dragDist = 0;
    if (nPtr === 2) { pinch0 = pinchDist(); zoom0 = cam.zoom; dragDist = 99; }
    $('tip').hidden = true;
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = ptrs[e.pointerId];
    if (!p) { if (e.pointerType === 'mouse') hover(e); return; }
    var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (nPtr === 1) {
      dragDist += Math.abs(dx) + Math.abs(dy);
      if (dragDist > 6) {
        cam.az -= dx * 0.006; cam.pol = clamp(cam.pol - dy * 0.005, 0.12, 1.45); cam.azT = null; spin = false;
        canvas.classList.add('drag'); applyCam();
      }
    } else if (nPtr === 2) { cam.zoom = clamp(zoom0 * pinch0 / pinchDist(), 0.5, 1.8); applyCam(); }
  });
  function pointerEnd(e) {
    if (!ptrs[e.pointerId]) return;
    var wasClick = nPtr === 1 && dragDist <= 6 && e.type === 'pointerup';
    delete ptrs[e.pointerId]; nPtr = Object.keys(ptrs).length;
    canvas.classList.remove('drag');
    if (wasClick) onClick(pick(e, false));
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('pointerleave', function () { $('tip').hidden = true; });
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * 0.001), 0.5, 1.8); applyCam();
  }, { passive: false });

  var hoverPending = null;
  function hover(e) {
    if (hoverPending) { hoverPending = e; return; }
    hoverPending = e;
    requestAnimationFrame(function () {
      var ev = hoverPending; hoverPending = null;
      var sq = pick(ev, true), tip = $('tip');
      if (sq < 0 || !st.b[sq]) { tip.hidden = true; return; }
      var p = st.b[sq], side = p > 0 ? 1 : -1, rc = $('app').getBoundingClientRect();
      tip.innerHTML = '<b>' + unitName(side, Math.abs(p)) + '</b> · ' + TYPE[Math.abs(p)];
      tip.style.left = (ev.clientX - rc.left) + 'px'; tip.style.top = (ev.clientY - rc.top) + 'px';
      tip.hidden = false;
    });
  }

  function humanTurn() { return cfg.mode === '2p' || st.turn === cfg.human; }
  function select(sq) { selected = sq; updateMarks(); refreshHUD(); }
  function onClick(sq) {
    if (!started || menuOpen || busy || over || thinking || !humanTurn()) return;
    if (sq < 0) { select(-1); return; }
    if (selected >= 0) {
      var ms = legalNow.filter(function (m) { return m.from === selected && m.to === sq; });
      if (ms.length) { if (ms[0].promo) askPromo(ms); else playMove(ms[0]); return; }
    }
    if (st.b[sq] * st.turn > 0 && sq !== selected) select(sq); else select(-1);
  }

  // ---------- Jugadas ----------
  function sqName(sq) { return 'abcdefgh'[sq & 7] + ((sq >> 3) + 1); }
  function sanOf(m) {
    if (m.flag === 2) return 'O-O';
    if (m.flag === 3) return 'O-O-O';
    var t = Math.abs(m.p), s = LET[t];
    if (t === 1) { if (m.cap) s = 'abcdefgh'[m.from & 7]; }
    else {
      var others = legalNow.filter(function (x) { return x.p === m.p && x.to === m.to && x.from !== m.from; });
      if (others.length) {
        if (!others.some(function (x) { return (x.from & 7) === (m.from & 7); })) s += 'abcdefgh'[m.from & 7];
        else if (!others.some(function (x) { return (x.from >> 3) === (m.from >> 3); })) s += (m.from >> 3) + 1;
        else s += sqName(m.from);
      }
    }
    if (m.cap) s += 'x';
    s += sqName(m.to);
    if (m.promo) s += '=' + LET[m.promo];
    return s;
  }
  function commit(m) {
    var san = sanOf(m), u = Chess.make(st, m);
    legalNow = Chess.legal(st);
    if (Chess.inCheck(st, st.turn)) san += legalNow.length ? '+' : '#';
    hist.push({ m: m, u: u, san: san, key: Chess.key(st) });
  }
  function judge() {
    over = null;
    if (!legalNow.length) {
      over = Chess.inCheck(st, st.turn) ? { mate: true, winner: -st.turn } : { why: 'Rey ahogado: quien mueve no tiene jugadas legales.' };
    } else if (st.half >= 100) over = { why: 'Regla de las cincuenta jugadas sin capturas ni avances de peón.' };
    else if (Chess.insufficient(st)) over = { why: 'Ningún bando tiene material para dar mate.' };
    else if (hist.length) {
      var k = hist[hist.length - 1].key, n = 0;
      hist.forEach(function (h) { if (h.key === k) n++; });
      if (n >= 3) over = { why: 'La misma posición se repitió tres veces.' };
    }
  }

  var tweens = [];
  function playMove(m) {
    busy = true; selected = -1;
    var mover = pieceAt[m.from], us = st.turn;
    var victim = m.cap ? pieceAt[m.flag === 1 ? m.to - 8 * us : m.to] : null;
    var rook = m.flag === 2 ? pieceAt[m.to + 1] : m.flag === 3 ? pieceAt[m.to - 2] : null;
    commit(m);
    updateMarks();
    function fin() { syncScene(); busy = false; afterMove(); }
    if (!mover || reduce) { fin(); return; }
    tweens.push({ o: mover, fx: mover.position.x, fz: mover.position.z, tx: X(m.to), tz: Z(m.to), t: 0, dur: 0.44, hop: Math.abs(m.p) === 2 ? 0.95 : 0.3, victim: victim, done: fin });
    if (rook) { var rt = m.flag === 2 ? m.to - 1 : m.to + 1; tweens.push({ o: rook, fx: rook.position.x, fz: rook.position.z, tx: X(rt), tz: Z(rt), t: 0, dur: 0.44, hop: 0.2 }); }
  }
  function afterMove() {
    judge(); refreshHUD(); save();
    if (over) { setTimeout(showEnd, reduce ? 0 : 700); return; }
    nextTurn();
  }
  function nextTurn() {
    if (cfg.mode === '1p' && st.turn !== cfg.human) think();
    else if (cfg.mode === '2p') cam.azT = st.turn === 1 ? 0 : Math.PI;
  }

  // ---------- Máquina ----------
  function think() {
    thinking = true; refreshHUD();
    var id = ++reqId, t0 = performance.now();
    function deliver(mv) {
      if (id !== reqId) return;
      setTimeout(function () {
        if (id !== reqId) return;
        thinking = false;
        var m = mv && legalNow.filter(function (x) { return x.from === mv.from && x.to === mv.to && x.promo === mv.promo; })[0];
        m = m || legalNow[0];
        if (m) playMove(m);
      }, Math.max(0, 550 - (performance.now() - t0)));
    }
    function local() { setTimeout(function () { deliver(Chess.search(st, cfg.level)); }, 60); }
    if (!worker && !workerDead) {
      try {
        worker = new Worker('engine.js');
        worker.onmessage = function (e) { var j = jobs[e.data.id]; delete jobs[e.data.id]; if (j) j.deliver(e.data.move); };
        worker.onerror = function () { workerDead = true; worker = null; var js = jobs; jobs = {}; for (var k in js) js[k].local(); };
      } catch (err) { workerDead = true; worker = null; }
    }
    if (worker) {
      jobs[id] = { deliver: deliver, local: local };
      worker.postMessage({ id: id, level: cfg.level, st: { b: Array.from(st.b), turn: st.turn, castle: st.castle, ep: st.ep, half: st.half, full: st.full } });
    } else local();
  }

  function undo() {
    if (busy || !hist.length) return;
    var n = cfg.mode === '1p' && st.turn === cfg.human ? 2 : 1;
    if (hist.length < n) return;
    reqId++; thinking = false; $('endgame').hidden = true;
    while (n--) { var h = hist.pop(); Chess.unmake(st, h.m, h.u); }
    legalNow = Chess.legal(st); over = null; selected = -1;
    syncScene(); refreshHUD(); save(); nextTurn();
  }

  // ---------- Interfaz ----------
  function sideWord(side) { return side === 1 ? 'blancas' : 'negras'; }
  function refreshHUD() {
    var c = shown();
    [1, -1].forEach(function (side) {
      var s = side === 1 ? 'w' : 'b', who = '';
      if (c.mode === '1p') who = side === c.human ? ' · vos' : ' · máquina (' + LEVEL[c.level] + ')';
      $('side-' + s).textContent = (side === 1 ? 'Blancas' : 'Negras') + who;
      $('name-' + s).textContent = army(side).name;
      $('chip-' + s).style.background = cssColor(side);
      $('plate-' + s).classList.toggle('on', started && !over && st.turn === side);
    });
    var main = '', sub = '', alert = false;
    if (!started) { main = ''; sub = ''; }
    else if (over) { main = over.mate ? 'Jaque mate' : 'Tablas'; sub = over.mate ? 'Gana ' + army(over.winner).name : ''; alert = !!over.mate; }
    else {
      var chk = Chess.inCheck(st, st.turn);
      if (thinking) main = 'Piensa ' + army(st.turn).name + '…';
      else if (cfg.mode === '1p') main = chk ? 'Tu rey está en jaque' : 'Tu turno';
      else main = (chk ? 'Jaque a las ' : 'Mueven las ') + sideWord(st.turn);
      alert = chk;
      if (selected >= 0 && st.b[selected]) { var p = st.b[selected]; sub = unitName(p > 0 ? 1 : -1, Math.abs(p)) + ' · se mueve como ' + TYPE[Math.abs(p)]; }
      else if (hist.length) sub = 'Última jugada: ' + hist[hist.length - 1].san;
      else sub = 'Tocá una pieza para ver adónde puede ir';
    }
    $('status-main').textContent = main; $('status-sub').textContent = sub;
    $('status').classList.toggle('alert', alert);
    $('btn-undo').disabled = !started || hist.length < (cfg.mode === '1p' && st.turn === cfg.human ? 2 : 1);
    $('btn-symbols').setAttribute('aria-pressed', String(cfg.symbols));
    var ol = $('move-list'); ol.textContent = '';
    if (!hist.length) { var e = document.createElement('li'); e.className = 'empty'; e.textContent = 'Todavía no se movió ninguna pieza.'; ol.appendChild(e); }
    for (var i = 0; i < hist.length; i += 2) {
      var li = document.createElement('li');
      [String(i / 2 + 1) + '.', hist[i].san, hist[i + 1] ? hist[i + 1].san : ''].forEach(function (t) { var sp = document.createElement('span'); sp.textContent = t; li.appendChild(sp); });
      ol.appendChild(li);
    }
    ol.scrollTop = ol.scrollHeight;
    var hud = started && !menuOpen;
    $('hud-bottom').hidden = !hud; $('moves').hidden = !hud; $('hud-top').hidden = !hud;
    dirty = true;
  }

  function askPromo(ms) {
    var box = $('promo-opts'); box.textContent = '';
    [5, 4, 3, 2].forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
      b.textContent = unitName(st.turn, t) + ' (' + TYPE[t] + ')';
      b.addEventListener('click', function () {
        $('promo').hidden = true;
        playMove(ms.filter(function (m) { return m.promo === t; })[0]);
      });
      box.appendChild(b);
    });
    $('promo').hidden = false;
    box.firstChild.focus();
  }

  function showRoster() {
    var g = $('roster-grid'); g.textContent = '';
    function cell(t, cls) { var d = document.createElement('div'); d.textContent = t; if (cls) d.className = cls; g.appendChild(d); }
    cell('Pieza', 'th'); cell('Blancas · ' + army(1).name, 'th'); cell('Negras · ' + army(-1).name, 'th');
    [6, 5, 4, 3, 2, 1].forEach(function (t) {
      cell(GLY[t] + '\uFE0E ' + TYPE[t].charAt(0).toUpperCase() + TYPE[t].slice(1), 'pc'); cell(unitName(1, t)); cell(unitName(-1, t));
    });
    $('roster').hidden = false; $('btn-roster-close').focus();
  }

  function showEnd() {
    if (!over) return;
    var n = Math.ceil(hist.length / 2), h, p;
    if (over.mate) {
      var A = army(over.winner).name;
      if (cfg.mode === '1p') {
        h = over.winner === cfg.human ? 'Victoria' : 'Derrota';
        p = over.winner === cfg.human ? 'Diste jaque mate con ' + A + ' en ' + n + ' jugadas.' : A + ' te dio jaque mate en ' + n + ' jugadas.';
      } else { h = 'Jaque mate'; p = 'Gana ' + A + ' con las ' + sideWord(over.winner) + ' en ' + n + ' jugadas.'; }
    } else { h = 'Tablas'; p = over.why; }
    $('end-h').textContent = h; $('end-p').textContent = p;
    $('endgame').hidden = false; $('btn-rematch').focus();
  }

  // ---------- Menú ----------
  function buildArmyPickers() {
    ['w', 'b'].forEach(function (s) {
      var box = $('armies-' + s);
      Armies.list.forEach(function (A) {
        var lab = document.createElement('label'), inp = document.createElement('input'), card = document.createElement('span');
        inp.type = 'radio'; inp.name = 'army-' + s; inp.value = A.id; inp.id = 'army-' + s + '-' + A.id;
        card.className = 'card';
        var sw = document.createElement('span'); sw.className = 'swatch';
        function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
        sw.style.background = 'linear-gradient(135deg,' + hex(A.pal.a) + ' 50%,' + hex(A.pal.b) + ' 50%)';
        var tx = document.createElement('span'), b = document.createElement('b'), sm = document.createElement('small');
        b.textContent = A.name; sm.textContent = A.lema; sm.title = A.lema + ' (' + A.pais + ')';
        tx.appendChild(b); tx.appendChild(sm); card.appendChild(sw); card.appendChild(tx);
        lab.appendChild(inp); lab.appendChild(card); box.appendChild(lab);
      });
    });
  }
  function formFromDraft() {
    $('mode-' + draft.mode).checked = true;
    $(draft.human === 1 ? 'human-w' : 'human-b').checked = true;
    $('level-' + draft.level).checked = true;
    $('army-w-' + draft.armyW).checked = true; $('army-b-' + draft.armyB).checked = true;
    $('fs-color').hidden = $('fs-level').hidden = draft.mode === '2p';
  }
  function val(name) { var e = document.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : null; }
  $('menu').addEventListener('change', function () {
    draft.mode = val('mode'); draft.human = Number(val('human')); draft.level = Number(val('level'));
    draft.armyW = val('army-w'); draft.armyB = val('army-b');
    $('fs-color').hidden = $('fs-level').hidden = draft.mode === '2p';
    syncScene(); refreshHUD(); resize();
    if (!started) save();
  });
  function openMenu() {
    draft = Object.assign({}, cfg); menuOpen = true; selected = -1;
    formFromDraft(); $('menu').hidden = false; $('btn-resume').hidden = !started;
    $('endgame').hidden = true;
    syncScene(); refreshHUD(); resize();
  }
  function closeMenu() {
    menuOpen = false; $('menu').hidden = true;
    syncScene(); refreshHUD(); resize();
  }
  function startGame() {
    reqId++; thinking = false; busy = false; tweens.length = 0;
    if (menuOpen) { draft.symbols = cfg.symbols; cfg = Object.assign({}, draft); }
    st = Chess.newState(); hist = []; legalNow = Chess.legal(st); over = null; selected = -1; started = true;
    $('endgame').hidden = true;
    var az = cfg.mode === '1p' && cfg.human === -1 ? Math.PI : 0;
    if (reduce) cam.az = az; else cam.azT = az;
    cam.pol = 0.92; cam.zoom = 1;
    closeMenu(); save(); nextTurn();
  }

  $('btn-start').addEventListener('click', startGame);
  $('btn-resume').addEventListener('click', closeMenu);
  $('btn-menu').addEventListener('click', openMenu);
  $('btn-undo').addEventListener('click', undo);
  $('btn-symbols').addEventListener('click', function () { cfg.symbols = !cfg.symbols; syncScene(); refreshHUD(); save(); });
  $('btn-view').addEventListener('click', function () {
    var base = Math.round(cam.az / Math.PI) * Math.PI + Math.PI;
    if (reduce) { cam.az = base; applyCam(); } else cam.azT = base;
  });
  $('btn-roster').addEventListener('click', showRoster);
  $('btn-roster-close').addEventListener('click', function () { $('roster').hidden = true; });
  $('btn-rematch').addEventListener('click', startGame);
  $('btn-end-menu').addEventListener('click', openMenu);
  $('btn-end-view').addEventListener('click', function () { $('endgame').hidden = true; });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { $('roster').hidden = true; if (!over) $('endgame').hidden = true; if (selected >= 0) select(-1); }
  });

  // ---------- Guardado ----------
  function snapshot() {
    return { v: 1, cfg: started ? cfg : Object.assign({}, draft, { symbols: cfg.symbols }), started: started,
      moves: hist.map(function (h) { return [h.m.from, h.m.to, h.m.promo]; }) };
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); } catch (e) { /* sin almacenamiento */ } }
  function restore(d) {
    if (!d || !d.cfg) return;
    var c = d.cfg;
    if (c.mode === '1p' || c.mode === '2p') cfg.mode = c.mode;
    if (c.human === 1 || c.human === -1) cfg.human = c.human;
    if (LEVEL[c.level]) cfg.level = c.level;
    if (Armies.byId[c.armyW]) cfg.armyW = c.armyW;
    if (Armies.byId[c.armyB]) cfg.armyB = c.armyB;
    cfg.symbols = c.symbols !== false;
    if (!d.started) return;
    (d.moves || []).every(function (mv) {
      var m = legalNow.filter(function (x) { return x.from === mv[0] && x.to === mv[1] && x.promo === mv[2]; })[0];
      if (m) commit(m);
      return !!m;
    });
    started = true;
  }

  // ---------- Bucle ----------
  var last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (spin && menuOpen && !started && !reduce) { cam.az += dt * 0.09; applyCam(); }
    if (cam.azT != null) {
      var d = cam.azT - cam.az;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 0.003) { cam.az = cam.azT; cam.azT = null; } else cam.az += d * Math.min(1, dt * 4.5);
      applyCam();
    }
    for (var i = tweens.length - 1; i >= 0; i--) {
      var t = tweens[i]; t.t += dt;
      var k = Math.min(1, t.t / t.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      t.o.position.set(t.fx + (t.tx - t.fx) * e, Math.sin(Math.PI * k) * t.hop, t.fz + (t.tz - t.fz) * e);
      if (t.victim && k > 0.55) t.victim.scale.setScalar(Math.max(0.01, 1 - (k - 0.55) / 0.45));
      dirty = true;
      if (k >= 1) { tweens.splice(i, 1); if (t.done) t.done(); }
    }
    if (dirty) { dirty = false; renderer.render(scene, camera); }
  }

  // ---------- Arranque ----------
  function boot(data) {
    var d = data && data.cfg ? data : null;
    if (!d) { try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { d = null; } }
    try { restore(d); } catch (e) { st = Chess.newState(); hist = []; legalNow = Chess.legal(st); started = false; }
    buildArmyPickers();
    draft = Object.assign({}, cfg);
    formFromDraft();
    if (started) {
      cam.az = cfg.mode === '1p' ? (cfg.human === -1 ? Math.PI : 0) : (st.turn === 1 ? 0 : Math.PI);
      menuOpen = false; $('menu').hidden = true;
      judge();
    }
    syncScene(); refreshHUD(); resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    requestAnimationFrame(frame);
    if (started) { if (over) showEnd(); else nextTurn(); }
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(snapshot);
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
})();

/* Imperios en jaque: escena, interacción y flujo de la partida.
   Depende de THREE (r128), Chess (engine.js), Armies (armies.js), World (world.js) y Sound (audio.js). */
(function () {
  'use strict';
  var T = THREE, PI = Math.PI;
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var TYPE = ['', 'peón', 'caballo', 'alfil', 'torre', 'dama', 'rey'];
  var LET = ['', '', 'C', 'A', 'T', 'D', 'R'];
  var GLY = ['', '\u265F', '\u265E', '\u265D', '\u265C', '\u265B', '\u265A'];
  var WORTH = [0, 1, 3, 3, 5, 9, 0];
  var LEVEL = ['', 'Recluta', 'Veterano', 'General', 'Leyenda'];
  var CLOCKS = { '0': null, '5': [300, 0], '10': [600, 5], '30': [1800, 0] };
  var CAMP_LEVELS = [1, 1, 2, 2, 3, 3, 4];
  var SAVE_KEY = 'imperios-en-jaque-v1', CAMP_KEY = 'imperios-campania-v1';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Estado ----------
  var cfg = { mode: '1p', human: 1, level: 2, armyW: 'roma', armyB: 'japon', land: 'negras', clock: '0' };
  var opt = { symbols: true, sfx: true, music: true, combat: true, turn: true };
  var draft = Object.assign({}, cfg);          // lo que se está eligiendo en el menú
  var camp = { army: 'argentina', step: 0 };   // progreso de la campaña
  var st = Chess.newState(), hist = [], legalNow = Chess.legal(st);
  var vs = st, viewIdx = null;                 // posición que se muestra (al repasar, una anterior)
  var selected = -1, cursor = -1, hoverSq = -1, hintMove = null, hinting = false;
  var busy = false, over = null, thinking = false, started = false, menuOpen = true;
  var clock = null, gen = 0, reqId = 0, worker = null, workerDead = false, jobs = {};

  // ---------- Escena ----------
  var canvas = $('scene'), renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (err) {
    $('menu').hidden = true; $('hud-top').hidden = false;
    $('status-main').textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL).';
    return;
  }
  var pixel = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixel);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;

  var scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.5, 420);
  var world = World.create(renderer, scene), FLOOR = world.FLOOR;
  var piecesGroup = new T.Group(), graveGroup = new T.Group(), marks = new T.Group(), fxGroup = new T.Group();
  scene.add(marks, piecesGroup, graveGroup, fxGroup);
  var pieceAt = {}, hitList = [], dirty = true;
  function touch() { dirty = true; renderer.shadowMap.needsUpdate = true; }
  function X(sq) { return (sq & 7) - 3.5; }
  function Z(sq) { return 3.5 - (sq >> 3); }

  // ---------- Piezas ----------
  var protos = {}, badgeTex = {};
  function campaign(c) { // completa la configuración de una batalla de campaña
    var rivals = Armies.list.filter(function (A) { return A.id !== camp.army; }), n = Math.min(camp.step, rivals.length - 1);
    var i = Armies.list.findIndex(function (A) { return A.id === camp.army; });
    rivals = rivals.slice(i).concat(rivals.slice(0, i));
    c.human = n % 2 ? -1 : 1; c.level = CAMP_LEVELS[n];
    c.armyW = c.human === 1 ? camp.army : rivals[n].id; c.armyB = c.human === 1 ? rivals[n].id : camp.army;
    c.land = c.human === 1 ? 'negras' : 'blancas'; c.clock = '0';
    return rivals;
  }
  function shown() { return menuOpen ? draft : cfg; }
  function armyId(side) { var c = shown(); return side === 1 ? c.armyW : c.armyB; }
  function isAlt(side) { var c = shown(); return side === -1 && c.armyW === c.armyB; }
  function army(side) { return Armies.byId[armyId(side)]; }
  function unitName(side, type) { return army(side).units[type]; }
  function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
  function pal(side) { return isAlt(side) ? army(side).alt : army(side).pal; }
  function landId() { var c = shown(); return c.land === 'sala' ? 'sala' : c.land === 'blancas' ? c.armyW : c.armyB; }

  function badge(side, type) {
    var k = side + '|' + type;
    if (!badgeTex[k]) {
      var c = document.createElement('canvas'); c.width = c.height = 96;
      var x = c.getContext('2d');
      x.beginPath(); x.arc(48, 48, 42, 0, PI * 2); x.fillStyle = side === 1 ? '#f3ecd9' : '#15151a'; x.fill();
      x.lineWidth = 5; x.strokeStyle = '#cfa64c'; x.stroke();
      x.fillStyle = side === 1 ? '#15151a' : '#f3ecd9';
      x.font = '62px "Segoe UI Symbol","Noto Sans Symbols2","Apple Symbols","DejaVu Sans",sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(GLY[type] + '\uFE0E', 48, 51);
      var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
      badgeTex[k] = new T.SpriteMaterial({ map: tx, depthWrite: false, toneMapped: false, fog: false });
    }
    var s = new T.Sprite(badgeTex[k]); s.name = 'badge'; return s;
  }
  var hitMat = new T.MeshBasicMaterial({ visible: false });
  function makePiece(p) {
    var side = p > 0 ? 1 : -1, type = Math.abs(p), id = armyId(side), alt = isAlt(side), k = id + '|' + alt + '|' + side + '|' + type;
    var pr = protos[k] = protos[k] || Armies.build(id, type, side, alt);
    var o = new T.Group(), fig = pr.clone(), h = pr.userData.height;
    fig.name = 'fig'; o.add(fig);
    var b = badge(side, type); b.position.y = h + 0.24; b.scale.setScalar(badgeSize); b.visible = opt.symbols; o.add(b);
    var hit = new T.Mesh(new T.CylinderGeometry(0.27, 0.38, Math.min(h, 1.25), 8), hitMat); hit.position.y = Math.min(h, 1.25) / 2; hit.name = 'hit'; o.add(hit);
    o.rotation.y = side === 1 ? PI : 0;
    o.userData = { side: side, type: type, h: h, attack: pr.userData.attack };
    return o;
  }
  var badgeSize = 0.3;
  function clear(g) { while (g.children.length) g.remove(g.children[0]); }
  function trimProtos() { // libera miniaturas de ejércitos que ya no están en juego
    var keep = {}; [1, -1].forEach(function (s) { keep[armyId(s) + '|' + isAlt(s) + '|' + s] = 1; });
    Object.keys(protos).forEach(function (k) {
      if (keep[k.slice(0, k.lastIndexOf('|'))]) return;
      protos[k].traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); delete protos[k];
    });
  }

  function graveSpot(cap, i) { // las capturadas esperan al costado del bando que las tomó
    var s = cap < 0 ? 1 : -1;
    return [s * (5.25 + Math.floor(i / 8) * 0.7), FLOOR, s * (3.6 - (i % 8) * 0.7)];
  }
  function syncScene() {
    world.set(landId());
    clear(piecesGroup); clear(graveGroup); clear(fxGroup); pieceAt = {}; hitList = [];
    for (var sq = 0; sq < 64; sq++) {
      if (!vs.b[sq]) continue;
      var o = makePiece(vs.b[sq]);
      o.position.set(X(sq), 0, Z(sq)); o.userData.sq = sq;
      piecesGroup.add(o); pieceAt[sq] = o; hitList.push(o.children[2]);
      if (over && over.winner && viewIdx == null && vs.b[sq] === -6 * over.winner) { o.children[0].rotation.x = -PI / 2; o.children[0].position.set(0, 0.36, 0.3); o.children[1].visible = false; }
    }
    var n = { '1': 0, '-1': 0 };
    hist.slice(0, viewIdx == null ? hist.length : viewIdx).forEach(function (h) {
      if (!h.m.cap) return;
      var g = makePiece(h.m.cap), s = h.m.cap < 0 ? 1 : -1, p = graveSpot(h.m.cap, n[s]++);
      g.children[1].visible = false; g.scale.setScalar(0.66); g.position.set(p[0], p[1], p[2]); g.rotation.y = -s * PI / 2; graveGroup.add(g);
    });
    updateMarks(); touch();
  }

  // ---------- Marcas sobre el tablero ----------
  var sqGeo = new T.PlaneGeometry(0.97, 0.97), dotGeo = new T.CircleGeometry(0.15, 28), ringGeo = new T.RingGeometry(0.41, 0.485, 40), curGeo = new T.RingGeometry(0.6, 0.68, 4, 1, PI / 4);
  function flat(color, op) { return new T.MeshBasicMaterial({ color: new T.Color(color).convertSRGBToLinear(), transparent: true, opacity: op, depthWrite: false, toneMapped: false, fog: false }); }
  var mLast = flat(0xe0b040, 0.42), mSel = flat(0xffd050, 0.7), mDot = flat(0xffd860, 0.95), mRing = flat(0xff5a3c, 0.95), mCheck = flat(0xe0301c, 0.7), mHint = flat(0x40d8c0, 0.65), mHov = flat(0xffffff, 0.22), mCur = flat(0xffffff, 0.95);
  function mark(geo, mat, sq, y) { var m = new T.Mesh(geo, mat); m.rotation.x = -PI / 2; m.position.set(X(sq), y, Z(sq)); m.renderOrder = 2; marks.add(m); }
  function updateMarks() {
    clear(marks);
    var li = viewIdx == null ? hist.length : viewIdx;
    if (li > 0) { var l = hist[li - 1].m; mark(sqGeo, mLast, l.from, 0.004); mark(sqGeo, mLast, l.to, 0.004); }
    if (Chess.inCheck(vs, vs.turn)) mark(sqGeo, mCheck, Chess.kingSq(vs.b, vs.turn), 0.006);
    if (hintMove) { mark(sqGeo, mHint, hintMove.from, 0.007); mark(sqGeo, mHint, hintMove.to, 0.007); }
    if (hoverSq >= 0 && !menuOpen) mark(sqGeo, mHov, hoverSq, 0.009);
    if (cursor >= 0) mark(curGeo, mCur, cursor, 0.014);
    if (!busy) for (var k in pieceAt) pieceAt[k].position.y = 0;
    if (selected >= 0) {
      mark(sqGeo, mSel, selected, 0.008);
      if (pieceAt[selected]) pieceAt[selected].position.y = 0.14;
      legalNow.forEach(function (m) { if (m.from === selected && (!m.promo || m.promo === 5)) mark(m.cap ? ringGeo : dotGeo, m.cap ? mRing : mDot, m.to, 0.012); });
    }
    touch();
  }

  // ---------- Cámara ----------
  var cam = { az: 0, pol: 0.92, r: 14, azT: null, polT: null, zoom: 1, shake: 0 }, spin = true;
  function applyCam() {
    var sp = Math.sin(cam.pol), r = cam.r * cam.zoom, k = cam.shake;
    camera.position.set(r * sp * Math.sin(cam.az) + (Math.random() - 0.5) * k, r * Math.cos(cam.pol) + (Math.random() - 0.5) * k, r * sp * Math.cos(cam.az));
    camera.lookAt(0, menuOpen && !portrait() ? 1.5 : 0, 0);
    world.fog(r); dirty = true;
  }
  function portrait() { return canvas.clientHeight > canvas.clientWidth * 1.15; }
  function homePol() { return portrait() ? 0.62 : 0.88; }
  function menuPol() { return portrait() ? 0.95 : 1.3; }
  function resize() {
    var w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, wide = w > 860;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    var effW = w, effH = h;
    if (menuOpen) {
      if (wide) { var mw = Math.min(430, w); effW = w - mw; camera.setViewOffset(w, h, -mw / 2, 0, w, h); }
      else { var mh = $('menu').offsetHeight; effH = Math.max(120, h - mh); camera.setViewOffset(w, h, 0, mh / 2, w, h); }
    } else {
      effH = Math.max(160, h - (wide ? 100 : 190));
      if (wide) { effW = w - 215; camera.setViewOffset(w, h, 107, 0, w, h); } else camera.clearViewOffset();
    }
    cam.r = Math.max((menuOpen ? 11.5 : wide ? 12 : 10.4) * h / effW, (portrait() ? 10.5 : 8.6) * h / effH) / 0.6886;
    badgeSize = w < 600 ? 0.42 : 0.3;
    piecesGroup.children.forEach(function (o) { o.children[1].scale.setScalar(badgeSize); });
    camera.updateProjectionMatrix(); applyCam(); touch();
  }
  window.addEventListener('resize', resize);

  // ---------- Entrada ----------
  var ptrs = {}, nPtr = 0, dragDist = 0, pinch0 = 0, zoom0 = 1, slop = 6;
  var ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), pt = new T.Vector3();
  function pinchDist() { var k = Object.keys(ptrs); return Math.hypot(ptrs[k[0]].x - ptrs[k[1]].x, ptrs[k[0]].y - ptrs[k[1]].y) || 1; }
  function pick(e) {
    var rc = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(hitList, false);
    if (hits.length) return hits[0].object.parent.userData.sq;
    if (ray.ray.intersectPlane(plane, pt)) {
      var f = Math.floor(pt.x + 4), r = Math.floor(4 - pt.z);
      if (f >= 0 && f < 8 && r >= 0 && r < 8) return r * 8 + f;
    }
    return -1;
  }
  canvas.addEventListener('pointerdown', function (e) {
    Sound.unlock();
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ }
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; nPtr = Object.keys(ptrs).length;
    slop = e.pointerType === 'touch' ? 12 : 6;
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
      if (dragDist > slop) {
        cam.az -= dx * 0.006; cam.pol = clamp(cam.pol - dy * 0.005, 0.12, 1.42); cam.azT = cam.polT = null; spin = false;
        canvas.classList.add('drag'); applyCam();
      }
    } else if (nPtr === 2) { cam.zoom = clamp(zoom0 * pinch0 / pinchDist(), 0.4, 1.7); applyCam(); }
  });
  function pointerEnd(e) {
    if (!ptrs[e.pointerId]) return;
    var wasClick = nPtr === 1 && dragDist <= slop && e.type === 'pointerup';
    delete ptrs[e.pointerId]; nPtr = Object.keys(ptrs).length;
    canvas.classList.remove('drag');
    if (wasClick) { cursor = -1; onSquare(pick(e)); }
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('pointerleave', function () { $('tip').hidden = true; if (hoverSq >= 0) { hoverSq = -1; updateMarks(); } });
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * 0.001), 0.4, 1.7); applyCam(); }, { passive: false });

  var hoverEv = null;
  function hover(e) {
    var first = !hoverEv; hoverEv = e; if (!first) return;
    requestAnimationFrame(function () {
      var ev = hoverEv; hoverEv = null;
      var sq = menuOpen ? -1 : pick(ev), tip = $('tip');
      if (sq !== hoverSq) { hoverSq = sq; if (!busy) updateMarks(); }
      canvas.classList.toggle('hot', sq >= 0 && playable() && (vs.b[sq] * st.turn > 0 || (selected >= 0 && legalNow.some(function (m) { return m.from === selected && m.to === sq; }))));
      if (sq < 0 || !vs.b[sq] || busy) { tip.hidden = true; return; }
      var p = vs.b[sq], side = p > 0 ? 1 : -1, rc = $('app').getBoundingClientRect();
      tip.textContent = ''; var b = document.createElement('b'); b.textContent = unitName(side, Math.abs(p)); tip.appendChild(b); tip.appendChild(document.createTextNode(' · ' + TYPE[Math.abs(p)]));
      tip.style.left = Math.min(ev.clientX - rc.left, rc.width - 190) + 'px'; tip.style.top = (ev.clientY - rc.top) + 'px'; tip.hidden = false;
    });
  }

  function solo() { return cfg.mode !== '2p'; }
  function humanTurn() { return !solo() || st.turn === cfg.human; }
  function playable() { return started && !menuOpen && !busy && !over && !thinking && viewIdx == null && humanTurn(); }
  function select(sq) { selected = sq; hintMove = null; if (sq >= 0) Sound.sfx('pick'); updateMarks(); refreshHUD(); }
  function onSquare(sq) {
    if (viewIdx != null && !busy) { setView(null); return; }
    if (!playable()) return;
    if (sq < 0) { select(-1); return; }
    if (selected >= 0) {
      var ms = legalNow.filter(function (m) { return m.from === selected && m.to === sq; });
      if (ms.length) { if (ms[0].promo) askPromo(ms); else playMove(ms[0]); return; }
    }
    if (st.b[sq] * st.turn > 0 && sq !== selected) select(sq); else select(-1);
  }

  // ---------- Notación ----------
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
  function pgn() {
    var EN = { C: 'N', A: 'B', T: 'R', D: 'Q', R: 'K' }, res = !over ? '*' : over.winner === 1 ? '1-0' : over.winner === -1 ? '0-1' : '1/2-1/2';
    var out = '[Event "Imperios en jaque"]\n[White "' + army(1).name + '"]\n[Black "' + army(-1).name + '"]\n[Result "' + res + '"]\n\n';
    hist.forEach(function (h, i) { if (i % 2 === 0) out += (i / 2 + 1) + '. '; out += h.san.replace(/^[CATDR]/, function (c) { return EN[c]; }).replace(/=([CATD])/, function (a, c) { return '=' + EN[c]; }) + ' '; });
    return out + res;
  }
  function commit(m) {
    var san = sanOf(m), u = Chess.make(st, m);
    legalNow = Chess.legal(st);
    if (Chess.inCheck(st, st.turn)) san += legalNow.length ? '+' : '#';
    hist.push({ m: m, u: u, san: san, key: Chess.key(st), h: [st.lo, st.hi], clk: clock && clock.slice() });
  }
  function judge() {
    over = null;
    if (!legalNow.length) over = Chess.inCheck(st, st.turn) ? { how: 'mate', winner: -st.turn } : { why: 'Rey ahogado: quien mueve no tiene jugadas legales.' };
    else if (st.half >= 100) over = { why: 'Pasaron cincuenta jugadas sin capturas ni avances de peón.' };
    else if (Chess.insufficient(st)) over = { why: 'Ningún bando tiene material para dar mate.' };
    else if (hist.length) {
      var k = hist[hist.length - 1].key, n = 0;
      hist.forEach(function (h) { if (h.key === k) n++; });
      if (n >= 3) over = { why: 'La misma posición se repitió tres veces.' };
    }
  }

  // ---------- Animaciones ----------
  // Cada tramo devuelve una promesa; si la partida cambia (gen), la secuencia vieja no continúa.
  var anims = [];
  function anim(dur, fn) { return new Promise(function (res) { anims.push({ t: 0, dur: dur, fn: fn, res: res }); }); }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function wait(s) { return anim(s, function () {}); }
  function lerpAng(a, b, k) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; }

  var bitGeo = new T.BoxGeometry(1, 1, 1), bitMats = {};
  function burst(x, y, z, color, n, o) {
    o = o || {};
    var mat = bitMats[color] = bitMats[color] || flat(color, 1), bits = [], g = o.g == null ? 7 : o.g;
    for (var i = 0; i < n; i++) {
      var b = new T.Mesh(o.soft ? dotGeo : bitGeo, o.soft ? flat(color, 0.5) : mat), a = Math.random() * PI * 2, v = (o.v || 1.6) * (0.4 + Math.random() * 0.8);
      b.position.set(x, y, z); b.userData = { x: Math.cos(a) * v, y: (o.up == null ? 2.2 : o.up) * (0.4 + Math.random()), z: Math.sin(a) * v, s: (o.s || 0.05) * (0.6 + Math.random()) };
      fxGroup.add(b); bits.push(b);
    }
    var prev = 0, dur = o.dur || 0.7;
    anim(dur, function (k) {
      var dt = (k - prev) * dur; prev = k;
      bits.forEach(function (b) {
        var u = b.userData; u.y -= g * dt; b.position.x += u.x * dt; b.position.y = Math.max(0.03, b.position.y + u.y * dt); b.position.z += u.z * dt;
        if (o.soft) { b.quaternion.copy(camera.quaternion); b.scale.setScalar(u.s * (4 + k * 14)); b.material.opacity = 0.5 * (1 - k); }
        else { b.rotation.x += dt * 9; b.rotation.y += dt * 7; b.scale.setScalar(u.s * (1 - k * k)); }
      });
    }).then(function () { bits.forEach(function (b) { fxGroup.remove(b); if (o.soft) b.material.dispose(); }); });
  }
  function dust(x, z, n) { burst(x, 0.08, z, 0xd8c8a8, n || 6, { soft: 1, v: 0.7, up: 0.5, g: 0.6, s: 0.1, dur: 0.7 }); }

  function armOf(o) { return o.getObjectByName('arm'); }
  function walk(o, tx, tz, face) { // marcha, galope o rodada según la unidad
    var fx = o.position.x, fz = o.position.z, d = Math.hypot(tx - fx, tz - fz); if (d < 0.02) return wait(0.01);
    var type = o.userData.type, horse = type === 2, dur = clamp(0.26 + d * (horse ? 0.1 : 0.12), 0.35, 0.95), y0 = o.rotation.y, fig = o.children[0];
    var ty = face == null ? Math.atan2(tx - fx, tz - fz) : face, n = Math.max(2, Math.round(d * (horse ? 1.2 : 2)));
    if (horse) Sound.sfx('casco'); else for (var i = 0; i < Math.min(n, 5); i++) Sound.sfx(type === 4 ? 'apoyo' : 'paso', dur * (i + 0.5) / Math.min(n, 5));
    return anim(dur, function (k) {
      var e = ease(k), b = Math.abs(Math.sin(k * n * PI)), arc = horse ? Math.sin(PI * k) * 0.75 : 0;
      o.position.set(fx + (tx - fx) * e, arc + b * (horse ? 0.1 : type === 4 ? 0.02 : 0.07), fz + (tz - fz) * e);
      o.rotation.y = lerpAng(y0, ty, Math.min(1, k * 4));
      fig.rotation.z = type === 4 ? 0 : Math.sin(k * n * PI) * 0.06; fig.rotation.x = Math.sin(PI * k) * (horse ? -0.12 : 0.08);
    }).then(function () { fig.rotation.set(0, 0, 0); o.position.y = 0; dust(o.position.x, o.position.z, 4); });
  }
  function turnTo(o, ang, dur) { var a = o.rotation.y; return anim(dur, function (k) { o.rotation.y = lerpAng(a, ang, ease(k)); }); }

  function shoot(o, v, kind) {
    var from = new T.Vector3(o.position.x, kind === 'roca' ? o.userData.h * 0.8 : 0.62, o.position.z), to = new T.Vector3(v.position.x, 0.5, v.position.z), d = from.distanceTo(to), p;
    if (kind === 'flecha') { p = new T.Group(); var s = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.42, 5), flat(0x6a4326, 1)), t = new T.Mesh(new T.ConeGeometry(0.03, 0.09, 5), flat(0xd8dce2, 1)); s.rotation.x = t.rotation.x = PI / 2; t.position.z = 0.24; p.add(s, t); }
    else if (kind === 'roca') { p = new T.Mesh(new T.IcosahedronGeometry(0.15, 0), new T.MeshStandardMaterial({ color: 0x4a443c, roughness: 1 })); p.castShadow = true; }
    else p = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), flat(0xffe6a0, 1));
    fxGroup.add(p);
    Sound.sfx(kind === 'roca' ? 'lanza' : kind);
    if (kind === 'disparo') { var fx = from.clone().lerp(to, 0.45 / d); burst(fx.x, 0.75, fx.z, 0xf0ece4, 10, { soft: 1, v: 0.5, up: 0.7, g: -0.3, s: 0.09, dur: 1.1 }); burst(fx.x, 0.7, fx.z, 0xffc040, 7, { v: 1, s: 0.05, dur: 0.25 }); }
    var hgt = kind === 'flecha' ? 0.25 + d * 0.13 : kind === 'roca' ? 0.6 + d * 0.22 : 0, q = new T.Vector3(), nx = new T.Vector3();
    function at(k, out) { out.lerpVectors(from, to, k); out.y += Math.sin(PI * k) * hgt; }
    return anim(kind === 'disparo' ? 0.1 : clamp(d * (kind === 'roca' ? 0.13 : 0.075), 0.2, 0.8), function (k) {
      at(k, q); p.position.copy(q); if (kind === 'flecha') { at(Math.min(1, k + 0.02), nx); if (k > 0.98) return; p.lookAt(nx); } else { p.rotation.x += 0.2; }
    }).then(function () { fxGroup.remove(p); });
  }
  function light(v) {
    var g = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 7, 20, 1, true), new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false }));
    g.position.set(v.position.x, 3.5, v.position.z); fxGroup.add(g); Sound.sfx('luz');
    return anim(0.5, function (k) { g.material.opacity = Math.sin(PI * k) * 0.65; g.scale.x = g.scale.z = 1.25 - k * 0.8; }).then(function () { fxGroup.remove(g); g.geometry.dispose(); g.material.dispose(); burst(v.position.x, 0.6, v.position.z, 0xffe08a, 16, { g: 1, up: 2, s: 0.04 }); });
  }
  function swing(o) { // toma impulso y descarga el golpe
    var arm = armOf(o), fig = o.children[0], a = o.rotation.y, x = o.position.x, z = o.position.z, beast = !arm;
    return anim(0.2, function (k) { if (arm) arm.rotation.x = -ease(k) * 1.5; fig.rotation.x = -0.14 * k; })
      .then(function () { return anim(0.11, function (k) { if (arm) arm.rotation.x = -1.5 + k * 2.3; fig.rotation.x = -0.14 + k * 0.42; var l = k * (beast ? 0.4 : 0.2); o.position.set(x + Math.sin(a) * l, beast ? Math.sin(k * PI) * 0.3 : 0, z + Math.cos(a) * l); }); })
      .then(function () {
        Sound.sfx('golpe'); cam.shake = 0.05;
        anim(0.28, function (k) { if (arm) arm.rotation.x = 0.8 * (1 - k); fig.rotation.x = 0.28 * (1 - k); });
      });
  }
  function fall(v, dx, dz, hard) { // cae empujada en la dirección del golpe
    var fig = v.children[0], col = pal(v.userData.side), x = v.position.x, z = v.position.z, tower = v.userData.type === 4, y0 = v.rotation.y;
    v.children[1].visible = false;
    burst(x, 0.6, z, col.a, hard ? 16 : 10, { v: 1.7 }); burst(x, 0.6, z, tower ? 0xb8b0a0 : col.b, tower ? 26 : 7, { v: 1.8, s: tower ? 0.1 : 0.045 });
    Sound.sfx(tower ? 'roca' : 'caida', 0.05); if (tower) cam.shake = 0.1;
    if (tower) return anim(0.6, function (k) { fig.position.y = -k * k * 1.1; fig.rotation.z = Math.sin(k * 40) * 0.03 * (1 - k); if (Math.random() < 0.2) dust(x, z, 2); }).then(function () { v.visible = false; });
    // eje horizontal perpendicular al golpe, en coordenadas de la pieza
    var ax = new T.Vector3(dz, 0, -dx).applyAxisAngle(new T.Vector3(0, 1, 0), -y0).normalize();
    return anim(0.42, function (k) { fig.quaternion.setFromAxisAngle(ax, k * k * 1.5); v.position.set(x + dx * k * 0.3, 0.12 * k, z + dz * k * 0.3); })
      .then(function () { dust(v.position.x, v.position.z, 7); return anim(0.3, function (k) { v.position.y = 0.12 - k * 0.5; v.scale.setScalar(1 - k * 0.35); }); })
      .then(function () { v.visible = false; });
  }

  function animateMove(m, mover, victim, rook, rookTo) {
    var tx = X(m.to), tz = Z(m.to), us = mover.userData.side, home = us === 1 ? PI : 0, all;
    if (!victim) {
      all = walk(mover, tx, tz);
      if (rook) all = Promise.all([all, wait(0.15).then(function () { return walk(rook, X(rookTo), Z(rookTo), home); })]);
      return all.then(function () { return turnTo(mover, home, 0.12); });
    }
    if (!opt.combat) { wait(0.25).then(function () { Sound.sfx('golpe'); fall(victim, 0, -us, false); }); return walk(mover, tx, tz).then(function () { return wait(0.25); }); }
    var vx = victim.position.x, vz = victim.position.z, dx = vx - mover.position.x, dz = vz - mover.position.z, d = Math.hypot(dx, dz); dx /= d; dz /= d;
    var ang = Math.atan2(dx, dz), kind = mover.userData.attack, hit;
    turnTo(victim, ang + PI, 0.25);
    if (kind === 'golpe') {
      hit = (d > 1.45 ? walk(mover, vx - dx * 0.92, vz - dz * 0.92) : turnTo(mover, ang, 0.18)).then(function () { return swing(mover); });
    } else {
      hit = turnTo(mover, ang, 0.2).then(function () {
        if (kind === 'luz') { var arm = armOf(mover); if (arm) anim(0.7, function (k) { arm.position.y = arm.userData.y0 = (arm.userData.y0 || arm.position.y); arm.rotation.x = -Math.sin(PI * k) * 0.6; }); return light(victim); }
        return shoot(mover, victim, kind).then(function () { if (kind === 'roca') Sound.sfx('roca'); });
      });
    }
    return hit.then(function () { return fall(victim, dx, dz, kind === 'roca'); }).then(function () { return walk(mover, tx, tz); }).then(function () { return turnTo(mover, home, 0.14); });
  }

  function playMove(m) {
    var g = gen, us = st.turn; busy = true; selected = -1; hintMove = null; cursor = cursor >= 0 ? m.to : -1; $('tip').hidden = true;
    var mover = pieceAt[m.from], victim = m.cap ? pieceAt[m.flag === 1 ? m.to - 8 * us : m.to] : null;
    var rook = m.flag === 2 ? pieceAt[m.to + 1] : m.flag === 3 ? pieceAt[m.to - 2] : null, rookTo = m.flag === 2 ? m.to - 1 : m.to + 1;
    if (clock) clock[us === 1 ? 0 : 1] += (CLOCKS[cfg.clock] || [0, 0])[1];
    commit(m);
    // Quien recargue a mitad de la animación no pierde la jugada.
    judge(); save();
    var ended = over; over = null;
    clear(marks); refreshHUD();
    (mover && !reduce ? animateMove(m, mover, victim, rook, rookTo) : Promise.resolve()).then(function () {
      if (g !== gen) return;
      if (reduce) Sound.sfx(m.cap ? 'golpe' : 'apoyo');
      over = ended; vs = st; busy = false;
      if (over && over.how === 'mate') { over = null; syncScene(); over = ended; finale(g); return; }
      syncScene();
      if (m.promo) burst(X(m.to), 0.8, Z(m.to), 0xffd860, 26, { up: 3, g: 5 });
      if (Chess.inCheck(st, st.turn) && !over) Sound.sfx('jaque');
      refreshHUD();
      if (over) { save(); wait(0.6).then(function () { if (g === gen) showEnd(); }); return; }
      nextTurn();
    });
  }
  // Jaque mate: cae el rey, el ejército vencedor festeja y la cámara da una vuelta corta.
  function finale(g) {
    var k = pieceAt[Chess.kingSq(st.b, -over.winner)], win = over.winner, lost = solo() && win !== cfg.human;
    busy = true; refreshHUD(); save();
    function done() { if (g !== gen) return; busy = false; syncScene(); refreshHUD(); showEnd(); }
    if (reduce || !k) { Sound.sfx(lost ? 'derrota' : 'victoria'); done(); return; }
    var fig = k.children[0], az = cam.az; k.children[1].visible = false;
    wait(0.35).then(function () { Sound.sfx('caida', 0.35); return anim(0.6, function (q) { fig.rotation.x = -q * q * PI / 2; fig.position.set(0, 0.36 * q, 0.3 * q); }); }).then(function () {
      if (g !== gen) return;
      cam.shake = 0.08; dust(k.position.x, k.position.z, 10); Sound.sfx(lost ? 'derrota' : 'victoria');
      var team = piecesGroup.children.filter(function (o) { return o.userData.side === win; }), col = pal(win);
      for (var i = 0; i < 5; i++) wait(0.3 * i).then(function () { if (g === gen) burst((Math.random() - 0.5) * 6, 2.6, (Math.random() - 0.5) * 6, Math.random() < 0.5 ? col.a : 0xffd860, 26, { up: 2.4, g: 4, dur: 1.3, v: 2 }); });
      return anim(2.4, function (q) {
        team.forEach(function (o, n) { var w = Math.abs(Math.sin(q * 15 + n * 0.7)); o.position.y = o.userData.type === 4 ? 0 : w * 0.24; var a = armOf(o); if (a) a.rotation.x = -w * 0.9; });
        if (cam.azT == null && !nPtr) { cam.az = az + ease(q) * 0.5; applyCam(); }
      });
    }).then(done);
  }
  function nextTurn() {
    if (solo() && st.turn !== cfg.human) think();
    else if (!solo() && opt.turn) cam.azT = st.turn === 1 ? 0 : PI;
  }

  // ---------- Máquina ----------
  function ask(level, cb, o) {
    var id = ++reqId, op = { line: hist.map(function (h) { return sqName(h.m.from) + sqName(h.m.to); }).join(' '), past: [startHash].concat(hist.map(function (h) { return h.h; })) };
    if (o && o.ms) op.ms = o.ms;
    function deliver(mv) { if (id === reqId) cb(mv); }
    function local() { op.ms = Math.min(op.ms || 1200, 1200); setTimeout(function () { if (id === reqId) deliver(Chess.search(st, level, op)); }, 60); }
    if (!worker && !workerDead) {
      try {
        worker = new Worker('engine.js');
        worker.onmessage = function (e) { var j = jobs[e.data.id]; delete jobs[e.data.id]; if (j) j.deliver(e.data.move); };
        worker.onerror = function () { workerDead = true; worker = null; var js = jobs; jobs = {}; for (var k in js) js[k].local(); };
      } catch (err) { workerDead = true; worker = null; }
    }
    if (worker) { jobs[id] = { deliver: deliver, local: local }; worker.postMessage({ id: id, level: level, opt: op, st: { b: Array.from(st.b), turn: st.turn, castle: st.castle, ep: st.ep, half: st.half, full: st.full } }); }
    else local();
  }
  var startHash = [st.lo, st.hi];
  function match(mv) { return (mv && legalNow.filter(function (x) { return x.from === mv.from && x.to === mv.to && x.promo === mv.promo; })[0]) || legalNow[0]; }
  function think() {
    thinking = true; refreshHUD();
    var t0 = performance.now(), id0, left = clock && clock[st.turn === 1 ? 0 : 1];
    ask(cfg.level, function (mv) {
      id0 = reqId;
      setTimeout(function () { if (id0 !== reqId || over) return; thinking = false; playMove(match(mv)); }, Math.max(0, 500 - (performance.now() - t0)));
    }, { ms: left != null ? Math.max(120, left * 25) : 0 });
  }
  function hint() {
    if (!playable() || hinting) return;
    hinting = true; $('btn-hint').disabled = true;
    ask(3, function (mv) { hinting = false; if (!playable()) { refreshHUD(); return; } selected = -1; hintMove = match(mv); updateMarks(); refreshHUD(); });
  }

  function undoCount() { return solo() && st.turn === cfg.human && !(over && over.how !== 'mate' && !over.why) ? 2 : 1; }
  function undo() {
    var n = undoCount();
    if (busy || !hist.length || hist.length < n) return;
    reqId++; gen++; thinking = hinting = false; $('endgame').hidden = true;
    while (n--) { var h = hist.pop(); Chess.unmake(st, h.m, h.u); }
    if (clock) clock = hist.length && hist[hist.length - 1].clk ? hist[hist.length - 1].clk.slice() : [CLOCKS[cfg.clock][0], CLOCKS[cfg.clock][0]];
    legalNow = Chess.legal(st); over = null; selected = -1; hintMove = null; viewIdx = null; vs = st;
    syncScene(); refreshHUD(); save(); nextTurn();
  }
  function finish(o) { reqId++; gen++; thinking = hinting = busy = false; anims.length = 0; viewIdx = null; vs = st; selected = -1; over = o; syncScene(); refreshHUD(); save(); if (o.winner) Sound.sfx(solo() && o.winner !== cfg.human ? 'derrota' : 'victoria'); showEnd(); }

  // ---------- Repaso ----------
  function setView(i) {
    if (busy || !started) return;
    if (i != null) { i = clamp(i, 0, hist.length); if (i === hist.length) i = null; }
    viewIdx = i; selected = -1; hintMove = null;
    if (i == null) vs = st;
    else { vs = Chess.newState(); for (var k = 0; k < i; k++) Chess.make(vs, hist[k].m); }
    Sound.sfx('apoyo'); syncScene(); refreshHUD();
  }
  function stepView(d) { setView((viewIdx == null ? hist.length : viewIdx) + d); }

  // ---------- Interfaz ----------
  function sideWord(side) { return side === 1 ? 'blancas' : 'negras'; }
  function fmt(t) { t = Math.max(0, t); if (t < 20) return '0:' + (t < 10 ? '0' : '') + t.toFixed(1); t = Math.ceil(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function drawClock() { ['w', 'b'].forEach(function (s, i) { var e = $('clk-' + s); e.hidden = !clock || menuOpen; if (clock) { e.textContent = fmt(clock[i]); e.classList.toggle('low', clock[i] < 20); } }); }
  function refreshHUD() {
    var c = shown(), mat = 0;
    for (var q = 0; q < 64; q++) { var pc = vs.b[q]; if (pc) mat += (pc > 0 ? 1 : -1) * WORTH[Math.abs(pc)]; }
    [1, -1].forEach(function (side) {
      var s = side === 1 ? 'w' : 'b', who = c.mode === '2p' ? '' : side === c.human ? ' · vos' : ' · ' + LEVEL[c.level], adv = mat * side;
      $('side-' + s).textContent = (side === 1 ? 'Blancas' : 'Negras') + who;
      $('name-' + s).textContent = army(side).name;
      $('adv-' + s).textContent = adv > 0 ? '+' + adv : '';
      var p = pal(side); $('chip-' + s).style.background = 'linear-gradient(135deg,' + hex(p.a) + ' 50%,' + hex(p.b) + ' 50%)';
      $('plate-' + s).classList.toggle('on', started && !over && st.turn === side);
    });
    drawClock();
    var main = '', sub = '', alert = false;
    if (started && viewIdx != null) { main = 'Repaso'; sub = viewIdx ? 'Jugada ' + Math.ceil(viewIdx / 2) + ' · ' + hist[viewIdx - 1].san + ' · tocá el tablero para volver' : 'Posición inicial · tocá el tablero para volver'; }
    else if (over) { main = over.how === 'mate' ? 'Jaque mate' : !over.winner ? 'Tablas' : solo() && over.winner !== cfg.human ? 'Derrota' : 'Victoria'; sub = over.winner ? 'Gana ' + army(over.winner).name : 'Empate'; alert = !!over.winner; }
    else if (started) {
      var chk = Chess.inCheck(st, st.turn);
      if (thinking) main = 'Piensa ' + army(st.turn).name + '…';
      else if (solo()) main = st.turn !== cfg.human ? 'Turno de ' + army(st.turn).name : chk ? 'Tu rey está en jaque' : 'Tu turno';
      else main = (chk ? 'Jaque a las ' : 'Mueven las ') + sideWord(st.turn);
      alert = chk && !thinking;
      if (hintMove) sub = 'Pista: ' + unitName(st.turn, Math.abs(hintMove.p)) + ' de ' + sqName(hintMove.from) + ' a ' + sqName(hintMove.to);
      else if (cursor >= 0) { var cp = st.b[cursor]; sub = sqName(cursor) + (cp ? ' · ' + unitName(cp > 0 ? 1 : -1, Math.abs(cp)) + ' (' + TYPE[Math.abs(cp)] + ')' : ' · libre'); }
      else if (selected >= 0 && st.b[selected]) { var p = st.b[selected]; sub = unitName(p > 0 ? 1 : -1, Math.abs(p)) + ' · se mueve como ' + TYPE[Math.abs(p)]; }
      else if (hist.length) sub = 'Última jugada: ' + hist[hist.length - 1].san;
      else sub = 'Tocá una pieza para ver adónde puede ir';
    }
    if ($('status-main').textContent !== main) $('status-main').textContent = main;
    if ($('status-sub').textContent !== sub) $('status-sub').textContent = sub;
    $('status').classList.toggle('alert', alert);
    $('btn-undo').disabled = !started || busy || hist.length < undoCount();
    $('btn-hint').disabled = !playable() || hinting;
    $('btn-hint').textContent = hinting ? 'Pensando…' : 'Pista';
    $('btn-resign').disabled = !!over; $('btn-draw').hidden = solo(); $('btn-draw').disabled = !!over;
    var ol = $('move-list'), cur = viewIdx == null ? hist.length : viewIdx; ol.textContent = '';
    if (!hist.length) { var e = document.createElement('li'); e.className = 'empty'; e.textContent = 'Todavía no se movió ninguna pieza.'; ol.appendChild(e); }
    for (var i = 0; i < hist.length; i += 2) {
      var li = document.createElement('li'), no = document.createElement('span'); no.textContent = (i / 2 + 1) + '.'; li.appendChild(no);
      [i, i + 1].forEach(function (j) {
        if (!hist[j]) return;
        var b = document.createElement('button'); b.type = 'button'; b.textContent = hist[j].san; b.dataset.i = j + 1; if (cur === j + 1) b.setAttribute('aria-current', 'step'); li.appendChild(b);
      });
      ol.appendChild(li);
    }
    var act = ol.querySelector('[aria-current]'); if (act) ol.scrollTop = act.offsetTop - ol.clientHeight / 2;
    $('nav-first').disabled = $('nav-prev').disabled = !hist.length || cur === 0; $('nav-next').disabled = $('nav-last').disabled = viewIdx == null;
    var hud = started && !menuOpen;
    $('hud-bottom').hidden = $('moves').hidden = $('hud-top').hidden = !hud;
    dirty = true;
  }
  $('move-list').addEventListener('click', function (e) { var i = e.target.dataset && e.target.dataset.i; if (i) setView(Number(i)); });
  $('nav-first').onclick = function () { setView(0); }; $('nav-prev').onclick = function () { stepView(-1); };
  $('nav-next').onclick = function () { stepView(1); }; $('nav-last').onclick = function () { setView(null); };

  function askPromo(ms) {
    var box = $('promo-opts'); box.textContent = '';
    [5, 4, 3, 2].forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
      b.textContent = GLY[t] + '\uFE0E ' + unitName(st.turn, t) + ' (' + TYPE[t] + ')';
      b.addEventListener('click', function () { $('promo').hidden = true; if (playable()) playMove(ms.filter(function (m) { return m.promo === t; })[0]); });
      box.appendChild(b);
    });
    $('promo').hidden = false; box.firstChild.focus();
  }
  function showRoster() {
    var g = $('roster-grid'); g.textContent = '';
    function cell(t, cls) { var d = document.createElement('div'); d.textContent = t; if (cls) d.className = cls; g.appendChild(d); }
    cell('Pieza', 'th'); cell('Blancas · ' + army(1).name, 'th'); cell('Negras · ' + army(-1).name, 'th');
    [6, 5, 4, 3, 2, 1].forEach(function (t) { cell(GLY[t] + '\uFE0E ' + TYPE[t].charAt(0).toUpperCase() + TYPE[t].slice(1), 'pc'); cell(unitName(1, t)); cell(unitName(-1, t)); });
    $('options').hidden = true; $('roster').hidden = false; $('btn-roster-close').focus();
  }
  function showEnd() {
    if (!over) return;
    var n = Math.ceil(hist.length / 2), h, p, won = over.winner === cfg.human, A = over.winner && army(over.winner).name, again = 'Revancha';
    if (over.winner) {
      var how = over.how === 'mate' ? 'jaque mate en ' + n + (n === 1 ? ' jugada' : ' jugadas') : over.how === 'tiempo' ? 'tiempo' : 'abandono';
      if (solo()) { h = won ? 'Victoria' : 'Derrota'; p = won ? 'Ganaste con ' + A + ' por ' + how + '.' : 'Ganó ' + A + ' por ' + how + '.'; }
      else { h = 'Gana ' + A; p = 'Las ' + sideWord(over.winner) + ' ganan por ' + how + '.'; }
    } else { h = 'Tablas'; p = over.why; }
    if (cfg.mode === 'camp') {
      if (won && !over.counted) { over.counted = true; camp.step++; saveCamp(); save(); }
      if (won && camp.step >= CAMP_LEVELS.length) { h = 'Imperio total'; p = Armies.byId[camp.army].name + ' venció a los siete ejércitos. La campaña es tuya.'; again = 'Empezar otra campaña'; }
      else if (won) { p += ' Llevás ' + camp.step + ' de ' + CAMP_LEVELS.length + ' batallas ganadas.'; again = 'Siguiente batalla'; }
      else { p += ' El territorio sigue en disputa.'; again = 'Reintentar batalla'; }
    }
    $('end-h').textContent = h; $('end-p').textContent = p; $('btn-rematch').textContent = again;
    $('endgame').hidden = false; $('btn-rematch').focus();
  }

  // ---------- Menú ----------
  function buildArmyPickers() {
    ['w', 'b'].forEach(function (s) {
      var box = $('armies-' + s);
      Armies.list.forEach(function (A) {
        var lab = document.createElement('label'), inp = document.createElement('input'), card = document.createElement('span');
        inp.type = 'radio'; inp.name = 'army-' + s; inp.value = A.id; inp.id = 'army-' + s + '-' + A.id; card.className = 'card';
        var sw = document.createElement('span'); sw.className = 'swatch'; sw.style.background = 'linear-gradient(135deg,' + hex(A.pal.a) + ' 50%,' + hex(A.pal.b) + ' 50%)';
        var tx = document.createElement('span'), b = document.createElement('b'), sm = document.createElement('small');
        b.textContent = A.name; sm.textContent = A.lema; sm.title = A.lema + ' (' + A.pais + ')';
        tx.appendChild(b); tx.appendChild(sm); card.appendChild(sw); card.appendChild(tx); lab.appendChild(inp); lab.appendChild(card); box.appendChild(lab);
      });
    });
  }
  function formFromDraft() {
    var isCamp = draft.mode === 'camp', rivals = isCamp ? campaign(draft) : null;
    $('mode-' + draft.mode).checked = true;
    $(draft.human === 1 ? 'human-w' : 'human-b').checked = true;
    $('level-' + draft.level).checked = true; $('land-' + draft.land).checked = true; $('clock-' + draft.clock).checked = true;
    $('army-w-' + (isCamp ? camp.army : draft.armyW)).checked = true; $('army-b-' + draft.armyB).checked = true;
    $('fs-color').hidden = $('fs-level').hidden = draft.mode !== '1p';
    $('fs-black').hidden = $('fs-clock').hidden = $('fs-land').hidden = isCamp; $('fs-camp').hidden = !isCamp;
    $('leg-w').textContent = isCamp ? 'Tu ejército' : 'Ejército de las blancas';
    $('btn-start').textContent = isCamp ? (camp.step >= CAMP_LEVELS.length ? 'Empezar otra campaña' : 'Ir a la batalla ' + (camp.step + 1)) : 'Comenzar batalla';
    if (isCamp) {
      var ol = $('camp-list'); ol.textContent = '';
      rivals.forEach(function (A, i) {
        var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
        li.className = i < camp.step ? 'won' : i === camp.step ? 'now' : ''; a.textContent = A.name; b.textContent = i < camp.step ? 'Conquistado' : LEVEL[CAMP_LEVELS[i]];
        li.appendChild(a); li.appendChild(b); ol.appendChild(li);
      });
      $('camp-reset').hidden = !camp.step;
    }
  }
  function val(name) { var e = document.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : null; }
  $('menu').addEventListener('change', function (e) {
    var was = draft.mode; draft.mode = val('mode');
    if (draft.mode === 'camp') {
      if (e.target.name === 'army-w' && e.target.value !== camp.army) { camp = { army: e.target.value, step: 0 }; saveCamp(); }
    } else if (was === 'camp') { draft = Object.assign({}, cfg.mode === 'camp' ? { human: 1, level: 2, armyW: 'roma', armyB: 'japon', land: 'negras', clock: '0' } : cfg, { mode: draft.mode }); }
    else { draft.human = Number(val('human')); draft.level = Number(val('level')); draft.armyW = val('army-w'); draft.armyB = val('army-b'); draft.land = val('land'); draft.clock = val('clock'); }
    formFromDraft(); preview();
    if (!started) save();
  });
  function preview() { trimProtos(); syncScene(); refreshHUD(); resize(); }
  $('camp-reset').addEventListener('click', function () { camp.step = 0; saveCamp(); formFromDraft(); preview(); });
  function openMenu() {
    if (busy) { gen++; anims.length = 0; busy = false; judge(); }
    reqId++; thinking = hinting = false;
    viewIdx = null; vs = st; draft = Object.assign({}, cfg); menuOpen = true; selected = cursor = -1; hintMove = null;
    if (draft.mode === 'camp' && over && over.winner === cfg.human) st = vs = st;
    formFromDraft(); $('menu').hidden = false; $('menu').scrollTop = 0; $('btn-resume').hidden = !started; cam.azT = null; cam.polT = menuPol(); cam.zoom = 1; $('endgame').hidden = $('options').hidden = true;
    preview();
  }
  function closeMenu() {
    menuOpen = false; $('menu').hidden = true; cam.polT = homePol(); trimProtos(); syncScene(); refreshHUD(); resize(); Sound.music(landId());
    if (started && !over && !thinking) nextTurn();
  }
  function startGame() {
    Sound.unlock();
    reqId++; gen++; thinking = hinting = busy = false; anims.length = 0;
    if (menuOpen) cfg = Object.assign({}, draft);
    if (cfg.mode === 'camp') { if (camp.step >= CAMP_LEVELS.length) { camp.step = 0; saveCamp(); } campaign(cfg); }
    st = vs = Chess.newState(); hist = []; viewIdx = null; legalNow = Chess.legal(st); over = null; selected = cursor = -1; hintMove = null; started = true;
    var ck = CLOCKS[cfg.clock]; clock = ck ? [ck[0], ck[0]] : null;
    $('endgame').hidden = true;
    var az = solo() && cfg.human === -1 ? PI : 0;
    if (reduce) { cam.az = az; cam.pol = homePol(); } else { cam.azT = az; }
    cam.zoom = 1; closeMenu(); save();
  }

  $('btn-start').addEventListener('click', startGame);
  $('btn-resume').addEventListener('click', closeMenu);
  $('btn-menu').addEventListener('click', openMenu);
  $('btn-undo').addEventListener('click', undo);
  $('btn-hint').addEventListener('click', hint);
  $('btn-view').addEventListener('click', function () { var base = Math.round(cam.az / PI) * PI + PI; cam.zoom = 1; if (reduce) { cam.az = base; cam.pol = homePol(); applyCam(); } else { cam.azT = base; cam.polT = homePol(); } });
  $('btn-moves').addEventListener('click', function () { var on = $('moves').classList.toggle('open'); this.setAttribute('aria-pressed', String(on)); });
  $('btn-options').addEventListener('click', function () { $('options').hidden = false; $('btn-options-close').focus(); });
  $('btn-options-close').addEventListener('click', function () { $('options').hidden = true; });
  $('btn-roster').addEventListener('click', showRoster);
  $('btn-roster-close').addEventListener('click', function () { $('roster').hidden = true; });
  $('btn-resign').addEventListener('click', function () { $('options').hidden = true; if (!over) finish({ how: 'abandono', winner: solo() ? -cfg.human : -st.turn }); });
  $('btn-draw').addEventListener('click', function () { $('options').hidden = true; if (!over) finish({ why: 'Los dos bandos acordaron la paz.' }); });
  $('btn-pgn').addEventListener('click', function () {
    var b = this; function say(t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copiar partida (PGN)'; }, 1800); }
    function no() { $('pgn-text').hidden = false; $('pgn-text').value = pgn(); $('pgn-text').select(); }
    try { navigator.clipboard.writeText(pgn()).then(function () { say('Copiada'); }, no); } catch (e) { no(); }
  });
  $('btn-rematch').addEventListener('click', startGame);
  $('btn-end-menu').addEventListener('click', openMenu);
  $('btn-end-view').addEventListener('click', function () { $('endgame').hidden = true; });
  ['symbols', 'sfx', 'music', 'combat', 'turn'].forEach(function (k) { $('opt-' + k).addEventListener('change', function () { opt[k] = this.checked; Sound.set(opt); if (!busy) syncScene(); if (k === 'turn' && started && !solo() && opt.turn) nextTurn(); save(); }); });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { $('roster').hidden = $('options').hidden = true; if (!$('promo').hidden) { $('promo').hidden = true; } if (selected >= 0) select(-1); return; }
    var tag = document.activeElement && document.activeElement.tagName;
    if (menuOpen || !started || document.querySelector('.veil:not([hidden])')) return;
    var mv = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (mv && tag !== 'INPUT') {
      e.preventDefault(); if (busy) return;
      if (document.activeElement !== canvas) canvas.focus();
      var f = Math.cos(cam.az) >= 0 ? 1 : -1;
      if (cursor < 0) cursor = selected >= 0 ? selected : st.turn === 1 ? 12 : 52;
      else cursor = clamp((cursor >> 3) + mv[1] * f, 0, 7) * 8 + clamp((cursor & 7) + mv[0] * f, 0, 7);
      updateMarks(); refreshHUD();
    } else if ((e.key === 'Enter' || e.key === ' ') && cursor >= 0 && tag !== 'BUTTON') { e.preventDefault(); onSquare(cursor); }
    else if (e.key === ',') stepView(-1); else if (e.key === '.') stepView(1);
  });

  // ---------- Guardado ----------
  function snapshot() {
    return { v: 2, cfg: started ? cfg : draft, opt: opt, started: started, clock: clock, over: over && !(over.how === 'mate') && !(over.why && over.auto) ? over : null, counted: !!(over && over.counted),
      moves: hist.map(function (h) { return [h.m.from, h.m.to, h.m.promo]; }) };
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); } catch (e) { /* sin almacenamiento */ } }
  function saveCamp() { try { localStorage.setItem(CAMP_KEY, JSON.stringify(camp)); } catch (e) { /* sin almacenamiento */ } }
  function restore(d) {
    if (!d || !d.cfg) return;
    var c = d.cfg;
    if (c.mode === '1p' || c.mode === '2p' || c.mode === 'camp') cfg.mode = c.mode;
    if (c.human === 1 || c.human === -1) cfg.human = c.human;
    if (LEVEL[c.level]) cfg.level = c.level;
    if (Armies.byId[c.armyW]) cfg.armyW = c.armyW;
    if (Armies.byId[c.armyB]) cfg.armyB = c.armyB;
    if (c.land === 'blancas' || c.land === 'negras' || c.land === 'sala') cfg.land = c.land;
    if (c.clock in CLOCKS) cfg.clock = c.clock;
    if (c.symbols === false) opt.symbols = false; // partidas guardadas por la primera versión
    if (d.opt) Object.keys(opt).forEach(function (k) { if (typeof d.opt[k] === 'boolean') opt[k] = d.opt[k]; });
    if (!d.started) return;
    if (CLOCKS[cfg.clock]) clock = Array.isArray(d.clock) && d.clock.length === 2 ? d.clock.map(Number) : [CLOCKS[cfg.clock][0], CLOCKS[cfg.clock][0]];
    (d.moves || []).every(function (mv) {
      var m = legalNow.filter(function (x) { return x.from === mv[0] && x.to === mv[1] && x.promo === mv[2]; })[0];
      if (m) commit(m);
      return !!m;
    });
    started = true; judge();
    if (!over && d.over) over = d.over;
    if (over && d.counted) over.counted = true;
  }

  // ---------- Bucle ----------
  var last = performance.now(), tAir = 0, slow = 0, fast = 0, clkShown = 0, savedAt = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var raw = (now - last) / 1000, dt = Math.min(0.1, raw), moving = false; last = now;
    if (clock && started && !menuOpen && !over && !busy && hist.length) {
      var ci = st.turn === 1 ? 0 : 1, before = clock[ci]; clock[ci] -= Math.min(raw, 5);
      if (before > 0 && before < 10 && Math.ceil(before) !== Math.ceil(clock[ci])) Sound.sfx('tictac');
      if (now - clkShown > 100) { clkShown = now; drawClock(); }
      if (now - savedAt > 5000) { savedAt = now; save(); }
      if (clock[ci] <= 0) { clock[ci] = 0; finish({ how: 'tiempo', winner: -st.turn }); }
    }
    if (spin && menuOpen && !started && !reduce) { cam.az += dt * 0.07; applyCam(); }
    if (cam.azT != null || cam.polT != null) {
      if (cam.azT != null) { var d = Math.atan2(Math.sin(cam.azT - cam.az), Math.cos(cam.azT - cam.az)); if (Math.abs(d) < 0.003) { cam.az = cam.azT; cam.azT = null; } else cam.az += d * Math.min(1, dt * 4.5); }
      if (cam.polT != null) { var e = cam.polT - cam.pol; if (Math.abs(e) < 0.003 || reduce) { cam.pol = cam.polT; cam.polT = null; } else cam.pol += e * Math.min(1, dt * 4.5); }
      applyCam();
    }
    if (anims.length) {
      moving = true; var list = anims; anims = [];
      list.forEach(function (a) { a.t += dt; var k = Math.min(1, a.t / a.dur); a.fn(k); if (k < 1) anims.push(a); else a.res(); });
      touch();
    }
    if (cam.shake > 0) { cam.shake = Math.max(0, cam.shake - dt * 0.4); applyCam(); }
    if (selected >= 0 && !reduce && pieceAt[selected] && !busy) { pieceAt[selected].position.y = 0.14 + Math.sin(now * 0.005) * 0.03; touch(); }
    // El clima anda a unos 30 cuadros por segundo para no gastar batería.
    tAir += dt;
    if (!reduce && world.animated() && tAir > 0.032) { world.update(tAir, now / 1000); tAir = 0; dirty = true; }
    if (dirty) {
      dirty = false; renderer.render(scene, camera);
      if (moving && raw < 0.5) { // equipos lentos: baja la resolución
        if (raw > 0.036) slow++; else fast++;
        if (slow + fast > 60) { if (slow > 35 && pixel > 0.75) { pixel = Math.max(0.75, pixel * 0.8); renderer.setPixelRatio(pixel); resize(); } slow = fast = 0; }
      }
    }
  }

  // ---------- Arranque ----------
  function boot(data) {
    var d = data && data.cfg ? data : null;
    try { var c = JSON.parse(localStorage.getItem(CAMP_KEY) || 'null'); if (c && Armies.byId[c.army]) camp = { army: c.army, step: clamp(c.step | 0, 0, CAMP_LEVELS.length) }; } catch (e) { /* sin almacenamiento */ }
    if (!d) { try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { d = null; } }
    try { restore(d); } catch (e) { st = vs = Chess.newState(); hist = []; legalNow = Chess.legal(st); started = false; over = null; clock = null; }
    Sound.set(opt);
    ['symbols', 'sfx', 'music', 'combat', 'turn'].forEach(function (k) { $('opt-' + k).checked = opt[k]; });
    buildArmyPickers();
    draft = Object.assign({}, cfg); formFromDraft();
    if (started) { cam.az = solo() ? (cfg.human === -1 ? PI : 0) : (st.turn === 1 ? 0 : PI); menuOpen = false; $('menu').hidden = true; Sound.music(landId()); }
    cam.pol = menuOpen ? menuPol() : homePol();
    syncScene(); refreshHUD(); resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    requestAnimationFrame(frame);
    if (started) { if (over) showEnd(); else nextTurn(); }
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(snapshot);
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
})();

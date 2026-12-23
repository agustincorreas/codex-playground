/* Imperios en jaque: escena, interacción y flujo de la partida.
   Depende de THREE (r128), Chess (engine.js), Armies (armies.js), Actors (actors.js), World (world.js) y Sound (audio.js). */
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
  var opt = { symbols: true, sfx: true, music: true, combat: true, turn: true, cine: true, blood: true }, view = 'tablero';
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
    var pr = protos[k] = protos[k] || Armies.build(id, type, side, alt), sp = Armies.spawn(pr);
    var o = new T.Group(), fig = new T.Group(), h = pr.info.h;
    fig.name = 'fig'; fig.add(sp.base, sp.fig); o.add(fig);
    var b = badge(side, type); b.position.y = h + 0.24; b.scale.setScalar(badgeNow()); b.position.y = h + 0.12 + badgeNow() * 0.4; b.visible = opt.symbols; o.add(b);
    var hit = new T.Mesh(new T.CylinderGeometry(0.27, 0.38, Math.min(h, 1.25), 8), hitMat); hit.position.y = Math.min(h, 1.25) / 2; hit.name = 'hit'; o.add(hit);
    o.rotation.y = side === 1 ? PI : 0;
    o.userData = Object.assign({ side: side, type: type, rig: sp.rig, skel: sp.skeleton, base: sp.base, body: sp.fig, seed: Math.random() }, pr.info);
    Actors.pose(o, {});
    return o;
  }
  var badgeSize = 0.3;
  function badgeNow() { return menuOpen || view === 'tablero' ? badgeSize : view === 'campo' ? 0.2 : 0.15; }
  function clearPieces(g) { g.children.forEach(function (o) { o.userData.skel.dispose(); o.children[2].geometry.dispose(); }); clear(g); }
  function clear(g) { while (g.children.length) g.remove(g.children[0]); }
  function trimProtos() { // libera miniaturas de ejércitos que ya no están en juego
    var keep = {}; [1, -1].forEach(function (s) { keep[armyId(s) + '|' + isAlt(s) + '|' + s] = 1; });
    Object.keys(protos).forEach(function (k) {
      if (keep[k.slice(0, k.lastIndexOf('|'))]) return;
      Armies.discard(protos[k]); delete protos[k];
    });
  }

  function graveSpot(cap, i) { // las capturadas esperan al costado del bando que las tomó
    var s = cap < 0 ? 1 : -1;
    return [s * (5.25 + Math.floor(i / 8) * 0.7), FLOOR, s * (3.6 - (i % 8) * 0.7)];
  }
  function syncScene() {
    world.set(landId());
    clearPieces(piecesGroup); clearPieces(graveGroup); clear(fxGroup); fight = avaObj = null; focusObj = null; pieceAt = {}; hitList = [];
    for (var sq = 0; sq < 64; sq++) {
      if (!vs.b[sq]) continue;
      var o = makePiece(vs.b[sq]);
      o.position.set(X(sq), 0, Z(sq)); o.userData.sq = sq; o.userData.seed = (sq * 0.377) % 1;
      piecesGroup.add(o); pieceAt[sq] = o; hitList.push(o.children[2]);
      if (over && over.winner && viewIdx == null && vs.b[sq] === -6 * over.winner) { var dk = Actors.deaths.rodillas; Actors.pose(o, dk[dk.length - 1][1]); o.userData.acting = true; o.userData.base.visible = o.children[1].visible = false; }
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
  var puffTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  function puffMat(color) { var m = flat(color, 0.4); m.map = puffTex; return m; }
  function flat(color, op) { return new T.MeshBasicMaterial({ color: new T.Color(color).convertSRGBToLinear(), transparent: true, opacity: op, depthWrite: false, toneMapped: false, fog: false }); }
  var mLast = flat(0xe0b040, 0.42), mSel = flat(0xffd050, 0.7), mDot = flat(0xffd860, 0.95), mRing = flat(0xff5a3c, 0.95), mCheck = flat(0xe0301c, 0.7), mHint = flat(0x40d8c0, 0.65), mHov = flat(0xffffff, 0.22), mCur = flat(0xffffff, 0.95);
  function mark(geo, mat, sq, y) { var m = new T.Mesh(geo, mat); m.rotation.x = -PI / 2; m.position.set(X(sq), y, Z(sq)); m.renderOrder = 2; marks.add(m); }
  function updateMarks() {
    clear(marks);
    var li = viewIdx == null ? hist.length : viewIdx;
    if (li > 0) { var l = hist[li - 1].m; mark(sqGeo, mLast, l.from, 0.004); mark(sqGeo, mLast, l.to, 0.004); }
    if (Chess.inCheck(vs, vs.turn)) mark(sqGeo, mCheck, Chess.kingSq(vs.b, vs.turn), 0.006);
    if (hintMove) { mark(sqGeo, mHint, hintMove.from, 0.007); mark(sqGeo, mHint, hintMove.to, 0.007); }
    if (drag && drag.on && drag.to !== drag.sq) mark(sqGeo, mHint, drag.to, 0.01);
    else if (hoverSq >= 0 && !menuOpen) mark(sqGeo, mHov, hoverSq, 0.009);
    if (cursor >= 0) mark(curGeo, mCur, cursor, 0.014);
    if (!busy) for (var k in pieceAt) pieceAt[k].position.y = 0;
    if (selected >= 0) {
      mark(sqGeo, mSel, selected, 0.008);
      legalNow.forEach(function (m) { if (m.from === selected && (!m.promo || m.promo === 5)) mark(m.cap ? ringGeo : dotGeo, m.cap ? mRing : mDot, m.to, 0.012); });
    }
    touch();
  }

  // ---------- Cámara ----------
  var cam = { az: 0, pol: 0.92, r: 14, azT: null, polT: null, zoom: 1, shake: 0 }, spin = true;
  function applyCam() {
    if (camMode() !== 'tablero' || blend) { dirty = true; return; }
    var sp = Math.sin(cam.pol), r = cam.r * cam.zoom, k = cam.shake;
    camera.position.set(r * sp * Math.sin(cam.az) + (Math.random() - 0.5) * k, r * Math.cos(cam.pol) + (Math.random() - 0.5) * k, r * sp * Math.cos(cam.az));
    look.set(0, menuOpen && !portrait() ? 1.5 : 0, 0); camera.up.set(0, 1, 0); camera.lookAt(look);
    world.fog(r); dirty = true;
  }
  // Vistas: 'tablero' (desde arriba), 'campo' (a la altura de las tropas) y 'ojos' (primera persona).
  // En los combates, si está activada la cámara de cine, se acerca a los que pelean.
  var look = new T.Vector3(), gp = new T.Vector3(), gl = new T.Vector3(), blend = false, fight = null, focusObj = null, avaObj = null, avaSq = -1;
  var low = { pol: 1.3, zoom: 1 }, eye = { yaw: 0, pitch: -0.2, free: false, zoom: 1 }, focus = new T.Vector3(), v3 = new T.Vector3(), camUp = new T.Vector3(), hidden = [], cineAz = null;
  function camMode() { return menuOpen ? 'tablero' : fight && view !== 'ojos' && (opt.cine || view === 'campo') ? 'cine' : view; }
  function mySide() { return solo() ? cfg.human : st.turn; }
  function avatar() { // la pieza que se encarna en primera persona
    if (avaObj) return avaObj;
    var o = selected >= 0 ? pieceAt[selected] : pieceAt[avaSq];
    if (!o || o.userData.side !== mySide()) { avaSq = Chess.kingSq(vs.b, mySide()); o = pieceAt[avaSq]; }
    return o;
  }
  function angTo(a, b) { return Math.atan2(Math.sin(b - a), Math.cos(b - a)); }
  function camStep(dt) {
    var mode = camMode();
    if (drag && drag.on) return; // quieta mientras el dedo empuja
    if (mode === 'tablero' && !blend) return;
    var f = null, tall = camera.aspect < 0.9, fov = 38, near = 0.3, kp = 6, kl = 7, i;
    camUp.set(0, 1, 0);
    hidden.forEach(function (o) { o.visible = true; }); hidden.length = 0;
    if (mode === 'tablero') {
      var r = cam.r * cam.zoom, sp = Math.sin(cam.pol);
      gp.set(r * sp * Math.sin(cam.az), r * Math.cos(cam.pol), r * sp * Math.cos(cam.az)); gl.set(0, menuOpen && !portrait() ? 1.5 : 0, 0); near = 0.5;
    } else if (mode === 'cine') {
      var a = fight.a.position, b = fight.v.position, sep = Math.hypot(a.x - b.x, a.z - b.z), base = Math.atan2(b.x - a.x, b.z - a.z) + PI / 2;
      gl.set((a.x + b.x) / 2, 0.5, (a.z + b.z) / 2);
      if (cineAz == null) { var now = Math.atan2(camera.position.x - gl.x, camera.position.z - gl.z); cineAz = Math.abs(angTo(now, base)) < PI / 2 ? base : base + PI; }
      cineAz += dt * 0.12;
      var cr = Math.max(2.5, sep * 1.1 + 1.5) * (tall ? 1.7 : 1);
      if (sep > 2.6) { // a distancia: sobre el hombro del que ataca y, con el impacto, junto al que cae
        var sx = Math.sin(cineAz), sz = Math.cos(cineAz), ux = (b.x - a.x) / sep, uz = (b.z - a.z) / sep, m1 = tall ? 1.5 : 1;
        if (fight.hit) { gl.set(b.x, 0.45, b.z); gp.set(b.x + (sx * 2.3 - ux * 0.9) * m1, 1.25, b.z + (sz * 2.3 - uz * 0.9) * m1); }
        else { gl.set(a.x + ux * sep * 0.6, 0.6, a.z + uz * sep * 0.6); gp.set(a.x + (sx * 0.75 - ux * 1.5) * m1, a.y + 1.55, a.z + (sz * 0.75 - uz * 1.5) * m1); }
      } else gp.set(gl.x + Math.sin(cineAz) * cr, 1.15 + cr * 0.08, gl.z + Math.cos(cineAz) * cr);
      fov = 40; kp = 4.5; kl = 6;
    } else if (mode === 'campo') {
      f = focusObj || (selected >= 0 && pieceAt[selected]); var lr = (f ? 3.6 : 7.6) * low.zoom * (tall ? 1.35 : 1);
      if (f) focus.set(f.position.x, 0.55 + f.position.y * 0.5, f.position.z); else focus.set(0, 0.35, Math.cos(cam.az) * 1.1);
      gl.copy(focus); gp.set(focus.x + lr * Math.sin(low.pol) * Math.sin(cam.az), Math.max(0.25, focus.y + lr * Math.cos(low.pol)), focus.z + lr * Math.sin(low.pol) * Math.cos(cam.az)); fov = 44; kp = 7;
    } else {
      var o = avatar(), u = o.userData, hb = u.rig.cabeza || u.rig.cuello;
      o.updateMatrixWorld(true);
      if (hb) {
        if (u.dying) hb.localToWorld(gp.set(0, 0.085, 0.13));
        else { var ef = u.kind === 'felino' ? 0.24 : 0.13; hb.localToWorld(gp.set(0, u.kind === 'felino' ? 0.2 : 0.085, 0)); gp.x += Math.sin(eye.yaw) * ef; gp.z += Math.cos(eye.yaw) * ef; } // siempre delante de la cara, mire adonde mire
        if (u.kind === 'jinete' || u.kind === 'carro') gp.y += 0.2; if (u.dying) camUp.set(0, 1, 0).transformDirection(hb.matrixWorld).lerp(v3.set(0, 1, 0), 0.35).normalize();
      }
      else gp.set(o.position.x, u.h + 0.12, o.position.z);
      gp.y = Math.max(0.09, gp.y);
      var tgt = fight && (fight.a === o ? fight.v : fight.v === o ? fight.a : null) || (busy && focusObj && focusObj !== o ? focusObj : null), yw = o.rotation.y, pt0 = -0.2;
      if (tgt) { yw = Math.atan2(tgt.position.x - gp.x, tgt.position.z - gp.z); pt0 = Math.atan2((tgt === (fight && fight.v) || tgt === (fight && fight.a) ? 0.62 : 0.4) - gp.y, Math.max(0.5, Math.hypot(tgt.position.x - gp.x, tgt.position.z - gp.z))); }
      else if (!busy) yw = o.position.z * u.side < -2 ? Math.atan2(-gp.x, -gp.z) : u.side === 1 ? PI : 0; // en el fondo enemigo mira hacia el centro
      if (!eye.free) { var q = 1 - Math.exp(-dt * 5); eye.yaw += angTo(eye.yaw, yw) * q; eye.pitch += (pt0 - eye.pitch) * q; }
      gl.set(gp.x + Math.sin(eye.yaw) * Math.cos(eye.pitch), gp.y + Math.sin(eye.pitch), gp.z + Math.cos(eye.yaw) * Math.cos(eye.pitch));
      fov = clamp((tall ? 78 : 62) * eye.zoom, 25, 90); near = 0.04; kp = kl = 16;
      if (o.children[1].visible) o.children[1].visible = false;
    }
    var p = camera.position, e1 = 1 - Math.exp(-dt * kp), e2 = 1 - Math.exp(-dt * kl);
    if (mode === 'ojos' && p.distanceTo(gp) < 0.5) { p.copy(gp); look.copy(gl); } else { p.lerp(gp, e1); if (mode === 'ojos') { v3.copy(look).sub(p).setLength(1); look.copy(p).add(v3); } look.lerp(gl, e2); }
    if (reduce) { p.copy(gp); look.copy(gl); }
    if (cam.shake > 0) { p.x += (Math.random() - 0.5) * cam.shake * 0.4; p.y += (Math.random() - 0.5) * cam.shake * 0.4; }
    camera.up.lerp(camUp, e2).normalize(); camera.lookAt(look);
    camera.fov += (fov - camera.fov) * (reduce ? 1 : e2); camera.near = near; camera.updateProjectionMatrix();
    // Nadie tapa a los protagonistas
    if (mode === 'cine' || (mode === 'campo' && f)) for (i = 0; i < piecesGroup.children.length; i++) {
      var w = piecesGroup.children[i], lx = look.x - p.x, lz = look.z - p.z, L = lx * lx + lz * lz, t = ((w.position.x - p.x) * lx + (w.position.z - p.z) * lz) / L;
      if (w === f || (fight && (w === fight.a || w === fight.v)) || t > 0.82 || t < -0.1) continue;
      if (Math.hypot(p.x + lx * t - w.position.x, p.z + lz * t - w.position.z) < 0.42 + t * 0.35) { w.visible = false; hidden.push(w); }
    }
    world.fog(mode === 'tablero' ? cam.r * cam.zoom : 9); dirty = true;
    if (mode === 'tablero' && p.distanceTo(gp) < 0.03 && look.distanceTo(gl) < 0.03 && Math.abs(camera.fov - 38) < 0.1) { blend = false; camera.fov = 38; camera.updateProjectionMatrix(); applyCam(); }
  }
  var VIEWS = ['tablero', 'campo', 'ojos'], VNAME = { tablero: 'Vista: tablero', campo: 'Vista: campo', ojos: 'Vista: 1.ª persona' };
  function setCam(v) {
    view = v; blend = true; low.zoom = eye.zoom = 1; low.pol = 1.3; eye.free = false; $('btn-cam').textContent = VNAME[v];
    if (v === 'ojos') { var o = started && avatar(); if (o) eye.yaw = o.rotation.y; }
    resize();
    if (started) { piecesGroup.children.forEach(function (o) { o.children[1].visible = opt.symbols && !o.userData.acting; }); refreshHUD(); }
    dirty = true;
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
    piecesGroup.children.forEach(function (o) { var q = badgeNow(); o.children[1].scale.setScalar(q); o.children[1].position.y = o.userData.h + 0.12 + q * 0.4; });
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
    var hits = ray.intersectObjects(hitList.filter(function (h) { return h.parent.visible && !(view === 'ojos' && h.parent === avatar()); }), false);
    hitY = hits.length ? hits[0].point.y : 0;
    if (hits.length) return hits[0].object.parent.userData.sq;
    if (ray.ray.intersectPlane(plane, pt)) {
      var f = Math.floor(pt.x + 4), r = Math.floor(4 - pt.z);
      if (f >= 0 && f < 8 && r >= 0 && r < 8) return r * 8 + f;
    }
    return -1;
  }
  // Empujar una pieza: camina detrás del dedo y, al soltar cerca de una casilla posible, hace la jugada.
  // El dedo se proyecta a la altura del punto agarrado, para que la figura no se adelante en las vistas bajas.
  var drag = null, hitY = 0, grip = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function ground(e) { var rc = canvas.getBoundingClientRect(); ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(grip, pt) ? { x: clamp(pt.x, -9, 9), z: clamp(pt.z, -9, 9) } : null; }
  function dragStart(e) {
    var sq = playable() && $('promo').hidden ? pick(e) : -1; grip.constant = -clamp(hitY, 0, camera.position.y * 0.5);
    var g = sq >= 0 && st.b[sq] * st.turn > 0 && ground(e);
    drag = g ? { sq: sq, o: pieceAt[sq], g0: g, gx: X(sq), gz: Z(sq), to: sq, on: false, trav: 0, amt: 0 } : null;
  }
  function dragMove(e) {
    if (!playable() || pieceAt[drag.sq] !== drag.o) { drag = null; return; }
    if (!drag.on) { drag.on = drag.o.userData.acting = true; selected = drag.sq; hintMove = null; hoverSq = cursor = -1; blend = false; Sound.sfx('pick'); canvas.classList.add('drag'); refreshHUD(); updateMarks(); }
    var g = ground(e); if (!g) return;
    var x = clamp(X(drag.sq) + g.x - drag.g0.x, -4.4, 4.4), z = clamp(Z(drag.sq) + g.z - drag.g0.z, -4.4, 4.4), to = drag.sq, best = Math.hypot(x - X(drag.sq), z - Z(drag.sq)), hit = null;
    legalNow.forEach(function (m) { if (m.from !== drag.sq) return; var d = Math.hypot(x - X(m.to), z - Z(m.to)); if (d < 0.85 && d < best) { best = d; to = m.to; hit = m.cap && m.flag !== 1; } });
    if (hit) { // frena a un paso del enemigo: el combate empieza al soltar
      var ex = X(to), ez = Z(to), dx = X(drag.sq) - ex, dz = Z(drag.sq) - ez, L = Math.hypot(dx, dz), q = Math.min(0.95, L) / L; x = ex + dx * q; z = ez + dz * q;
    }
    drag.gx = x; drag.gz = z; if (to !== drag.to) { drag.to = to; updateMarks(); } touch();
  }
  function dragStep(dt) {
    if (!drag || !drag.on) return;
    var o = drag.o, u = o.userData, dx = drag.gx - o.position.x, dz = drag.gz - o.position.z, d = Math.hypot(dx, dz), k = reduce ? 1 : 1 - Math.exp(-dt * 13), h = d * k, sp = h / Math.max(dt, 0.001);
    o.position.x += dx * k; o.position.z += dz * k; drag.trav += h;
    if (d > 0.04 && u.kind !== 'torre') o.rotation.y = lerpAng(o.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 12));
    drag.amt += (clamp(sp / 0.9, 0, 1) - drag.amt) * Math.min(1, dt * 10); u.base.visible = false; u.body.position.y = 0;
    Actors.pose(o, Actors.gait(o, drag.trav * 0.8, sp > 3 ? 1 : 0, drag.amt)); touch();
  }
  function dragEnd(drop) {
    var d = drag, o = d && d.o, g = gen; drag = null; if (!d || !d.on) return false;
    var live = playable() && pieceAt[d.sq] === o, ms = drop && live ? legalNow.filter(function (m) { return m.from === d.sq && m.to === d.to; }) : [];
    if (ms.length && !ms[0].promo) {
      var v = ms[0].cap && ms[0].flag !== 1 ? pieceAt[d.to] : null;
      if (v) { o.position.x = d.gx; o.position.z = d.gz; } // a distancia de combate, aunque el dedo haya ido más rápido
      playMove(ms[0]); return true;
    }
    if (pieceAt[d.sq] !== o) return true;
    if (busy || !live || reduce || ms.length) { // vuelve de inmediato (al coronar espera la elección)
      o.position.set(X(d.sq), 0, Z(d.sq)); o.rotation.y = o.userData.side === 1 ? PI : 0; o.userData.acting = false; foot(o, true); Actors.pose(o, {}); updateMarks(); if (ms.length) askPromo(ms); return true;
    }
    if (d.to !== d.sq || Math.hypot(o.position.x - X(d.sq), o.position.z - Z(d.sq)) > 0.6) selected = -1;
    busy = true; rush = 1.6; updateMarks(); refreshHUD();
    walk(o, X(d.sq), Z(d.sq)).then(function () { return arrive(o, o.userData.side === 1 ? PI : 0); }).then(function () { if (g !== gen) return; o.userData.acting = false; busy = false; rush = 1; updateMarks(); refreshHUD(); });
    return true;
  }
  function zoomBox() { return menuOpen || view === 'tablero' ? cam : view === 'campo' ? low : eye; }
  canvas.addEventListener('pointerdown', function (e) {
    Sound.unlock();
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ }
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; nPtr = Object.keys(ptrs).length;
    slop = e.pointerType === 'touch' ? 12 : 6;
    if (nPtr === 1) { dragDist = 0; dragStart(e); }
    if (nPtr === 2) { dragEnd(false); pinch0 = pinchDist(); zoom0 = zoomBox().zoom; dragDist = 99; }
    $('tip').hidden = true;
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = ptrs[e.pointerId];
    if (!p) { if (e.pointerType === 'mouse') hover(e); return; }
    var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (nPtr === 1) {
      dragDist += Math.abs(dx) + Math.abs(dy);
      if (dragDist > slop && drag) dragMove(e);
      else if (dragDist > slop) {
        if (!menuOpen && view === 'ojos') { eye.free = true; eye.yaw += dx * 0.005; eye.pitch = clamp(eye.pitch + dy * 0.004, -1.2, 0.9); }
        else { cam.az -= dx * 0.006; cam.azT = null; if (!menuOpen && view === 'campo') low.pol = clamp(low.pol - dy * 0.004, 0.9, 1.52); else { cam.pol = clamp(cam.pol - dy * 0.005, 0.12, 1.42); cam.polT = null; } }
        spin = false;
        canvas.classList.add('drag'); applyCam();
      }
    } else if (nPtr === 2) { zoomBox().zoom = clamp(zoom0 * pinch0 / pinchDist(), 0.4, 1.7); applyCam(); }
  });
  function pointerEnd(e) {
    if (!ptrs[e.pointerId]) return;
    var wasClick = nPtr === 1 && dragDist <= slop && e.type === 'pointerup';
    delete ptrs[e.pointerId]; nPtr = Object.keys(ptrs).length;
    canvas.classList.remove('drag');
    if (dragEnd(e.type === 'pointerup')) return;
    if (wasClick) { if (busy) { rush = 3.5; return; } cursor = -1; onSquare(pick(e)); }
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('pointerleave', function () { $('tip').hidden = true; if (hoverSq >= 0) { hoverSq = -1; updateMarks(); } });
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); var zb = zoomBox(); zb.zoom = clamp(zb.zoom * Math.exp(e.deltaY * 0.001), 0.4, 1.7); applyCam(); }, { passive: false });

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
  function select(sq) { selected = sq; if (sq >= 0) { avaSq = sq; eye.free = false; } hintMove = null; if (sq >= 0) Sound.sfx('pick'); updateMarks(); refreshHUD(); }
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
  var anims = [], rush = 1; // un toque durante la animación la apura
  function anim(dur, fn) { return new Promise(function (res) { anims.push({ t: 0, dur: dur, fn: fn, res: res }); }); }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function wait(s) { return anim(s, function () {}); }
  function lerpAng(a, b, k) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; }

  var bitGeo = new T.BoxGeometry(1, 1, 1), bitMats = {};
  function burst(x, y, z, color, n, o) {
    o = o || {};
    var mat = bitMats[color] = bitMats[color] || flat(color, 1), bits = [], g = o.g == null ? 7 : o.g;
    for (var i = 0; i < n; i++) {
      var b = new T.Mesh(o.soft ? sqGeo : bitGeo, o.soft ? puffMat(color) : mat), a = Math.random() * PI * 2, v = (o.v || 1.6) * (0.4 + Math.random() * 0.8);
      b.position.set(x, y, z); b.userData = { x: Math.cos(a) * v, y: (o.up == null ? 2.2 : o.up) * (0.4 + Math.random()), z: Math.sin(a) * v, s: (o.s || 0.05) * (0.6 + Math.random()) };
      fxGroup.add(b); bits.push(b);
    }
    var prev = 0, dur = o.dur || 0.7;
    anim(dur, function (k) {
      var dt = (k - prev) * dur; prev = k;
      bits.forEach(function (b) {
        var u = b.userData; u.y -= g * dt; b.position.x += u.x * dt; b.position.y = Math.max(0.03, b.position.y + u.y * dt); b.position.z += u.z * dt;
        if (o.soft) { b.quaternion.copy(camera.quaternion); b.scale.setScalar(u.s * (2.5 + k * 7)); b.material.opacity = 0.4 * (1 - k); }
        else { b.rotation.x += dt * 9; b.rotation.y += dt * 7; b.scale.setScalar(u.s * (1 - k * k)); }
      });
    }).then(function () { bits.forEach(function (b) { fxGroup.remove(b); if (o.soft) b.material.dispose(); }); });
  }
  function dust(x, z, n) { burst(x, 0.08, z, 0xd8c8a8, n || 6, { soft: 1, v: 0.7, up: 0.5, g: 0.6, s: 0.1, dur: 0.7 }); }

  // --- Marcha ---
  function act(o, p, dur) { var from = o.userData.pose; return anim(dur, function (k) { Actors.pose(o, Actors.keys(from, p, ease(k))); }); }
  function seq(o, list) { return list.reduce(function (q, s) { return q.then(function () { return act(o, s[1], s[0]); }); }, Promise.resolve()); }
  function foot(o, on) { // la figura baja de su peana para andar y vuelve a subir al llegar
    var u = o.userData, b = u.base, s0 = b.scale.x, y0 = u.body.position.y; if (on) b.visible = true;
    anim(0.2, function (k) { b.scale.setScalar(Math.max(0.01, s0 + ((on ? 1 : 0) - s0) * k)); u.body.position.y = y0 + ((on ? 0.026 : 0) - y0) * k; if (!on && k === 1) b.visible = false; });
  }
  function turnTo(o, ang, dur) { // gira dando pasos
    var a = o.rotation.y, d = Math.abs(angTo(a, ang)), from = o.userData.pose; if (d < 0.05) return wait(0.01);
    return anim(Math.max(dur || 0, d * 0.16), function (k) {
      o.rotation.y = lerpAng(a, ang, ease(k)); var g = Actors.gait(o, k * d * 0.35, 0, Math.sin(PI * k) * 0.8);
      Actors.pose(o, o.userData.kind === 'torre' ? g : Actors.keys(from, g, Math.min(1, k * 3)));
    });
  }
  function blocked(o, tx, tz) { // ¿hay alguien en medio? (el caballo lo salta)
    var x = o.position.x, z = o.position.z, dx = tx - x, dz = tz - z, L = dx * dx + dz * dz;
    return piecesGroup.children.some(function (w) { if (w === o || w.userData.dying) return false; var t = ((w.position.x - x) * dx + (w.position.z - z) * dz) / L; return t > 0.12 && t < 0.88 && Math.hypot(x + dx * t - w.position.x, z + dz * t - w.position.z) < 0.55; });
  }
  function walk(o, tx, tz, q) {
    q = q || {};
    var u = o.userData, fx = o.position.x, fz = o.position.z, d = Math.hypot(tx - fx, tz - fz); if (d < 0.02) return wait(0.01);
    var horse = u.kind === 'jinete' || u.kind === 'carro' || u.kind === 'felino', run = q.run != null ? q.run : horse ? (d > 1.3 ? 1 : 0) : d > 2.6 ? 1 : 0, side = q.bulge || 0;
    var len = d + Math.abs(side) * 1.1, v = u.kind === 'torre' ? 1.5 : horse ? 1.5 + run * 1.7 : 1.05 + run * 1.35, dur = Math.min(len / v, 3.3) + 0.2;
    var jump = horse && blocked(o, tx, tz) ? 1.3 : 0, nx = -(tz - fz) / d, nz = (tx - fx) / d, last = 0, step = Actors.stride(o, run) * (u.kind === 'pie' ? 1 : 0.5), px = fx, pz = fz, trav = 0;
    if (jump) dur = Math.max(dur, 1.15);
    foot(o, false);
    var ang = Math.atan2(tx - fx, tz - fz), pre = Math.abs(angTo(o.rotation.y, ang)) > 0.5 && !side ? turnTo(o, ang) : Promise.resolve();
    return pre.then(function () {
      var from = u.pose;
      return anim(dur, function (k) {
        var r = 0.16, e = k < r ? k * k / (2 * r) : k > 1 - r ? 1 - r - (1 - k) * (1 - k) / (2 * r) : k - r / 2; e /= 1 - r;
        var b = Math.sin(PI * e) * side, x = fx + (tx - fx) * e + nx * b, z = fz + (tz - fz) * e + nz * b, h = Math.hypot(x - px, z - pz);
        if (h > 1e-5) o.rotation.y = lerpAng(o.rotation.y, Math.atan2(x - px, z - pz), 0.35);
        trav += h; px = x; pz = z;
        var amt = Math.min(1, k / 0.1, (1 - k) / 0.1), p = Actors.gait(o, trav, run, Math.max(0, amt)), y = 0;
        if (jump) {
          var j = clamp((e - 0.14) / 0.72, 0, 1), a = Math.sin(PI * j); y = jump * a;
          if (a > 0) p = Actors.keys(p, { bx: -0.5 * Math.cos(PI * j), by: 0, n: -0.15, p0: -1.0, p1: -0.85, c0: 1.5, c1: 1.3, p2: 0.75 - j * 1.1, p3: 0.65 - j * 1.1, c2: 0.35, c3: 0.45, tail: 0.7, jx: 0.45 * Math.cos(PI * j), t: 0.15, cape: 0.8 }, Math.min(1, a * 3));
        }
        o.position.set(x, y, z); Actors.pose(o, k < 0.12 && !jump ? Actors.keys(from, p, k / 0.12) : p);
        var n = Math.floor(trav / step); if (n > last && k < 0.97) { last = n; if (y < 0.05) { if (u.kind === 'felino') { /* pisa en silencio */ } else if (horse) { if (n % 2) Sound.sfx('casco'); } else Sound.sfx(u.kind === 'torre' ? 'apoyo' : 'paso'); if (run) dust(x, z, 2); } }
      });
    }).then(function () { o.position.set(tx, 0, tz); if (jump) { cam.shake = 0.05; dust(tx, tz, 7); } });
  }
  function arrive(o, home) { return turnTo(o, home, 0.15).then(function () { foot(o, true); return act(o, {}, 0.18); }); }

  // --- Combate ---
  var REACH = { lanza: 1.0, lanzaP: 1.0, naginata: 0.95, mosquete: 0.95, baston: 0.82, cayado: 0.82, espada: 0.74, katana: 0.76, sable: 0.72, hacha: 0.68, macuahuitl: 0.68, daga: 0.52 };
  var arrowMat = null;
  function arrow() {
    arrowMat = arrowMat || [new T.MeshStandardMaterial({ color: 0x3a2413, roughness: 0.9 }), new T.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.3, metalness: 0.7 }), new T.MeshStandardMaterial({ color: 0xb8322a, roughness: 0.9 })];
    var p = new T.Group(), s = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.36, 5), arrowMat[0]), t = new T.Mesh(new T.ConeGeometry(0.014, 0.05, 5), arrowMat[1]);
    s.rotation.x = t.rotation.x = PI / 2; t.position.z = 0.2; p.add(s, t);
    for (var i = 0; i < 3; i++) { var f = new T.Mesh(new T.BoxGeometry(0.003, 0.035, 0.07), arrowMat[2]); f.position.z = -0.14; f.rotation.z = i * PI / 3; p.add(f); }
    return p;
  }
  function handPos(o, name, out) { var b = o.userData.rig[name]; o.updateMatrixWorld(true); return b ? out.setFromMatrixPosition(b.matrixWorld) : out.set(o.position.x, o.userData.h * 0.85, o.position.z); }
  function chest(o) { return new T.Vector3(o.position.x, o.userData.kind === 'pie' ? o.userData.h * 0.55 : o.userData.kind === 'torre' ? o.userData.h * 0.5 : 0.62, o.position.z); }
  function shoot(o, v, kind) {
    var from = handPos(o, kind === 'flecha' ? 'armaL' : 'arma', new T.Vector3()), to = chest(v), dir = to.clone().sub(from).setY(0).normalize();
    if (kind === 'roca') from.set(o.position.x, o.userData.h * 0.9, o.position.z);
    if (kind === 'disparo') { from.addScaledVector(dir, 0.3); to.y = from.y; }
    var d = from.distanceTo(to), p = null, q = new T.Vector3(), nx = new T.Vector3();
    if (kind === 'flecha') p = arrow(); else if (kind === 'roca') { p = new T.Mesh(new T.IcosahedronGeometry(0.13, 0), new T.MeshStandardMaterial({ color: 0x4a443c, roughness: 1 })); p.castShadow = true; }
    if (p) { p.position.copy(from); fxGroup.add(p); }
    Sound.sfx(kind === 'roca' ? 'lanza' : kind);
    if (kind === 'disparo') {
      burst(from.x, from.y, from.z, 0xfff0c0, 6, { v: 0.7, s: 0.035, up: 0.5, dur: 0.14 });
      for (var i = 0; i < 3; i++) burst(from.x + dir.x * i * 0.12, from.y, from.z + dir.z * i * 0.12, 0xe8e4dc, 5, { soft: 1, v: 0.3, up: 0.3, g: -0.25, s: 0.05, dur: 1.6 });
      return wait(0.03);
    }
    var hgt = kind === 'flecha' ? 0.02 + d * 0.05 : 0.5 + d * 0.2;
    function at(k, out) { out.lerpVectors(from, to, k); out.y += Math.sin(PI * k) * hgt; }
    return anim(clamp(d * (kind === 'roca' ? 0.15 : 0.07), 0.1, 0.95), function (k) {
      at(k, q); p.position.copy(q); if (kind === 'flecha') { if (k < 0.97) { at(k + 0.02, nx); p.lookAt(nx); } } else { p.rotation.x += 0.2; p.rotation.z += 0.1; }
    }).then(function () {
      var tb = v.userData.rig.torso || v.userData.rig.cuerpo;
      if (kind === 'flecha' && tb) { v.updateMatrixWorld(true); p.position.addScaledVector(dir, -0.1); tb.attach(p); } else fxGroup.remove(p);
    });
  }
  function sparks(a, v, wood) {
    var x = (a.position.x + v.position.x) / 2, z = (a.position.z + v.position.z) / 2; Sound.sfx(wood ? 'escudo' : 'golpe'); cam.shake = 0.03;
    burst(x, 0.62, z, wood ? 0xb89a6a : 0xffd890, wood ? 5 : 9, { v: 1.1, s: 0.016, up: 1.4, dur: 0.35 });
  }
  function wound(v, dx, dz) {
    if (fight) fight.hit = true;
    Sound.sfx('herida'); cam.shake = 0.04; var c = chest(v);
    if (!opt.blood || v.userData.kind === 'torre') { burst(c.x, c.y, c.z, 0xd8c8a8, 5, { soft: 1, v: 0.4, up: 0.4, g: 0.4, s: 0.05, dur: 0.5 }); return; }
    burst(c.x, c.y, c.z, 0x7c0d0d, 14, { v: 0.9, s: 0.022, up: 1.3, dur: 0.6 });
    var st0 = new T.Mesh(dotGeo, flat(0x4a0606, 0.85)); st0.rotation.x = -PI / 2; st0.position.set(v.position.x + dx * 0.35, 0.011, v.position.z + dz * 0.35); st0.scale.setScalar(0.01); fxGroup.add(st0);
    wait(0.7).then(function () { return anim(1.6, function (k) { st0.scale.set(0.2 + k * 0.95, 0.2 + k * 0.65, 1); }); });
  }
  function die(v, how, dx, dz) { // cada golpe derriba de una manera distinta
    var u = v.userData, D = Actors.deaths, x = v.position.x, z = v.position.z; u.dying = u.acting = true; v.children[1].visible = false; u.base.visible = false; u.body.position.y = 0;
    if (u.kind === 'torre') {
      var fig = v.children[0]; Sound.sfx('roca'); cam.shake = 0.1; burst(x, 0.7, z, 0xa8a090, 26, { v: 1.5, s: 0.09, dur: 1.1 }); for (var i = 0; i < 4; i++) wait(i * 0.15).then(function () { dust(x + (Math.random() - 0.5) * 0.6, z + (Math.random() - 0.5) * 0.6, 7); });
      return anim(0.95, function (k) { fig.rotation.set(0, 0, 0); fig.rotateOnAxis(v3.set(0, 0, 1), Math.sin(k * 45) * 0.025 * (1 - k)); fig.rotation.x = -k * k * 0.35; fig.scale.y = Math.max(0.05, 1 - k * k * 0.95); fig.scale.x = fig.scale.z = 1 + k * 0.12; }).then(function () { fig.visible = false; });
    }
    var list = u.kind !== 'pie' ? D.montado : how === 'disparo' || how === 'roca' || how === 'zarpa' ? D.atras : how === 'flecha' ? (u.seed > 0.4 ? D.rodillas : D.atras) : how === 'estocada' ? (u.seed > 0.45 ? D.rodillas : D.lado) : (u.seed > 0.6 ? D.lado : u.seed > 0.3 ? D.atras : D.rodillas);
    if (u.kind === 'carro') list = list.map(function (s, i) { return [s[0], Object.assign({}, s[1], { jz: i * 0.42, jx: i ? 0.15 : 0 })]; });
    var push = how === 'roca' ? 0.4 : how === 'disparo' || how === 'zarpa' ? 0.24 : 0.12, total = list.reduce(function (a, s) { return a + s[0]; }, 0);
    anim(0.3, function (k) { var e = 1 - (1 - k) * (1 - k); v.position.set(x + dx * push * e, 0, z + dz * push * e); });
    wait(total * 0.72).then(function () { Sound.sfx('caida'); dust(v.position.x + dx * 0.3, v.position.z + dz * 0.3, 6); });
    return seq(v, list);
  }
  function style(o) { return Actors.moves[o.userData.attack] || Actors.moves.corte; }
  function melee(o) { var s = style(o); return s.hit ? s : o.userData.weapon === 'mosquete' ? Actors.moves.estocada : Actors.moves.corte; }
  function rear(o, p, a) { return o.userData.kind === 'jinete' ? Object.assign({}, p, { bx: -0.42 * a, by: 0.1 * a, p0: -1.0 * a, c0: 1.3 * a, p1: -0.7 * a, c1: 1.5 * a, p2: 0.35 * a, p3: 0.3 * a, n: -0.2 * a, jx: 0.25 * a }) : p; }
  function strike(o, s, onHit, slow) { // carga el golpe, descarga, y vuelve a la guardia
    return act(o, rear(o, s.wind, 1), slow ? 0.32 : 0.22).then(function () {
      Sound.sfx('tajo'); var x = o.position.x, z = o.position.z, a = o.rotation.y, l = slow ? 0.13 : 0.05;
      anim(0.13, function (k) { o.position.set(x + Math.sin(a) * l * k, 0, z + Math.cos(a) * l * k); });
      return act(o, s.hit, 0.13);
    }).then(function () { onHit(); return wait(slow ? 0.16 : 0.06); });
  }
  function duel(a, v, dx, dz) {
    var A = melee(a), V = melee(v), canV = v.userData.armed && v.userData.kind !== 'torre', M = Actors.moves, wood = v.userData.shield;
    var q = Promise.all([act(a, A.ready, 0.26), canV ? act(v, V.ready, 0.26) : wait(0.1)]);
    if (canV) {
      q = q.then(function () { wait(0.12).then(function () { act(v, wood ? M.escudo : M.parada, 0.17); }); return strike(a, A, function () { sparks(a, v, wood); }); })
        .then(function () { act(a, A.ready, 0.22); return act(v, V.ready, 0.2); });
      if (v.userData.type >= a.userData.type || v.userData.seed > 0.55) q = q.then(function () { var sh = a.userData.shield; wait(0.12).then(function () { act(a, sh ? M.escudo : M.parada, 0.17); }); return strike(v, V, function () { sparks(a, v, sh); }); })
        .then(function () { act(v, M.retroceso, 0.25); return act(a, A.ready, 0.18); });
    } else if (v.userData.kind === 'torre') q = q.then(function () { return strike(a, A, function () { sparks(a, v, true); }); }).then(function () { return act(a, A.ready, 0.2); });
    var fell;
    return q.then(function () { return strike(a, A, function () { wound(v, dx, dz); fell = die(v, a.userData.attack, dx, dz); }, true); })
      .then(function () { act(a, A.ready, 0.45); return fell; });
  }
  function pounce(a, v, dx, dz) { // el jaguar se agazapa y salta
    var x = a.position.x, z = a.position.z, tx = v.position.x - dx * 0.3, tz = v.position.z - dz * 0.3, fell;
    return act(a, { by: -0.22, bx: 0.12, n: 0.2, p0: -0.4, p1: -0.4, c0: 0.8, c1: 0.8, p2: -0.3, p3: -0.3, tailz: 0.3 }, 0.35).then(function () {
      Sound.sfx('tajo'); var f = a.userData.pose;
      return anim(0.34, function (k) { a.position.set(x + (tx - x) * k, Math.sin(PI * k * 0.8) * 0.5, z + (tz - z) * k); Actors.pose(a, Actors.keys(f, { bx: -0.35, p0: -1.3, p1: -1.2, p2: 0.8, p3: 0.8, n: -0.3, tail: 0.5 }, Math.min(1, k * 2.5))); });
    }).then(function () { wound(v, dx, dz); fell = die(v, 'zarpa', dx, dz); var y = a.position.y; anim(0.4, function (k) { a.position.y = y * (1 - k * k); }); return seq(a, [[0.4, { bx: 0.15, n: 0.5, p0: -0.5, p1: -0.3 }], [0.14, { bx: 0.2, n: 0.8, nz: 0.3 }], [0.14, { bx: 0.15, n: 0.5, nz: -0.3 }], [0.14, { bx: 0.2, n: 0.8, nz: 0.2 }], [0.3, {}]]); })
      .then(function () { return fell; });
  }

  function animateMove(m, mover, victim, rook, rookTo) {
    var tx = X(m.to), tz = Z(m.to), us = mover.userData.side, home = us === 1 ? PI : 0, all;
    [mover, victim, rook].forEach(function (o) { if (o) o.userData.acting = true; });
    focusObj = mover;
    if (!victim) {
      all = walk(mover, tx, tz).then(function () { return arrive(mover, home); });
      // en el enroque la torre pasa por detrás del rey
      if (rook) all = Promise.all([all, wait(0.35).then(function () { return walk(rook, X(rookTo), Z(rookTo), { bulge: (X(rookTo) > X(m.to) ? -1 : 1) * us * 0.75 }); }).then(function () { return arrive(rook, home); })]);
      return all;
    }
    var vx = victim.position.x, vz = victim.position.z, dx = vx - mover.position.x, dz = vz - mover.position.z, d = Math.hypot(dx, dz); dx /= d; dz /= d;
    var ang = Math.atan2(dx, dz), kind = mover.userData.attack, u = mover.userData, far = kind === 'roca' || kind === 'flecha' || kind === 'disparo', go;
    function occupy() { // el caído se desvanece mientras el vencedor toma la casilla
      fight = null; cineAz = null; if (view === 'tablero') blend = true;
      anim(0.7, function (k) { victim.position.y = -k * k * 0.45; }).then(function () { victim.visible = false; });
      return walk(mover, tx, tz, { run: 0 }).then(function () { return arrive(mover, home); });
    }
    if (!opt.combat) { die(victim, 'corte', dx, dz); return wait(0.3).then(occupy); }
    if (far) {
      fight = { a: mover, v: victim }; cineAz = null; plain();
      var s = style(mover);
      go = Promise.all([turnTo(mover, ang, 0.2), turnTo(victim, ang + PI, 0.25)]).then(function () {
        if (kind === 'roca') return wait(0.15);
        if (victim.userData.armed && victim.userData.kind === 'pie') act(victim, melee(victim).ready, 0.35);
        return act(mover, s.ready, 0.35).then(function () { return kind === 'flecha' ? act(mover, s.wind, 0.45).then(function () { return wait(0.15); }) : wait(0.3); });
      }).then(function () {
        if (kind === 'disparo') act(mover, Object.assign({}, s.ready, { t: -0.18, aR: -0.8, w: 1.75 }), 0.07).then(function () { act(mover, s.ready, 0.3); });
        if (kind === 'flecha') act(mover, s.ready, 0.08);
        return shoot(mover, victim, kind);
      }).then(function () { if (kind === 'roca') { Sound.sfx('roca'); burst(vx, 0.6, vz, 0x6a6256, 10, { v: 1.4, s: 0.05 }); } wound(victim, dx, dz); return die(victim, kind, dx, dz); });
    } else {
      var reach = kind === 'zarpa' ? 1.15 : (REACH[u.weapon] || 0.7) * (0.8 + u.leg * 0.6) + (u.kind === 'pie' ? 0 : 0.18) + (victim.userData.kind === 'pie' ? 0 : 0.22), near = Math.max(0, d - reach);
      go = wait(0.01).then(function () { if (d < 3) { fight = { a: mover, v: victim }; cineAz = null; } turnTo(victim, ang + PI, 0.3); return near > 0.06 ? walk(mover, mover.position.x + dx * near, mover.position.z + dz * near) : turnTo(mover, ang, 0.2); })
        .then(function () { foot(victim, false); if (!fight) { fight = { a: mover, v: victim }; cineAz = null; } foot(mover, false); plain(); mover.rotation.y = ang; return kind === 'zarpa' ? pounce(mover, victim, dx, dz) : duel(mover, victim, dx, dz); });
    }
    return go.then(function () { return wait(0.35); }).then(occupy);
  }
  function plain() { piecesGroup.children.forEach(function (o) { o.children[1].visible = false; }); } // sin símbolos mientras se pelea

  function playMove(m) {
    var g = gen, us = st.turn, mine = us === mySide(), own = view === 'ojos' ? avatar() : null; rush = 1; eye.free = false; busy = true; selected = -1; hintMove = null; cursor = cursor >= 0 ? m.to : -1; $('tip').hidden = true;
    var mover = pieceAt[m.from], victim = m.cap ? pieceAt[m.flag === 1 ? m.to - 8 * us : m.to] : null;
    var rook = m.flag === 2 ? pieceAt[m.to + 1] : m.flag === 3 ? pieceAt[m.to - 2] : null, rookTo = m.flag === 2 ? m.to - 1 : m.to + 1;
    avaObj = mine ? mover : own; if (mine) avaSq = m.to;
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
    busy = true; blend = blend || view !== 'tablero'; refreshHUD(); save();
    function done() { if (g !== gen) return; busy = false; syncScene(); refreshHUD(); showEnd(); }
    if (reduce || !k) { Sound.sfx(lost ? 'derrota' : 'victoria'); done(); return; }
    var az = cam.az; k.children[1].visible = false; rush = 1; focusObj = k;
    piecesGroup.children.forEach(function (o) { o.userData.acting = true; });
    wait(0.5).then(function () { return die(k, 'flecha', 0, 0); }).then(function () {
      if (g !== gen) return;
      focusObj = null; Sound.sfx(lost ? 'derrota' : 'victoria');
      var team = piecesGroup.children.filter(function (o) { return o.userData.side === win; }), col = pal(win), F = Actors.moves.festejo;
      for (var i = 0; i < 4; i++) wait(0.35 * i).then(function () { if (g === gen) burst((Math.random() - 0.5) * 6, 2.6, (Math.random() - 0.5) * 6, Math.random() < 0.5 ? col.a : 0xffd860, 22, { up: 2.4, g: 4, dur: 1.3, v: 2 }); });
      return anim(3, function (q) { // levantan las armas y saltan
        team.forEach(function (o) {
          var u = o.userData, w = Math.max(0, Math.sin(q * 20 + u.seed * 6)), on = Math.min(1, q * 6, (1 - q) * 6); if (u.kind === 'torre') return;
          Actors.pose(o, Actors.keys({}, u.kind === 'pie' ? Object.assign({}, F, { aR: F.aR + w * 0.4, pL: -0.25 * (1 - w), kL: 0.5 * (1 - w), pR: -0.25 * (1 - w), kR: 0.5 * (1 - w) }) : rear(o, F, w), on)); if (u.kind === 'pie') o.position.y = w * 0.1 * on;
        });
        if (cam.azT == null && !nPtr) { cam.az = az + ease(q) * 0.5; applyCam(); }
      });
    }).then(done);
  }
  function nextTurn() {
    if (solo() && st.turn !== cfg.human) think();
    else if (!solo() && (opt.turn || view === 'campo')) cam.azT = st.turn === 1 ? 0 : PI;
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
      else sub = 'Tocá una pieza o empujala hasta su casilla';
    }
    if ($('status-main').textContent !== main) $('status-main').textContent = main;
    if ($('status-sub').textContent !== sub) $('status-sub').textContent = sub;
    $('status').classList.toggle('alert', alert);
    $('btn-undo').disabled = !started || busy || hist.length < undoCount();
    $('btn-view').hidden = view === 'ojos';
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
    reqId++; thinking = hinting = false; blend = true; fight = null; avaSq = -1;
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
    st = vs = Chess.newState(); hist = []; viewIdx = null; legalNow = Chess.legal(st); over = null; selected = cursor = avaSq = -1; eye.free = false; blend = true; hintMove = null; started = true;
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
  $('btn-cam').addEventListener('click', function () { setCam(VIEWS[(VIEWS.indexOf(view) + 1) % 3]); save(); });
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
  ['symbols', 'sfx', 'music', 'combat', 'cine', 'blood', 'turn'].forEach(function (k) { $('opt-' + k).addEventListener('change', function () { opt[k] = this.checked; Sound.set(opt); if (!busy) syncScene(); if (k === 'turn' && started && !solo() && opt.turn) nextTurn(); save(); }); });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { $('roster').hidden = $('options').hidden = true; if (!$('promo').hidden) { $('promo').hidden = true; } if (selected >= 0) select(-1); return; }
    var tag = document.activeElement && document.activeElement.tagName;
    if (menuOpen || !started || document.querySelector('.veil:not([hidden])')) return;
    var mv = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (mv && tag !== 'INPUT') {
      e.preventDefault(); if (busy) return;
      if (document.activeElement !== canvas) canvas.focus();
      var f = view === 'ojos' ? mySide() : Math.cos(cam.az) >= 0 ? 1 : -1;
      if (cursor < 0) cursor = selected >= 0 ? selected : st.turn === 1 ? 12 : 52;
      else cursor = clamp((cursor >> 3) + mv[1] * f, 0, 7) * 8 + clamp((cursor & 7) + mv[0] * f, 0, 7);
      updateMarks(); refreshHUD();
    } else if ((e.key === 'Enter' || e.key === ' ') && cursor >= 0 && tag !== 'BUTTON') { e.preventDefault(); onSquare(cursor); }
    else if (e.key === 'v' || e.key === 'V') $('btn-cam').click();
    else if (e.key === ',') stepView(-1); else if (e.key === '.') stepView(1);
  });

  // ---------- Guardado ----------
  function snapshot() {
    return { v: 2, cfg: started ? cfg : draft, opt: opt, view: view, started: started, clock: clock, over: over && !(over.how === 'mate') && !(over.why && over.auto) ? over : null, counted: !!(over && over.counted),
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
    if (VIEWS.indexOf(d.view) >= 0) view = d.view;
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
    if ((cam.azT != null || cam.polT != null) && !(drag && drag.on)) {
      if (cam.azT != null) { var d = Math.atan2(Math.sin(cam.azT - cam.az), Math.cos(cam.azT - cam.az)); if (Math.abs(d) < 0.003) { cam.az = cam.azT; cam.azT = null; } else cam.az += d * Math.min(1, dt * 4.5); }
      if (cam.polT != null) { var e = cam.polT - cam.pol; if (Math.abs(e) < 0.003 || reduce) { cam.pol = cam.polT; cam.polT = null; } else cam.pol += e * Math.min(1, dt * 4.5); }
      applyCam();
    }
    if (anims.length) {
      moving = true; var list = anims; anims = [];
      list.forEach(function (a) { a.t += dt * rush; var k = Math.min(1, a.t / a.dur); a.fn(k); if (k < 1) anims.push(a); else a.res(); });
      touch();
    }
    if (cam.shake > 0) { cam.shake = Math.max(0, cam.shake - dt * 0.4); applyCam(); }
    dragStep(dt); camStep(dt);
    // El clima y la respiración de las tropas andan a unos 30 cuadros por segundo para no gastar batería.
    tAir += dt;
    if (!reduce && tAir > 0.032) {
      if (world.animated()) world.update(tAir, now / 1000);
      piecesGroup.children.forEach(function (o) {
        var u = o.userData; if (u.acting) return; Actors.idle(o, now / 1000);
        u.guard = clamp((u.guard || 0) + (u.sq === selected && selected >= 0 ? tAir : -tAir) * 5, 0, 1); // la elegida se pone en guardia
        if (u.guard > 0 && u.kind !== 'torre') { Actors.pose(o, Actors.keys(u.pose, melee(o).ready, ease(u.guard))); renderer.shadowMap.needsUpdate = true; }
      });
      tAir = 0; dirty = true;
    }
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
    ['symbols', 'sfx', 'music', 'combat', 'cine', 'blood', 'turn'].forEach(function (k) { $('opt-' + k).checked = opt[k]; });
    buildArmyPickers();
    draft = Object.assign({}, cfg); formFromDraft();
    if (started) { cam.az = solo() ? (cfg.human === -1 ? PI : 0) : (st.turn === 1 ? 0 : PI); menuOpen = false; $('menu').hidden = true; Sound.music(landId()); }
    cam.pol = menuOpen ? menuPol() : homePol();
    syncScene(); refreshHUD(); resize(); setCam(view);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    requestAnimationFrame(frame);
    if (started) { if (over) showEnd(); else nextTurn(); }
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(snapshot);
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
})();

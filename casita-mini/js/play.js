/* Cajitas de Luz — pantalla de armado: tablero, plancha de muebles, cable,
 * fichas del pedido, pistas, decoración y encendido nocturno.
 *
 * Entrada: Pointer Events (sirve para dedo y para mouse). Todo se puede hacer
 * arrastrando o con toques (ver tap()).
 */
(function () {
  'use strict';
  var Core = window.CDLCore, Art = window.CDLArt, Store = window.CDLStore, Sfx = window.CDLAudio, Levels = window.CDLLevels;
  var U = 100, CM = 5;                 // una celda = 5 cm de cable
  var P = null;                        // sesión actual
  var els = {};
  var App = function () { return window.CDLApp; };

  /* ---------- textos ---------- */
  function def(level, id) { var i = Core.pieceInfo(level, id); return Core.PIECES[i.type]; }
  function isTwin(level, id) { var i = Core.pieceInfo(level, id); return i.type !== id && !level.free && !(level.surprise && level.surprise.id === id); }
  function nameOf(level, id, withArticle) {
    var d = def(level, id), twin = isTwin(level, id);
    if (!withArticle) return d.n;
    return (d.g === 'f' ? 'la ' : 'el ') + (twin ? (d.g === 'f' ? 'otra ' : 'otro ') : '') + d.n;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function aLa(level, id) { var n = nameOf(level, id, true); return n.indexOf('el ') === 0 ? 'al ' + n.slice(3) : 'a ' + n; }
  function deLa(level, id) { var n = nameOf(level, id, true); return n.indexOf('el ') === 0 ? 'del ' + n.slice(3) : 'de ' + n; }
  function ruleText(level, r) {
    var d = def(level, r.piece), o = d.g === 'f' ? 'a' : 'o';
    switch (r.key) {
      case 'pared': return 'Va contra una pared.';
      case 'respaldo': return 'Su parte de atrás va apoyada en la pared.';
      case 'ventana': return 'Va al lado de una ventana.';
      case 'junto': return 'Va pegad' + o + ' ' + aLa(level, r.other) + '.';
      case 'lejos': return 'No puede tocar ' + aLa(level, r.other).replace(/^al /, 'el ').replace(/^a /, '') + '.';
      case 'frente': return 'Necesita lugar libre adelante.';
    }
    return '';
  }
  function whyText(level, r) {
    var N = cap(nameOf(level, r.piece, true));
    switch (r.why) {
      case 'sinPoner': return N + ' todavía está en la plancha.';
      case 'sinPared': return N + ' no toca ninguna pared.';
      case 'respaldoSuelto': return N + ' tiene la parte de atrás sin apoyar en una pared.';
      case 'sinVentana': return N + ' quiere estar al lado de una ventana.';
      case 'faltaOtro': return 'Primero falta poner ' + nameOf(level, r.other, true) + '.';
      case 'separados': return N + ' tiene que tocar ' + aLa(level, r.other).replace(/^al /, 'el ').replace(/^a /, '') + ' por un costado.';
      case 'pegados': return N + ' y ' + nameOf(level, r.other, true) + ' no se llevan: separalos.';
      case 'frenteTapado': return N + ' necesita lugar adelante para abrirse.';
      case 'frentePared': return N + ' quedó de frente a la pared.';
    }
    return '';
  }
  /* «la lucecita de la lámpara»; si el mueble tiene más de una, se aclara cuál: «la lucecita de sol de la biblioteca». */
  function ledName(level, led) {
    if (!led.piece) return 'el farolito de la pared';
    var multi = Core.pieceInfo(level, led.piece).nLeds > 1;
    return 'la lucecita ' + (multi ? 'de ' + sym(led.kind) + ' ' : '') + deLa(level, led.piece);
  }
  function sym(kind) { return kind === 'fria' ? 'copo' : 'sol'; }
  function ledWhy(level, led) {
    var name = ledName(level, led), who = led.piece ? 'A ' + name : 'Al farolito de la pared';
    switch (led.why) {
      case 'sinPoner': return cap(name) + ' todavía está en la plancha.';
      case 'fichaPared': return who + ' no le puede llegar el cable: su ficha da contra la pared. Girá el mueble.';
      case 'fichaTapada': return who + ' no le puede llegar el cable: su ficha quedó tapada por otro mueble.';
      case 'sinCable': return who + ' todavía no le llega el cable: tiene que pasar por el cuadrito punteado.' + (spoolOut(led.kind) ? ' El carretel se terminó: buscá un camino más corto (tocá el cable para cortarlo).' : '');
      case 'otroCable': return who + ' le llegó el cable equivocado: esa luz es de ' + sym(led.kind) + '.';
    }
    return '';
  }
  /* Lo mismo, cortito, para la burbuja de un mueble. */
  function ledShort(led) {
    if (led.lit) return 'ya tiene cable.';
    switch (led.why) {
      case 'sinPoner': return 'el cable tiene que pasar por delante de su ficha.';
      case 'fichaPared': return 'su ficha da contra la pared: girá el mueble.';
      case 'fichaTapada': return 'su ficha quedó tapada por otro mueble.';
      case 'otroCable': return 'le llegó el cable equivocado.';
    }
    return 'todavía no le llega el cable. Tiene que pasar por el cuadrito punteado.';
  }
  function spoolOut(kind) {
    if (!P || P.level.free) return false;
    var out = false;
    P.level.batteries.forEach(function (b, i) { if (b.kind === kind && P.v && P.v.cableLen[i] >= b.spool) out = true; });
    return out;
  }
  /* Instrucción en tres o cuatro palabras: para las tarjetitas con leyenda y la tira de arriba del tablero. */
  function ruleShort(level, r) {
    switch (r.key) {
      case 'pared': return 'contra la pared';
      case 'respaldo': return 'respaldo a la pared';
      case 'ventana': return 'junto a una ventana';
      case 'junto': return 'junto ' + aLa(level, r.other);
      case 'lejos': return 'lejos ' + deLa(level, r.other);
      case 'frente': return 'frente libre';
    }
    return '';
  }
  function cm(n) { return (n * CM) + ' cm'; }

  /* ---------- nivel del Taller libre ---------- */
  var ROOMS = [
    { id: 'r55', name: 'Cuartito 5×5', ch: 1, w: 5, h: 5, floor: ['#####', '#####', '#####', '#####', '#####'], door: { x: 4, y: 4, dir: 'S' }, windows: [{ x: 1, y: 0, dir: 'N' }, { x: 3, y: 0, dir: 'N' }], batteries: [{ kind: 'calida', x: 0, y: 4, dir: 'O', spool: 99 }] },
    { id: 'r56', name: 'Cocinita 5×6', ch: 2, w: 5, h: 6, floor: ['#####', '#####', '#####', '#####', '#####', '#####'], door: { x: 0, y: 5, dir: 'S' }, windows: [{ x: 2, y: 0, dir: 'N' }, { x: 4, y: 2, dir: 'E' }], batteries: [{ kind: 'calida', x: 4, y: 5, dir: 'E', spool: 99 }] },
    { id: 'rL', name: 'Cuarto en L', ch: 2, w: 6, h: 6, floor: ['######', '######', '######', '###...', '###...', '###...'], door: { x: 1, y: 5, dir: 'S' }, windows: [{ x: 1, y: 0, dir: 'N' }, { x: 4, y: 0, dir: 'N' }], batteries: [{ kind: 'calida', x: 5, y: 2, dir: 'E', spool: 99 }] },
    { id: 'r66', name: 'Invernadero 6×6', ch: 3, w: 6, h: 6, floor: ['######', '######', '######', '######', '######', '######'], door: { x: 5, y: 5, dir: 'S' }, windows: [{ x: 1, y: 0, dir: 'N' }, { x: 3, y: 0, dir: 'N' }, { x: 5, y: 1, dir: 'E' }, { x: 0, y: 3, dir: 'O' }], batteries: [{ kind: 'calida', x: 0, y: 5, dir: 'O', spool: 99 }] },
    { id: 'r77', name: 'Librería 7×7', ch: 4, w: 7, h: 7, floor: ['#######', '#######', '#######', '#######', '#######', '#######', '#######'], door: { x: 3, y: 6, dir: 'S' }, windows: [{ x: 1, y: 0, dir: 'N' }, { x: 5, y: 0, dir: 'N' }], batteries: [{ kind: 'calida', x: 0, y: 6, dir: 'O', spool: 99 }, { kind: 'fria', x: 6, y: 6, dir: 'E', spool: 99 }] },
    { id: 'alt', name: 'Altillo', ch: 5, w: 7, h: 7, floor: ['..###..', '.#####.', '#######', '#######', '#######', '#######', '.#####.'], door: { x: 3, y: 6, dir: 'S' }, windows: [{ x: 3, y: 0, dir: 'N' }], batteries: [{ kind: 'calida', x: 0, y: 3, dir: 'O', spool: 99 }, { kind: 'fria', x: 6, y: 3, dir: 'E', spool: 99 }] },
    { id: 'mia', name: 'Mi cajita 7×8', ch: 6, w: 7, h: 8, floor: ['#######', '#######', '#######', '#######', '#######', '#######', '#######', '#######'], door: { x: 3, y: 7, dir: 'S' }, windows: [{ x: 1, y: 0, dir: 'N' }, { x: 3, y: 0, dir: 'N' }, { x: 5, y: 0, dir: 'N' }], batteries: [{ kind: 'calida', x: 0, y: 7, dir: 'O', spool: 99 }, { kind: 'fria', x: 6, y: 7, dir: 'E', spool: 99 }] }
  ];
  function roomOpen(room) { return room.id === 'mia' ? Store.finished() : Store.chapterOpen(room.ch); }
  /* Muebles vistos hasta el momento (los de los capítulos abiertos). */
  function seenTypes() {
    var seen = [], all = Store.finished();
    Levels.LEVELS.forEach(function (l) {
      if (!all && !Store.chapterOpen(l.ch)) return;
      Core.pieceList(l).forEach(function (p) { if (seen.indexOf(p.type) < 0) seen.push(p.type); });
    });
    if (all) Object.keys(Core.PIECES).forEach(function (t) { if (seen.indexOf(t) < 0) seen.push(t); });
    return seen;
  }
  /* En el taller cada mueble se puede usar muchas veces: los ids son "tipo~n" y
   * siempre hay uno de repuesto de cada tipo en la plancha. */
  function freeLevel(roomId, place) {
    var room = ROOMS.filter(function (r) { return r.id === roomId; })[0] || ROOMS[0];
    var lv = { id: 'libre', free: true, room: room.id, name: room.name, ch: Math.min(room.ch, 5), w: room.w, h: room.h, floor: room.floor,
      door: room.door, windows: room.windows, batteries: room.batteries, lights: [], pieces: [], levelRules: [], record: null };
    var used = {};
    Object.keys(place || {}).forEach(function (id) {
      var type = id.split('~')[0];
      if (!Core.PIECES[type]) return;
      lv.pieces.push({ id: id, type: type });
      used[id] = true;
    });
    seenTypes().forEach(function (type) {
      var n = 1;
      while (used[type + '~' + n]) n++;
      lv.pieces.push({ id: type + '~' + n, type: type });
    });
    return lv;
  }

  /* ---------- abrir / cerrar ---------- */
  /* opts: { level } o { free: { room, id } };  phase: 'build' | 'deco' | 'night';  onExit(destino) */
  var RO = null;      // ResizeObserver del tablero
  /* El `click` que el navegador manda después de un toque ya atendido en pointerup no tiene que llegar a
   * nadie: para entonces puede haber otra cosa debajo del dedo (una hoja recién abierta, otra pantalla). */
  var fast = null;
  document.addEventListener('click', function (e) {
    // Se reconoce por la hora del propio evento (la del toque, no la de cuando se reparte): el click de un
    // toque trae casi la misma que su pointerup aunque lo atendido haya demorado, y un segundo toque rápido
    // en el mismo lugar (otra pantalla, otro botón) trae una posterior y pasa. Vale para un solo click.
    if (!fast) return;
    var near = Math.abs(e.clientX - fast.x) < 40 && Math.abs(e.clientY - fast.y) < 40;
    var same = e.timeStamp && fast.ts ? Math.abs(e.timeStamp - fast.ts) < 150 : Date.now() - fast.t < 450;
    if (near && same) { e.stopPropagation(); e.preventDefault(); fast = null; }
  }, true);
  function open(opts) {
    var level, rec, state, deco;
    if (opts.free) {
      var saved = opts.free.id ? Store.data.free.filter(function (f) { return f.id === opts.free.id; })[0] : null;
      if (!saved && opts.free.draft && Store.data.freeDraft) saved = Store.data.freeDraft;      // el borrador (sin id)
      level = freeLevel(saved ? saved.room : opts.free.room, saved ? saved.place : {});
      state = Core.sanitizeState(level, saved ? { place: saved.place, cables: saved.cables, rots: saved.rots } : null);
      deco = saved ? JSON.parse(JSON.stringify(saved.deco || {})) : {};
      rec = null;
    } else {
      level = opts.level;
      rec = Store.rec(level.id);
      var src = rec.state;
      if (opts.fromBest && rec.best) src = rec.best;
      state = Core.sanitizeState(level, src);
      deco = rec.deco || (rec.deco = {});
      Store.data.lastLevel = level.id;
    }
    P = {
      level: level, rec: rec, state: state, deco: deco,
      free: opts.free ? { id: (saved && saved.id) || null, room: level.room, name: (saved && saved.name) || '', draft: !!(saved && !saved.id) } : null,
      history: [], hIndex: -1, selected: null, activeCable: 0, phase: 'build', onExit: opts.onExit,
      ptr: null, drag: null, cable: null, pulse: null, okMap: null, starsShown: -1, nightCount: 0, selLed: null,
      moon: false, moonLatch: false, cuts: 0, news: [], hand: null,
      surprise: !!opts.free || !level.surprise || (rec && rec.stars >= 1) || !!state.place[level.surprise.id],
      uid: 'p' + Date.now() % 100000, decoTab: 'walls', cut: false,
      viewBest: !!(opts.fromBest && rec && rec.best)      // vino de la estantería a mirar su mejor armado
    };
    P.history.push(JSON.stringify(P.state)); P.hIndex = 0;
    build();
    refresh({ first: true });
    if (opts.phase === 'deco') setPhase('deco');
    else if (opts.phase === 'night') setPhase('night');
    else if (!level.free && !Store.tipSeen('howto')) App().howTo(function () { if (P && P.phase === 'build') showCoach(); });   // primera vez: el objetivo, antes que nada
    else showCoach();
    window.setTimeout(layout, 60);
  }
  function close(dest) {
    if (!P) return;
    persist();
    hideFloat(); hideHand(); hideToast();
    // ningún reloj de esta sesión tiene que sonar después de salir
    [P.nightTimer, P.pulseTimer, P.hintTimer, P.cutTimer].forEach(function (t) { window.clearTimeout(t); });
    if (P.ptr) window.clearTimeout(P.ptr.timer);
    if (RO) { try { RO.disconnect(); } catch (x) { /* nada */ } RO = null; }
    var cb = P.onExit;
    P = null;
    if (cb) cb(dest || 'back');
  }
  function isOpen() { return !!P; }
  function persist() {
    if (!P) return;
    if (P.rec) {
      // si solo vino a re-encender o redecorar su mejor armado, no pisamos lo que tenía a medio armar
      if (!(P.viewBest && P.history.length <= 1)) P.rec.state = { place: P.state.place, cables: P.state.cables, rots: P.state.rots };
      P.rec.deco = P.deco;
    } else if (P.free) {
      // Taller libre: lo que ya vive en la estantería se guarda solo; lo nuevo queda como borrador
      // hasta que su dueña decida guardarlo (ver leaveFree).
      var has = Object.keys(P.state.place).length > 0;
      if (P.free.id) saveFree();
      else if (has) { Store.data.freeDraft = { room: P.free.room, place: P.state.place, cables: P.state.cables, rots: P.state.rots, deco: P.deco, name: P.free.name }; P.free.draft = true; }
      else if (P.free.draft) Store.data.freeDraft = null;
    }
    Store.save();
  }

  /* ---------- DOM ---------- */
  function build() {
    var root = document.getElementById('screen-play'), lv = P.level;
    var ch = Levels.CHAPTERS[(lv.ch || 1) - 1];
    root.setAttribute('data-phase', 'build');      // por si quedó la fase del kit anterior
    root.classList.remove('night');
    root.style.setProperty('--accent', ch.accent);
    root.style.setProperty('--accent-dark', ch.dark);
    root.className = 'screen' + (lv.batteries.length > 1 ? ' two-cables' : '');
    root.innerHTML =
      '<header class="pbar">' +
        '<button class="ibtn" data-act="back" aria-label="Volver">' + Art.icon('atras', 26) + '</button>' +
        '<div class="ptitle"><small>' + (lv.free ? 'Taller libre' : 'Kit ' + lv.n + ' · ' + ch.name) + '</small><b>' + lv.name + '</b></div>' +
        '<div class="pstars" id="pstars"></div>' +
      '</header>' +
      '<button class="goal" id="goal" data-act="howto" hidden></button>' +
      '<div class="chips" id="chips"></div>' +
      '<div class="stage" id="stage">' +
        '<svg class="board-svg" id="board"><g id="L-room"></g><g id="L-extra"></g><g id="L-cables"></g><g id="L-pieces"></g><g id="L-over"></g><g id="L-hint"></g><g id="L-ghost"></g><g id="L-night"></g></svg>' +
        '<div class="info" id="info" hidden></div>' +
        '<div class="coach" id="coach" hidden></div>' +
        '<div class="bubble" id="bubble" hidden></div>' +
        '<div class="fx" id="fx"></div>' +
      '</div>' +
      '<div class="meter" id="meter"></div>' +
      '<div class="lower" id="lower">' +
        '<div class="trayrow" id="trayrow"><div class="tray" id="tray"></div><button class="cta" id="cta" data-act="done" hidden></button></div>' +
        '<nav class="tools" id="tools">' +
          tool('undo', 'deshacer', 'Deshacer') + tool('redo', 'rehacer', 'Rehacer') + tool('reset', 'reiniciar', 'Reiniciar') +
          tool('hint', 'pista', 'Pista') + tool('moon', 'luna', 'Luna') + tool('sound', Store.data.settings.sound ? 'sonido' : 'mudo', 'Sonido') +
        '</nav>' +
        '<div class="panel" id="panel" hidden></div>' +
      '</div>';
    ['pstars', 'goal', 'chips', 'stage', 'board', 'info', 'coach', 'bubble', 'cta', 'trayrow', 'fx', 'meter', 'lower', 'tray', 'tools', 'panel'].forEach(function (id) { els[id] = document.getElementById(id); });
    els.root = root;
    els.float = document.getElementById('dragfloat');
    els.layer = {};
    ['room', 'extra', 'cables', 'pieces', 'over', 'hint', 'ghost', 'night'].forEach(function (n) { els.layer[n] = document.getElementById('L-' + n); });
    var f = Art.frame(lv);
    els.board.setAttribute('viewBox', f.x + ' ' + f.y + ' ' + f.w + ' ' + f.h);
    P.frame = f;

    els.stage.addEventListener('pointerdown', onStageDown);
    els.tray.addEventListener('pointerdown', onTrayDown);
    [els.stage, els.tray].forEach(function (el) {
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onCancel);
    });
    /* Botones: se activan al levantar el dedo (pointerup) en vez de esperar al `click`. Chrome se «come» el
     * click de un toque hecho justo después de soltar un mueble con envión, y un botón que no responde
     * es lo peor que le puede pasar a un juego. El `click` queda como respaldo (teclado, lectores). */
    var press = null;
    root.onpointerdown = function (e) {
      if (P && !P.ptr) hideBubble();                // la burbuja se va con el próximo toque, sea donde sea
      var b = e.target.closest && e.target.closest('[data-act], [data-chip]');
      press = b ? { el: b, id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    };
    root.onpointerup = function (e) {
      var p = press; press = null;
      if (!p || e.pointerId !== p.id || Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) > 14) return;
      var b = e.target.closest && e.target.closest('[data-act], [data-chip]');
      if (b !== p.el || b.disabled) return;
      fast = { t: Date.now(), ts: e.timeStamp, x: e.clientX, y: e.clientY };
      onClick({ target: b });
      if (fast) fast.t = Date.now();
    };
    root.onpointercancel = function () { press = null; };
    root.onclick = onClick;
    // el tablero se reacomoda solo cuando cambia el alto disponible (aparece el botón de listo, gira el teléfono...)
    if (RO) { try { RO.disconnect(); } catch (x) { /* nada */ } RO = null; }
    if (window.ResizeObserver) {
      RO = new window.ResizeObserver(function () { if (P && !P.drag && !P.cable) layout(); });
      RO.observe(els.stage);
    }
    /* Luna: mantener apretado espía la noche mientras dure el dedo; un toque cortito la deja puesta
     * (y otro toque, en la luna o en el cuartito, la saca). */
    var moon = root.querySelector('[data-act="moon"]'), moonT = 0, moonSkip = false;
    moon.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (!P || P.phase !== 'build' || P.ptr) return;
      if (P.moonLatch) { moonSkip = true; moonPreview(false); return; }
      moonSkip = false; moonT = Date.now();
      moonPreview(true);
      try { moon.setPointerCapture(e.pointerId); } catch (x) { /* nada */ }
    });
    moon.addEventListener('pointerup', function () {
      if (!P || moonSkip || !P.moon) { moonSkip = false; return; }
      if (Date.now() - moonT < 350) { P.moonLatch = true; toast('Así se va a ver de noche. Tocá la luna otra vez para volver.', 3200); }
      else moonPreview(false);
    });
    ['pointercancel', 'pointerleave'].forEach(function (n) { moon.addEventListener(n, function () { if (P && !P.moonLatch) moonPreview(false); }); });
    applyTela();
    renderRoom();
  }
  /* La tela elegida viaja como variables CSS: la heredan los muebles del tablero, los de la plancha y el que se arrastra. */
  function applyTela() {
    var t = P.deco && P.deco.tela ? Art.byId(Art.TELAS, P.deco.tela) : null;
    [els.root, els.float].forEach(function (el) {
      if (!el) return;
      ['--tela', '--tela-d', '--tela-l'].forEach(function (k, i) { if (t && t.c) el.style.setProperty(k, t.c[i]); else el.style.removeProperty(k); });
    });
  }
  function tool(act, ic, label) {
    return '<button class="tbtn" data-act="' + act + '" aria-label="' + label + '">' + Art.icon(ic, 26) + '<span>' + label + '</span></button>';
  }

  function layout() {
    if (!P) return;
    var W = els.stage.clientWidth - 8, H = els.stage.clientHeight - 8, f = P.frame;
    if (W <= 0 || H <= 0) return;
    var sc = Math.min(W / f.w, H / f.h, 0.78);
    P.scale = sc;
    els.board.style.width = Math.floor(f.w * sc) + 'px';
    els.board.style.height = Math.floor(f.h * sc) + 'px';
    // los avisos salen sobre el borde de arriba del tablero, encima de la pared del fondo: ahí no se juega,
    // y no tapan ni el título ni las tarjetitas del pedido (como cuando salían arriba de todo)
    var sr = els.stage.getBoundingClientRect();
    document.body.style.setProperty('--toast-top', Math.max(8, Math.round(sr.top + 6)) + 'px');
    document.body.style.setProperty('--toast-x', Math.round(sr.left + sr.width / 2) + 'px');
    renderTray();
  }

  /* ---------- render ---------- */
  function renderRoom() {
    els.layer.room.innerHTML = Art.roomLayer(P.level, P.deco);
    els.layer.extra.innerHTML = Art.extraLayer(P.level, P.deco);
  }
  function renderBoard(fx) {
    fx = fx || {};
    var lv = P.level, st = P.state, v = P.v;
    var build = P.phase === 'build';
    els.layer.cables.innerHTML = Art.cablesLayer(lv, st, { active: build && lv.batteries.length ? P.activeCable : -1, plain: !build });
    els.layer.pieces.innerHTML = Art.piecesLayer(lv, st, { hide: P.drag ? P.drag.id : null, bump: fx.bump, shake: fx.shake, lift: build && fx.bump !== P.selected ? P.selected : null });
    els.layer.over.innerHTML = Art.overLayer(lv, st, v, {
      deco: P.deco, plain: !build, selected: build ? P.selected : null, pulse: P.pulse, hide: P.drag ? P.drag.id : null,
      lit: P.phase !== 'night' && P.phase !== 'result' ? undefined : false, selLed: P.phase === 'deco' ? P.selLed : null
    });
  }
  function renderNight() {
    var on = P.phase === 'night' || P.phase === 'result' || P.moon;
    els.root.classList.toggle('night', !!on);
    els.root.classList.toggle('peek', !!P.moon);
    if (!on) { els.layer.night.innerHTML = ''; return; }
    var pts = Art.nightPoints(P.level, P.state, P.v, P.deco);
    els.layer.night.innerHTML = Art.nightLayer(P.level, P.state, P.v, P.deco, P.uid, pts, P.moon || P.phase === 'result' ? pts.length : P.nightCount);
  }

  function trayIds() {
    var lv = P.level, out = [];
    Core.pieceList(lv).forEach(function (p) {
      if (P.state.place[p.id]) return;
      if (p.surprise && !P.surprise) return;
      out.push(p);
    });
    return out;
  }
  function renderTray() {
    if (!P) return;
    var list = trayIds(), W = els.tray.clientWidth - 12, H = els.tray.clientHeight - 8, pager = '';
    // en el Taller libre hay muchos muebles: van de a 8 por página para que no queden diminutos
    var PER = 8;
    if (P.level.free && list.length > PER) {
      var pages = Math.ceil(list.length / PER);
      P.trayPage = Math.max(0, Math.min(pages - 1, P.trayPage || 0));
      list = list.slice(P.trayPage * PER, P.trayPage * PER + PER);
      pager = '<button class="tpage prev" data-page="-1" aria-label="Muebles anteriores"' + (P.trayPage === 0 ? ' disabled' : '') + '>' + Art.icon('atras', 22) + '</button>' +
        '<button class="tpage next" data-page="1" aria-label="Más muebles"' + (P.trayPage === pages - 1 ? ' disabled' : '') + '>' + Art.icon('atras', 22) + '</button>' +
        '<span class="tpage-n">' + (P.trayPage + 1) + '/' + pages + '</span>';
      W -= 84;
    }
    if (!list.length) {
      var v = P.v, msg = '';
      if (!P.level.free && v) {
        var rulesOk = v.rules.every(function (r) { return r.ok || (r.surprise && !P.state.place[r.piece]); });
        if (v.won) msg = '¡Todo en su lugar!';
        else if (rulesOk && P.level.batteries.length) msg = 'Ahora llevá el cable desde la pila hasta las lucecitas.';
        else msg = 'La plancha quedó vacía. Si alguna tarjetita sigue naranja, mové los muebles.';
      }
      els.tray.innerHTML = '<p class="tray-empty">' + msg + '</p>';
      return;
    }
    // tamaño de celda de la plancha: el más grande con el que entra todo sin scroll
    var cp = 34, gap = 8;
    for (; cp > 11; cp -= 1) {
      var x = 0, y = 0, rowH = 0, fits = true;
      for (var i = 0; i < list.length; i++) {
        var o = Core.orient(list[i].type, P.state.rots[list[i].id] || 0), mg = marksOf(list[i]).indexOf('frente') >= 0 ? 30 : 6;
        var w = Math.max((o.w * U + 2 * mg) * cp / U, 40), h = Math.max((o.h * U + 2 * mg + 4) * cp / U, 40);
        if (x + w > W && x > 0) { x = 0; y += rowH + gap; rowH = 0; }
        x += w + gap; if (h > rowH) rowH = h;
      }
      if (y + rowH > H) fits = false;
      if (fits) break;
    }
    P.trayCp = cp;
    var html = '';
    list.forEach(function (p) {
      var rot = P.state.rots[p.id] || 0;
      html += '<button class="tpiece' + (P.selected === p.id ? ' sel' : '') + (p.surprise ? ' surprise' : '') + (P.popIn === p.id ? ' pop' : '') + (P.teach === p.id ? ' teach' : '') + '" data-id="' + p.id + '" aria-label="' + nameOf(P.level, p.id) + '">' +
        Art.pieceIcon(p.type, rot, cp, null, marksOf(p)) + (p.surprise ? '<i class="sbadge">' + Art.icon('estrella', 14) + '</i>' : '') + '</button>';
    });
    els.tray.innerHTML = html + pager;
    els.tray.classList.toggle('paged', !!pager);
    P.popIn = null;
  }

  /* Qué lados de un mueble importan para el pedido (se dibujan también en la plancha, así se ve
   * cuál es el respaldo o el frente antes de ponerlo). */
  function marksOf(p) {
    if (P.level.free) return [];
    return (p.rules || []).map(function (r) { return r.key; }).filter(function (k) { return k === 'respaldo' || k === 'frente'; });
  }

  /* Tarjetitas del pedido: una por instrucción, una por circuito de luces, y la meta de pasillo. */
  function chipList() {
    var lv = P.level, v = P.v, list = [];
    if (lv.free) return list;
    v.rules.forEach(function (r, i) {
      if (r.surprise && !P.surprise) return;
      list.push({ id: r.piece + '|' + r.key + '|' + (r.other || ''), type: 'rule', rule: r, ok: r.ok, surprise: r.surprise });
    });
    lv.batteries.forEach(function (b) {
      var leds = v.leds.filter(function (l) { return l.kind === b.kind && (!l.surprise || (P.surprise && P.state.place[lv.surprise.id])); });
      if (!leds.length) return;
      var lit = leds.filter(function (l) { return l.lit; }).length;
      list.push({ id: 'led|' + b.kind, type: 'led', kind: b.kind, leds: leds, lit: lit, ok: lit === leds.length });
    });
    if (!lv.batteries.length || (lv.levelRules || []).indexOf('pasar') >= 0)
      list.push({ id: 'pasar', type: 'pasar', ok: v.pasar && v.allPlaced, goal: !lv.batteries.length });
    return list;
  }
  function renderChips() {
    var lv = P.level, list = chipList(), html = '';
    P.chips = list;
    if (lv.free) {
      els.chips.className = 'chips' + (P.phase !== 'build' ? ' dim' : '');
      var any = Object.keys(P.state.place).length > 0, has = !!els.chips.querySelector('.mini-cta');
      if (any !== has || !els.chips.firstChild) {      // solo se toca el DOM si cambió (un botón que se recrea puede perder un toque)
        els.chips.innerHTML = any
          ? '<button class="cta mini-cta" data-act="done">' + Art.icon('luna', 18) + 'Decorar y encender</button>'
          : '<p class="chips-free">Sin pedido: armá el cuartito que quieras.</p>';
      }
      return;
    }
    // ¿con leyenda? En el primer capítulo, mientras se aprenden los dibujitos, cada tarjetita dice en
    // palabras lo que pide (si la pantalla es bajita, solo cuando son pocas).
    var short = window.innerHeight <= 640, wide = window.innerWidth > window.innerHeight && short;
    var hiddenSurprise = lv.surprise && !P.surprise ? P.v.rules.filter(function (r) { return r.surprise; }) : [];
    var total = list.length + hiddenSurprise.length;
    var caps = lv.n <= 6 && !wide && (window.innerHeight >= 700 ? total <= 6 : total <= 3);
    // pantallas bajitas (o pedidos largos): un renglón o dos que se deslizan de costado, así el cuartito no se achica
    var scroll = !caps && !wide && (short || (total > 6 && window.innerHeight <= 760));
    // cuartos altos en pantallas muy bajitas: un solo renglón, que cada píxel de alto vaya al tablero
    var tallBoard = lv.h >= 7 && window.innerHeight <= 600;
    var focus = chipFocus(), anyRel = !!focus && list.some(function (c) { return chipRelates(c, focus); });
    els.chips.className = 'chips' + (total > 6 ? ' many' : '') + (caps ? ' caps' : '') + (scroll ? ' scroll' + (total <= 4 || tallBoard ? ' one' : '') : '') +
      (anyRel ? ' focus' : '') + (P.phase !== 'build' ? ' dim' : '');
    function ruleInner(r) {
      return Art.pieceIcon(Core.pieceInfo(lv, r.piece).type, 0, chipCell(lv, r.piece), 'chip-pc') + Art.icon(r.key, 20, 'chip-rule') +
        (r.other ? Art.pieceIcon(Core.pieceInfo(lv, r.other).type, 0, chipCell(lv, r.other), 'chip-pc') : '');
    }
    function wrap(inner, capText, state) {
      return '<span class="chip-row">' + inner + state + '</span>' + (caps ? '<span class="chip-cap">' + capText + '</span>' : '');
    }
    list.forEach(function (c, i) {
      var inner = '', capText = '', label = '';
      if (c.type === 'rule') {
        inner = ruleInner(c.rule);
        capText = ruleShort(lv, c.rule);
        label = cap(nameOf(lv, c.rule.piece, true)) + ': ' + capText;
      } else if (c.type === 'led') {
        inner = Art.icon(c.kind === 'fria' ? 'fria' : 'calida', 20, 'chip-kind ' + c.kind) + '<b>' + c.lit + '/' + c.leds.length + '</b>';
        capText = 'luces con cable';
        label = 'Luces de ' + sym(c.kind) + ' con cable: ' + c.lit + ' de ' + c.leds.length;
      } else {
        inner = Art.icon('pasar', 20, 'chip-rule') + (c.goal && !caps ? '<i class="chip-star">3.ª' + Art.icon('estrella', 13) + '</i>' : '');
        capText = c.goal ? '3.ª estrella: que se pueda pasar' : 'que se pueda pasar';
        label = capText;
      }
      html += '<button class="chip ' + (c.ok ? 'ok' : 'wait') + (c.surprise ? ' surprise' : '') + (P.hop && P.hop.indexOf(c.id) >= 0 ? ' hop' : '') + (P.chipHi === c.id ? ' hi' : '') +
        (anyRel && chipRelates(c, focus) ? ' rel' : '') + '" data-chip="' + i + '" aria-label="' + label + (c.ok ? ' (cumplido)' : ' (pendiente)') + '">' +
        wrap(inner, capText, '<span class="chip-state">' + Art.icon(c.ok ? 'ok' : 'espera', 15) + '</span>') + '</button>';
    });
    // lugar reservado para la tarjetita de la pieza sorpresa: cuando aparece, el tablero no pega un salto
    // (se ve como una tarjetita «de regalo» todavía cerrada: avisa que viene algo más y no deja un hueco)
    hiddenSurprise.forEach(function (r) {
      html += '<button class="chip ph surprise" data-act="ph" aria-label="Lugar para el pedido de la pieza sorpresa">' + wrap(ruleInner(r), ruleShort(lv, r), '<span class="chip-state"></span>') +
        '<span class="ph-ic">' + Art.icon('regalo', 18) + '</span></button>';
    });
    els.chips.innerHTML = html;
    P.hop = null;
    // si las tarjetitas se deslizan, la del mueble en foco (o la que acaba de cambiar) queda a la vista
    if (scroll) {
      var see = els.chips.querySelector('.chip.rel') || els.chips.querySelector('.chip.hop');
      if (see) {
        var cr = els.chips.getBoundingClientRect(), sr = see.getBoundingClientRect();
        if (sr.left < cr.left + 8 || sr.right > cr.right - 22) els.chips.scrollLeft += sr.left - cr.left - 26;
      }
    }
  }
  /* El mueble «en foco» (elegido o en el aire): sus tarjetitas se destacan y las demás se apagan un poco. */
  function chipFocus() { return P.phase === 'build' ? (P.drag ? P.drag.id : P.selected) : null; }
  function chipRelates(c, id) {
    if (c.type === 'rule') return c.rule.piece === id || c.rule.other === id;
    if (c.type === 'led') return c.leds.some(function (l) { return l.piece === id; });
    return false;
  }
  /* Tira de arriba del tablero: lo que pide el mueble en foco, en palabras y con su estado. */
  function renderInfo() {
    var id = chipFocus(), lv = P.level;
    if (!id || lv.free) { els.info.hidden = true; return; }
    var v = P.v, placed = !!P.state.place[id] && !P.drag, items = '', info = Core.pieceInfo(lv, id);
    function item(ok, icon, text) {
      var cls = placed ? (ok ? 'ok' : 'wait') : 'plain';
      items += '<span class="' + cls + '">' + Art.icon(placed ? (ok ? 'ok' : 'espera') : icon, 15) + text + '</span>';
    }
    v.rules.forEach(function (r) {
      if (r.surprise && !P.surprise) return;
      if (r.piece === id) item(r.ok, r.key, ruleShort(lv, r));
      else if (r.other === id) item(r.ok, r.key, nameOf(lv, r.piece, true) + (r.key === 'junto' ? ' va a su lado' : ' va lejos'));
    });
    var seen = {};
    v.leds.forEach(function (l) {
      if (l.piece !== id || seen[l.kind]) return;
      seen[l.kind] = true;
      item(v.leds.filter(function (x) { return x.piece === id && x.kind === l.kind; }).every(function (x) { return x.lit; }), l.kind === 'fria' ? 'fria' : 'calida', 'el cable pasa por delante de su ficha');
    });
    if (!items) items = '<span class="plain">sin instrucciones: va donde entre</span>';
    els.info.innerHTML = '<b>' + cap(nameOf(lv, id)) + (info.surprise ? ' ' + Art.icon('estrella', 14) : '') + '</b>' + items;
    els.info.hidden = false;
  }
  function chipCell(lv, id) { var o = Core.orient(Core.pieceInfo(lv, id).type, 0); return Math.min(22 / o.h, 34 / o.w, 20); }

  function renderMeter() {
    var lv = P.level, v = P.v, html = '';
    if (P.phase !== 'build') { els.meter.innerHTML = ''; return; }
    if (P.selected) {
      var placed = !!P.state.place[P.selected];
      html = '<span class="m-name">' + cap(nameOf(lv, P.selected)) + '</span>' +
        '<button class="mbtn" data-act="rotate">' + Art.icon('girar', 22) + 'Girar</button>' +
        (placed ? '<button class="mbtn" data-act="stow">' + Art.icon('guardar', 22) + 'Guardar</button>' : '<span class="m-tip">Tocá el cuartito para ponerlo</span>');
      els.meter.className = 'meter';
    } else if (lv.batteries.length) {
      var two = lv.batteries.length > 1;
      lv.batteries.forEach(function (b, i) {
        var len = v.cableLen[i], left = b.spool - len;
        html += '<span class="m-spool ' + b.kind + (P.activeCable === i && two ? ' active' : '') + (left <= 0 && !lv.free ? ' out' : '') + '">' + Art.icon(b.kind === 'fria' ? 'fria' : 'calida', 16) +
          (lv.free ? cm(len) : (two ? len * CM + '<small> de ' + cm(b.spool) + '</small>' : cm(len) + ' <small>de ' + cm(b.spool) + '</small>')) + '</span>';
      });
      if (!lv.free && lv.record != null) {
        html += '<span class="m-rec' + (v.won && v.cableTotal <= lv.record + (lv.tol || 0) ? ' ok' : '') + '">' + (two ? '<i class="m-total">Entre los dos: ' + cm(v.cableTotal) + ' · </i>' : '') + 'Récord ' + cm(lv.record) + '</span>';
      }
      els.meter.className = 'meter' + (two && !lv.free ? ' two' : '');
    } else if (!lv.free) {
      html = '<span class="m-tip">' + (v.won ? (P.surprise && !v.wonSurprise ? 'Sumá la pieza sorpresa para la segunda estrella.' : (Core.stars(lv, P.state, v) >= 3 ? '¡Quedó prolijísima! Ya podés encenderla.' : 'Tercera estrella: que se pueda pasar por todo el cuartito.')) : 'Arrastrá los muebles al cuartito. Tocá uno para girarlo.') + '</span>';
      els.meter.className = 'meter';
    }
    els.meter.innerHTML = html;
  }
  /* Barrita de objetivo: los pasos del kit dichos en palabras, con su cuenta en vivo.
   * Paso 1 muebles, paso 2 tarjetas del pedido, paso 3 luces (si el kit trae pila). Tocarla abre «¿Cómo se juega?». */
  function goalSteps() {
    var lv = P.level, v = P.v, req = Core.pieceList(lv).filter(function (p) { return !p.surprise; });
    var placed = req.filter(function (p) { return !!P.state.place[p.id]; }).length;
    var steps = [{ label: 'Poné los muebles', short: 'Muebles', n: placed, of: req.length }];
    var rules = v.rules.filter(function (r) { return !r.surprise; });
    if (rules.length) steps.push({ label: 'Cumplí las tarjetas', short: 'Tarjetas', n: rules.filter(function (r) { return r.ok; }).length, of: rules.length });
    var leds = v.leds.filter(function (l) { return !l.surprise; });
    if (leds.length) steps.push({ label: 'Llevá el cable a las luces', short: 'Luces', n: leds.filter(function (l) { return l.lit; }).length, of: leds.length });
    return steps;
  }
  function renderGoal() {
    var lv = P.level;
    if (lv.free || P.phase !== 'build') { els.goal.hidden = true; return; }
    var steps = goalSteps(), cur = -1, html = '';
    steps.forEach(function (s, i) { s.done = s.n >= s.of; if (!s.done && cur < 0) cur = i; });
    if (P.v.won) {
      html = '<span class="goal-won">' + Art.icon('ok', 16) + '¡Kit armado! Tocá «¡Listo!» para encenderlo.</span>';
    } else {
      steps.forEach(function (s, i) {
        html += '<span class="gstep' + (s.done ? ' done' : '') + (i === cur ? ' cur' : '') + '"><i>' + (s.done ? Art.icon('ok', 13) : (i + 1)) + '</i>' +
          '<span class="g-long">' + s.label + '</span><span class="g-short">' + s.short + '</span> <b>' + s.n + '/' + s.of + '</b></span>';
      });
    }
    els.goal.className = 'goal n' + steps.length + (P.v.won ? ' won' : '');
    els.goal.setAttribute('aria-label', 'Objetivo: ' + steps.map(function (s) { return s.label + ' ' + s.n + ' de ' + s.of; }).join(', ') + '. Tocá para ver cómo se juega.');
    els.goal.innerHTML = html;
    els.goal.hidden = false;
  }
  function renderStars() {
    if (P.level.free) { els.pstars.innerHTML = ''; return; }
    // llenas = las del armado de ahora; con borde dorado = las que ya ganaste antes en este kit (no se pierden)
    var n = Core.stars(P.level, P.state, P.v), best = P.rec ? P.rec.stars : 0, html = '';
    for (var i = 1; i <= 3; i++) html += '<i class="' + (i <= n ? 'on' : (i <= best ? 'kept' : '')) + (i <= n && i > P.starsShown && P.starsShown >= 0 ? ' pop' : '') + '">' + Art.icon('estrella', 22) + '</i>';
    els.pstars.innerHTML = html;
    els.pstars.setAttribute('aria-label', n + ' de 3 estrellas' + (best > n ? ' (tu mejor: ' + best + ')' : ''));
    P.starsShown = n;
  }
  /* El botón de «¡Listo!» vive al lado de la plancha: así el tablero nunca cambia de tamaño. */
  function renderCta() {
    if (P.drag || P.cable) return;          // con el dedo apoyado no se mueve nada de lugar
    var lv = P.level, show = P.phase === 'build' && !lv.free && P.v.won;
    var solo = show && trayIds().length === 0;
    var changed = els.cta.hidden === show || els.trayrow.classList.contains('solo') !== solo;
    els.cta.hidden = !show;
    els.trayrow.classList.toggle('solo', solo);
    if (show && !els.cta.firstChild) els.cta.innerHTML = '<b>' + Art.icon('luna', 22) + '¡Listo!</b><small>Decorar y encender</small>';
    if (changed) renderTray();              // cambió el ancho de la plancha
  }
  function renderTools() {
    var q = function (a) { return els.tools.querySelector('[data-act="' + a + '"]'); };
    q('undo').disabled = P.hIndex <= 0;
    q('redo').disabled = P.hIndex >= P.history.length - 1;
    q('hint').hidden = !!P.level.free;
    q('moon').classList.toggle('on', !!P.moon);
    q('sound').innerHTML = Art.icon(Store.data.settings.sound ? 'sonido' : 'mudo', 26) + '<span>Sonido</span>';
  }

  /* Recalcula todo después de un cambio de estado. */
  function refresh(o) {
    o = o || {};
    var lv = P.level;
    P.v = Core.validate(lv, P.state);
    // fichas que se acaban de cumplir: salto + nota
    var map = {}, hop = [];
    chipListQuick().forEach(function (c) { map[c.id] = c.ok; if (P.okMap && c.ok && P.okMap[c.id] === false) hop.push(c.id); });
    if (hop.length && !o.first && !o.silent) { P.hop = hop; Sfx.chip(); }
    P.okMap = map;
    var stars = lv.free ? 0 : Core.stars(lv, P.state, P.v);
    if (!lv.free && !o.first) progress(stars);
    renderBoard(o);
    renderGoal();
    renderChips();
    renderInfo();
    renderMeter();
    renderStars();
    renderTray();
    renderCta();
    renderTools();
    renderNight();
    if (P.flyStars) { var fs = P.flyStars; P.flyStars = null; fs.forEach(function (n, k) { flyStar(n, k * 260); }); }
  }
  function chipListQuick() { var keep = P.chips; var l = chipList(); P.chips = keep; return l; }

  /* Guarda récords y dispara festejos cuando sube la cantidad de estrellas. */
  function progress(stars) {
    var lv = P.level, rec = P.rec, v = P.v;
    var before = P.liveStars === undefined ? Core.stars(lv, JSON.parse(P.history[0]), null) : P.liveStars;
    P.liveStars = stars;
    if (stars > 0) {
      var totalBefore = Store.totalStars(), newsBefore = Store.milestones();
      if (stars >= rec.stars) rec.best = { place: JSON.parse(JSON.stringify(P.state.place)), cables: JSON.parse(JSON.stringify(P.state.cables)), rots: {} };
      if (stars >= 2 && lv.batteries.length && (rec.bestCable === null || v.cableTotal < rec.bestCable)) rec.bestCable = v.cableTotal;
      if (stars > rec.stars) {
        rec.stars = stars;
        if (stars === 3 && !rec.usedHints) rec.noHints = true;
        P.newUnlocks = (P.newUnlocks || []).concat(Store.newUnlocks(totalBefore, Store.totalStars()));
        // lo que esta estrella abrió (capítulo, taller, adorno, final): se cuenta en el resultado
        P.news = P.news.concat(Store.milestones().filter(function (k) { return newsBefore.indexOf(k) < 0; }));
        P.gotNewStar = true;
        confetti();
        vibrate(20);
      }
    }
    if (stars > before && stars > 0) {
      Sfx.star(stars);
      sparkle();
      P.flyStars = [];
      for (var n = Math.max(1, before + 1); n <= stars; n++) P.flyStars.push(n);
      var tight = !!lv.tight;          // en los kits «justos» la sorpresa ya trae la tercera estrella
      if (stars === 1 && lv.surprise && !P.surprise) {
        P.surprise = true; P.popIn = lv.surprise.id;
        window.setTimeout(function () {
          if (!P) return;
          Sfx.crac();
          toast(tight ? '¡Apareció una pieza sorpresa! Acá no sobra lugar: si la sumás, te llevás las tres estrellas.' : '¡Apareció una pieza sorpresa! Si la sumás, ganás la segunda estrella.', 4400);
        }, 700);
      } else if (stars === 1) toast('¡Pedido completo! Podés encender o ir por más estrellas.');
      else if (stars === 2) toast(lv.batteries.length ? '¡Dos estrellas! Para la tercera: ' + cm(lv.record + (lv.tol || 0)) + ' de cable o menos.' : '¡Dos estrellas! Para la tercera, que se pueda pasar por todos lados.', 3600);
      else if (stars === 3) toast(before < 2 ? '¡Tres estrellas de una! Con la sorpresa adentro ya quedó prolijísima.' : '¡Tres estrellas! Quedó prolijísima.', 3400);
    } else if (stars < before && before > 0 && !P.cable) {
      // se desarmó algo que estaba bien: las estrellas ganadas quedan guardadas, y se avisa
      if (rec.stars >= before && !P.lostToast) { P.lostToast = true; toast('Tranqui: las estrellas que ya ganaste quedan guardadas.', 3200); }
    }
  }
  /* Una estrella vuela desde el cuartito hasta su lugar en el encabezado. */
  function flyStar(n, delay) {
    if (reduced()) return;
    window.setTimeout(function () {
      if (!P || !els.pstars) return;
      var t = els.pstars.children[n - 1];
      if (!t) return;
      var st = els.stage.getBoundingClientRect(), r = t.getBoundingClientRect(), el = document.createElement('i');
      var x0 = st.left + st.width / 2 - 24, y0 = st.top + st.height / 2 - 24;
      el.className = 'flystar';
      el.innerHTML = Art.icon('estrella', 48);
      el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
      document.body.appendChild(el);
      var dx = r.left + r.width / 2 - 24 - x0, dy = r.top + r.height / 2 - 24 - y0;
      function land() { if (el.parentNode) el.parentNode.removeChild(el); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); }
      try {
        var a = el.animate([
          { transform: 'scale(.2) rotate(-80deg)', opacity: 0 },
          { transform: 'scale(1.5) rotate(0deg)', opacity: 1, offset: 0.32 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.46) rotate(144deg)', opacity: 1 }
        ], { duration: 820, easing: 'cubic-bezier(.5,0,.3,1)' });
        a.onfinish = land; a.oncancel = land;
      } catch (e) { land(); }
    }, delay || 0);
  }

  /* ---------- historial ---------- */
  function commit(newState, fx) {
    delete newState.cut;
    P.state = newState;
    P.history.length = P.hIndex + 1;
    P.history.push(JSON.stringify(P.state));
    if (P.history.length > 400) P.history.shift();
    P.hIndex = P.history.length - 1;
    if (P.level.free) refreshFree();
    clearHint();
    dismissCoach();                      // ya hizo su primera movida: el cartelito cumplió
    refresh(fx);
    persist();
  }
  function refreshFree() {
    P.level = freeLevel(P.free.room, P.state.place);
    P.state = Core.sanitizeState(P.level, P.state);
  }
  function travel(d) {
    var i = P.hIndex + d;
    if (i < 0 || i >= P.history.length) return;
    P.hIndex = i;
    P.state = JSON.parse(P.history[i]);
    P.selected = null;
    clearHint();
    if (P.level.free) refreshFree();
    Sfx.tap();
    refresh({ silent: true });
    persist();
  }

  /* ---------- geometría de punteros ---------- */
  function toBoard(cx, cy) {
    var r = els.board.getBoundingClientRect(), f = P.frame;
    return { x: f.x + (cx - r.left) / P.scale, y: f.y + (cy - r.top) / P.scale };
  }
  function hitTest(bx, by) {
    var lv = P.level, C = Core.compile(lv), i;
    for (i = 0; i < lv.batteries.length; i++) {
      var p = Art.batteryPos(lv.batteries[i]);
      if (Math.abs(bx - p.x) < 44 && Math.abs(by - p.y) < 46) return { kind: 'battery', k: i };
    }
    var cx = Math.floor(bx / U), cy = Math.floor(by / U);
    if (!C.isFloor(cx, cy)) return { kind: 'out' };
    var id = Core.occupancy(lv, P.state)[cy * C.w + cx];
    if (id) return { kind: 'piece', id: id, cell: [cx, cy] };
    for (i = 0; i < P.state.cables.length; i++) {
      var path = P.state.cables[i];
      for (var j = 0; j < path.length; j++) if (path[j][0] === cx && path[j][1] === cy) return { kind: 'cable', k: i, i: j, cell: [cx, cy] };
    }
    return { kind: 'free', cell: [cx, cy] };
  }

  function onStageDown(e) {
    if (!P || P.ptr || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.target.closest && e.target.closest('.cta, .coach')) return;
    e.preventDefault();
    Sfx.unlock();
    hideBubble(); hideHand();
    if (P.moonLatch) { moonPreview(false); return; }        // tocar el cuartito saca la vista de noche
    var b = toBoard(e.clientX, e.clientY);
    if (P.phase === 'deco') { decoTap(b); return; }
    if (P.phase !== 'build') return;
    startPtr(e, els.stage, hitTest(b.x, b.y), b);
  }
  function onTrayDown(e) {
    if (!P || P.ptr || P.phase !== 'build' || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var btn = e.target.closest('.tpiece'), pg = e.target.closest('.tpage');
    e.preventDefault();
    Sfx.unlock();
    hideBubble(); hideHand();
    if (P.moonLatch) moonPreview(false);
    if (pg) { if (!pg.disabled) { P.trayPage = (P.trayPage || 0) + (+pg.getAttribute('data-page')); Sfx.paper(); renderTray(); } return; }
    if (!btn) { select(null); return; }
    startPtr(e, els.tray, { kind: 'tray', id: btn.getAttribute('data-id') }, null);
  }
  function startPtr(e, el, target, b) {
    P.ptr = { id: e.pointerId, el: el, x0: e.clientX, y0: e.clientY, t0: Date.now(), target: target, b: b, moved: false, long: false, type: e.pointerType };
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ }
    if (target.kind === 'piece' || target.kind === 'tray') {
      P.ptr.timer = window.setTimeout(function () {       // pulsación larga: burbuja con las instrucciones
        if (!P || !P.ptr || P.ptr.moved) return;
        P.ptr.long = true;
        showBubble(target.id, P.ptr.x0, P.ptr.y0);
      }, 450);
    }
  }
  function onMove(e) {
    if (!P || !P.ptr || e.pointerId !== P.ptr.id) return;
    var ptr = P.ptr;
    if (!ptr.moved) {
      if (Math.abs(e.clientX - ptr.x0) + Math.abs(e.clientY - ptr.y0) < 8 || ptr.long) return;
      ptr.moved = true;
      window.clearTimeout(ptr.timer);
      var t = ptr.target;
      if (t.kind === 'piece' || t.kind === 'tray') beginPieceDrag(t.id, ptr);
      else if (t.kind === 'cable') beginCableDrag(t.k, t.i);
      else if (t.kind === 'battery') beginCableDrag(t.k, -1);
      else if (t.kind === 'free') {
        // arrancar justo al lado de una punta también vale
        for (var k = 0; k < P.state.cables.length; k++) {
          var kk = (P.activeCable + k) % P.state.cables.length;
          var route = Core.cableRoute(P.level, P.state, kk, t.cell[0], t.cell[1]);
          if (route && route.length <= 2) { beginCableDrag(kk, -1); break; }
        }
      }
    }
    if (P.drag) movePieceDrag(e);
    else if (P.cable) moveCableDrag(e);
  }
  function onUp(e) {
    if (!P || !P.ptr || e.pointerId !== P.ptr.id) return;
    var ptr = P.ptr;
    window.clearTimeout(ptr.timer);
    P.ptr = null;
    try { ptr.el.releasePointerCapture(e.pointerId); } catch (x) { /* nada */ }
    if (P.drag) endPieceDrag(e);
    else if (P.cable) endCableDrag();
    else if (!ptr.moved && !ptr.long) tap(ptr);
    // (la burbuja de la pulsación larga queda hasta el próximo toque: así da tiempo a leerla)
  }
  function onCancel(e) {
    if (!P || !P.ptr || e.pointerId !== P.ptr.id) return;
    window.clearTimeout(P.ptr.timer);
    P.ptr = null;
    hideBubble();
    if (P.drag) { P.drag = null; hideFloat(); els.layer.ghost.innerHTML = ''; refresh({ silent: true }); }
    if (P.cable) endCableDrag();
  }

  /* ---------- toques ---------- */
  function tap(ptr) {
    var t = ptr.target;
    if (t.kind === 'piece' || t.kind === 'tray') {
      if (P.selected === t.id) rotate(t.id, t.cell || null);
      else select(t.id);
    } else if (t.kind === 'battery') {
      P.activeCable = t.k; select(null);
      if (P.level.batteries.length > 1) toast(P.level.batteries[t.k].kind === 'fria' ? 'Cable frío (copo) elegido.' : 'Cable cálido (sol) elegido.');
      Sfx.tap();
    } else if (t.kind === 'cable') {
      if (P.selected) moveSelectedTo(t.cell);
      else { P.activeCable = t.k; cutCable(t.k, t.i); }
    } else if (t.kind === 'free') {
      if (P.selected) moveSelectedTo(t.cell);
      else extendCable(t.cell);
    } else select(null);
  }
  function select(id) {
    if (P.selected === id) return;
    P.selected = id;
    P.pulse = null;
    if (id) Sfx.tap();
    renderBoard(); renderChips(); renderInfo(); renderMeter(); renderTray();
  }
  /* Girar 90° horario alrededor de la celda tocada; si choca prueba correrse 1 celda. */
  function rotate(id, cell) {
    var lv = P.level, info = Core.pieceInfo(lv, id), pl = P.state.place[id];
    if (!pl) {
      var s0 = Core.cloneState(P.state);
      s0.rots[id] = ((s0.rots[id] || 0) + 1) % 4;
      Sfx.paper();
      commit(s0, { silent: true });
      return;
    }
    var o = Core.orient(info.type, pl[2]), piv = null, best = 1e9;
    o.cells.forEach(function (c) {                    // pivote: la celda tocada, o la más cercana al centro
      var d = cell ? Math.abs(pl[0] + c[0] - cell[0]) + Math.abs(pl[1] + c[1] - cell[1]) : Math.abs(c[0] + 0.5 - o.w / 2) + Math.abs(c[1] + 0.5 - o.h / 2);
      if (d < best) { best = d; piv = c; }
    });
    var nrot = (pl[2] + 1) % 4, nx = pl[0] + piv[0] - (o.h - 1 - piv[1]), ny = pl[1] + piv[1] - piv[0];
    var tries = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]];
    for (var i = 0; i < tries.length; i++) {
      var s = Core.placePiece(lv, P.state, id, nx + tries[i][0], ny + tries[i][1], nrot);
      if (s) { afterPlace(s, id); return; }
    }
    Sfx.error();
    toast('Ahí no tiene lugar para girar.');
    renderBoard({ shake: id });
  }
  function afterPlace(s, id) {
    var cut = s.cut;
    Sfx.click();
    vibrate(10);
    if (cut) { Sfx.snip(); toast('El mueble pisó el cable y lo cortó.'); }
    commit(s, { bump: id });
  }
  /* Con un mueble elegido, tocar una celda lo lleva ahí (posición legal más cercana). */
  function moveSelectedTo(cell) {
    var lv = P.level, id = P.selected, info = Core.pieceInfo(lv, id);
    var rot = P.state.place[id] ? P.state.place[id][2] : (P.state.rots[id] || 0), o = Core.orient(info.type, rot);
    var best = null, bestD = 1e9, occ = Core.occupancy(lv, P.state, id);
    for (var py = cell[1] - o.h; py <= cell[1] + 1; py++) for (var px = cell[0] - o.w; px <= cell[0] + 1; px++) {
      if (!Core.canPlace(lv, P.state, id, px, py, rot, occ)) continue;
      var covers = o.cells.some(function (c) { return px + c[0] === cell[0] && py + c[1] === cell[1]; });
      var d = Math.abs(px + o.w / 2 - cell[0] - 0.5) + Math.abs(py + o.h / 2 - cell[1] - 0.5) + (covers ? 0 : 3);
      if (d < bestD) { bestD = d; best = [px, py]; }
    }
    var s = best ? Core.placePiece(lv, P.state, id, best[0], best[1], rot) : null;
    if (!s) { Sfx.error(); toast('Ahí no entra. Probá girarlo o elegí otro lugar.'); renderBoard({ shake: id }); return; }
    afterPlace(s, id);
  }
  function stow(id) {
    if (!P.state.place[id]) return;
    Sfx.paper();
    P.selected = null;
    commit(Core.removePiece(P.state, id), {});
  }
  /* Sin mueble elegido, tocar una celda libre lleva el cable hasta ahí por el camino más corto. */
  function extendCable(cell) {
    var lv = P.level;
    if (!lv.batteries.length) { select(null); return; }
    var k = P.activeCable, route = Core.cableRoute(lv, P.state, k, cell[0], cell[1]);
    if (!route && lv.batteries.length > 1) { k = 1 - k; route = Core.cableRoute(lv, P.state, k, cell[0], cell[1]); if (route) P.activeCable = k; }
    if (!route) { Sfx.error(); toast('El cable no encuentra camino libre hasta ahí.'); return; }
    var left = lv.batteries[k].spool - P.state.cables[k].length;
    if (route.length > left) { Sfx.error(); toast('No alcanza el carretel: quedan ' + cm(left) + ' y hacen falta ' + cm(route.length) + '.'); flashSpool(); return; }
    var s = Core.cloneState(P.state);
    route.forEach(function (c, i) { s.cables[k].push(c); window.setTimeout(function () { Sfx.note(s.cables[k].length - route.length + i); }, i * 55); });
    commit(s, {});
  }
  function cutCable(k, i) {
    var path = P.state.cables[k];
    if (i >= path.length - 1) { renderBoard(); renderMeter(); return; }
    var gone = path.slice(i), starsBefore = P.level.free ? 0 : Core.stars(P.level, P.state, P.v);
    var s = Core.cloneState(P.state);
    s.cables[k].length = i + 1;
    Sfx.snip();
    commit(s, {});
    fadeCable(k, gone);
    // cortar es fácil de hacer sin querer: se avisa (las primeras veces, o si se apagó algo) y se señala Deshacer
    var lost = !P.level.free && Core.stars(P.level, P.state, P.v) < starsBefore;
    if (lost || P.cuts < 2) toast(lost ? 'Cortaste el cable y se apagaron luces. Con Deshacer vuelve.' : 'Cortaste el cable. Con Deshacer vuelve.', 3000);
    P.cuts++;
    var u = els.tools.querySelector('[data-act="undo"]');
    if (u) { u.classList.remove('nudge'); void u.offsetWidth; u.classList.add('nudge'); }
  }
  /* El tramo cortado no desaparece de golpe: se desvanece en un ratito. */
  function fadeCable(k, cells) {
    if (reduced() || cells.length < 2) return;
    var col = Art.CABLE[P.level.batteries[k].kind][0];
    var d = cells.map(function (c, j) { return (j ? 'L' : 'M') + (c[0] * U + 50) + ' ' + (c[1] * U + 50); }).join('');
    els.layer.ghost.innerHTML = '<g class="cut-fade"><path d="' + d + '" fill="none" stroke="' + Art.INK + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>';
    window.clearTimeout(P.cutTimer);
    P.cutTimer = window.setTimeout(function () { if (P && !P.drag) els.layer.ghost.innerHTML = ''; }, 420);
  }

  /* ---------- arrastrar muebles ---------- */
  function beginPieceDrag(id, ptr) {
    var lv = P.level, info = Core.pieceInfo(lv, id), pl = P.state.place[id];
    var rot = pl ? pl[2] : (P.state.rots[id] || 0), o = Core.orient(info.type, rot);
    var grab = (pl && ptr.b) ? { x: ptr.b.x - pl[0] * U, y: ptr.b.y - pl[1] * U } : { x: o.w * 50, y: o.h * 50 };
    P.drag = { id: id, type: info.type, rot: rot, o: o, grab: grab, from: pl ? pl.slice() : null, lift: ptr.type === 'mouse' ? 0 : 60, gx: null, gy: null, ok: false, show: false };
    P.selected = null; P.pulse = null;
    var px = P.scale * U;
    els.float.innerHTML = '<svg viewBox="-10 -10 ' + (o.w * U + 20) + ' ' + (o.h * U + 30) + '" width="' + ((o.w * U + 20) * P.scale) + '" height="' + ((o.h * U + 30) * P.scale) + '">' +
      Art.pieceSil(info.type, 0, 0, rot, 'fill="rgba(58,46,39,.25)" transform="translate(8 16)"') + Art.pieceUse(info.type, 0, 0, rot) + '</svg>';
    els.float.hidden = false;
    P.drag.offX = (grab.x + 10) * P.scale; P.drag.offY = (grab.y + 10) * P.scale;
    P.trayBox = els.lower.getBoundingClientRect();      // «soltar en la plancha» = el dedo adentro de este rectángulo (con el teléfono acostado está al costado)
    Sfx.paper();
    renderBoard(); renderChips(); renderInfo(); renderMeter(); renderTray(); renderCta();
    var btn = els.tray.querySelector('[data-id="' + id + '"]');
    if (btn) btn.classList.add('ghosted');
    void px;
  }
  function overTray(e) { var r = P.trayBox; return !!r && e.clientY > r.top && e.clientX >= r.left - 1 && e.clientX <= r.right + 1; }
  function movePieceDrag(e) {
    var d = P.drag, lv = P.level;
    els.float.style.transform = 'translate3d(' + (e.clientX - d.offX) + 'px,' + (e.clientY - d.lift - d.offY) + 'px,0)';
    var b = toBoard(e.clientX, e.clientY - d.lift);
    var gx = Math.round((b.x - d.grab.x) / U), gy = Math.round((b.y - d.grab.y) / U);
    var over = overTray(e);
    var C = Core.compile(lv), near = !over && gx + d.o.w > -1 && gy + d.o.h > -1 && gx <= C.w && gy <= C.h;
    if (gx === d.gx && gy === d.gy && near === d.show) return;
    d.gx = gx; d.gy = gy; d.show = near;
    els.lower.classList.toggle('drop', over && !!d.from);
    if (!near) { els.layer.ghost.innerHTML = ''; d.ok = false; return; }
    d.ok = Core.canPlace(lv, P.state, d.id, gx, gy, d.rot);
    els.layer.ghost.innerHTML = Art.ghost(d.type, gx, gy, d.rot, d.ok);
  }
  function endPieceDrag(e) {
    var d = P.drag, lv = P.level;
    P.drag = null;
    hideFloat();
    els.layer.ghost.innerHTML = '';
    els.lower.classList.remove('drop');
    var over = overTray(e);
    if (over) {
      if (d.from) { Sfx.paper(); commit(Core.removePiece(P.state, d.id), {}); }
      else refresh({ silent: true });
      return;
    }
    if (d.show && d.ok) {
      if (d.from && d.from[0] === d.gx && d.from[1] === d.gy) { refresh({ silent: true }); return; }
      var s = Core.placePiece(lv, P.state, d.id, d.gx, d.gy, d.rot);      // null si el estado cambió con el dedo apoyado
      if (s) { afterPlace(s, d.id); return; }
      refresh({ silent: true });
      return;
    }
    if (d.show) { Sfx.error(); toast('Ahí no entra.'); }
    refresh({ silent: true, shake: d.from ? d.id : null });
  }
  function hideFloat() { if (els.float) { els.float.hidden = true; els.float.innerHTML = ''; } }

  /* ---------- arrastrar el cable ---------- */
  function beginCableDrag(k, index) {
    P.cable = { k: k, before: JSON.stringify(P.state), warned: false };
    P.activeCable = k; P.selected = null;
    P.state = Core.cloneState(P.state);
    var path = P.state.cables[k];
    clearHint();
    if (index >= 0 && index < path.length - 1) { var gone = path.slice(index); path.length = index + 1; Sfx.snip(); fadeCable(k, gone); }
    refresh({ silent: false });
  }
  function moveCableDrag(e) {
    var lv = P.level, C = Core.compile(lv), k = P.cable.k, path = P.state.cables[k];
    var b = toBoard(e.clientX, e.clientY);
    var cx = Math.max(0, Math.min(C.w - 1, Math.floor(b.x / U))), cy = Math.max(0, Math.min(C.h - 1, Math.floor(b.y / U)));
    if (P.cable.cx === cx && P.cable.cy === cy) return;
    P.cable.cx = cx; P.cable.cy = cy;
    if (!C.isFloor(cx, cy)) return;
    var tip = path[path.length - 1];
    if (tip[0] === cx && tip[1] === cy) return;
    for (var i = 0; i < path.length; i++) if (path[i][0] === cx && path[i][1] === cy) {     // volver sobre el cable lo recoge
      path.length = i + 1; Sfx.note(path.length - 1); refresh({}); return;
    }
    var route = Core.cableRoute(lv, P.state, k, cx, cy);
    if (!route) return;
    var left = lv.batteries[k].spool - path.length;
    if (left <= 0) {
      if (!P.cable.warned) { P.cable.warned = true; Sfx.error(); toast('Se terminó el carretel.'); flashSpool(); }
      return;
    }
    if (route.length > 4) return;                    // saltos largos no: el cable sigue al dedo
    route.slice(0, left).forEach(function (c) { path.push(c); });
    Sfx.note(path.length - 1);
    refresh({});
  }
  function endCableDrag() {
    var before = P.cable.before, now = JSON.stringify(P.state);
    P.cable = null;
    if (before !== now) {
      P.history.length = P.hIndex + 1;
      P.history.push(now); P.hIndex = P.history.length - 1;
      persist();
    }
    refresh({ silent: true });
  }
  function flashSpool() {
    els.meter.classList.remove('flash'); void els.meter.offsetWidth; els.meter.classList.add('flash');
  }

  /* ---------- burbuja de pulsación larga ---------- */
  function showBubble(id, x, y) {
    var lv = P.level, v = P.v, html = '<b>' + cap(nameOf(lv, id)) + '</b>';
    var info = Core.pieceInfo(lv, id), any = false;
    v.rules.forEach(function (r) {
      if (r.piece !== id) return;
      any = true;
      html += '<p class="' + (r.ok ? 'ok' : 'wait') + '">' + Art.icon(r.ok ? 'ok' : 'espera', 16) + '<span>' + ruleText(lv, r) + (!r.ok && r.why !== 'sinPoner' ? ' <em>' + whyText(lv, r) + '</em>' : '') + '</span></p>';
    });
    v.leds.forEach(function (l) {
      if (l.piece !== id) return;
      any = true;
      html += '<p class="' + (l.lit ? 'ok' : 'wait') + '">' + Art.icon(l.lit ? 'ok' : 'espera', 16) + '<span>Lucecita (' + sym(l.kind) + '): ' + ledShort(l) + '</span></p>';
    });
    if (info.surprise) html += '<p class="note">' + Art.icon('estrella', 16) + '<span>Pieza sorpresa: vale ' + (lv.tight ? 'las estrellas que faltan' : 'la segunda estrella') + '.</span></p>';
    if (!any && !info.surprise) html += '<p class="note"><span>' + (lv.free ? 'Ponelo donde más te guste.' : 'No tiene instrucciones: va donde entre.') + '</span></p>';
    // La burbuja se acomoda arriba del mueble entero (o abajo, si arriba no hay lugar) y lo señala con un piquito.
    var st = els.stage.getBoundingClientRect(), pl = P.state.place[id], box;
    if (pl) {
      var o = Core.orient(info.type, pl[2]), br = els.board.getBoundingClientRect(), f = P.frame;
      box = { l: br.left + (pl[0] * U - f.x) * P.scale, t: br.top + (pl[1] * U - f.y) * P.scale, w: o.w * U * P.scale, h: o.h * U * P.scale };
    } else {
      var tb = els.tray.querySelector('[data-id="' + id + '"]'), tr = tb ? tb.getBoundingClientRect() : { left: x - 20, top: y - 20, width: 40, height: 40 };
      box = { l: tr.left, t: Math.min(tr.top, st.bottom + 6), w: tr.width, h: tr.height };
    }
    els.bubble.innerHTML = html;
    els.bubble.hidden = false;
    var bw = Math.min(250, st.width - 16);
    els.bubble.style.width = bw + 'px';
    var left = Math.max(8, Math.min(st.width - bw - 8, box.l + box.w / 2 - st.left - bw / 2));
    var bh = els.bubble.offsetHeight, top = box.t - st.top - bh - 14, below = false;
    if (top < 4) {
      var under = box.t + box.h - st.top + 14;
      if (under + bh <= st.height - 4) { top = under; below = true; } else top = 4;
    }
    top = Math.min(top, st.height - bh - 10);
    els.bubble.style.left = left + 'px';
    els.bubble.style.top = top + 'px';
    els.bubble.classList.toggle('below', below);
    els.bubble.style.setProperty('--tx', Math.max(18, Math.min(bw - 18, box.l + box.w / 2 - st.left - left)) + 'px');
    Sfx.tap();
  }
  function hideBubble() { if (els.bubble) els.bubble.hidden = true; }

  /* ---------- avisos ---------- */
  var toastTimer = null;
  /* avoid (opcional): elemento del tablero del que habla el aviso (el fantasma de una pista, un mueble).
   * Si el aviso, en su lugar de siempre (borde de arriba del tablero), lo taparía, sale al pie del tablero. */
  function toast(text, ms, avoid) {
    var el = document.getElementById('toast');
    el.textContent = text;
    el.style.top = '';
    try {
      if (avoid && P && els.stage) {
        var ar = avoid.getBoundingClientRect(), sr = els.stage.getBoundingClientRect(), th = el.offsetHeight;
        if (ar.height && ar.top < sr.top + 6 + th + 10 && sr.bottom - 6 - th > ar.top + ar.height / 2) el.style.top = Math.round(sr.bottom - 6 - th) + 'px';
      }
    } catch (x) { /* sin medidas: queda arriba */ }
    el.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('show'); }, ms || 2800);
  }
  function hideToast() {
    window.clearTimeout(toastTimer);
    var el = document.getElementById('toast');
    if (el) el.classList.remove('show');
  }
  /* Cartelito de ayuda de los primeros kits: finito, al pie del tablero, y se va solo con la primera movida. */
  function showCoach() {
    var lv = P.level, tip = null;
    if (lv.free) tip = ['libre', 'Taller libre: usá cada mueble las veces que quieras. Acá el cable no se acaba.'];
    else if (lv.n === 1) tip = ['drag', 'Tu objetivo: meter todos los muebles en el cuartito. Las tarjetas de arriba dicen dónde va cada uno.'];
    else if (lv.n === 2) tip = ['rotate', 'Tocá un mueble y volvé a tocarlo: gira. El estante no entra arriba, donde está la puerta.'];
    else if (lv.n === 3) tip = ['frente', 'La flechita marca el frente del ropero: ahí adelante no puede ir otro mueble.'];
    else if (lv.n === 4) tip = ['cable', '¡Llegaron las luces! Primero acomodá los muebles. Después arrastrá el cable desde la pila hasta el cuadrito punteado de cada lucecita.'];
    else if (lv.n === 5) tip = ['ficha', 'Mirá para dónde apunta la ficha de cada lucecita. Si da contra la pared, girá el mueble.'];
    else if (lv.n === 19) tip = ['dos', 'Dos pilas, dos cables: las luces de sol con el liso, las de copo con el punteado. Y no se pueden cruzar.'];
    if (!tip || Store.tipSeen(tip[0])) { els.coach.hidden = true; return; }
    els.coach.innerHTML = '<p>' + tip[1] + '</p><button class="btn small" data-act="coach" data-tip="' + tip[0] + '">Listo</button>';
    els.coach.setAttribute('data-tip', tip[0]);
    els.coach.hidden = false;
    if (tip[0] === 'drag') window.setTimeout(showHand, 500);
    if (tip[0] === 'frente') {                         // la flechita del ropero titila en la plancha
      var rop = trayIds().filter(function (p) { return marksOf(p).indexOf('frente') >= 0; })[0];
      if (rop) { P.teach = rop.id; renderTray(); }
    }
  }
  function dismissCoach() {
    if (!P || !els.coach || els.coach.hidden) return;
    var id = els.coach.getAttribute('data-tip');
    els.coach.hidden = true;
    hideHand();
    if (P.teach) { P.teach = null; }
    if (id) Store.markTip(id);
  }
  /* Una manito que hace el gesto de arrastrar, de la plancha al cuartito, hasta el primer toque. */
  function showHand() {
    if (!P || reduced() || P.hand || P.phase !== 'build' || els.coach.hidden || P.ptr) return;
    var btn = els.tray.querySelector('.tpiece');
    if (!btn) return;
    var r = btn.getBoundingClientRect(), br = els.board.getBoundingClientRect(), rr = els.root.getBoundingClientRect();
    var h = document.createElement('div');
    h.className = 'hand';
    h.innerHTML = Art.icon('mano', 46);
    h.style.left = Math.round(r.left + r.width / 2 - rr.left - 16) + 'px';
    h.style.top = Math.round(r.top + r.height / 2 - rr.top - 6) + 'px';
    h.style.setProperty('--hx', Math.round(br.left + br.width / 2 - r.left - r.width / 2) + 'px');
    h.style.setProperty('--hy', Math.round(br.top + br.height * 0.55 - r.top - r.height / 2) + 'px');
    els.root.appendChild(h);
    P.hand = h;
  }
  function hideHand() {
    if (P && P.hand) { if (P.hand.parentNode) P.hand.parentNode.removeChild(P.hand); P.hand = null; }
  }
  function vibrate(p) {
    if (!Store.data.settings.haptics) return;
    try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sin vibración */ }
  }
  function reduced() { return document.body.classList.contains('rm'); }
  function sparkle() {
    if (reduced()) return;
    var html = '';
    for (var i = 0; i < 14; i++) html += '<i class="spark" style="left:' + (10 + Math.random() * 80) + '%;top:' + (15 + Math.random() * 60) + '%;animation-delay:' + (Math.random() * 0.35).toFixed(2) + 's"></i>';
    els.fx.innerHTML = html;
    window.setTimeout(function () { if (P && els.fx) els.fx.innerHTML = ''; }, 1300);
  }
  function confetti() {
    if (reduced()) return;
    var cols = ['#C9694A', '#E0A93B', '#8FA88B', '#F4EBD8', '#7FB2D9', '#D98A8A'], html = '';
    for (var i = 0; i < 46; i++) html += '<i class="conf" style="left:' + (Math.random() * 100) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's;--dx:' + Math.round(Math.random() * 120 - 60) + 'px;--rot:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    var box = document.getElementById('confetti');
    box.innerHTML = html;
    window.setTimeout(function () { box.innerHTML = ''; }, 2400);
  }

  /* ---------- botones ---------- */
  function onClick(e) {
    if (!P) return;
    var chip = e.target.closest('[data-chip]');
    if (chip) { chipTap(P.chips[+chip.getAttribute('data-chip')]); return; }
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    Sfx.unlock();
    if (btn.getAttribute('data-act') === 'howto') { Sfx.tap(); App().howTo(); return; }
    var act = btn.getAttribute('data-act');
    // con un dedo apoyado en el tablero (arrastrando un mueble o el cable) los botones que cambian
    // el armado no hacen nada: si no, el estado cambiaría debajo del arrastre
    if ((P.ptr || P.drag || P.cable) && ['undo', 'redo', 'reset', 'done', 'hint', 'rotate', 'stow', 'back'].indexOf(act) >= 0) return;
    hideBubble();
    switch (act) {
      case 'back':
        if (P.phase === 'deco' || P.phase === 'night') { setPhase('build'); return; }
        if (P.level.free) { leaveFree(); return; }
        close('back'); break;
      case 'undo': travel(-1); break;
      case 'redo': travel(1); break;
      case 'reset':
        App().confirm('¿Sacamos todos los muebles y el cable?', 'Podés deshacerlo después.', 'Reiniciar', function () {
          if (!P) return;
          P.selected = null;
          commit(Core.emptyState(P.level), { silent: true });
          Sfx.paper();
        });
        break;
      case 'hint': openHints(); break;
      case 'sound':
        Store.data.settings.sound = !Store.data.settings.sound;
        Sfx.setEnabled(Store.data.settings.sound);
        Store.save(); renderTools(); Sfx.tap();
        break;
      case 'rotate': if (P.selected) rotate(P.selected, null); break;
      case 'stow': if (P.selected) stow(P.selected); break;
      case 'coach': dismissCoach(); renderTray(); Sfx.tap(); break;
      case 'done': Sfx.tap(); setPhase('deco'); break;
      case 'deco-tab': P.decoTab = btn.getAttribute('data-tab'); P.selLed = null; renderPanel(); renderBoard(); break;
      case 'deco-pick': decoPick(btn.getAttribute('data-kind'), btn.getAttribute('data-id'), btn.classList.contains('locked')); break;
      case 'deco-back': setPhase('build'); break;
      case 'lights-off': Sfx.tap(); setPhase('night'); break;
      case 'skip-night': finishNight(true); break;
      case 'improve': setPhase('build'); break;
      case 'to-shelf':
        if (P.level.free && !saveFree(true)) return;         // estantería del taller llena: no se sale sin avisar
        close('shelf'); break;
      case 'next': close('next'); break;
      case 'to-map': close('back'); break;
      case 'to-free': close('free'); break;
      case 'finale': close('finale'); break;
      case 'ph': toast('Acá va a aparecer el pedido de la pieza sorpresa. Llega cuando cumplís todo lo demás.', 3600); break;
    }
  }
  function chipTap(c) {
    if (!c || P.phase !== 'build') return;
    var lv = P.level, ids = [], text = '';
    if (c.type === 'rule') {
      ids = [c.rule.piece].concat(c.rule.other ? [c.rule.other] : []);
      text = cap(nameOf(lv, c.rule.piece, true)) + ': ' + ruleText(lv, c.rule).toLowerCase() + (c.ok ? ' ¡Cumplido!' : '');
      if (!c.ok && c.rule.why !== 'sinPoner') text = whyText(lv, c.rule);
    } else if (c.type === 'led') {
      var pending = c.leds.filter(function (l) { return !l.lit; });
      pending.forEach(function (l) { if (l.piece) ids.push(l.piece); });
      text = c.ok ? 'Todas las luces de ' + (c.kind === 'fria' ? 'copo' : 'sol') + ' tienen cable.' : ledWhy(lv, pending[0]);
    } else {
      text = c.ok ? 'Se puede pasar por todo el cuartito.' : (P.v.allPlaced ? 'Quedó un rincón encerrado: desde la puerta hay que poder llegar a todo el piso libre.' : 'Cuando estén todos los muebles: desde la puerta hay que poder llegar a todo el piso libre.');
    }
    P.pulse = ids; P.selected = null;
    renderBoard(); renderChips(); renderInfo(); renderMeter(); renderTray();
    pulseTray(ids);
    toast(text, 3600);
    Sfx.tap();
    window.clearTimeout(P.pulseTimer);
    P.pulseTimer = window.setTimeout(function () { if (P) { P.pulse = null; if (P.phase === 'build' && !P.drag) renderBoard(); } }, 2400);
  }
  function pulseTray(ids) {
    ids.forEach(function (id) {
      var b = els.tray.querySelector('[data-id="' + id + '"]');
      if (b) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
    });
  }

  /* ---------- pistas ---------- */
  function openHints() {
    var lv = P.level;
    hideBubble();
    App().sheet('Pistas', '<p class="sheet-note">Son gratis y no restan estrellas. Solo te quedás sin el sello «Sin pistas» de este kit.</p>' +
      '<button class="opt" data-hint="1"><b>¿Qué falta?</b><span>Te marco algo pendiente y por qué.</span></button>' +
      '<button class="opt" data-hint="2"><b>Mirar la tapa</b><span>Te muestro dónde podría ir un mueble.</span></button>' +
      (lv.batteries.length ? '<button class="opt" data-hint="3"><b>Un tramo de cable</b><span>Tres cuadritos del cable de la tapa.</span></button>' : ''),
      function (e, closeSheet) {
        var b = e.target.closest('[data-hint]');
        if (!b) return;
        closeSheet();
        useHint(+b.getAttribute('data-hint'));
      });
  }
  /* «Postura» de un mueble: las celdas que ocupa + lo que importa de su giro (dónde quedan sus
   * lucecitas y, si el pedido los mira, su respaldo o su frente). Una mesa cuadrada girada es la
   * misma postura; una lámpara con la ficha para otro lado, no. */
  function poseKey(lv, p, pl) {
    if (!pl) return null;
    var cells = Core.absCells(Core.compile(lv), p.type, pl);
    if (!cells) return null;
    var o = Core.orient(p.type, pl[2]), keys = (p.rules || []).map(function (r) { return r.key; });
    function side(list) { return list.map(function (e) { return (pl[0] + e[0]) + '.' + (pl[1] + e[1]) + e[2]; }).join(','); }
    var ck = cells.slice().sort(function (a, b) { return a - b; }).join(','), full = ck;
    if (p.nLeds) full += '|L' + side(o.leds);
    if (keys.indexOf('respaldo') >= 0) full += '|B' + side(o.back);
    if (keys.indexOf('frente') >= 0) full += '|F' + side(o.front);
    return { cells: ck, full: full };
  }
  /* Diferencias entre el armado y la tapa. Los muebles mellizos (mismo tipo, mismas instrucciones) son
   * intercambiables: se comparan en conjunto, así no se pide «mover» uno al lugar donde ya está el otro. */
  function hintDiffs(withSurprise) {
    var lv = P.level, ref = lv.ref, groups = {}, order = [], out = [];
    Core.pieceList(lv).forEach(function (p) {
      if (!ref.place[p.id] || (p.surprise && !withSurprise)) return;
      var sig = p.type + '|' + (p.surprise ? 's' : '') + '|' + (p.kinds || []).join('') + '|' +
        P.v.rules.filter(function (r) { return r.piece === p.id || r.other === p.id; }).map(function (r) { return (r.piece === p.id ? '>' : '<') + r.key + (r.piece === p.id ? (r.other || '') : r.piece); }).sort().join('+');
      if (!groups[sig]) { groups[sig] = []; order.push(sig); }
      groups[sig].push(p);
    });
    order.forEach(function (sig) {
      var g = groups[sig], rest = [];
      var wants = g.map(function (p) { return { pl: ref.place[p.id], k: poseKey(lv, p, ref.place[p.id]) }; });
      g.forEach(function (p) {
        var k = poseKey(lv, p, P.state.place[p.id]), j = -1;
        if (k) for (var i = 0; i < wants.length; i++) if (wants[i] && wants[i].k && wants[i].k.full === k.full) { j = i; break; }
        if (j >= 0) wants[j] = null; else rest.push({ p: p, k: k });
      });
      wants = wants.filter(function (w) { return !!w; });
      rest.forEach(function (r) {
        var j = 0;                                      // preferir el destino con las mismas celdas: solo falta girar
        for (var i = 0; i < wants.length; i++) if (r.k && wants[i].k && wants[i].k.cells === r.k.cells) { j = i; break; }
        var w = wants.splice(j, 1)[0];
        if (w) out.push({ p: r.p, want: w.pl, turn: !!(r.k && w.k && w.k.cells === r.k.cells) });
      });
    });
    // primero lo que falta poner (lo más grande), después lo más lejos de su lugar; lo que solo hay que girar, al final
    function score(d) {
      var cur = P.state.place[d.p.id];
      if (d.turn) return 0.8;
      if (!cur) return d.p.surprise ? 0.5 : 50 + Core.PIECES[d.p.type].cells.length;
      return Math.abs(cur[0] - d.want[0]) + Math.abs(cur[1] - d.want[1]) + 1;
    }
    out.sort(function (a, b) { return score(b) - score(a); });
    return out;
  }
  function clearHint() {
    if (!P || !els.layer || !els.layer.hint) return;
    window.clearTimeout(P.hintTimer);
    if (els.layer.hint.firstChild) { els.layer.hint.innerHTML = ''; P.pulse = null; }
  }
  /* Fantasma de pista: el mueble a media tinta con borde mostaza punteado. Queda a la vista hasta la próxima movida. */
  function showPieceHint(d) {
    var lv = P.level, want = d.want;
    els.layer.hint.innerHTML = '<g class="hint-ghost"><g opacity=".6">' + Art.pieceUse(d.p.type, want[0], want[1], want[2]) + '</g>' +
      Art.pieceOutline(d.p.type, want[0], want[1], want[2], 'fill="none" stroke="#FBF7EE" stroke-width="12" stroke-linejoin="round"', 3) +
      Art.pieceOutline(d.p.type, want[0], want[1], want[2], 'fill="none" stroke="#B98524" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="16 11"', 3) +
      marksHint(d) + '</g>';
    P.pulse = [d.p.id];
    renderBoard();
    pulseTray([d.p.id]);
    window.clearTimeout(P.hintTimer);
    P.hintTimer = window.setTimeout(function () { if (P) { P.pulse = null; if (P.phase === 'build' && !P.drag) renderBoard(); } }, 2600);
    // ¿hay otro mueble ocupando ese lugar?
    var C = Core.compile(lv), occ = Core.occupancy(lv, P.state, d.p.id), cells = Core.absCells(C, d.p.type, want) || [];
    return cells.some(function (c) { return !!occ[c]; });
  }
  function marksHint(d) {
    var s = '';
    marksOf(d.p).forEach(function (k) { s += Art.ruleMarks(d.p.type, d.want[0], d.want[1], d.want[2], k, '#B98524'); });
    return s;
  }
  function useHint(n) {
    var lv = P.level, v = P.v, rec = P.rec, ref = lv.ref;
    rec.usedHints = true; rec.hintsUsed = (rec.hintsUsed || 0) + 1;
    Store.save();
    if (P.selected) { P.selected = null; renderBoard(); renderChips(); renderInfo(); renderMeter(); renderTray(); }      // la pista se mira sin nada elegido
    clearHint();
    var stars = Core.stars(lv, P.state, v);
    if (n === 1) {
      var rule = v.rules.filter(function (r) { return !r.ok && !r.surprise; })[0];
      var missing = Core.pieceList(lv).filter(function (p) { return !p.surprise && !P.state.place[p.id]; });
      var led = v.leds.filter(function (l) { return !l.lit && !l.surprise; })[0];
      var ids = [], text;
      if (rule && rule.why !== 'sinPoner') { ids = [rule.piece].concat(rule.other ? [rule.other] : []); text = whyText(lv, rule); P.chipHi = rule.piece + '|' + rule.key + '|' + (rule.other || ''); }
      else if (led && led.why !== 'sinPoner') { ids = led.piece ? [led.piece] : []; text = ledWhy(lv, led); P.chipHi = 'led|' + led.kind; }
      else if (missing.length) { ids = [missing[0].id]; text = 'Todavía ' + (missing.length === 1 ? 'queda un mueble' : 'quedan ' + missing.length + ' muebles') + ' en la plancha. Empezá por los más grandes.'; }
      else if (v.levelRules.some(function (r) { return !r.ok; })) text = 'Quedó un rincón encerrado: desde la puerta hay que llegar a todo el piso libre.';
      else if (!v.wonSurprise && lv.surprise) {
        var sr = v.rules.filter(function (r) { return r.surprise && !r.ok && r.why !== 'sinPoner'; })[0];
        var sl = v.leds.filter(function (l) { return l.surprise && !l.lit && l.why !== 'sinPoner'; })[0];
        ids = [lv.surprise.id];
        text = sr ? whyText(lv, sr) : sl ? ledWhy(lv, sl) : 'El pedido ya está. Para ' + (lv.tight ? 'las estrellas que faltan' : 'la segunda estrella') + ' sumá la pieza sorpresa: quizás haya que correr algo para hacerle lugar.';
      } else if (lv.batteries.length && stars < 3) text = 'Para la tercera estrella sobra cable: usaste ' + cm(v.cableTotal) + ' y se puede con ' + cm(lv.record + (lv.tol || 0)) + '. A veces hay que mover muebles para acortar el camino.';
      else if (!lv.batteries.length && stars < 3) text = 'Para la tercera estrella no puede quedar ningún rincón encerrado: desde la puerta hay que llegar a todo el piso libre.';
      else text = '¡No falta nada! Tenés las tres estrellas: ya podés encender.';
      P.pulse = ids;
      refresh({ silent: true });
      pulseTray(ids);
      toast(text, 5200, els.board.querySelector('.pulse-ring'));
      window.clearTimeout(P.pulseTimer);
      P.pulseTimer = window.setTimeout(function () { if (P) { P.pulse = null; P.chipHi = null; if (P.phase === 'build') { renderBoard(); renderChips(); } } }, 3200);
      return;
    }
    if (stars >= 3) { toast('¡No falta nada! Tu armado ya tiene las tres estrellas.', 3600); return; }
    // la sorpresa cuenta para comparar recién cuando está en juego (pista 2) o ya puesta (pista 3)
    var surpriseIn = !!(lv.surprise && P.state.place[lv.surprise.id]);
    var diffs = hintDiffs(n === 2 ? P.surprise : surpriseIn), diff = diffs[0];
    if (diff) {
      var blocked = showPieceHint(diff), who = nameOf(lv, diff.p.id, true), g = Core.PIECES[diff.p.type].g === 'f';
      toast((diff.turn ? cap(who) + ' ya está en su lugar, pero mirando para otro lado: gira' + (g ? 'la' : 'lo') + ' hasta que quede así.'
        : 'Una forma posible: ' + who + ' podría ir ahí.' + (blocked ? ' Antes hay que correr lo que está en ese lugar.' : '')) +
        (n === 3 ? ' (Primero los muebles, después el cable.)' : ''), 4600, els.layer.hint.firstChild);
      Sfx.chip();
      return;
    }
    if (n === 2) {
      var allLit = v.leds.every(function (l) { return l.lit || (l.surprise && !surpriseIn); });
      toast(!lv.batteries.length ? 'Tus muebles ya están como en la tapa.'
        : allLit ? 'Tus muebles están como en la tapa y las luces tienen cable. Para la tercera estrella probá acortarlo: pedí «Un tramo de cable».'
        : 'Tus muebles ya están como en la tapa. Ahora falta el cable: pedí «Un tramo de cable».', 4600);
      return;
    }
    // Pista 3 — el cable de la tapa: desde donde el propio deja de coincidir, los tres cuadritos que siguen.
    var msg = null, html = '';
    for (var k = 0; k < ref.cables.length && !msg; k++) {
      var mine = P.state.cables[k], theirs = ref.cables[k], i = 0, col = Art.CABLE[lv.batteries[k].kind][0];
      while (i < mine.length && i < theirs.length && mine[i][0] === theirs[i][0] && mine[i][1] === theirs[i][1]) i++;
      var which = lv.batteries.length > 1 ? ' de ' + sym(lv.batteries[k].kind) : '';
      if (i < theirs.length) {
        var seg = theirs.slice(Math.max(0, i - 1), i + 3);
        var d2 = seg.map(function (c, j) { return (j ? 'L' : 'M') + (c[0] * U + 50) + ' ' + (c[1] * U + 50); }).join('');
        html = '<path d="' + d2 + '" fill="none" stroke="#FBF7EE" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d2 + '" fill="none" stroke="' + col + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 20"/>';
        msg = i < mine.length ? 'Desde acá, el cable' + which + ' de la tapa va por otro lado. Tocá tu cable en ese punto para cortarlo y seguí el punteado.' : 'Un tramo del cable' + which + ' de la tapa: seguí el punteado.';
      } else if (mine.length > theirs.length) {
        var end = theirs[theirs.length - 1];
        html = '<circle cx="' + (end[0] * U + 50) + '" cy="' + (end[1] * U + 50) + '" r="30" fill="none" stroke="#FBF7EE" stroke-width="12"/><circle cx="' + (end[0] * U + 50) + '" cy="' + (end[1] * U + 50) + '" r="30" fill="none" stroke="' + col + '" stroke-width="6" stroke-dasharray="10 8"/>';
        msg = 'Tu cable' + which + ' se pasa de largo: el de la tapa termina en el círculo. Tocalo ahí para cortar lo que sobra.';
      }
    }
    if (!msg) { toast('Tu cable ya es igual al de la tapa.', 3200); return; }
    els.layer.hint.innerHTML = '<g class="hint-ghost">' + html + '</g>';
    toast(msg, 4600, els.layer.hint.firstChild);
    Sfx.chip();
  }

  /* ---------- decorar, encender, resultado ---------- */
  function setPhase(ph) {
    window.clearTimeout(P.nightTimer);          // si se sale de la noche a mitad del encendido, no queda un reloj suelto
    P.phase = ph;
    P.selected = null; P.pulse = null; P.moon = false; P.moonLatch = false;
    hideBubble(); hideHand(); hideToast(); clearHint();
    els.coach.hidden = true;
    els.root.setAttribute('data-phase', ph);
    var buildUi = ph === 'build';
    els.trayrow.hidden = !buildUi; els.tools.hidden = !buildUi; els.panel.hidden = buildUi;
    els.chips.classList.toggle('dim', !buildUi);
    if (ph === 'night') { P.nightCount = 0; P.nightDone = false; }
    renderPanel();
    refresh({ silent: true });
    window.setTimeout(layout, 30);
  }
  function swatch(kind, item, current, unlockedList) {
    var locked = unlockedList.indexOf(item.id) < 0, at = Store.unlockAt(kind, item.id);
    var fill = kind === 'walls' ? 'url(#wall-' + item.id + ')' : kind === 'floors' ? 'url(#floor-' + item.id + ')' : null;
    var inner = fill ? '<svg viewBox="0 0 ' + (kind === 'walls' ? '100 56' : '100 100') + '" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="' + fill + '"/></svg>'
      : kind === 'telas' ? '<i class="teladot' + (item.c ? '' : ' multi') + '"' + (item.c ? ' style="--c:' + item.c[0] + ';--c2:' + item.c[1] + ';--c3:' + item.c[2] + '"' : '') + '></i>'
      : '<i class="glowdot" style="--c:' + item.c + (item.multi ? ';--c2:' + item.multi[1] + ';--c3:' + item.multi[2] : '') + '"></i>';
    return '<button class="sw' + (current === item.id ? ' on' : '') + (locked ? ' locked' : '') + (item.multi ? ' multi' : '') + '" data-act="deco-pick" data-kind="' + kind + '" data-id="' + item.id + '" aria-label="' + item.name + '">' +
      inner + (locked ? '<span class="lock">' + Art.icon('candado', 14) + (at ? at + '★' : '') + '</span>' : '') + '<small>' + item.name + '</small></button>';
  }
  function renderPanel() {
    if (!P || P.phase === 'build') { els.panel.innerHTML = ''; return; }
    var lv = P.level, html = '';
    if (P.phase === 'deco') {
      var un = Store.unlocked(undefined, lv.free && lv.room === 'mia');
      var ch = Levels.CHAPTERS[(lv.ch || 1) - 1];
      if (un.walls.indexOf(ch.wall) < 0) un.walls.push(ch.wall);
      if (un.floors.indexOf(ch.floor) < 0) un.floors.push(ch.floor);
      var tabs = [['walls', 'Pared'], ['floors', 'Piso'], ['telas', 'Telas'], ['lights', 'Luces']];
      var allTelas = Art.TELAS.map(function (t) { return t.id; });
      if (un.extras.length) tabs.push(['extras', 'Adorno']);
      html += '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (P.decoTab === t[0] ? ' on' : '') + '" data-act="deco-tab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="swatches">';
      if (P.decoTab === 'walls') Art.WALLS.forEach(function (w) { html += swatch('walls', w, P.deco.wall || ch.wall, un.walls); });
      else if (P.decoTab === 'floors') Art.FLOORS.forEach(function (f) { html += swatch('floors', f, P.deco.floor || ch.floor, un.floors); });
      else if (P.decoTab === 'telas') Art.TELAS.forEach(function (t) { html += swatch('telas', t, P.deco.tela || 'surtidas', allTelas); });
      else if (P.decoTab === 'lights') {
        var cur = null;
        if (P.selLed !== null && P.v.leds[P.selLed]) cur = Art.lightColor(lv, P.deco, P.v.leds[P.selLed]).id;
        Art.LIGHTS.forEach(function (l) { html += swatch('lights', l, cur, un.lights); });
      } else {
        html += '<button class="sw' + (!P.deco.extra ? ' on' : '') + '" data-act="deco-pick" data-kind="extras" data-id=""><i class="none">—</i><small>Ninguno</small></button>';
        un.extras.forEach(function (id) { html += '<button class="sw' + (P.deco.extra === id ? ' on' : '') + '" data-act="deco-pick" data-kind="extras" data-id="' + id + '"><svg viewBox="-36 -40 72 80">' + Art.EXTRAS[id].art + '</svg><small>' + Art.EXTRAS[id].name + '</small></button>'; });
      }
      html += '</div>';
      var nu = Store.nextUnlock(Store.totalStars());
      if (P.decoTab === 'lights') html += '<p class="panel-note">' + (P.selLed === null ? 'Elegí un color para todas, o tocá una lucecita del cuartito para pintar solo esa.' : 'Pintando una sola lucecita. Tocá otra para cambiar.') + '</p>';
      else if (P.decoTab === 'telas') html += '<p class="panel-note">La tela viste sillones, camas, sillas y bancos.</p>';
      else if (nu && !lv.free) html += '<p class="panel-note gift">' + Art.icon('regalo', 15) + giftText(nu) + '</p>';
      html += '<div class="panel-actions"><button class="btn ghost" data-act="deco-back">Seguir armando</button><button class="btn night" data-act="lights-off">' + Art.icon('luna', 20) + 'Apagá la luz</button></div>';
    } else if (P.phase === 'night') {
      html += '<p class="night-title">Deslizá el interruptor</p>' +
        '<div class="switch" id="switch"><div class="switch-track"><span>' + Art.icon('luna', 22) + '</span><span>' + Art.icon('calida', 24) + '</span></div><div class="switch-knob" id="knob"></div></div>' +
        '<button class="linkbtn" data-act="skip-night">Saltear</button>';
    } else if (P.phase === 'result') {
      html += resultHtml();
    }
    els.panel.innerHTML = html;
    if (P.phase === 'night') bindSwitch();
  }
  function giftText(nu) {
    var left = nu[0] - Store.totalStars();
    return 'Próximo regalo para decorar: ' + (left === 1 ? 'falta 1 estrella' : 'faltan ' + left + ' estrellas') + '.';
  }
  function decoPick(kind, id, locked) {
    if (locked) {
      var at = Store.unlockAt(kind, id);
      toast(at ? 'Se abre al juntar ' + at + ' estrellas. Tenés ' + Store.totalStars() + '.' : 'Todavía no está disponible.');
      Sfx.error();
      return;
    }
    Sfx.paper();
    if (kind === 'walls') P.deco.wall = id;
    else if (kind === 'floors') P.deco.floor = id;
    else if (kind === 'extras') P.deco.extra = id || null;
    else if (kind === 'telas') { if (id === 'surtidas') delete P.deco.tela; else P.deco.tela = id; applyTela(); }
    else {
      P.deco.lights = P.deco.lights || {};
      if (P.selLed !== null && P.v.leds[P.selLed]) {
        var led = P.v.leds[P.selLed];
        P.deco.lights[led.piece ? led.piece + ':' + led.i : 'w' + led.wall] = id;
      } else P.deco.lights = { '*': id };
    }
    renderRoom(); renderBoard(); renderPanel();
    persist();
  }
  function decoTap(b) {
    if (P.decoTab !== 'lights') return;
    var best = null, bd = 60 * 60;
    P.v.leds.forEach(function (led, i) {
      if (!led.cell && !led.contact) return;
      var p = Art.ledPoint(led), d = (p.x - b.x) * (p.x - b.x) + (p.y - b.y) * (p.y - b.y);
      if (d < bd) { bd = d; best = i; }
    });
    P.selLed = best === P.selLed ? null : best;
    Sfx.tap();
    renderBoard(); renderPanel();
  }
  function bindSwitch() {
    var sw = document.getElementById('switch'), knob = document.getElementById('knob');
    var drag = null, max = 0;
    function setX(x) { knob.style.transform = 'translateX(' + x + 'px)'; }
    sw.addEventListener('pointerdown', function (e) {
      if (P.nightDone) return;
      e.preventDefault();
      Sfx.unlock();
      max = sw.clientWidth - knob.offsetWidth - 8;
      drag = { x0: e.clientX, x: 0, moved: false };
      knob.classList.add('grab');
      try { sw.setPointerCapture(e.pointerId); } catch (x) { /* nada */ }
    });
    sw.addEventListener('pointermove', function (e) {
      if (!drag) return;
      drag.x = Math.max(0, Math.min(max, e.clientX - drag.x0));
      if (drag.x > 6) drag.moved = true;
      setX(drag.x);
    });
    function end() {
      if (!drag) return;
      var on = drag.x > max * 0.6 || !drag.moved;       // un toque también lo prende
      drag = null;
      knob.classList.remove('grab');
      if (on) { setX(max); sw.classList.add('on'); startLights(); }
      else setX(0);
    }
    sw.addEventListener('pointerup', end);
    sw.addEventListener('pointercancel', end);
  }
  /* Las luces prenden de a una, en el orden del cable, cada una con su nota. */
  function startLights() {
    if (P.nightDone) return;
    P.nightDone = true;
    Sfx.switchOn();
    vibrate([15, 40, 15]);
    var order = Art.nightPoints(P.level, P.state, P.v, P.deco), i = 0;
    var step = reduced() ? 120 : (order.length > 6 ? 230 : 430);      // la guirnalda, que tiene muchas, va más ligerito
    if (!order.length) { P.nightTimer = window.setTimeout(function () { finishNight(false); }, 500); return; }
    (function next() {
      if (!P || P.phase !== 'night') return;
      P.nightCount = ++i;
      Sfx.ledOn(i - 1);
      renderNight();
      if (i < order.length) P.nightTimer = window.setTimeout(next, step);
      else P.nightTimer = window.setTimeout(function () { finishNight(false); }, 1100);
    })();
  }
  function finishNight(skipped) {
    if (!P || P.phase !== 'night') return;        // un reloj viejo (o un doble toque) no puede saltar al resultado desde otra fase
    window.clearTimeout(P.nightTimer);
    if (!skipped) Sfx.arpeggio();
    P.phase = 'result';
    els.root.setAttribute('data-phase', 'result');
    renderPanel();
    renderBoard();
    renderNight();
    if (P.gotNewStar && !skipped) confetti();
    P.gotNewStar = false;
    window.setTimeout(layout, 30);
  }
  function resultHtml() {
    var lv = P.level, v = P.v, html = '';
    if (lv.free) {
      html += '<p class="res-title">¡Quedó hermoso!</p><label class="namefield">Nombre<input id="free-name" type="text" maxlength="20" placeholder="Mi cuartito" value="' + (P.free.name || '').replace(/"/g, '&quot;') + '" autocomplete="off"></label>' +
        '<div class="panel-actions"><button class="btn ghost" data-act="improve">Seguir armando</button><button class="btn" data-act="to-shelf">Guardar en la estantería</button></div>';
      return html;
    }
    var stars = Core.stars(lv, P.state, v), best = P.rec.stars;
    html += '<div class="res-stars">';
    for (var i = 1; i <= 3; i++) html += '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.22) + 's">' + Art.icon('estrella', 36) + '</i>';
    html += '</div>';
    var msg = stars >= 3 ? '¡Quedó hermosa! Tres estrellas.' : stars === 2 ? (lv.batteries.length ? '¡Muy bien! ¿Te animás con menos cable?' : '¡Muy bien! Para la tercera, que se pueda pasar por todos lados.') : (lv.surprise ? '¡Armada! ¿Te animás con la pieza sorpresa?' : '¡Armada!');
    html += '<p class="res-title">' + msg + '</p>';
    // un solo renglón con los datos: cable, récord y sellos
    var bits = [];
    if (lv.batteries.length) bits.push('Cable: ' + cm(v.cableTotal) + ' · Récord: ' + cm(lv.record) + (lv.tol && stars < 3 ? ' <small>(vale hasta ' + cm(lv.record + lv.tol) + ')</small>' : ''));
    if (P.rec.noHints) bits.push('<span class="res-seal">' + Art.icon('sello', 16) + 'Sin pistas</span>');
    if (bits.length) html += '<p class="res-line">' + bits.join(' · ') + '</p>';
    // lo que se abrió con esta cajita
    var news = P.news || [], toFree = false, fin = !!P.finale;
    news.forEach(function (k) {
      var n = +k.slice(-1), c = Levels.CHAPTERS[n - 1];
      if (k.indexOf('ch') === 0) html += '<p class="res-new big">' + Art.icon('regalo', 18) + '¡Se abrió un capítulo nuevo: «' + c.name + '»!</p>';
      else if (k === 'free') { toFree = true; html += '<p class="res-new big">' + Art.icon('taller', 18) + '¡Se abrió el Taller libre! Cuartitos vacíos para armar a tu gusto.</p>'; }
      else if (k.indexOf('seal') === 0) html += '<p class="res-new big">' + Art.icon('sello', 18) + 'Sello «Manos de experta» en ' + c.name + '. Regalo: el adorno «' + Art.EXTRAS[c.gift].name + '».</p>';
      else if (k === 'fin') { fin = true; html += '<p class="res-new big">' + Art.icon('estrella', 18) + '¡Armaste la última cajita!</p>'; }
    });
    if (news.length) { Store.announce(news.filter(function (k) { return k !== 'fin'; })); P.news = []; }
    P.finale = fin;
    (P.newUnlocks || []).forEach(function (u) {
      var item = Art.byId(u[1] === 'walls' ? Art.WALLS : u[1] === 'floors' ? Art.FLOORS : Art.LIGHTS, u[2]);
      html += '<p class="res-new">' + Art.icon('regalo', 16) + 'Nuevo para decorar: ' + (u[1] === 'walls' ? 'papel «' : u[1] === 'floors' ? 'piso «' : 'luz «') + item.name + '»</p>';
    });
    var nu = Store.nextUnlock(Store.totalStars());
    if (!(P.newUnlocks || []).length && !news.length && nu) html += '<p class="res-next">' + giftText(nu) + '</p>';
    P.newUnlocks = [];
    var nxt = Levels.LEVELS[lv.n];
    var main = fin ? '<button class="btn" data-act="finale">' + Art.icon('estrella', 18) + 'Ver todas mis cajitas</button>'
      : toFree ? '<button class="btn" data-act="to-free">' + Art.icon('taller', 18) + 'Ir al Taller libre</button>'
      : (nxt && Store.levelOpen(nxt) ? '<button class="btn" data-act="next">Siguiente kit</button>' : '<button class="btn" data-act="to-map">Al mapa</button>');
    html += '<div class="res-actions">' + main +
      '<button class="btn ghost small" data-act="improve">' + (best >= 3 && stars >= 3 ? 'Volver al cuartito' : 'Seguir mejorando') + '</button>' +
      (toFree || fin ? (nxt && Store.levelOpen(nxt) ? '<button class="btn ghost small" data-act="next">Siguiente kit</button>' : '<button class="btn ghost small" data-act="to-map">Al mapa</button>')
        : '<button class="btn ghost small" data-act="to-shelf">A la estantería</button>') + '</div>';
    return html;
  }

  /* ---------- Taller libre: guardar ---------- */
  /* Guarda (o actualiza) el cuartito en la estantería del taller. Devuelve false si no se pudo.
   * `fromResult`: toma el nombre del campo de texto y avisa si la estantería está llena. */
  function saveFree(fromResult) {
    if (!P || !P.level.free) return false;
    if (!Object.keys(P.state.place).length) return true;
    var input = document.getElementById('free-name');
    var name = input ? input.value.slice(0, 20) : P.free.name;
    var list = Store.data.free, item = P.free.id ? list.filter(function (f) { return f.id === P.free.id; })[0] : null;
    if (!item) {
      if (list.length >= 12) { if (fromResult) toast('La estantería del taller está llena (12). Borrá algún cuartito desde la estantería y volvé: este queda como borrador.', 5200); return false; }
      item = { id: 'f' + Date.now().toString(36) }; list.push(item); P.free.id = item.id;
      if (P.free.draft) { Store.data.freeDraft = null; P.free.draft = false; }
    }
    item.room = P.free.room; item.place = P.state.place; item.cables = P.state.cables; item.rots = P.state.rots; item.deco = P.deco; item.name = name;
    P.free.name = name;
    if (fromResult) Store.save();
    return true;
  }
  /* Salir del taller: lo que ya estaba en la estantería se guarda solo; lo nuevo se pregunta. */
  function leaveFree() {
    var has = Object.keys(P.state.place).length > 0;
    if (!has || P.free.id) { close('back'); return; }
    var full = Store.data.free.length >= 12;
    App().sheet('¿Guardamos este cuartito?', '<p class="sheet-note">' + (full
      ? 'La estantería del taller está llena (12 cuartitos). Este queda como borrador: lo podés seguir después desde el Taller libre.'
      : 'Si lo guardás, queda en tu estantería. Si no, queda como borrador y lo podés seguir después desde el Taller libre.') + '</p>' +
      '<div class="panel-actions"><button class="btn ghost" data-f="no">' + (full ? 'Salir' : 'No guardar') + '</button>' + (full ? '' : '<button class="btn" data-f="yes">Guardar</button>') + '</div>',
      function (e, closeSheet) {
        var b = e.target.closest('[data-f]');
        if (!b || !P) return;
        closeSheet();
        if (b.getAttribute('data-f') === 'yes') { saveFree(false); close('shelf'); }
        else close('back');
      }, 'confirm');
  }
  function moonPreview(on) {
    if (!P || (on && P.phase !== 'build')) return;
    if (!on) P.moonLatch = false;
    if (!!P.moon === !!on) return;
    P.moon = !!on;
    if (on) { Sfx.tap(); hideBubble(); }
    renderNight();
    renderTools();
  }

  window.CDLPlay = { open: open, close: close, isOpen: isOpen, layout: layout, persist: persist, ROOMS: ROOMS, roomOpen: roomOpen, freeLevel: freeLevel, toast: toast,
    hideToast: hideToast,
    snapshot: function () { return P ? { levelId: P.level.free ? null : P.level.id, free: P.free, phase: P.phase } : null; } };
})();

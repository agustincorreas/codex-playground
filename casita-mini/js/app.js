/* Cajitas de Luz — pantallas (portada, mapa, tapa de la caja, estantería, taller,
 * ajustes, verificación), diálogos propios y arranque.
 */
(function () {
  'use strict';
  var Core = window.CDLCore, Art = window.CDLArt, Store = window.CDLStore, Sfx = window.CDLAudio, Levels = window.CDLLevels, Play = window.CDLPlay;
  var current = 'home';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function levelById(id) { return Levels.LEVELS.filter(function (l) { return l.id === id; })[0] || null; }
  function starsHtml(n, size) {
    var s = '<span class="stars">';
    for (var i = 1; i <= 3; i++) s += '<i class="' + (i <= n ? 'on' : '') + '">' + Art.icon('estrella', size || 16) + '</i>';
    return s + '</span>';
  }

  /* ---------- navegación ---------- */
  function show(name) {
    current = name;
    ['home', 'map', 'shelf', 'settings', 'play', 'verify'].forEach(function (s) { $('screen-' + s).hidden = s !== name; });
    document.body.setAttribute('data-screen', name);
    if (name !== 'play') { var cf = $('confetti'); if (cf) cf.innerHTML = ''; }      // el papel picado no sigue de pantalla en pantalla
    if (name === 'home') renderHome();
    if (name === 'map') renderMap();
    if (name === 'shelf') renderShelf();
    if (name === 'settings') renderSettings();
    if (name !== 'play') { Play.hideToast(); queueNews(); }
  }

  /* ---------- portada ---------- */
  /* Cuartito de muestra para la portada de quien todavía no armó nada: hecho a mano con las mismas
   * piezas y reglas del juego (Core lo valida al dibujarlo; no es la solución de ningún kit). */
  var SHOWCASE = {
    level: { id: 'muestra', free: true, ch: 1, w: 5, h: 5, floor: ['#####', '#####', '#####', '#####', '#####'], door: { x: 4, y: 4, dir: 'S' },
      windows: [{ x: 1, y: 0, dir: 'N' }, { x: 3, y: 0, dir: 'N' }], batteries: [{ kind: 'calida', x: 0, y: 4, dir: 'O', spool: 99 }], lights: [], levelRules: [], record: null,
      pieces: [{ id: 'cama~1', type: 'cama' }, { id: 'mesita~1', type: 'mesita' }, { id: 'escritorio~1', type: 'escritorio' }, { id: 'sillon~1', type: 'sillon' },
        { id: 'lampara~1', type: 'lampara' }, { id: 'planta~1', type: 'planta' }, { id: 'gato~1', type: 'gato' }] },
    state: { place: { 'cama~1': [0, 0, 0], 'mesita~1': [1, 0, 0], 'escritorio~1': [3, 0, 0], 'sillon~1': [0, 2, 0], 'lampara~1': [4, 2, 3], 'planta~1': [4, 3, 0], 'gato~1': [1, 1, 0] },
      cables: [[[0, 4], [1, 4], [2, 4], [3, 4], [3, 3], [3, 2], [2, 2], [2, 1], [2, 0]]], rots: {} },
    deco: { wall: 'lavanda', floor: 'parquet', tela: 'rosa', lights: { '*': 'guirnalda' } }
  };
  /* La portada muestra la última cajita que armó la jugadora (con su decoración); si todavía no hay, la de muestra. */
  function heroSvg() {
    var pick = null, last = Store.data.lastLevel ? levelById(Store.data.lastLevel) : null;
    function built(l) { var r = l && Store.data.levels[l.id]; return !!(r && r.stars && r.best); }
    if (built(last)) pick = last;
    else Levels.LEVELS.forEach(function (l) { if (built(l)) pick = l; });
    if (pick) {
      var r = Store.data.levels[pick.id];
      return Art.boardSvg(pick, Core.sanitizeState(pick, r.best), { night: true, deco: r.deco });
    }
    return Art.boardSvg(SHOWCASE.level, Core.sanitizeState(SHOWCASE.level, SHOWCASE.state), { night: true, deco: SHOWCASE.deco });
  }
  function renderHome() {
    var total = Store.totalStars(), target = total > 0 ? Store.nextTarget() : null;
    var doing = target && Store.data.levels[target.id] && Store.data.levels[target.id].state && Object.keys(Store.data.levels[target.id].state.place || {}).length > 0;
    $('screen-home').innerHTML =
      '<div class="home">' +
        '<div class="hero">' + heroSvg() + '</div>' +
        '<h1 class="logo"><span>Cajitas</span> <em>de</em> <span>Luz</span></h1>' +
        '<p class="tagline">Acomodá los mueblecitos de cada cuartito, tendé el cable y prendele las luces.</p>' +
        '<div class="home-btns">' +
          (target ? '<button class="btn big two-line" data-go="continue"><b>Seguir jugando</b><small>Kit ' + target.n + ' · ' + esc(target.name) + (Store.starsOf(target.id) ? ' ' + starsHtml(Store.starsOf(target.id), 13) : (doing ? ' · a medio armar' : '')) + '</small></button>'
            : '<button class="btn big" data-go="map">Jugar</button>') +
          (target ? '<button class="btn ghost" data-go="map">Todos los kits</button>' : '') +
          '<button class="btn ghost" data-go="shelf">Estantería</button>' +
          '<button class="btn ghost' + (Store.freeOpen() ? '' : ' is-locked') + '" data-go="free">' + Art.icon(Store.freeOpen() ? 'taller' : 'candado', 18) + 'Taller libre</button>' +
        '</div>' +
        '<div class="home-foot"><span class="total">' + Art.icon('estrella', 18) + total + ' / 90</span>' +
          '<button class="btn ghost small how-btn" data-go="howto">¿Cómo se juega?</button>' +
          '<button class="ibtn" data-go="settings" aria-label="Ajustes">' + Art.icon('ajustes', 26) + '</button></div>' +
      '</div>';
  }

  /* ---------- mapa de capítulos ---------- */
  function renderMap() {
    var html = '<header class="bar"><button class="ibtn" data-go="home" aria-label="Volver">' + Art.icon('atras', 26) + '</button><h2>Los kits</h2><span class="total">' + Art.icon('estrella', 18) + Store.totalStars() + '</span></header><div class="scroll">';
    Levels.CHAPTERS.forEach(function (c) {
      var open = Store.chapterOpen(c.n), built = Store.chapterBuilt(c.n), seal = Store.chapterSeal(c.n);
      html += '<section class="chapter' + (open ? '' : ' closed') + '" style="--accent:' + c.accent + ';--accent-dark:' + c.dark + '">' +
        '<div class="ch-head"><h3><small>Capítulo ' + c.n + '</small>' + c.name + '</h3>' +
        (open ? '<span class="ch-prog">' + built + '/6 armados' + (seal ? ' <i class="seal" title="Manos de experta">' + Art.icon('sello', 18) + '</i>' : '') + '</span>'
          : '<span class="ch-prog">' + Art.icon('candado', 16) + 'Armá 4 kits de ' + Levels.CHAPTERS[c.n - 2].name + '</span>') + '</div><div class="boxes">';
      Store.chapterLevels(c.n).forEach(function (l) {
        var lo = Store.levelOpen(l), r = Store.data.levels[l.id], n = Store.starsOf(l.id);
        var pic = n > 0 && r && r.best ? '<span class="box-pic">' + Art.boardSvg(l, Core.sanitizeState(l, r.best), { night: true, deco: r.deco }) + '</span>' : '';
        html += '<button class="box' + (lo ? '' : ' locked') + (n > 0 ? ' built' : '') + (pic ? ' has-pic' : '') + '" data-level="' + l.id + '"' + (lo ? '' : ' aria-disabled="true"') + '>' +
          '<span class="box-lid"><b>' + l.n + '</b></span>' + pic + '<span class="box-name">' + l.name + '</span>' +
          (lo ? starsHtml(n, 15) : '<span class="box-lock">' + Art.icon('candado', 16) + '</span>') +
          (r && r.noHints ? '<i class="box-seal" title="Sin pistas">' + Art.icon('sello', 15) + '</i>' : '') + '</button>';
      });
      html += '</div><div class="plank"></div></section>';
    });
    var nu = Store.nextUnlock(Store.totalStars());
    html += '<p class="map-foot">' + (nu ? 'Cada 4 estrellas hay un regalo para decorar. Para el próximo ' + (nu[0] - Store.totalStars() === 1 ? 'falta 1 estrella.' : 'faltan ' + (nu[0] - Store.totalStars()) + ' estrellas.') : '¡Ya tenés todos los materiales para decorar!') + '</p></div>';
    $('screen-map').innerHTML = html;
  }

  /* ---------- tapa de la caja ---------- */
  function openLid(level) {
    var c = Levels.CHAPTERS[level.ch - 1], r = Store.data.levels[level.id];
    var hasCable = level.batteries.length > 0, started = r && r.state && Object.keys(r.state.place || {}).length > 0;
    var built = !!(r && r.stars && r.best);
    var goal3 = hasCable ? 'Prolija: con ' + ((level.record + (level.tol || 0)) * 5) + ' cm de cable o menos' : 'Prolija: que se pueda pasar por todos lados';
    // Kits «justos»: no sobra piso, así que con la sorpresa adentro el armado ya queda prolijo.
    // Se dice tal cual, en vez de prometer una tercera meta que no existe por separado.
    var goals = '<li>' + starsHtml(1, 15) + '<span>Armada: todo el pedido cumplido' + (hasCable ? ' y las luces con cable' : '') + '</span></li>' +
      (level.tight ? '<li>' + starsHtml(3, 15) + '<span>Con la pieza sorpresa. Acá no sobra lugar: si entra, ya queda prolija</span></li>'
        : '<li>' + starsHtml(2, 15) + '<span>Con la pieza sorpresa</span></li><li>' + starsHtml(3, 15) + '<span>' + goal3 + '</span></li>');
    // las piezas que trae la caja (la sorpresa viene envuelta)
    var pieces = Core.pieceList(level), thumbs = '';
    pieces.forEach(function (p) {
      thumbs += p.surprise ? '<i class="lid-pc sorpresa" title="Pieza sorpresa">' + Art.icon('regalo', 20) + '</i>' : '<i class="lid-pc">' + Art.pieceIcon(p.type, 0, 11) + '</i>';
    });
    var nReg = pieces.filter(function (p) { return !p.surprise; }).length;
    var meta = nReg + ' piezas' + (level.surprise ? ' + 1 sorpresa' : '') + (hasCable ? ' · carretel de ' + level.batteries.map(function (b) { return (b.spool * 5) + ' cm'; }).join(' + ') : '');
    var pic = built ? Art.boardSvg(level, Core.sanitizeState(level, r.best), { night: true, deco: r.deco }) : Art.boardSvg(level, Core.emptyState(level), {});
    var html = '<div class="lid" style="--accent:' + c.accent + ';--accent-dark:' + c.dark + '">' +
      '<div class="lid-top"><span class="lid-num">Kit ' + level.n + '</span><span class="lid-ch">' + c.name + '</span></div>' +
      '<div class="lid-scroll">' +
        '<h3 class="lid-name">' + level.name + (r && r.stars ? ' ' + starsHtml(r.stars, 17) : '') + '</h3>' +
        '<div class="lid-pic' + (built ? ' lit' : '') + '">' + pic + '</div>' +
        '<p class="pedido"><small>Pedido</small>' + esc(level.pedido) + '</p>' +
        '<div class="lid-pcs">' + thumbs + '</div>' +
        '<p class="lid-meta">' + meta + '</p>' +
        '<ul class="goals">' + goals + '</ul>' +
      '</div>' +
      '<div class="panel-actions lid-actions"><button class="btn ghost" data-lid="close">Volver</button><button class="btn" data-lid="open">' + (started ? 'Seguir armando' : (built ? 'Jugar de nuevo' : 'Abrir la caja')) + '</button></div></div>';
    sheet(null, html, function (e, close) {
      var b = e.target.closest('[data-lid]');
      if (!b) return;
      if (b.getAttribute('data-lid') === 'close') { close(); return; }
      var lid = document.querySelector('.lid');
      Sfx.open();
      if (lid && !document.body.classList.contains('rm')) lid.classList.add('opening');
      window.setTimeout(function () { close(); startLevel(level, {}); }, document.body.classList.contains('rm') ? 80 : 520);
    }, 'lid-sheet');
  }
  function startLevel(level, opts) {
    show('play');
    Play.open({
      level: level, phase: opts.phase, fromBest: opts.fromBest,
      onExit: function (dest) {
        if (dest === 'next') { var nxt = Levels.LEVELS[level.n]; show('map'); if (nxt) openLid(nxt); }
        else if (dest === 'shelf') show('shelf');
        else if (dest === 'free') { show('home'); openFreeChooser(); }
        else if (dest === 'finale') { show('shelf'); openFinale(); }
        else show('map');
      }
    });
  }
  function startFree(opt) {
    show('play');
    Play.open({ free: opt, phase: opt.phase, onExit: function (dest) { show(dest === 'shelf' || opt.id ? 'shelf' : 'home'); } });
  }

  /* ---------- novedades y final ---------- */
  /* Lo que se abrió y todavía no se contó (porque la jugadora salió del kit sin pasar por el resultado)
   * se cuenta al llegar a la portada, al mapa o a la estantería. */
  var newsTimer = null;
  function queueNews() {
    window.clearTimeout(newsTimer);
    newsTimer = window.setTimeout(function () {
      if (sheetClose || Play.isOpen() || ['home', 'map', 'shelf'].indexOf(current) < 0) return;
      var keys = Store.pendingNews();
      if (!keys.length) return;
      if (keys.indexOf('fin') >= 0) { openFinale(); return; }
      var html = '', toFree = false;
      keys.forEach(function (k) {
        var c = Levels.CHAPTERS[+k.slice(-1) - 1];
        if (k.indexOf('ch') === 0) html += '<p class="news-item" style="--accent:' + c.accent + '">' + Art.icon('regalo', 26) + '<span><b>Capítulo nuevo: «' + c.name + '»</b>Seis kits más te esperan en el mapa.</span></p>';
        else if (k === 'free') { toFree = true; html += '<p class="news-item">' + Art.icon('taller', 26) + '<span><b>Se abrió el Taller libre</b>Cuartitos vacíos, todos los muebles que ya conocés y cable sin límite.</span></p>'; }
        else if (k.indexOf('seal') === 0) html += '<p class="news-item" style="--accent:' + c.accent + '">' + Art.icon('sello', 26) + '<span><b>Sello «Manos de experta»: ' + c.name + '</b>De regalo, el adorno «' + Art.EXTRAS[c.gift].name + '» para tus cajitas (pestaña Adorno al decorar).</span></p>';
      });
      Store.announce(keys);
      Sfx.star(2);
      sheet('¡Novedades!', html + '<div class="panel-actions">' + (toFree ? '<button class="btn ghost" data-n="free">Ir al Taller</button>' : '') + '<button class="btn" data-n="ok">¡Genial!</button></div>', function (e, close) {
        var b = e.target.closest('[data-n]');
        if (!b) return;
        close();
        if (b.getAttribute('data-n') === 'free') openFreeChooser();
        else if (current === 'home') renderHome(); else if (current === 'map') renderMap();
      }, 'news');
    }, 420);
  }
  /* Final: las 30 cajitas en una pared, prendiéndose de a una con su nota. */
  function openFinale() {
    var built = 0, html = '<p class="sheet-note">Armaste «La cajita de la maestra», la última del taller. Mirá todo lo que hiciste:</p><div class="finale">';
    Levels.LEVELS.forEach(function (l) {
      var r = Store.data.levels[l.id], ok = !!(r && r.stars && r.best);
      if (ok) built++;
      html += '<span class="fin-cell' + (ok ? '' : ' closed') + '" style="--accent:' + Levels.CHAPTERS[l.ch - 1].accent + '">' +
        (ok ? '' : '<b>' + l.n + '</b>') + '</span>';
    });
    html += '</div><p class="fin-sum">' + Art.icon('estrella', 20) + '<b>' + Store.totalStars() + ' de 90 estrellas</b> · ' + built + ' de 30 cajitas con luz</p>' +
      '<p class="sheet-note">' + (Store.totalStars() < 90 ? 'Todavía quedan estrellas por juntar, y en el Taller libre se abrió «Mi cajita»: el cuarto más grande, con todos los muebles y todos los materiales.' : '¡Todas las estrellas! En el Taller libre te espera «Mi cajita»: el cuarto más grande, con todos los muebles y todos los materiales.') + '</p>' +
      '<div class="panel-actions"><button class="btn ghost" data-n="ok">Seguir</button><button class="btn" data-n="mia">Abrir «Mi cajita»</button></div>';
    Store.announce(Store.pendingNews());
    sheet('¡Lo lograste!', html, function (e, close) {
      var b = e.target.closest('[data-n]');
      if (!b) return;
      close();
      if (b.getAttribute('data-n') === 'mia') startFree({ room: 'mia' });
    }, 'finale-sheet');
    // se van prendiendo de a una
    // (cada miniatura se dibuja recién cuando le toca prenderse: la hoja abre al toque)
    var cells = document.querySelectorAll('.fin-cell'), i = 0, rm = document.body.classList.contains('rm');
    function draw(k) {
      var l = Levels.LEVELS[k], r = Store.data.levels[l.id];
      if (!cells[k].classList.contains('closed')) cells[k].innerHTML = Art.boardSvg(l, Core.sanitizeState(l, r.best), { night: true, deco: r.deco });
    }
    if (rm) { for (var k = 0; k < cells.length; k++) { draw(k); cells[k].classList.add('on'); } return; }
    (function next() {
      if (!sheetClose || !cells[i] || !cells[i].parentNode) return;
      draw(i);
      cells[i].classList.add('on');
      if (!cells[i].classList.contains('closed')) Sfx.ledOn(i % 12);
      i++;
      if (i < cells.length) window.setTimeout(next, 110);
      else { Sfx.arpeggio(); }
    })();
  }

  /* ---------- estantería ---------- */
  function renderShelf() {
    var html = '<header class="bar"><button class="ibtn" data-go="home" aria-label="Volver">' + Art.icon('atras', 26) + '</button><h2>Estantería</h2><span class="total">' + Art.icon('estrella', 18) + Store.totalStars() + '</span></header><div class="scroll">';
    var items = [];
    Levels.LEVELS.forEach(function (l) {
      var r = Store.data.levels[l.id];
      if (!r || !r.stars || !r.best) return;
      items.push({ kind: 'kit', level: l, rec: r });
    });
    if (!items.length && !Store.data.free.length) {
      html += '<div class="empty"><p>Tu estantería está vacía.</p><p>Cada cajita que armes queda acá, con sus luces prendidas.</p><button class="btn" data-go="map">Ir a los kits</button></div>';
    } else {
      html += '<div class="minis">';
      items.forEach(function (it) {
        var st = Core.sanitizeState(it.level, it.rec.best);
        html += '<button class="mini" data-mini="' + it.level.id + '">' + Art.boardSvg(it.level, st, { night: true, deco: it.rec.deco }) +
          '<span class="mini-name">' + esc(it.rec.name || it.level.name) + '</span>' + starsHtml(it.rec.stars, 14) +
          (it.rec.noHints ? '<i class="box-seal">' + Art.icon('sello', 15) + '</i>' : '') + '</button>';
      });
      Store.data.free.forEach(function (f) {
        var lv = Play.freeLevel(f.room, f.place), st = Core.sanitizeState(lv, f);
        html += '<button class="mini free" data-free="' + f.id + '">' + Art.boardSvg(lv, st, { night: true, deco: f.deco }) + '<span class="mini-name">' + esc(f.name || 'Mi cuartito') + '</span><span class="mini-tag">Taller</span></button>';
      });
      html += '</div>';
      if (Store.finished()) html += '<p class="map-foot">¡Armaste la última cajita! En el Taller libre te espera «Mi cajita», con todos los muebles y materiales.</p>';
    }
    html += '</div>';
    $('screen-shelf').innerHTML = html;
  }
  function openMini(id) {
    var level = levelById(id), r = Store.rec(id), st = Core.sanitizeState(level, r.best);
    function body() {
      return '<div class="detail"><div class="detail-pic">' + Art.boardSvg(level, st, { night: true, deco: r.deco }) + '</div>' +
        '<label class="namefield">Nombre<input id="mini-name" type="text" maxlength="20" value="' + esc(r.name || '') + '" placeholder="' + esc(level.name) + '" autocomplete="off"></label>' +
        '<p class="lid-meta">Kit ' + level.n + ' · ' + r.stars + '★' + (r.bestCable ? ' · mejor cable: ' + (r.bestCable * 5) + ' cm' : '') + (r.noHints ? ' · sin pistas' : '') + '</p>' +
        '<div class="opts"><button class="opt" data-m="night"><b>Encender de nuevo</b></button><button class="opt" data-m="deco"><b>Redecorar</b></button><button class="opt" data-m="play"><b>Volver a jugar</b></button></div></div>';
    }
    sheet(r.name || level.name, body(), function (e, close) {
      var b = e.target.closest('[data-m]');
      if (!b) return;
      saveName();
      close();
      var m = b.getAttribute('data-m');
      startLevel(level, m === 'play' ? {} : { phase: m, fromBest: true });
    }, '', saveName);
    function saveName() {
      var inp = $('mini-name');
      if (inp) { r.name = inp.value.slice(0, 20); Store.save(); if (current === 'shelf') renderShelf(); }
    }
  }
  function openFreeMini(id) {
    var f = Store.data.free.filter(function (x) { return x.id === id; })[0];
    if (!f) return;
    var lv = Play.freeLevel(f.room, f.place), st = Core.sanitizeState(lv, f);
    sheet(f.name || 'Mi cuartito', '<div class="detail"><div class="detail-pic">' + Art.boardSvg(lv, st, { night: true, deco: f.deco }) + '</div>' +
      '<label class="namefield">Nombre<input id="mini-name" type="text" maxlength="20" value="' + esc(f.name || '') + '" placeholder="Mi cuartito" autocomplete="off"></label>' +
      '<div class="opts"><button class="opt" data-m="night"><b>Encender de nuevo</b></button><button class="opt" data-m="build"><b>Seguir armando</b></button><button class="opt danger" data-m="del"><b>Borrar</b></button></div></div>',
      function (e, close) {
        var b = e.target.closest('[data-m]');
        if (!b) return;
        var m = b.getAttribute('data-m');
        saveName();
        close();
        if (m === 'del') {
          confirmBox('¿Borramos este cuartito?', 'No se puede deshacer.', 'Borrar', function () {
            Store.data.free = Store.data.free.filter(function (x) { return x.id !== id; });
            Store.save(); renderShelf();
          });
        } else startFree({ id: id, phase: m === 'night' ? 'night' : undefined });
      }, '', saveName);
    function saveName() {
      var inp = $('mini-name');
      if (inp) { f.name = inp.value.slice(0, 20); Store.save(); if (current === 'shelf') renderShelf(); }
    }
  }

  /* ---------- taller libre ---------- */
  function openFreeChooser() {
    if (!Store.freeOpen()) { toast('El Taller libre se abre al armar 4 kits de El Escritorio.'); Sfx.error(); return; }
    var html = '<p class="sheet-note">Elegí un cuartito vacío. Vas a tener todos los muebles que ya conocés y cable sin límite.</p>';
    if (Store.data.free.length >= 12) html += '<p class="sheet-note warn">Tu estantería del taller está llena (12 cuartitos). Podés armar igual, pero para guardar uno nuevo vas a tener que borrar alguno.</p>';
    var draft = Store.data.freeDraft;
    if (draft && Object.keys(draft.place || {}).length) {
      var dl = Play.freeLevel(draft.room, draft.place);
      html += '<button class="opt draft" data-room="@borrador">' + Art.boardSvg(dl, Core.sanitizeState(dl, draft), { deco: draft.deco }) + '<span><b>Seguir tu borrador</b><span>El cuartito que dejaste a medio armar. Si empezás otro, este se reemplaza.</span></span></button>';
    }
    html += '<div class="rooms">';
    Play.ROOMS.forEach(function (r) {
      var open = Play.roomOpen(r);
      var lv = { ch: Math.min(r.ch, 5), w: r.w, h: r.h, floor: r.floor, door: r.door, windows: r.windows, batteries: r.batteries, lights: [], pieces: [] };
      html += '<button class="room' + (open ? '' : ' locked') + '" data-room="' + r.id + '">' + Art.boardSvg(lv, Core.emptyState(lv), {}) + '<span>' + (open ? '' : Art.icon('candado', 14)) + r.name + '</span></button>';
    });
    html += '</div>';
    sheet('Taller libre', html, function (e, close) {
      var b = e.target.closest('[data-room]');
      if (!b) return;
      if (b.classList.contains('locked')) { toast(b.getAttribute('data-room') === 'mia' ? '«Mi cajita» se abre al armar el último kit.' : 'Este cuartito se abre más adelante.'); Sfx.error(); return; }
      close();
      if (b.getAttribute('data-room') === '@borrador') startFree({ draft: true });
      else startFree({ room: b.getAttribute('data-room') });
    });
  }

  /* ---------- ajustes ---------- */
  function renderSettings() {
    var s = Store.data.settings;
    function row(key, label, note) {
      return '<button class="toggle' + (s[key] ? ' on' : '') + '" data-set="' + key + '" role="switch" aria-checked="' + s[key] + '"><span><b>' + label + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</span><i></i></button>';
    }
    $('screen-settings').innerHTML = '<header class="bar"><button class="ibtn" data-go="home" aria-label="Volver">' + Art.icon('atras', 26) + '</button><h2>Ajustes</h2><span></span></header><div class="scroll"><div class="settings">' +
      row('sound', 'Sonido', 'Clics, cable y notas de las luces') + row('music', 'Música', 'Una cajita de música muy bajita') +
      row('haptics', 'Vibración', 'Solo si tu teléfono la tiene') + row('reducedMotion', 'Menos movimiento', 'Sin rebotes ni papelitos') +
      '<button class="btn ghost danger" data-go="wipe">Borrar progreso</button>' +
      '<p class="about">Cajitas de Luz no tiene publicidad, compras ni cuentas. Todo se guarda solo en este dispositivo.</p></div></div>';
  }
  function applySettings() {
    var s = Store.data.settings, mq = false;
    try { mq = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { mq = false; }
    document.body.classList.toggle('rm', !!s.reducedMotion || mq);
    Sfx.setEnabled(s.sound);
    Sfx.setMusic(s.music);
  }

  /* ---------- verificación (?verificar) ---------- */
  function runVerify() {
    show('verify');
    var box = $('screen-verify');
    box.innerHTML = '<header class="bar"><button class="ibtn" data-go="home">' + Art.icon('atras', 26) + '</button><h2>Verificación</h2><span></span></header><div class="scroll"><table class="vt"><thead><tr><th>#</th><th>Kit</th><th>Récord</th><th>3★</th><th>Nodos</th><th></th></tr></thead><tbody id="vt-body"></tbody></table><p id="vt-sum" class="map-foot">Probando…</p></div>';
    var i = 0, bad = 0;
    (function step() {
      if (i >= Levels.LEVELS.length) { $('vt-sum').textContent = bad ? bad + ' kit(s) con problemas.' : 'Los ' + Levels.LEVELS.length + ' kits son resolubles y su tercera estrella es alcanzable.'; return; }
      var l = Levels.LEVELS[i++], rep = window.CDLSolver.analyze(JSON.parse(JSON.stringify(l)));
      if (!rep.ok) bad++;
      var tr = document.createElement('tr');
      tr.className = rep.ok ? 'ok' : 'bad';
      tr.innerHTML = '<td>' + l.n + '</td><td>' + esc(l.name) + (rep.ok ? '' : '<br><small>' + esc(rep.fails.join('; ')) + '</small>') + '</td><td>' + (rep.min === null ? '—' : rep.min) + '</td><td>' + (rep.three === null ? 'muchos' : rep.three) + '</td><td>' + rep.nodes + '</td><td>' + (rep.ok ? '✓' : '✗') + '</td>';
      $('vt-body').appendChild(tr);
      window.setTimeout(step, 10);
    })();
  }

  /* ---------- diálogos propios (nada de alert/confirm) ---------- */
  var sheetClose = null;
  function sheet(title, html, onClick, cls, onClose) {
    closeSheet();
    var wrap = $('modal');
    wrap.innerHTML = '<div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true">' + (title ? '<header><h3>' + esc(title) + '</h3><button class="ibtn" data-close aria-label="Cerrar">' + Art.icon('cerrar', 22) + '</button></header>' : '') + '<div class="sheet-body">' + html + '</div></div>';
    wrap.hidden = false;
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      wrap.hidden = true; wrap.innerHTML = ''; wrap.onclick = null; sheetClose = null;
    }
    sheetClose = function () { if (onClose) onClose(); close(); };
    wrap.onclick = function (e) {
      if (e.target === wrap || e.target.closest('[data-close]')) { Sfx.tap(); sheetClose(); return; }
      if (onClick) onClick(e, close);
    };
  }
  function closeSheet() { if (sheetClose) sheetClose(); }
  function confirmBox(title, text, yes, cb) {
    sheet(title, '<p class="sheet-note">' + esc(text) + '</p><div class="panel-actions"><button class="btn ghost" data-c="no">Cancelar</button><button class="btn" data-c="yes">' + esc(yes) + '</button></div>', function (e, close) {
      var b = e.target.closest('[data-c]');
      if (!b) return;
      close();
      if (b.getAttribute('data-c') === 'yes') cb();
    }, 'confirm');
  }
  function toast(t, ms) { Play.toast(t, ms); }

  /* ---------- ¿Cómo se juega? ----------
   * El objetivo dicho en palabras, en tres pasos con dibujito. Sale sola la primera vez que se abre un kit
   * y queda a mano en el inicio y tocando la barrita de objetivo. */
  var HOW_PICS = [
    // 1: un mueble que baja al cuartito
    '<svg viewBox="0 0 80 64" width="80" height="64" aria-hidden="true"><rect x="8" y="6" width="50" height="50" rx="4" fill="#E9C592" stroke="#3A2E27" stroke-width="3"/><path d="M8 22h50M8 39h50M25 6v50M42 6v50" stroke="#3A2E27" stroke-opacity=".18" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="12" y="10" width="26" height="12" rx="3" fill="#C9674A" stroke="#3A2E27" stroke-width="2.5"/><rect x="46" y="34" width="26" height="18" rx="4" fill="#8FB7A0" stroke="#3A2E27" stroke-width="2.5" transform="rotate(8 59 43)"/><path d="M52 30l-9 0M47 26l-5 4 5 4" fill="none" stroke="#3A2E27" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    // 2: una tarjeta que se pone verde
    '<svg viewBox="0 0 80 64" width="80" height="64" aria-hidden="true"><rect x="5" y="8" width="70" height="22" rx="8" fill="#FBF7EE" stroke="#C9674A" stroke-width="3"/><rect x="12" y="14" width="18" height="10" rx="2.5" fill="#C9674A" stroke="#3A2E27" stroke-width="2"/><rect x="36" y="13" width="14" height="4" rx="1" fill="#3A2E27"/><rect x="39" y="18" width="8" height="7" rx="2" fill="none" stroke="#3A2E27" stroke-width="2"/><circle cx="63" cy="19" r="7" fill="none" stroke="#C9674A" stroke-width="2.5" stroke-dasharray="3 3"/><rect x="5" y="36" width="70" height="22" rx="8" fill="#E6F2E4" stroke="#3F7F5A" stroke-width="3"/><rect x="12" y="42" width="18" height="10" rx="2.5" fill="#C9674A" stroke="#3A2E27" stroke-width="2"/><rect x="36" y="41" width="14" height="4" rx="1" fill="#3A2E27"/><rect x="39" y="46" width="8" height="7" rx="2" fill="none" stroke="#3A2E27" stroke-width="2"/><circle cx="63" cy="47" r="7.5" fill="#3F7F5A"/><path d="M59 47l3 3 5-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    // 3: pila, cable y lucecita prendida
    '<svg viewBox="0 0 80 64" width="80" height="64" aria-hidden="true"><rect x="4" y="38" width="16" height="20" rx="3" fill="#E0A93B" stroke="#3A2E27" stroke-width="2.5"/><rect x="9" y="34" width="6" height="5" rx="1" fill="#3A2E27"/><path d="M20 48h22V20h16" fill="none" stroke="#3A2E27" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 48h22V20h16" fill="none" stroke="#C9674A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="20" r="14" fill="#FFE08A" opacity=".55"/><circle cx="64" cy="20" r="8" fill="#FFD25A" stroke="#3A2E27" stroke-width="2.5"/><path d="M64 2v4M64 34v4M46 20h0M78 8l-3 3M50 8l3 3M78 32l-3-3" stroke="#E0A93B" stroke-width="2.5" stroke-linecap="round"/></svg>'
  ];
  function howTo(onClose) {
    Store.markTip('howto');
    var steps = [
      ['Poné todos los muebles', 'Arrastralos desde abajo hasta el cuartito. Para girar uno, tocalo y volvé a tocarlo.'],
      ['Cumplí las tarjetas de arriba', 'Cada tarjeta es una regla del pedido, por ejemplo «la biblioteca contra la pared». Se pone verde cuando está bien. Si no entendés una, tocala.'],
      ['Llevá el cable a las lucecitas', 'Arrastrá el cable desde la pila, por el piso que quedó libre, hasta cada luz. Si no llega, mové los muebles. (Las luces aparecen en el kit 4.)']
    ];
    var html = '<p class="sheet-note">Cada kit es un cuartito en miniatura. Para terminarlo tenés que hacer estas cosas:</p><ol class="how">';
    steps.forEach(function (s, i) {
      html += '<li><span class="how-pic">' + HOW_PICS[i] + '</span><span class="how-txt"><b><i>' + (i + 1) + '</i>' + s[0] + '</b><small>' + s[1] + '</small></span></li>';
    });
    html += '</ol><p class="how-end">' + Art.icon('luna', 16) + '<span>Cuando está todo, aparece <b>¡Listo!</b>: decorás el cuartito, apagás la luz del taller y tu miniatura se enciende.</span></p>' +
      '<p class="how-foot">Arriba del cuartito siempre ves qué te falta. No hay reloj ni se pierde: probá tranquila.</p>' +
      '<div class="panel-actions"><button class="btn" data-how="ok">¡A armar!</button></div>';
    sheet('¿Cómo se juega?', html, function (e, close) {
      if (e.target.closest('[data-how]')) { Sfx.tap(); close(); if (onClose) onClose(); }
    }, 'how-sheet', onClose);
  }

  /* ---------- clics generales ---------- */
  function onClick(e) {
    var t = e.target;
    if (!t.closest) return;
    var go = t.closest('[data-go]');
    if (go) {
      Sfx.unlock(); Sfx.tap();
      var where = go.getAttribute('data-go');
      if (where === 'howto') { howTo(); return; }
      if (where === 'land-ok') { document.body.classList.add('land-ok'); if (Play.isOpen()) Play.layout(); return; }
      if (where === 'continue') { var l = Store.nextTarget(); show('map'); if (l) openLid(l); }
      else if (where === 'free') openFreeChooser();
      else if (where === 'wipe') {
        confirmBox('¿Borrar todo el progreso?', 'Se pierden las estrellas, la estantería y el taller.', 'Sí, borrar', function () {
          confirmBox('¿Segura?', 'Esto no se puede deshacer.', 'Borrar todo', function () { Store.wipe(); applySettings(); show('home'); toast('Progreso borrado.'); });
        });
      } else show(where);
      return;
    }
    var box = t.closest('[data-level]');
    if (box) {
      Sfx.unlock();
      var level = levelById(box.getAttribute('data-level'));
      if (!Store.levelOpen(level)) { Sfx.error(); toast(Store.chapterOpen(level.ch) ? 'Armá primero alguno de los kits abiertos.' : 'Este capítulo todavía está cerrado.'); return; }
      Sfx.tap();
      openLid(level);
      return;
    }
    var mini = t.closest('[data-mini]');
    if (mini) { Sfx.unlock(); Sfx.tap(); openMini(mini.getAttribute('data-mini')); return; }
    var fm = t.closest('[data-free]');
    if (fm) { Sfx.unlock(); Sfx.tap(); openFreeMini(fm.getAttribute('data-free')); return; }
    var set = t.closest('[data-set]');
    if (set) {
      Sfx.unlock();
      var k = set.getAttribute('data-set');
      Store.data.settings[k] = !Store.data.settings[k];
      Store.save(); applySettings(); renderSettings(); Sfx.tap();
    }
  }

  /* ---------- arranque ---------- */
  function start(hot) {
    hot = hot || {};
    document.body.insertAdjacentHTML('afterbegin', Art.defs());
    Store.onFail(function () { toast('No pude guardar en este dispositivo. Podés jugar igual.', 4500); });
    Store.load(hot.save);
    applySettings();
    document.addEventListener('click', onClick);
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); });
    document.addEventListener('pointerdown', function () { Sfx.unlock(); }, { passive: true });
    var rz = null;
    function relayout() { window.clearTimeout(rz); rz = window.setTimeout(function () { if (Play.isOpen()) Play.layout(); }, 80); }
    window.addEventListener('resize', relayout);
    window.addEventListener('orientationchange', relayout);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && Play.isOpen()) Play.persist();
      // con la pestaña escondida no suena nada (ni la cajita de música); al volver, se despierta
      try { if (document.hidden) Sfx.sleep(); else Sfx.wake(); } catch (e) { /* sin audio */ }
    });
    window.addEventListener('pagehide', function () { if (Play.isOpen()) Play.persist(); });

    if (/[?&]verificar\b/.test(window.location.search)) { runVerify(); return; }
    show('home');
    // volver a donde estaba después de una recarga en caliente
    if (hot.at && hot.at.levelId && levelById(hot.at.levelId) && Store.levelOpen(levelById(hot.at.levelId))) startLevel(levelById(hot.at.levelId), {});
    else if (hot.at && hot.at.screen && hot.at.screen !== 'play' && $('screen-' + hot.at.screen)) show(hot.at.screen);
  }

  window.CDLApp = { show: show, howTo: howTo, sheet: sheet, confirm: confirmBox, toast: toast, start: start };

  try {
    if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
      window.claude.hot.snapshot(function () {
        if (Play.isOpen()) Play.persist();
        var snap = Play.snapshot();
        return { save: JSON.parse(JSON.stringify(Store.data)), at: { screen: current, levelId: snap ? snap.levelId : null } };
      });
    }
  } catch (e) { /* sin recarga en caliente */ }
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
  else start((window.claude && window.claude.hot && window.claude.hot.data) || {});
})();

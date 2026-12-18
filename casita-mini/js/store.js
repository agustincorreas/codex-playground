/* Cajitas de Luz — guardado y progreso.
 * Una sola clave de localStorage. Si el navegador no deja guardar, el juego sigue
 * funcionando en memoria y avisa una sola vez.
 */
(function () {
  'use strict';
  var KEY = 'cajitas-de-luz-v1';
  var Levels = window.CDLLevels, Core = window.CDLCore;
  var data = null, warned = false, failHandler = null;

  function fresh() {
    return {
      v: 1,
      settings: { sound: true, music: false, haptics: true, reducedMotion: false },
      levels: {}, free: [], seenTips: [], lastLevel: null,
      freeDraft: null,       // cuartito del Taller libre a medio armar (todavía sin guardar en la estantería)
      announced: null        // novedades ya contadas (capítulos, taller, adornos); null = guardado viejo, ver load()
    };
  }
  function merge(raw) {
    var d = fresh();
    if (!raw || typeof raw !== 'object') return d;
    if (raw.settings && typeof raw.settings === 'object') {
      for (var k in d.settings) if (typeof raw.settings[k] === 'boolean') d.settings[k] = raw.settings[k];
    }
    if (raw.levels && typeof raw.levels === 'object') d.levels = raw.levels;
    if (Array.isArray(raw.free)) d.free = raw.free.slice(0, 12);
    if (Array.isArray(raw.seenTips)) d.seenTips = raw.seenTips;
    if (typeof raw.lastLevel === 'string') d.lastLevel = raw.lastLevel;
    if (raw.freeDraft && typeof raw.freeDraft === 'object' && raw.freeDraft.place) d.freeDraft = raw.freeDraft;
    if (Array.isArray(raw.announced)) d.announced = raw.announced;
    return d;
  }
  /* initial = estado que viene de una recarga en caliente; si no hay, se lee localStorage. */
  function load(initial) {
    if (initial && initial.v === 1) data = merge(initial);
    else {
      var raw = null;
      try { raw = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
      data = merge(raw);
    }
    repair();
    // un guardado de antes de que existieran las «novedades» no se entera de golpe de todo lo que ya tenía
    if (!data.announced) data.announced = milestones();
    return data;
  }
  /* Compatibilidad: algunos kits cambiaron de forma entre versiones. Las estrellas ganadas se respetan
   * siempre; lo que se revisa es el armado guardado: si ya no es válido para el kit de hoy, se descarta
   * (el mejor armado) o se limpia (el armado a medio hacer), en vez de mostrar una miniatura rota. */
  function repair() {
    if (!Core) return;
    Levels.LEVELS.forEach(function (l) {
      var r = data.levels[l.id];
      if (!r || typeof r !== 'object') { if (r !== undefined) delete data.levels[l.id]; return; }
      r.stars = Math.max(0, Math.min(3, r.stars | 0));
      if (!r.deco || typeof r.deco !== 'object') r.deco = {};
      try {
        if (r.best) {
          var st = Core.sanitizeState(l, r.best);
          if (Core.stars(l, st) < 1) { r.best = null; r.bestCable = null; }
        }
        if (r.state) {
          var cur = Core.sanitizeState(l, r.state);
          r.state = { place: cur.place, cables: cur.cables, rots: cur.rots };
        }
      } catch (e) { r.best = null; r.state = null; }
    });
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { if (!warned) { warned = true; if (failHandler) failHandler(); } }
  }
  function wipe() {
    data = fresh();
    data.announced = [];
    try { window.localStorage.removeItem(KEY); } catch (e) { /* sigue en memoria */ }
  }

  function rec(id) {
    if (!data.levels[id]) data.levels[id] = { stars: 0, bestCable: null, usedHints: false, noHints: false, hintsUsed: 0, state: null, best: null, deco: {}, name: '' };
    return data.levels[id];
  }
  function starsOf(id) { return (data.levels[id] && data.levels[id].stars) || 0; }
  function totalStars() {
    var t = 0;
    Levels.LEVELS.forEach(function (l) { t += starsOf(l.id); });
    return t;
  }
  function chapterLevels(ch) { return Levels.LEVELS.filter(function (l) { return l.ch === ch; }); }
  function chapterBuilt(ch) { return chapterLevels(ch).filter(function (l) { return starsOf(l.id) > 0; }).length; }
  function chapterStars(ch) { var t = 0; chapterLevels(ch).forEach(function (l) { t += starsOf(l.id); }); return t; }
  function chapterOpen(ch) { return ch <= 1 || chapterBuilt(ch - 1) >= 4; }
  function chapterSeal(ch) { return chapterStars(ch) >= 18; }
  /* Siempre hay dos kits sin armar abiertos por capítulo. */
  function levelOpen(level) {
    if (!chapterOpen(level.ch)) return false;
    var list = chapterLevels(level.ch), idx = list.indexOf(level), pending = 0;
    for (var i = 0; i < idx; i++) if (starsOf(list[i].id) === 0) pending++;
    return pending < 2;
  }
  function freeOpen() { return chapterBuilt(1) >= 4; }
  function finished() { return starsOf('c5k30') > 0; }

  /* Materiales para decorar. Desde el primer kit hay con qué elegir (4 papeles, 3 pisos, 3 luces y
   * todas las telas), y cada 4 estrellas se suma un regalo más, alternando pared, piso y luz.
   * (Ningún material quedó más lejos que en versiones anteriores: un guardado viejo no pierde nada.) */
  var START = { walls: ['liso', 'salvia', 'rayas', 'lavanda'], floors: ['parquet', 'baldosa', 'damero'], lights: ['calida', 'fria', 'rosa'] };
  var SCHEDULE = [
    [4, 'walls', 'flores'], [8, 'floors', 'fieltro'], [12, 'lights', 'blanca'], [16, 'walls', 'ladrillo'], [20, 'floors', 'hexagonos'],
    [24, 'lights', 'celeste'], [28, 'walls', 'cuadrille'], [32, 'floors', 'terrazo'], [36, 'lights', 'verde'], [40, 'walls', 'ondas'],
    [44, 'floors', 'rayado'], [48, 'walls', 'rombos'], [52, 'floors', 'corcho'], [56, 'walls', 'corazones'], [60, 'lights', 'guirnalda'],
    [64, 'floors', 'pasto'], [68, 'walls', 'cielo'], [72, 'floors', 'mar']
  ];
  function unlocked(stars, everything) {
    if (stars === undefined) stars = totalStars();
    var u = { walls: START.walls.slice(), floors: START.floors.slice(), lights: START.lights.slice(), extras: [] };
    Levels.CHAPTERS.forEach(function (c) {
      if (everything || chapterOpen(c.n)) {
        if (u.walls.indexOf(c.wall) < 0) u.walls.push(c.wall);
        if (u.floors.indexOf(c.floor) < 0) u.floors.push(c.floor);
      }
      if (everything || chapterSeal(c.n)) u.extras.push(c.gift);
    });
    SCHEDULE.forEach(function (s) { if ((everything || stars >= s[0]) && u[s[1]].indexOf(s[2]) < 0) u[s[1]].push(s[2]); });
    return u;
  }

  /* Novedades: cosas que se abren al avanzar y que el juego tiene que contar una vez (y festejar).
   * 'ch2'..'ch5' capítulo abierto · 'free' Taller libre · 'seal1'..'seal5' adorno de capítulo · 'fin' último kit. */
  function milestones() {
    var out = [];
    Levels.CHAPTERS.forEach(function (c) {
      if (c.n > 1 && chapterOpen(c.n)) out.push('ch' + c.n);
      if (chapterSeal(c.n)) out.push('seal' + c.n);
    });
    if (freeOpen()) out.push('free');
    if (finished()) out.push('fin');
    return out;
  }
  function pendingNews() {
    var seen = data.announced || [];
    return milestones().filter(function (k) { return seen.indexOf(k) < 0; });
  }
  function announce(keys) {
    if (!data.announced) data.announced = [];
    (keys || []).forEach(function (k) { if (data.announced.indexOf(k) < 0) data.announced.push(k); });
    save();
  }

  /* A dónde lleva «Seguir jugando»: el último kit si le falta algo; si ya está completo (3 estrellas),
   * el primer kit abierto sin armar que venga después (o, si no hay, el abierto con menos estrellas). */
  function nextTarget() {
    var list = Levels.LEVELS, last = null, i;
    for (i = 0; i < list.length; i++) if (list[i].id === data.lastLevel) last = list[i];
    if (last && levelOpen(last) && starsOf(last.id) < 3) return last;
    var from = last ? last.n : 0, best = null, bestKey = 1e9;
    for (i = 0; i < list.length; i++) {
      var l = list[(from + i) % list.length];
      if (!levelOpen(l)) continue;
      var key = starsOf(l.id) * 100 + i;        // primero los de menos estrellas; a igualdad, el que sigue
      if (key < bestKey) { bestKey = key; best = l; }
    }
    return best && starsOf(best.id) < 3 ? best : (last && levelOpen(last) ? last : best);
  }
  function unlockAt(kind, id) {
    for (var i = 0; i < SCHEDULE.length; i++) if (SCHEDULE[i][1] === kind && SCHEDULE[i][2] === id) return SCHEDULE[i][0];
    return null;
  }
  function newUnlocks(before, after) { return SCHEDULE.filter(function (s) { return s[0] > before && s[0] <= after; }); }
  function nextUnlock(stars) { for (var i = 0; i < SCHEDULE.length; i++) if (SCHEDULE[i][0] > stars) return SCHEDULE[i]; return null; }

  function tipSeen(id) { return data.seenTips.indexOf(id) >= 0; }
  function markTip(id) { if (!tipSeen(id)) { data.seenTips.push(id); save(); } }

  window.CDLStore = {
    load: load, save: save, wipe: wipe, rec: rec, starsOf: starsOf, totalStars: totalStars,
    chapterLevels: chapterLevels, chapterBuilt: chapterBuilt, chapterStars: chapterStars, chapterOpen: chapterOpen,
    chapterSeal: chapterSeal, levelOpen: levelOpen, freeOpen: freeOpen, finished: finished,
    unlocked: unlocked, unlockAt: unlockAt, newUnlocks: newUnlocks, nextUnlock: nextUnlock,
    milestones: milestones, pendingNews: pendingNews, announce: announce, nextTarget: nextTarget,
    tipSeen: tipSeen, markTip: markTip,
    get data() { return data; },
    onFail: function (fn) { failHandler = fn; }
  };
})();

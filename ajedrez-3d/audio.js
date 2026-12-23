/* Sonido: todo sintetizado con Web Audio, sin archivos.
   window.Sound = { unlock(), sfx(name), music(armyId | null), set({ sfx, music }) } */
(function (root) {
  'use strict';
  var ctx = null, out, sfxBus, musBus, noiseBuf, on = { sfx: true, music: true }, theme = null, timer = null, next = 0, step = 0, mel = 0;

  function unlock() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ctx = new AC(); } catch (e) { return; }
      out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
      sfxBus = ctx.createGain(); musBus = ctx.createGain(); sfxBus.gain.value = 0.55; musBus.gain.value = 0.16;
      sfxBus.connect(out); musBus.connect(out);
      // Eco corto para la música
      var d = ctx.createDelay(1), f = ctx.createGain(); d.delayTime.value = 0.31; f.gain.value = 0.32; musBus.connect(d); d.connect(f); f.connect(d); f.connect(out);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var a = noiseBuf.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
    play();
  }
  function env(bus, t, a, peak, dec) { var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(bus); return g; }
  function tone(bus, t, f, dec, peak, type, f2, a) { var o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dec); o.connect(env(bus, t, a || 0.004, peak, dec)); o.start(t); o.stop(t + dec + 0.1 + (a || 0)); }
  function hiss(bus, t, dec, peak, type, f, f2, q) { var s = ctx.createBufferSource(), l = ctx.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; l.type = type; l.Q.value = q || 0.8; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + dec); s.connect(l); l.connect(env(bus, t, 0.004, peak, dec)); s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.1); }

  var FX = {
    pick: function (t) { tone(sfxBus, t, 520, 0.07, 0.16, 'triangle', 700); },
    paso: function (t) { hiss(sfxBus, t, 0.07, 0.35, 'lowpass', 420); tone(sfxBus, t, 95, 0.09, 0.4, 'sine', 55); },
    casco: function (t) { [0, 0.09, 0.24, 0.33].forEach(function (d) { tone(sfxBus, t + d, 190, 0.05, 0.4, 'triangle', 90); hiss(sfxBus, t + d, 0.03, 0.25, 'bandpass', 1100); }); },
    apoyo: function (t) { tone(sfxBus, t, 210, 0.1, 0.5, 'triangle', 90); hiss(sfxBus, t, 0.05, 0.35, 'lowpass', 1300); },
    golpe: function (t) { [1870, 2790, 4130, 5400].forEach(function (f, i) { tone(sfxBus, t, f * (0.97 + Math.random() * 0.06), 0.42 - i * 0.07, 0.13, i % 2 ? 'square' : 'triangle'); }); hiss(sfxBus, t, 0.12, 0.6, 'highpass', 2500); tone(sfxBus, t, 130, 0.16, 0.6, 'sine', 50); },
    flecha: function (t) { tone(sfxBus, t, 330, 0.09, 0.35, 'sawtooth', 120); hiss(sfxBus, t + 0.02, 0.3, 0.4, 'bandpass', 2600, 700, 3); },
    disparo: function (t) { hiss(sfxBus, t, 0.45, 1.2, 'lowpass', 5200, 220); tone(sfxBus, t, 150, 0.25, 0.9, 'sine', 38); },
    lanza: function (t) { hiss(sfxBus, t, 0.35, 0.5, 'bandpass', 380, 900, 1.5); tone(sfxBus, t, 85, 0.2, 0.5, 'sine', 45); },
    roca: function (t) { hiss(sfxBus, t, 0.6, 1.1, 'lowpass', 900, 90); tone(sfxBus, t, 75, 0.45, 1, 'sine', 28); },
    luz: function (t) { [523, 784, 1047, 1568].forEach(function (f, i) { tone(sfxBus, t + i * 0.05, f, 0.7, 0.13, 'sine', 0, 0.02); }); hiss(sfxBus, t, 0.5, 0.12, 'highpass', 4000); },
    caida: function (t) { tone(sfxBus, t, 120, 0.18, 0.6, 'sine', 45); hiss(sfxBus, t, 0.16, 0.4, 'lowpass', 700); hiss(sfxBus, t + 0.12, 0.1, 0.2, 'lowpass', 500); },
    jaque: function (t) { [[0, 294], [0.17, 440]].forEach(function (n) { ['sawtooth', 'square'].forEach(function (w, i) { tone(sfxBus, t + n[0], n[1] * (1 + i * 0.004), 0.38, 0.1, w, 0, 0.03); }); }); },
    victoria: function (t) { [[0, 392], [0.16, 392], [0.32, 392], [0.48, 523], [0.8, 466], [0.96, 523], [1.12, 659]].forEach(function (n, i) { [1, 1.5, 2].forEach(function (m) { tone(sfxBus, t + n[0], n[1] * m, i === 6 ? 1.3 : 0.24, 0.09, 'sawtooth', 0, 0.02); }); }); [0, 0.48, 1.12].forEach(function (d) { tone(sfxBus, t + d, 110, 0.4, 0.7, 'sine', 45); }); },
    derrota: function (t) { [[0, 220], [0.4, 196], [0.8, 175], [1.25, 147]].forEach(function (n) { tone(sfxBus, t + n[0], n[1], 0.6, 0.2, 'triangle', 0, 0.04); tone(sfxBus, t + n[0], n[1] / 2, 0.6, 0.2, 'sine', 0, 0.04); }); },
    tajo: function (t) { hiss(sfxBus, t, 0.16, 0.45, 'bandpass', 900, 2600, 1.4); },
    herida: function (t) { hiss(sfxBus, t, 0.12, 0.8, 'lowpass', 1500, 200); tone(sfxBus, t, 140, 0.12, 0.6, 'sine', 50); var f = 150 + Math.random() * 60; [1, 2.7, 4.1].forEach(function (m, i) { tone(sfxBus, t + 0.05, f * m, 0.3, 0.13 / (i + 1), 'sawtooth', f * m * 0.55, 0.03); }); },
    escudo: function (t) { hiss(sfxBus, t, 0.09, 0.8, 'bandpass', 700, 300, 1); tone(sfxBus, t, 230, 0.14, 0.6, 'triangle', 110); },
    tictac: function (t) { tone(sfxBus, t, 1300, 0.03, 0.2, 'square'); }
  };

  // Música generativa: escala, timbre y patrón de percusión propios de cada tierra.
  var SONGS = {
    roma: { root: 147, sc: [0, 2, 3, 5, 7, 9, 10], bpm: 84, wave: 'triangle', drum: 'x...x.x.', dens: 0.5, dec: 1 },
    japon: { root: 220, sc: [0, 1, 5, 7, 8], bpm: 62, wave: 'triangle', drum: 'x.......', dens: 0.38, dec: 1.5 },
    egipto: { root: 165, sc: [0, 1, 4, 5, 7, 8, 11], bpm: 92, wave: 'sine', drum: 'x..x.kx.', dens: 0.55, dec: 0.6 },
    vikingos: { root: 110, sc: [0, 2, 3, 5, 7, 10], bpm: 72, wave: 'sawtooth', drum: 'x..xx...', dens: 0.36, dec: 1.2 },
    inglaterra: { root: 196, sc: [0, 2, 4, 5, 7, 9, 10], bpm: 96, wave: 'triangle', drum: 'x..k..x.', dens: 0.6, dec: 0.7 },
    mongolia: { root: 131, sc: [0, 2, 4, 7, 9], bpm: 104, wave: 'sawtooth', drum: 'x.xkx.xk', dens: 0.4, dec: 0.8 },
    aztecas: { root: 247, sc: [0, 3, 5, 7, 10], bpm: 88, wave: 'sine', drum: 'x.kxx.k.', dens: 0.42, dec: 0.9 },
    argentina: { root: 165, sc: [0, 2, 3, 5, 7, 8, 11], bpm: 100, wave: 'triangle', drum: 'x.kx.k', dens: 0.62, dec: 0.55 },
    sala: { root: 147, sc: [0, 2, 3, 7, 8], bpm: 60, wave: 'sine', drum: 'x.......', dens: 0.35, dec: 1.8 }
  };
  function schedule() {
    if (!ctx || !theme) return;
    var S = SONGS[theme] || SONGS.sala, len = 30 / S.bpm;
    if (next < ctx.currentTime - 1) next = ctx.currentTime + 0.05; // la pestaña estuvo dormida
    while (next < ctx.currentTime + 0.4) {
      var b = S.drum[step % S.drum.length];
      if (b === 'x') { tone(musBus, next, 105, 0.3, 0.75, 'sine', 46); hiss(musBus, next, 0.05, 0.18, 'lowpass', 900); }
      else if (b === 'k') hiss(musBus, next, 0.05, 0.28, 'bandpass', 2100);
      if (step % (S.drum.length * 2) === 0) { tone(musBus, next, S.root / 2, len * S.drum.length * 1.6, 0.26, 'triangle', 0, 0.4); tone(musBus, next, S.root * 0.75, len * S.drum.length * 1.6, 0.13, 'triangle', 0, 0.6); }
      if (step % 32 < 24 && Math.random() < S.dens) { // frases con respiro
        mel += Math.round((Math.random() - 0.5) * 4 - mel * 0.12); mel = Math.max(-3, Math.min(9, mel));
        var n = S.sc.length, o = Math.floor(mel / n), f = S.root * 2 * Math.pow(2, o + S.sc[((mel % n) + n) % n] / 12);
        tone(musBus, next, f, S.dec, S.wave === 'sawtooth' ? 0.13 : 0.34, S.wave, 0, S.wave === 'sawtooth' ? 0.05 : 0.004); tone(musBus, next, f * 2.003, S.dec * 0.4, 0.06, 'sine');
      }
      next += len; step++;
    }
  }
  function play() {
    var run = ctx && theme && on.music && !document.hidden;
    if (run && !timer) { next = ctx.currentTime + 0.1; timer = setInterval(schedule, 120); }
    else if (!run && timer) { clearInterval(timer); timer = null; }
  }
  document.addEventListener('visibilitychange', play);

  root.Sound = {
    unlock: unlock,
    sfx: function (n, delay) { if (ctx && on.sfx && FX[n]) FX[n](ctx.currentTime + 0.005 + (delay || 0)); },
    music: function (id) { if (id !== theme) { theme = id; step = 0; mel = 0; } play(); },
    set: function (o) { on.sfx = o.sfx; on.music = o.music; play(); }
  };
})(window);

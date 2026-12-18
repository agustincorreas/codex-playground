/* Cajitas de Luz — sonido sintetizado con WebAudio (sin archivos).
 * El contexto de audio se crea recién con el primer toque (unlock), y todo va
 * envuelto en try/catch: si el navegador no deja, el juego sigue mudo.
 */
(function () {
  'use strict';
  var ctx = null, master = null, noiseBuf = null;
  var enabled = true, musicOn = false, musicTimer = null, musicStep = 0, musicGain = null;
  var PENTA = [0, 2, 4, 7, 9];                      // escala pentatónica mayor (semitonos)

  function unlock() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
        var len = Math.floor(ctx.sampleRate * 0.4);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var ch = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (musicOn && !musicTimer) startMusic();
    } catch (e) { ctx = null; }
  }
  function ready() { return enabled && ctx && ctx.state === 'running'; }
  function freqOf(step) {                           // paso de la pentatónica -> Hz (do5 = 523 Hz)
    var oct = Math.floor(step / 5), deg = ((step % 5) + 5) % 5;
    return 523.25 * Math.pow(2, (PENTA[deg] + 12 * oct) / 12);
  }
  function tone(freq, dur, type, vol, when, dest) {
    try {
      var t = ctx.currentTime + (when || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest || master);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* sin sonido */ }
  }
  function noise(dur, filterType, freq, q, vol, when, sweepTo) {
    try {
      var t = ctx.currentTime + (when || 0), src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = noiseBuf;
      f.type = filterType; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 1;
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t); src.stop(t + dur + 0.02);
    } catch (e) { /* sin sonido */ }
  }

  var S = {
    unlock: unlock,
    setEnabled: function (v) { enabled = !!v; if (!enabled) stopMusic(); else if (musicOn) startMusic(); },
    isEnabled: function () { return enabled; },
    // clic de madera al encastrar: ruido filtrado + golpe corto
    click: function () { if (!ready()) return; noise(0.05, 'bandpass', 1900, 2.5, 0.5); tone(190, 0.09, 'triangle', 0.4); tone(95, 0.12, 'sine', 0.3); },
    paper: function () { if (!ready()) return; noise(0.12, 'highpass', 2600, 0.7, 0.13, 0, 5200); },
    crac: function () { if (!ready()) return; noise(0.035, 'bandpass', 3200, 3, 0.4); noise(0.05, 'bandpass', 900, 2, 0.3, 0.02); },
    snip: function () { if (!ready()) return; noise(0.03, 'highpass', 5200, 1, 0.3); noise(0.035, 'highpass', 4200, 1, 0.3, 0.07); tone(1500, 0.03, 'square', 0.04, 0.07); },
    note: function (i) { if (!ready()) return; tone(freqOf(i % 15), 0.22, 'triangle', 0.17); },
    chip: function () { if (!ready()) return; tone(freqOf(7), 0.14, 'sine', 0.2); tone(freqOf(9), 0.22, 'sine', 0.2, 0.08); },
    error: function () { if (!ready()) return; tone(150, 0.13, 'triangle', 0.25); tone(118, 0.16, 'triangle', 0.2, 0.06); },
    tap: function () { if (!ready()) return; tone(660, 0.05, 'sine', 0.08); },
    switchOn: function () { if (!ready()) return; noise(0.03, 'bandpass', 2400, 4, 0.6); tone(240, 0.06, 'square', 0.1); },
    ledOn: function (i) { if (!ready()) return; tone(freqOf(2 + i), 0.9, 'sine', 0.22); tone(freqOf(2 + i) * 2, 0.5, 'sine', 0.07); noise(0.05, 'highpass', 6000, 1, 0.05); },
    arpeggio: function () { if (!ready()) return; [0, 2, 4, 5, 7, 9, 10].forEach(function (s, k) { tone(freqOf(s), 0.7, 'triangle', 0.15, k * 0.085); }); },
    star: function (n) { if (!ready()) return; tone(freqOf(4 + n * 2), 0.5, 'triangle', 0.22); tone(freqOf(6 + n * 2), 0.7, 'sine', 0.16, 0.09); },
    open: function () { if (!ready()) return; noise(0.25, 'lowpass', 900, 0.8, 0.25, 0, 300); tone(130, 0.18, 'triangle', 0.2, 0.16); },
    setMusic: function (v) { musicOn = !!v; if (musicOn) startMusic(); else stopMusic(); },
    // pestaña escondida o teléfono bloqueado: se duerme el audio (y con él la cajita de música)
    sleep: function () { stopMusic(); try { if (ctx && ctx.state === 'running') ctx.suspend(); } catch (e) { /* nada */ } },
    wake: function () { try { if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) { /* nada */ } if (musicOn) startMusic(); }
  };

  /* Cajita de música muy bajita: una melodía pentatónica lenta que se repite. */
  var TUNE = [4, -1, 7, 9, 7, -1, 5, 4, 2, -1, 4, 5, 7, -1, 4, -1, 2, -1, 5, 7, 5, -1, 4, 2, 0, -1, 2, 4, 2, -1, 0, -1];
  function startMusic() {
    if (!ctx || musicTimer || !enabled || !musicOn) return;
    try {
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.35;
      musicGain.connect(master);
    } catch (e) { return; }
    musicTimer = window.setInterval(function () {
      if (!ready()) return;
      var n = TUNE[musicStep % TUNE.length];
      musicStep++;
      if (n < 0) return;
      tone(freqOf(n + 5), 1.4, 'sine', 0.13, 0, musicGain);
      tone(freqOf(n + 5) * 3, 0.25, 'sine', 0.025, 0, musicGain);
      if (musicStep % 8 === 1) tone(freqOf(n - 5), 2.2, 'sine', 0.07, 0, musicGain);
    }, 420);
  }
  function stopMusic() {
    if (musicTimer) { window.clearInterval(musicTimer); musicTimer = null; }
  }

  window.CDLAudio = S;
})();

"""Música original sintetizada para el corto: piano grave desafinado, coro de voces sin palabras, una voz de niña que tararea,
metal frotado, respiración y un reloj que se desacomoda. Silencio en los cortes a negro y un único golpe (54,9 s).
uso: python3 -I score.py <salida.wav>"""
import sys, numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 63.0; N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(31)
HIT, CUT, END = 54.9, 58.6, 62.6
def env(points): xs, ys = zip(*points); return np.interp(t, xs, ys)
def sos(kind, f, order=2): return signal.butter(order, f, kind, fs=SR, output='sos')
def filt(x, kind, f, order=2): return signal.sosfilt(sos(kind, f, order), x)
L = np.zeros(N); R = np.zeros(N); send = np.zeros(N)
def place(x, at, g=1.0, pan=.5, rv=.5):
    i = int(at * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; L[i:i + len(x)] += g * x * (1 - pan) * 1.4; R[i:i + len(x)] += g * x * pan * 1.4; send[i:i + len(x)] += g * x * rv
def hz(m): return 440 * 2 ** ((m - 69) / 12)

# piano: parciales inarmónicos, tres cuerdas desafinadas
def piano(m, d=6.0, vel=1.0, detune=9):
    n = int(d * SR); x = np.arange(n) / SR; out = np.zeros(n); f0 = hz(m)
    for c in (-detune, 0, detune * .6):
        f = f0 * 2 ** (c / 1200)
        for k in range(1, 14):
            fk = f * k * np.sqrt(1 + .0007 * k * k)
            if fk > 9000: break
            out += np.sin(2 * np.pi * fk * x + rng.random() * 6) * np.exp(-x * (.45 + .28 * k)) / k ** 1.15
    hammer = filt(rng.standard_normal(n), 'low', 1800) * np.exp(-x * 60) * .5
    return (out / 3 + hammer) * np.minimum(1, x * 900) * vel
def rev_swell(notes, d=3.0):
    n = int(d * SR); buf = np.zeros(n)
    for m in notes: buf += piano(m, d, .6)[:n]
    return buf[::-1] * np.linspace(0, 1, n) ** 1.5
# acto 1: notas sueltas, graves, con una segunda menor que roza
for at, m, v in [(4.6, 33, .8), (7.4, 45, .5), (7.45, 46, .35), (10.4, 32, .8), (12.6, 57, .4), (12.66, 58, .3),
                 (19.4, 33, .9), (22.6, 44, .5), (24.8, 36, .7), (29.3, 32, .8), (30.6, 63, .3), (30.66, 64, .25),
                 (34.6, 33, .9), (37.4, 39, .7), (40.2, 31, .8), (42.8, 68, .3), (42.84, 69, .25), (45.4, 33, .9),
                 (47.6, 32, .9), (49.4, 31, .9), (50.9, 30, 1), (52.2, 29, 1), (53.3, 28, 1), (54.1, 27, 1)]:
    place(piano(m, 7, v), at, .22, .35 + .3 * rng.random(), .8)
for end, notes in [(17.3, [45, 46, 52, 57]), (32.1, [44, 45, 51, 58]), (HIT, [33, 34, 40, 45, 46, 51, 57, 58])]:
    sw = rev_swell(notes, 3.2); place(sw, end - 3.2, .3 if end < HIT else .5, .5, .6)
# golpe: racimo de piano con los antebrazos + caja
cl = sum(piano(m, 8, .8) for m in range(24, 44)) / 6
boom = np.sin(2 * np.pi * (30 * np.arange(int(4 * SR)) / SR + 6 * (1 - np.exp(-np.arange(int(4 * SR)) / SR * 8)))) * np.exp(-np.arange(int(4 * SR)) / SR * 1.8)
place(cl, HIT, .9, .5, .9); place(boom, HIT, .7, .5, .2)

# voz: diente de sierra con vibrato por formantes
def voice(freq, formants, breath=.05):
    ph = np.cumsum(freq) / SR; n = len(freq)
    src_ = 2 * (ph % 1) - 1 + breath * rng.standard_normal(n)
    out = np.zeros(n)
    for fc, bw, g in formants: out += signal.sosfilt(signal.butter(1, [max(fc - bw, 60), fc + bw], 'band', fs=SR, output='sos'), src_) * g
    return out
AH = [(650, 80, 1), (1080, 90, .5), (2650, 120, .25)]; OO = [(320, 60, 1), (800, 80, .3), (2400, 120, .08)]; MM = [(280, 50, 1), (1100, 90, .07)]
# coro que baja medio tono muy despacio
ch_env = env([(0, 0), (13, 0), (19, .5), (30, .7), (32.1, .9), (32.12, 0), (33.8, 0), (36, .6), (50, .9), (HIT, 1.2), (HIT + .05, .5),
              (CUT, .5), (CUT + .02, 0), (63, 0)])
ch_env *= 1 - ((t >= 17.3) & (t < 18.8)) * 1.0
gl = env([(0, 1), (19, 1), (32.1, .965), (34, 1), (HIT, .92), (HIT + .01, 1), (63, 1)])
for k, (m, vow, pan) in enumerate([(45, OO, .2), (52, OO, .8), (57, AH, .35), (58, AH, .65), (63, AH, .5), (69, OO, .3), (70, AH, .7)]):
    f = hz(m) * gl * (1 + .006 * np.sin(2 * np.pi * (4.6 + .31 * k) * t + k) + .003 * np.sin(2 * np.pi * .13 * t + k * 2))
    v = voice(f, vow) * (.6 + .4 * np.sin(2 * np.pi * (.07 + .013 * k) * t + k) ** 2) * ch_env
    L += v * .03 * (1 - pan) * 1.4; R += v * .03 * pan * 1.4; send += v * .035
# niña que tararea (melodía propia), cada vez más lenta y más grave
def hum(notes, step, bend=1.0):
    n = int((len(notes) * step + 1.5) * SR); f = np.zeros(n); a = np.zeros(n)
    for k, m in enumerate(notes):
        i = int(k * step * SR); j = int((k + 1) * step * SR)
        if m: f[i:j] = hz(m); a[i:j - int(.06 * SR)] = 1
    for i in range(1, n):
        if f[i] == 0: f[i] = f[i - 1]
    f[f == 0] = hz(next(m for m in notes if m))
    sm_ = np.exp(-np.arange(int(.12 * SR)) / (.03 * SR)); sm_ /= sm_.sum()
    f = np.convolve(f, sm_)[:n]; a = np.convolve(a, np.hanning(int(.12 * SR)) / np.hanning(int(.12 * SR)).sum(), 'same')
    x = np.arange(n) / SR
    f = f * bend * (1 + .012 * np.sin(2 * np.pi * 5.3 * x) * np.minimum(1, x) - .01)
    return voice(f, MM, .09) * a
TUNE = [76, 76, 79, 76, 72, 0, 74, 76, 74, 71, 69, 0, 76, 76, 79, 81, 79, 0, 76, 74, 75, 0]
place(hum(TUNE, .52), 1.2, .11, .62, .9)
place(hum(TUNE[:12], .62, .97), 21.0, .07, .2, 1.2)
place(hum(TUNE[12:], .66, .94), 38.6, .07, .8, 1.2)
place(hum(TUNE[:11], .8, .5), 45.3, .12, .5, 1.0)          # una octava abajo: ya no es una niña
place(hum(TUNE[:6], .56, 1.0)[:int(2.95 * SR)], 59.65, .13, .5, .9)

# metal frotado
def bowed(d, base):
    n = int(d * SR); x = np.arange(n) / SR; out = np.zeros(n)
    for r_ in (1, 1.47, 2.09, 2.56, 3.39, 4.08):
        f = base * r_ * (1 + .01 * np.sin(2 * np.pi * rng.uniform(.3, 1.4) * x + rng.random() * 6))
        out += np.sin(2 * np.pi * np.cumsum(f) / SR) * rng.uniform(.4, 1) * (.6 + .4 * np.sin(2 * np.pi * rng.uniform(3, 9) * x) ** 2)
    return out / 6 * np.sin(np.pi * x / d) ** 1.5
for at, d, base, pan in [(9.6, 4.2, 410, .8), (14.0, 3.3, 620, .2), (23.5, 4.5, 530, .7), (27.0, 3.0, 880, .3), (36.4, 4.0, 470, .25), (41.3, 4.2, 700, .75), (48.5, 6.4, 560, .5)]:
    place(bowed(d, base), at, .09, pan, 1.0)

# respiración cerca del micrófono
def breath(d, up):
    n = int(d * SR); x = np.arange(n) / SR; nz = rng.standard_normal(n)
    fc = (900 + 900 * x / d) if up else (1500 - 700 * x / d)
    out = np.zeros(n); blk = 1024
    for i in range(0, n, blk):
        c = fc[i]; out[i:i + blk] = signal.sosfilt(sos('band', [c * .6, c * 1.6]), nz[i:i + blk])
    return out * np.sin(np.pi * x / d) ** 1.3
at = 17.4
while at < 58.4:
    blackout = (17.3 <= at < 18.8) or (32.1 <= at < 33.8)
    rate = np.interp(at, [17, 34, 47, HIT, 58.6], [1.5, 1.4, 1.1, .55, .8])
    g = (.16 if blackout else np.interp(at, [19, 47, HIT], [.035, .07, .12]))
    place(breath(rate * .45, True), at, g, .5, .15); place(breath(rate * .5, False), at + rate * .5, g * .8, .5, .15)
    at += rate * 1.08
# reloj que se desacomoda
at = 0.5; k = 0
while at < 17.2:
    n = int(.03 * SR); tick = filt(rng.standard_normal(n), 'band', [1800 if k % 2 else 2400, 5200]) * np.exp(-np.arange(n) / SR * 220)
    place(tick, at, .07, .7, .25); k += 1
    at += 1.0 if at < 9 else 1.0 + rng.normal(0, .12) + (at - 9) * .05
# aire grave y viento
air = filt(rng.standard_normal(N), 'low', 90, 4) * env([(0, .5), (13, .8), (17.3, 1), (17.32, .3), (18.8, .3), (18.82, 1), (32.1, 1), (32.12, .3), (33.8, .3), (33.82, 1), (CUT, 1.3), (CUT + .02, .5), (END, .5), (END + .01, 0), (63, 0)])
L += air * .5; R += filt(rng.standard_normal(N), 'low', 90, 4) * .5 * (air != 0)
w = filt(rng.standard_normal(N), 'band', [300, 1100]) * (.4 + .6 * np.sin(2 * np.pi * .06 * t) ** 2) * env([(0, .7), (17.3, .5), (CUT, .4), (CUT + .02, 0), (63, 0)])
L += w * .03; R += np.roll(w, 4000) * .03
# la película se quema: crepitar
cr = (rng.random(N) < env([(0, 0), (56.0, 0), (58.5, .012), (CUT, .02), (CUT + .01, 0), (63, 0)])) * rng.uniform(-1, 1, N)
cr = filt(cr, 'high', 1200) + filt(rng.standard_normal(N), 'band', [2500, 9000]) * env([(0, 0), (56.0, 0), (CUT, .12), (CUT + .01, 0), (63, 0)])
L += cr * .5; R += np.roll(cr, 300) * .5

n = int(4.2 * SR); x = np.arange(n) / SR
for buf, seed in ((L, 1), (R, 2)):
    ir = filt(np.random.default_rng(seed).standard_normal(n), 'low', 3800) * np.exp(-x * 1.4)
    buf += signal.fftconvolve(send, ir)[:N] * .03
mix = np.stack([L, R], 1); mix[int(END * SR):] = 0
mix = np.tanh(mix / np.abs(mix).max() * 1.7) * .89
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))

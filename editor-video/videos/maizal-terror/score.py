"""Banda sonora de terror sintetizada (original): drone, cluster de cuerdas, latidos, caja de música, golpes y subidas.
uso: python3 -I score.py <salida.wav>"""
import sys, numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 63.0; N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(13)
HITS = [(18.8, .4), (33.8, .45), (54.9, 1.25), (58.6, 1.0)]
BLACK = [(17.3, 18.8), (32.1, 33.8)]
CUT = 58.6

def env(points):
    xs, ys = zip(*points); return np.interp(t, xs, ys)
def filt(x, kind, f, order=2):
    return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output='sos'), x)
def saw(freq, ph=0.0):
    p = np.cumsum(np.broadcast_to(freq, t.shape)) / SR + ph
    return 2 * (p % 1) - 1
def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i]; buf[i:i + len(x)] += g * x

L = np.zeros(N); R = np.zeros(N); send = np.zeros(N)

# drone grave con batido
dr = sum(saw(f, rng.random()) for f in (36.71, 36.82, 73.42, 73.7, 77.78 * 0.5, 110.0)) / 6
dr = filt(dr, 'low', 170, 4) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t))
dr_env = env([(0, 0), (4, .7), (13.7, .9), (17.3, 1), (17.32, .25), (18.8, .25), (18.82, 1), (32.1, 1), (32.12, .25),
              (33.8, .25), (33.82, 1), (54.9, 1.2), (58.6, 1.2), (58.62, .5), (62, .5), (63, 0)])
dr *= dr_env; L += dr * .55; R += dr * .55

# cluster de cuerdas con trémolo; sube de tono antes de cada golpe
gl = env([(0, 1), (15.8, 1), (17.3, 1.12), (17.31, 1), (30.4, 1), (32.1, 1.15), (32.11, 1), (47.5, 1), (54.9, 1.5),
          (54.91, 1), (56.5, 1), (58.6, 1.35), (58.61, 1), (63, 1)])
st_env = env([(0, 0), (7, 0), (13.7, .22), (13.9, .3), (16, .3), (17.3, .75), (17.31, 0), (18.8, 0), (18.82, .35),
              (30, .42), (32.1, .85), (32.11, 0), (33.8, 0), (33.82, .38), (46, .5), (54.9, 1.1), (54.92, .45),
              (56, .4), (58.6, .95), (58.61, 0), (63, 0)])
for k, f in enumerate([440, 466.2, 493.9, 523.3, 554.4, 622.3, 659.3, 698.5]):
    v = saw(f * gl * (1 + 0.004 * np.sin(2 * np.pi * (4.5 + k * .37) * t + k)), rng.random())
    v = filt(v, 'band', [350, 3200]) * (0.55 + 0.45 * np.sin(2 * np.pi * (10.5 + k * .6) * t + k) ** 2)
    pan = k / 7
    L += v * st_env * .075 * (1 - pan * .7); R += v * st_env * .075 * (.3 + pan * .7); send += v * st_env * .05

# viento
w = filt(rng.standard_normal(N), 'band', [250, 900]) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t + 1) ** 2)
w2 = filt(rng.standard_normal(N), 'band', [500, 1600]) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t) ** 2)
we = env([(0, .5), (13, 1), (58.6, .8), (63, .5)])
L += w * we * .05 + w2 * we * .02; R += w2 * we * .05 + w * we * .02

# chirrido del molino
def creak(d=0.55, f0=900):
    n = int(d * SR); x = np.arange(n) / SR
    f = f0 * (1 + .45 * np.sin(np.pi * x / d) ** 2 + .03 * np.sin(2 * np.pi * 31 * x))
    p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + .5 * np.sin(2.01 * p) + .3 * np.sin(3.02 * p)) * np.sin(np.pi * x / d) ** 2
for at, f0 in [(3.4, 900), (6.3, 760), (9.9, 980), (12.0, 820), (23.5, 880), (41.2, 800)]:
    c = creak(.5 + rng.random() * .3, f0); place(L, c, at, .035); place(R, c, at, .06); place(send, c, at, .08)

# latidos
def thump(f=58, d=.28):
    n = int(d * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (f * x + 30 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 16)
def beats(a, b, bpm0, bpm1, g):
    at = a
    while at < b:
        place(L, thump(), at, g); place(R, thump(), at, g)
        place(L, thump(50, .3), at + .2, g * .75); place(R, thump(50, .3), at + .2, g * .75)
        at += 60 / np.interp(at, [a, b], [bpm0, bpm1])
beats(8.0, 13.7, 52, 60, .35); beats(17.35, 18.7, 96, 96, 1.0); beats(19.3, 32.0, 66, 84, .5)
beats(32.15, 33.7, 104, 104, 1.0); beats(34.3, 54.8, 76, 150, .6); beats(55.6, 58.5, 120, 160, .55)

# caja de música desafinada
NOTE = {'D5': 587.33, 'F5': 698.46, 'A5': 880.0, 'G#5': 830.61, 'Bb5': 932.33, 'E5': 659.26, 'C#5': 554.37, 'D6': 1174.66, 'A4': 440.0}
def box(f, d=2.2):
    n = int(d * SR); x = np.arange(n) / SR
    wow = 1 + .006 * np.sin(2 * np.pi * 1.7 * x + rng.random() * 6)
    p = 2 * np.pi * np.cumsum(f * wow) / SR
    return (np.sin(p) + .45 * np.sin(2 * p) * np.exp(-x * 4) + .25 * np.sin(5.4 * p) * np.exp(-x * 12)) * np.exp(-x * 2.6) * np.minimum(1, x * 400)
def melody(at, seq, step, g):
    for k, nname in enumerate(seq):
        if nname: 
            b = box(NOTE[nname] * (1 + rng.normal(0, .003))); p = .3 + .4 * rng.random()
            place(L, b, at + k * step, g * (1 - p)); place(R, b, at + k * step, g * p); place(send, b, at + k * step, g * .9)
melody(1.0, ['D5', 'F5', 'A5', 'G#5', 'D5', 'F5', 'Bb5', 'A5', 'D5', 'E5', 'F5', 'C#5', 'D5', None, 'A4', None, 'G#5', None, 'D5'], .66, .11)
melody(20.0, ['A5', None, 'G#5', None, None, 'D5', None, None, 'Bb5', None, 'A5', None, None, 'C#5'], .8, .06)
melody(36.0, ['D6', None, 'G#5', None, 'A5', None, None, 'F5', None, 'E5', None, 'C#5'], .8, .06)
melody(61.9, ['D5', 'F5'], .66, .13)

# subidas (ruido invertido) antes de cada golpe / corte
def riser(d):
    n = int(d * SR); x = np.arange(n) / SR
    nz = rng.standard_normal(n); out = np.zeros(n); blk = 2048
    for i in range(0, n, blk):
        fc = 300 * (40 ** (i / n)); seg = nz[i:i + blk]
        out[i:i + blk] = signal.sosfilt(signal.butter(2, [fc * .7, min(fc * 1.5, 20000)], 'band', fs=SR, output='sos'), seg)
    return out * (x / d) ** 3
for end, d, g in [(17.3, 2.2, .3), (32.1, 2.4, .3), (54.9, 4.5, .4), (58.6, 2.0, .35)]:
    r = riser(d); place(L, r, end - d, g); place(R, r[::1] * .9, end - d, g); place(send, r, end - d, g * .4)

# golpes
def hit(g):
    d = 3.2; n = int(d * SR); x = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (34 * x + 50 * (1 - np.exp(-x * 9)) / 9)) * np.exp(-x * 2.2)
    cl = np.zeros(n)
    for f in rng.uniform(180, 1400, 14):
        cl += signal.sawtooth(2 * np.pi * np.cumsum(f * (1 - .08 * x / d)) / SR + rng.random() * 6)
    cl = filt(cl / 14, 'band', [150, 4000]) * np.exp(-x * 1.6) * np.minimum(1, x * 300)
    nz = filt(rng.standard_normal(n), 'low', 5000) * np.exp(-x * 9)
    return boom * 1.0 + cl * .8 + nz * .6
def screech(d=1.3):
    n = int(d * SR); x = np.arange(n) / SR
    out = np.zeros(n)
    for f0 in (1450, 1530, 1710, 2180):
        f = f0 * (1 + .5 * x / d + .02 * np.sin(2 * np.pi * 37 * x))
        out += signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    return filt(out / 4, 'band', [900, 7000]) * np.minimum(1, x * 60) * np.exp(-x * 1.8)
for at, g in HITS:
    h = hit(g); place(L, h, at, g * .5); place(R, h, at, g * .5); place(send, h, at, g * .35)
    if g > .8:
        s = screech(); place(L, s, at, g * .16); place(R, s, at, g * .13); place(send, s, at, g * .12)
# golpe del título



# --- capa psicológica ---
# drone binaural: 4 Hz de diferencia entre oídos
bb = env([(0, 0), (14, 0), (19, .5), (58.6, .9), (58.62, .5), (61.8, .5), (61.9, 0), (63, 0)])
L += np.sin(2 * np.pi * 110 * t) * bb * .09; R += np.sin(2 * np.pi * 114 * t) * bb * .09
# tono de Shepard que cae sin fin
sh = np.zeros(N); cyc = 16.0
for k in range(7):
    pos = ((t / cyc) + k / 7) % 1.0
    f = 1760 * 2 ** (-pos * 7); a = np.sin(np.pi * pos) ** 2
    sh += np.sin(2 * np.pi * np.cumsum(f) / SR) * a
she = env([(0, 0), (19, 0), (24, .5), (54.9, 1), (58.6, 1), (58.62, 0), (63, 0)])
for a_, b_ in BLACK: she *= 1 - ((t >= a_) & (t < b_)) * .85
L += sh * she * .028; R += sh * she * .028; send += sh * she * .02
# zumbido de oído en los silencios y al final
ti = np.sin(2 * np.pi * 6150 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * .9 * t))
tie = env([(0, 0), (17.3, 0), (17.35, 1), (18.7, 1), (18.8, 0), (32.1, 0), (32.15, 1), (33.7, 1), (33.8, 0), (58.6, 0), (58.65, 1), (61.8, .5), (61.9, 0), (63, 0)])
L += ti * tie * .012; R += ti * tie * .009
# susurros: ruido con forma de sílabas, pegado a un oído
def whisper(d, seed):
    r = np.random.default_rng(seed); n = int(d * SR); x = np.arange(n) / SR
    out = np.zeros(n); at = 0.0
    while at < d - .12:
        syl = r.uniform(.07, .19); i = int(at * SR); m = int(syl * SR)
        fc = r.uniform(1400, 3800)
        seg = signal.sosfilt(signal.butter(2, [fc * .7, fc * 1.5], 'band', fs=SR, output='sos'), r.standard_normal(m)) * np.sin(np.pi * np.arange(m) / m) ** 1.5
        out[i:i + m] += seg[:n - i] * r.uniform(.5, 1); at += syl + r.uniform(.01, .09) + (r.uniform(.2, .4) if r.random() < .2 else 0)
    return out * np.minimum(1, x * 6) * np.minimum(1, (d - x) * 6)
for k, (at, d, side) in enumerate([(17.45, 1.2, 0), (20.5, 1.6, 1), (27.0, 1.8, 0), (32.25, 1.4, 1), (36.0, 1.6, 0), (41.5, 1.2, 1), (45.6, 2.2, 0), (50.0, 1.5, 1), (59.5, 2.0, 0)]):
    wsp = whisper(d, 40 + k); place(L if side == 0 else R, wsp, at, .11); place(R if side == 0 else L, wsp, at, .02); place(send, wsp, at, .05)
# caja de música al revés
rev = np.zeros(N)
for at0, seq in [(22.0, ['D5', 'F5', 'A5', 'G#5', 'D5', 'F5', 'Bb5', 'A5']), (39.0, ['D5', 'E5', 'F5', 'C#5', 'D5', 'A4', 'G#5', 'D5']), (47.5, ['A5', 'G#5', 'D5', 'F5', 'Bb5', 'A5'])]:
    tmp = np.zeros(int(8 * SR))
    for k, nn in enumerate(seq):
        b = box(NOTE[nn] * .5 * (1 + rng.normal(0, .006)), 2.6); i = int(k * .7 * SR); tmp[i:i + len(b)] += b[:len(tmp) - i]
    place(rev, tmp[::-1].copy(), at0, 1.0)
L += rev * .07; R += rev * .05; send += rev * .1

# reverberación larga
n = int(3.6 * SR); x = np.arange(n) / SR
for buf, seed in ((L, 1), (R, 2)):
    ir = filt(np.random.default_rng(seed).standard_normal(n), 'low', 4500) * np.exp(-x * 1.7)
    buf += signal.fftconvolve(send, ir)[:N] * .035
mix = np.stack([L, R], 1); mix[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 1.6) * .89
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))

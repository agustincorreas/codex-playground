"""Original soft background music, synthesised here (no samples, no third-party recordings: no copyright claims).
A slow pad progression with a sub, a sparse celesta-like bell line and a synthetic room. Meant to sit ~20 dB under the voice.

usage: music.py <out.wav> <seconds> [--mood warm|night|fresh] [--seed N]
"""
import sys, argparse
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("seconds", type=float)
ap.add_argument("--mood", default="warm"); ap.add_argument("--seed", type=int, default=7)
a = ap.parse_args()
SR = 48000; rng = np.random.default_rng(a.seed)
N = int((a.seconds + 4.0) * SR)
mid = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# chord voicings (MIDI), one every BAR seconds; looped for the whole length
MOODS = {
    "warm":  ([[50, 57, 61, 64, 66], [47, 54, 57, 61, 64], [43, 50, 54, 59, 62], [45, 52, 57, 59, 64]], 4.8),   # Dmaj9 Bm9 Gmaj7 Asus
    "night": ([[45, 52, 55, 60, 64], [41, 48, 52, 57, 60], [43, 50, 53, 58, 62], [40, 47, 52, 55, 59]], 5.4),   # Am9 Fmaj7 Gm7 Em7
    "fresh": ([[48, 55, 59, 62, 64], [45, 52, 55, 60, 62], [41, 48, 53, 57, 64], [43, 50, 55, 57, 62]], 4.2),   # Cmaj9 Am9 Fmaj7 Gsus
}
chords, BAR = MOODS[a.mood]
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)

def env(n, att, rel):
    e = np.ones(n); na, nr = int(att * SR), int(rel * SR)
    e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2; e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e

def saw(f, n, ph):
    x = (np.arange(n) / SR * f + ph) % 1.0
    return 2 * x - 1

# pad: three detuned saws per note through a slowly breathing low-pass, long cross-fading envelopes
k = 0; pos = 0.0
while pos < a.seconds + 2:
    ch = chords[k % len(chords)]; n0 = int(pos * SR); dur = BAR + 2.2; n = min(int(dur * SR), N - n0)
    if n <= 0: break
    e = env(n, 1.6, 2.0)
    for i, m in enumerate(ch):
        f = mid(m + (12 if i == 0 and m < 45 else 0))
        v = sum(saw(f * 2 ** (d / 1200), n, rng.random()) for d in (-7, 0, 6)) / 3
        sos = butter(2, 900 + 260 * np.sin(pos * 0.37 + i), fs=SR, output="sos")
        v = sosfilt(sos, v) * e * (0.20 if i else 0.16)
        p = (i / (len(ch) - 1)) * 1.2 - 0.6
        L[n0:n0 + n] += v * np.cos((p + 1) * np.pi / 4); R[n0:n0 + n] += v * np.sin((p + 1) * np.pi / 4)
    # sub: the root, pure sine, very soft
    s = np.sin(2 * np.pi * mid(ch[0] - 12) * np.arange(n) / SR) * e * 0.10
    L[n0:n0 + n] += s; R[n0:n0 + n] += s
    # bells: 2-3 sparse notes from the chord, an octave or two up, with a soft decaying inharmonic partial
    for j in range(rng.integers(2, 4)):
        tb = n0 + int((0.4 + j * BAR / 3 + rng.random() * 0.3) * SR); nb = int(2.8 * SR)
        if tb + nb >= N: continue
        f = mid(rng.choice(ch[1:]) + 24); tt = np.arange(nb) / SR
        b = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 3.0)) * np.exp(-tt * 1.6)
        b[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR)); b *= 0.07
        p = rng.uniform(-0.5, 0.5)
        L[tb:tb + nb] += b * np.cos((p + 1) * np.pi / 4); R[tb:tb + nb] += b * np.sin((p + 1) * np.pi / 4)
    pos += BAR; k += 1

# room: decaying filtered noise impulse, decorrelated per side
nir = int(2.6 * SR); ti = np.arange(nir) / SR
ir = lambda: sosfilt(butter(1, 5000, fs=SR, output="sos"), rng.standard_normal(nir)) * np.exp(-ti * 2.4)
irl, irr = ir(), ir(); irl /= np.sqrt((irl ** 2).sum()); irr /= np.sqrt((irr ** 2).sum())
wl = fftconvolve(L, irl)[:N]; wr = fftconvolve(R, irr)[:N]
L = 0.65 * L + 0.55 * wl; R = 0.65 * R + 0.55 * wr
# keep it out of the voice's way: gentle high-pass and a dip around 1.5-4 kHz
y = np.stack([L, R], 1)
y = sosfilt(butter(2, 70, btype="high", fs=SR, output="sos"), y, axis=0)
y = y - 0.35 * sosfilt(butter(2, [1500, 4000], btype="band", fs=SR, output="sos"), y, axis=0)
y = y[:int(a.seconds * SR)]
y /= np.abs(y).max() / 0.5
sf.write(a.out, y.astype(np.float32), SR, subtype="FLOAT")
print(f"{a.out}: {len(y) / SR:.1f}s mood={a.mood}")

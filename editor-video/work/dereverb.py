"""Room-echo reduction for the voice, run once on the whole source before the voice chain (the "campana" of a bare room).

Late-reverb spectral suppression (Lebart / Habets): the reverb tail heard at frame l is modelled as the signal of ~late_ms
earlier, decayed by the room's T60; that estimate is subtracted as a smoothed Wiener-type gain with a floor. Direct voice and
early reflections stay; the ringing between words and under the next syllables goes down. WPE (linear prediction) was tried on
a phone recording of a bare room and removed almost nothing, so this is the method.

usage: dereverb.py <in.wav> <out.wav> [--t60 auto|SECONDS] [--strength 1.0] [--floor_db -10] [--late_ms 50] [--mix 0.85]
  in.wav: source audio (channel 0 is used, as the voice chain does); out.wav: mono float, same rate and length.
  --t60 auto: measured on the file from the decay after phrase ends (needs --words analysis/src_words.json), else seconds.
  Point the plan at the output with AUDIO = {"voice_src": "<abs path>/audio/src_dry.wav"}.
Check with the decay measure it prints (T60 before/after): aim for roughly half, without lowering the word level.
"""
import argparse, json
import numpy as np, soundfile as sf
from scipy.signal import stft, istft
from scipy.ndimage import uniform_filter1d

ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("out")
ap.add_argument("--t60", default="auto"); ap.add_argument("--words", default=None)
ap.add_argument("--strength", type=float, default=1.0); ap.add_argument("--floor_db", type=float, default=-10.0)
ap.add_argument("--late_ms", type=float, default=50.0); ap.add_argument("--mix", type=float, default=0.85)
A = ap.parse_args()

x, sr = sf.read(A.src, always_2d=True); x = x[:, 0].astype(np.float64)
NP, HOP = 2048, 256                                     # 43 ms window: fine frequency resolution, gains that move slowly
f, t, Y = stft(x, sr, nperseg=NP, noverlap=NP - HOP)
P = np.abs(Y) ** 2

def decay_t60(P, words, lo, hi):
    """Median T60 (s) in a band, from the -5 to -25 dB fall after phrase ends followed by >=0.5 s of silence."""
    L = 10 * np.log10(P[(f >= lo) & (f < hi)].mean(0) + 1e-14); dt = HOP / sr; s = []
    for i in range(len(words) - 1):
        e = words[i]["e"]
        if words[i + 1]["s"] - e < 0.5: continue
        seg = L[int((e - 0.2) / dt):int((e + 0.45) / dt)]
        if len(seg) < 10: continue
        pk = seg[:int(0.3 / dt)].argmax(); tail = seg[pk:]
        a = np.where(tail < seg[pk] - 5)[0]; b = np.where(tail < seg[pk] - 25)[0]
        if len(a) and len(b) and b[0] > a[0]: s.append(20 / ((b[0] - a[0]) * dt))
    return 60 / np.median(s) if s else None

words = None
if A.words:
    words = json.load(open(A.words)); words = words["words"] if isinstance(words, dict) else words
if A.t60 == "auto":
    lo_t, hi_t = decay_t60(P, words, 250, 1000), decay_t60(P, words, 1000, 4000)
    print(f"measured T60: 250-1k {lo_t:.2f} s, 1k-4k {hi_t:.2f} s")
    T60 = np.interp(f, [0, 600, 2500, sr / 2], [lo_t, lo_t, hi_t, hi_t * 0.8])
else:
    T60 = np.full(f.shape, float(A.t60))

# smoothed signal PSD, late-reverb PSD = PSD from N frames ago times the energy decay over that time
Ps = np.empty_like(P); acc = P[:, 0]; al = 0.6
for k in range(P.shape[1]): acc = al * acc + (1 - al) * P[:, k]; Ps[:, k] = acc
N = max(1, int(round(A.late_ms / 1000 * sr / HOP))); Td = N * HOP / sr
decay = np.exp(-2 * (3 * np.log(10) / T60) * Td)[:, None]
Pr = np.zeros_like(P); Pr[:, N:] = decay * Ps[:, :-N]; Pr = A.strength * Pr + 1e-14

# Gains that do not "warble" (the robotic / metallic sound of a raw spectral gain):
#  1) decision-directed a-priori SNR (Ephraim-Malah): the gain follows the voice, not every random flicker of the spectrum;
#  2) smoothed across ~200 Hz and over time (falls slower than it rises), with a floor;
#  3) only part of the effect is applied (--mix), so the voice keeps its body and a little of the room.
ad, gmin = 0.97, 10 ** (A.floor_db / 20)
G = np.ones_like(P); g_prev = np.ones(P.shape[0]); p_prev = P[:, 0]
for k in range(P.shape[1]):
    gam = P[:, k] / Pr[:, k]
    xi = ad * (g_prev ** 2 * p_prev) / Pr[:, k] + (1 - ad) * np.maximum(gam - 1, 0)
    g = np.maximum(xi / (1 + xi), gmin); G[:, k] = g; g_prev = g; p_prev = P[:, k]
G = uniform_filter1d(G, size=9, axis=0)                              # across frequency: 9 bins = ~210 Hz
Gs = np.empty_like(G); acc = G[:, 0]
for k in range(G.shape[1]):                                         # over time: rises in ~8 ms, falls in ~40 ms
    c = np.where(G[:, k] > acc, 0.5, 0.88); acc = c * acc + (1 - c) * G[:, k]; Gs[:, k] = acc
G = (1 - A.mix) + A.mix * Gs
_, y = istft(Y * G, sr, nperseg=NP, noverlap=NP - HOP)
y = y[:len(x)]; y = np.pad(y, (0, len(x) - len(y)))
sf.write(A.out, y.astype(np.float32), sr, subtype="FLOAT")

if words is not None:
    _, _, Yo = stft(y, sr, nperseg=NP, noverlap=NP - HOP); Po = np.abs(Yo) ** 2
    b = [decay_t60(P, words, 250, 1000), decay_t60(P, words, 1000, 4000)]
    a = [decay_t60(Po, words, 250, 1000), decay_t60(Po, words, 1000, 4000)]
    wl = lambda s: np.mean([10 * np.log10(np.mean(s[int(w["s"] * sr):int(w["e"] * sr)] ** 2) + 1e-12) for w in words])
    print(f"T60 250-1k {b[0]:.2f} -> {a[0]:.2f} s; 1k-4k {b[1]:.2f} -> {a[1]:.2f} s; word level {wl(x):.1f} -> {wl(y):.1f} dB")
print(f"dereverb -> {A.out}")

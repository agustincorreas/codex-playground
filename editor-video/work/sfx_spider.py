"""Sonidos sintetizados propios para el video de Spider-Man: 'thwip' (disparo de tela) y 'tingle' (sentido arácnido)."""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
out = sys.argv[1]; SR = 48000; rng = np.random.default_rng(7)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def save(name, x, peak_db):
    x = np.stack([x, x], 1) if x.ndim == 1 else x
    x = x * (10 ** (peak_db / 20) / np.abs(x).max()); sf.write(f"{out}/{name}.wav", x.astype(np.float32), SR, subtype="FLOAT"); print(name, len(x) / SR)
def thwip(dur=0.34):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 700 * (5200 / 700) ** np.clip(t / 0.07, 0, 1); ph = 2 * np.pi * np.cumsum(f) / SR
    zip_ = np.sin(ph) * np.exp(-t / 0.045) * (t < 0.16)
    nz = rng.standard_normal(n)
    hiss = bp(nz, 2500, 9000) * (1 - np.exp(-t / 0.004)) * np.exp(-t / 0.060)
    tail = bp(nz, 1200, 4000) * np.exp(-((t - 0.13) / 0.05) ** 2) * 0.35
    x = 0.55 * zip_ + hiss + tail
    k = int(0.004 * SR); x[:k] *= np.linspace(0, 1, k); x[-2000:] *= np.linspace(1, 0, 2000)
    return x
def tingle(dur=1.1):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + i) / (i + 1) for i, f in enumerate([2093, 2637, 3136, 3951]))
    am = 0.5 + 0.5 * np.sin(2 * np.pi * 15 * t)
    env = np.minimum(1, t / 0.08) * np.exp(-np.maximum(0, t - 0.5) / 0.25)
    y = x * am * env
    return np.stack([y * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)), y * (0.6 - 0.4 * np.sin(2 * np.pi * 3 * t))], 1)
save("thwip", thwip(), -8); save("tingle", tingle(), -12)

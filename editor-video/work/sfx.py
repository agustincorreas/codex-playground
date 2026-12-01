"""Synthesize a small, restrained SFX palette (48 kHz stereo float WAVs). All sounds are original (generated here), so no licensing issues.
usage: sfx.py <outdir>"""
import sys, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)

def env_exp(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def fade(x, a=0.004, r=0.02):
    na, nr = int(a * SR), int(r * SR); y = x.copy()
    y[:na] *= np.sin(np.linspace(0, np.pi / 2, na)) ** 2 if y.ndim == 1 else (np.sin(np.linspace(0, np.pi / 2, na)) ** 2)[:, None]
    w = np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    y[-nr:] *= w if y.ndim == 1 else w[:, None]
    return y
def pink(n):
    w = rng.standard_normal(n); f = np.fft.rfft(w); k = np.arange(len(f)); k[0] = 1
    return np.fft.irfft(f / np.sqrt(k), n) / 6.0
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
def lp(x, fc, order=2): return sosfilt(butter(order, fc, btype="low", fs=SR, output="sos"), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, btype="high", fs=SR, output="sos"), x)
def reverb(x, t60=0.9, wet=0.25, bright=6000, predelay=0.012):
    n = int(t60 * SR * 1.2)
    ir = np.stack([lp(rng.standard_normal(n), bright) for _ in range(2)], 1) * np.exp(-6.9 * np.arange(n) / (t60 * SR))[:, None]
    ir /= np.sqrt((ir ** 2).sum(0)).mean()
    pd = int(predelay * SR)
    x2 = (x if x.ndim == 2 else np.stack([x, x], 1)).copy()
    nt = max(64, int(0.25 * len(x2)))            # fade the dry tail so it never ends on a step (click)
    x2[-nt:] *= (np.cos(np.linspace(0, np.pi / 2, nt)) ** 2)[:, None]
    wetsig = np.stack([fftconvolve(x2[:, c], ir[:, c]) for c in range(2)], 1)
    y = np.zeros((len(wetsig) + pd, 2)); y[: len(x2)] += x2 * (1 - wet * 0.3); y[pd:] += wetsig * wet
    return y
def st(x): return x if x.ndim == 2 else np.stack([x, x], 1)
def norm(x, peak_db):
    return x * (10 ** (peak_db / 20) / (np.abs(x).max() + 1e-12))
def save(name, x, peak_db=-6.0):
    x = norm(st(x), peak_db); sf.write(f"{out}/{name}.wav", x.astype(np.float32), SR, subtype="FLOAT")
    rms = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
    print(f"{name:14s} {len(x) / SR:5.2f}s  peak {peak_db:5.1f} dBFS  rms {rms:6.1f} dBFS")

def sweep_filter(noise, f_path, q=1.2):
    """Time-varying band-pass via short overlapping blocks."""
    n = len(noise); blk = 1024; hop = 256; y = np.zeros(n + blk); win = np.hanning(blk)
    for s in range(0, n - blk, hop):
        fc = f_path[s + blk // 2]; lo = max(40, fc / (2 ** (1 / (2 * q)))); hi = min(SR / 2 - 100, fc * (2 ** (1 / (2 * q))))
        y[s:s + blk] += bp(noise[s:s + blk] * win, lo, hi, 1) * win
    return y[:n] / 1.5

# ============================================================================================ v2 palette: layered, textured, stereo
# Every cue is built from several layers (transient + body + texture + air + tail) and sent through a small plate with early reflections,
# so it reads as a designed sound, not a test tone. Still fully synthetic: nothing is sampled.
def svf(x, fc, q=2.0, mode="lp"):
    """State-variable filter with a per-sample cutoff path (resonant sweeps)."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape); g = np.tan(np.pi * np.clip(fc, 20, SR * 0.45) / SR); k = 1.0 / q
    lo = np.zeros(len(x)); bd = np.zeros(len(x)); hi = np.zeros(len(x)); ic1 = ic2 = 0.0
    for i in range(len(x)):
        gi = g[i]; a1 = 1.0 / (1.0 + gi * (gi + k)); a2 = gi * a1; a3 = gi * a2
        v3 = x[i] - ic2; v1 = a1 * ic1 + a2 * v3; v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2
        lo[i] = v2; bd[i] = v1; hi[i] = x[i] - k * v1 - v2
    return {"lp": lo, "bp": bd, "hp": hi}[mode]
def saw(f, nh=28, detune=0.0, phase=0.0):
    """Band-limited saw from a frequency path (additive, harmonics above 18 kHz dropped)."""
    f = np.asarray(f, float) * (2 ** (detune / 12)); ph = 2 * np.pi * np.cumsum(f) / SR + phase; y = np.zeros(len(f))
    for h in range(1, nh + 1):
        y += np.where(f * h < 18000, np.sin(h * ph) / h, 0.0)
    return y * 0.6
def bell(f0, dur, partials, tau=0.3, beat=0.7, seed=0):
    """Inharmonic partial stack; each partial is a slightly detuned PAIR so the tail shimmers (slow beating) instead of sitting still."""
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; L = np.zeros(n); R = np.zeros(n)
    for ratio, amp, tk in partials:
        f = f0 * ratio
        if f > 17000: continue
        d = beat * (0.6 + 0.8 * r.random()); e = amp * np.exp(-t / (tau * tk))
        a = np.sin(2 * np.pi * (f - d / 2) * t + r.uniform(0, 6.28)); b = np.sin(2 * np.pi * (f + d / 2) * t + r.uniform(0, 6.28))
        p = r.uniform(0.25, 0.75); L += e * (a * (1 - p) + b * p * 0.6); R += e * (b * p + a * (1 - p) * 0.6)
    y = np.stack([L, R], 1); y *= (1 - np.exp(-t / 0.0025))[:, None]
    return y
def grains(dur, count, f_lo, f_hi, glen=0.014, seed=0, t0=0.0, t1=None, rise=None):
    """Scattered micro-pings (data chatter / sparkle): short sine grains at random pitches and pan positions."""
    r = np.random.default_rng(seed); n = int(dur * SR); y = np.zeros((n, 2)); t1 = dur if t1 is None else t1
    for k in range(count):
        u = (k + r.random() * 0.8) / count; at = t0 + u * (t1 - t0); m = int(glen * (0.6 + 0.9 * r.random()) * SR); i = int(at * SR)
        if i + m >= n: continue
        fq = f_lo * (f_hi / f_lo) ** (u if rise == "up" else (1 - u) if rise == "down" else r.random()); fq *= 2 ** (r.integers(-1, 2) * 7 / 12 * (rise is None))
        tt = np.arange(m) / SR; g = np.sin(2 * np.pi * fq * tt + 2.2 * np.sin(2 * np.pi * fq * 1.5 * tt) * np.exp(-tt / 0.004)) * np.hanning(m) ** 0.6 * np.exp(-tt / (glen * 0.6))
        p = r.random(); a = 0.5 + 0.5 * r.random(); y[i:i + m, 0] += g * a * np.cos(p * np.pi / 2); y[i:i + m, 1] += g * a * np.sin(p * np.pi / 2)
    return y
def plate(x, t60=0.9, wet=0.25, bright=7000, predelay=0.014, damp=0.45, seed=3):
    """Small plate: sparse early reflections + a diffuse tail whose highs die faster than its lows; left and right are decorrelated."""
    r = np.random.default_rng(seed); x2 = st(x).copy(); n = int(t60 * SR * 1.25)
    nt = max(64, int(0.2 * len(x2))); x2[-nt:] *= (np.cos(np.linspace(0, np.pi / 2, nt)) ** 2)[:, None]
    t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        lo_ = lp(r.standard_normal(n), 1800) * np.exp(-6.9 * t / t60); hi_ = hp(lp(r.standard_normal(n), bright), 1800) * np.exp(-6.9 * t / (t60 * damp)) * 1.3
        ir[:, c] = lo_ + hi_
        for _ in range(7):                                               # early reflections, 5-45 ms
            i = int(r.uniform(0.005, 0.045) * SR); ir[i, c] += r.choice([-1, 1]) * r.uniform(0.5, 1.0) * 6
    ir /= np.sqrt((ir ** 2).sum(0)).mean()
    w = np.stack([fftconvolve(x2[:, c], ir[:, c]) for c in range(2)], 1); pd = int(predelay * SR)
    y = np.zeros((len(w) + pd, 2)); y[:len(x2)] += x2; y[pd:] += w * wet
    return y
def sat(x, drive=1.5): return np.tanh(x * drive) / np.tanh(drive)
def widen(x, ms=0.35):
    x = st(x); m = (x[:, 0] + x[:, 1]) / 2; s_ = (x[:, 0] - x[:, 1]) / 2 * (1 + ms); return np.stack([m + s_, m - s_], 1)
def autopan(x, p0, p1):
    n = len(x); p = np.linspace(p0, p1, n); return np.stack([x * np.cos(p * np.pi / 2), x * np.sin(p * np.pi / 2)], 1)
def pad_to(x, n):
    x = st(x); return x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x), 2))])
def mixl(n, *layers):
    y = np.zeros((n, 2))
    for off, lay in layers:
        lay = st(lay); i = int(off * SR); m = min(len(lay), n - i)
        if m > 0: y[i:i + m] += lay[:m]
    return y

# 1) whoosh: air (two decorrelated swept bands) + jet texture (comb sweep) + soft low body + a faint tonal glide, moving left to right
def whoosh(dur=0.50, f0=350, f1=2600, f2=900, peak_pos=0.55, seed=1):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    f = np.where(t < peak_pos, f0 * (f1 / f0) ** (t / peak_pos), f1 * (f2 / f1) ** ((t - peak_pos) / (1 - peak_pos)))
    a = np.exp(-0.5 * ((t - peak_pos) / 0.19) ** 2)
    airL = svf(pink(n) * 4, f, q=1.1, mode="bp"); airR = svf(pink(n) * 4, f * 1.18, q=1.1, mode="bp")
    hiss = hp(pink(n) * 4, 5000) * a ** 2 * 0.35
    src = pink(n) * 4; dly = (0.0032 - 0.0027 * a) * SR; idx = np.arange(n) - dly; i0 = np.clip(np.floor(idx).astype(int), 0, n - 1); fr = idx - np.floor(idx)
    jet = (src + 0.85 * (src[i0] * (1 - fr) + src[np.clip(i0 + 1, 0, n - 1)] * fr)) * 0.45       # swept comb = the "jet" colour
    jet = svf(jet, f * 1.6, q=0.8, mode="bp")
    body = lp(pink(n) * 5, 240) * np.exp(-0.5 * ((t - peak_pos * 0.9) / 0.24) ** 2) * 1.3
    glide = np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * a ** 3 * 0.10
    pan = 0.28 + 0.44 * t
    y = np.stack([(airL + jet * 0.8 + glide) * a * np.cos(pan * np.pi / 2), (airR + jet * 0.8 + glide) * a * np.sin(pan * np.pi / 2)], 1)
    y += st(body) * 0.8 + autopan(hiss, 0.7, 0.3)
    return fade(plate(y, t60=0.55, wet=0.16, bright=8000), 0.012, 0.10)
save("whoosh_soft", whoosh(), -9)
save("whoosh_short", whoosh(dur=0.32, f0=500, f1=3200, f2=1400, peak_pos=0.5, seed=2), -10)

# 2) pop: a drop of water in a glass - pitched body with a quick glide, a wet upward "bloop", a tiny click and a short bright room
def pop(f0=620, f1=330, dur=0.16, tau=0.030, seed=0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.012); ph = 2 * np.pi * np.cumsum(f) / SR
    body = (np.sin(ph) + 0.28 * np.sin(2 * ph + 0.4) + 0.10 * np.sin(3.02 * ph)) * env_exp(n, tau)
    fb = f1 * 1.5 * (1 + 0.9 * np.clip((t - 0.018) / 0.05, 0, 1)); bloop = np.sin(2 * np.pi * np.cumsum(fb) / SR) * np.exp(-np.maximum(t - 0.018, 0) / 0.022) * (t > 0.018) * 0.30
    click = hp(rng.standard_normal(n), 3500) * env_exp(n, 0.0025) * 0.22
    skin = bp(rng.standard_normal(n), f1 * 2, f1 * 5) * env_exp(n, 0.012) * 0.25
    return fade(plate(sat(body + bloop + click + skin, 1.2), t60=0.28, wet=0.14, bright=9000), 0.0008, 0.04)
save("pop_soft", pop(), -10)
save("pop_high", pop(f0=880, f1=520, tau=0.024), -11)

# 3) tick: a fingernail on glass - two inharmonic glass partials, a woody click and a touch of air
def tick(dur=0.10):
    n = int(dur * SR); t = np.arange(n) / SR
    glass = (np.sin(2 * np.pi * 2140 * t) + 0.6 * np.sin(2 * np.pi * 3470 * t + 1) + 0.35 * np.sin(2 * np.pi * 5880 * t + 2)) * env_exp(n, 0.011)
    wood = bp(rng.standard_normal(n), 900, 2600) * env_exp(n, 0.004) * 0.9
    air = hp(rng.standard_normal(n), 6000) * env_exp(n, 0.005) * 0.10
    return fade(plate(glass * 0.55 + wood * 1.2 + air, t60=0.22, wet=0.12, bright=10000), 0.0004, 0.03)
save("tick", tick(), -12)

# 4) shimmer: a struck crystal - beating partial pairs, a soft mallet transient, sparkling grains in the tail and a long plate
SH = ((1.0, 1.0, 1.0), (1.498, 0.32, 0.9), (2.0, 0.55, 0.8), (2.997, 0.36, 0.62), (4.07, 0.24, 0.45), (5.19, 0.14, 0.32), (6.52, 0.09, 0.25), (8.11, 0.05, 0.18))
def shimmer(base=1046.5, dur=1.6, seed=0):
    k = min(1.0, dur / 1.6); n = int(dur * SR); t = np.arange(n) / SR
    y = bell(base, dur, SH, tau=0.45 * k, beat=1.6, seed=seed)
    mallet = bp(rng.standard_normal(n), 1500, 6000) * env_exp(n, 0.005) * 0.5
    spark = grains(dur, int(26 * k), 3200, 9500, glen=0.020, seed=seed + 5, t0=0.03, t1=dur * 0.75) * (np.exp(-t / (0.35 * k)))[:, None] * 0.22
    air = hp(pink(n) * 3, 6500) * np.exp(-t / (0.22 * k)) * 0.07
    return fade(plate(widen(y + st(mallet) + spark + st(air)), t60=1.5 * k, wet=0.38 * (0.6 + 0.4 * k), bright=10000, damp=0.6), 0.002, 0.3 * k)
save("shimmer", shimmer(), -10)
save("shimmer_low", shimmer(base=783.99, dur=1.4, seed=2), -11)

# 5) soft hit: sub drop + chest body + felt transient + a cloud of low dust, in a dark room (still audible on a phone: 130-260 Hz body)
def sub_hit(dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 44 + 48 * np.exp(-t / 0.035); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.24)
    fb = 150 + 120 * np.exp(-t / 0.02); phb = 2 * np.pi * np.cumsum(fb) / SR
    body = (np.sin(phb) + 0.45 * np.sin(2 * phb) + 0.2 * np.sin(3 * phb)) * np.exp(-t / 0.09) * 0.75
    felt = bp(rng.standard_normal(n), 700, 3000) * np.exp(-t / 0.011) * 0.45
    dust = np.stack([lp(hp(pink(n) * 4, 180), 1400) for _ in range(2)], 1) * (np.exp(-t / 0.20) * (1 - np.exp(-t / 0.02)))[:, None] * 0.30
    y = st(sat(sub * 0.85 + body + felt, 1.3)) + dust
    return fade(plate(y, t60=0.7, wet=0.16, bright=3200, damp=0.5), 0.002, 0.22)
save("sub_hit", sub_hit(), -7)

# 6) riser: opening air + a rising detuned tone stack behind a filter that opens, with a tremolo that speeds up
def riser(dur=1.1):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    f = 500 * (5000 / 500) ** (t ** 1.3)
    air = np.stack([svf(pink(n) * 4, f * m, q=1.2, mode="bp") for m in (1.0, 1.22)], 1) * (t ** 2.2)[:, None]
    fp = 180 * 2 ** (t * 1.0); tone = sum(saw(fp * r_, nh=16, detune=dv) for r_, dv in ((1, -0.12), (1, 0.12), (1.5, 0.05), (2, -0.07)))
    tone = svf(tone, 300 * (6000 / 300) ** (t ** 1.5), q=2.5) * t ** 2.5 * 0.16
    trem = 1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(6 + 22 * t ** 2) / SR)) * t
    y = air * trem[:, None] + st(tone * trem)
    return fade(plate(y, t60=0.45, wet=0.14), 0.05, 0.03)
save("riser", riser(), -12)

# 7) stamp: wooden seal on leather - knock with harmonics, a papery thock and a short room
def stamp(dur=0.40):
    n = int(dur * SR); t = np.arange(n) / SR
    f0 = 190 + 70 * np.exp(-t / 0.012); ph = 2 * np.pi * np.cumsum(f0) / SR
    knock = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(4.2 * ph)) * np.exp(-t / 0.055)
    thock = bp(rng.standard_normal(n), 1000, 3600) * np.exp(-t / 0.014) * 0.55
    paper = hp(pink(n) * 4, 2500) * np.exp(-t / 0.03) * (1 - np.exp(-t / 0.004)) * 0.25
    return fade(plate(sat(knock + thock, 1.3) + paper, t60=0.34, wet=0.14, bright=5000), 0.0005, 0.08)
save("stamp", stamp(), -8)
save("shimmer_short", shimmer(dur=0.75, seed=4), -10)

# 9) data-sheet cues. holo_in = an interface powering up: a reverse swell, a detuned saw chord rising behind a resonant filter that opens,
#    a scanning band of air, a burst of data chatter, then a glass "lock" chime with a soft sub thump when the panel is fully open (0.30 s in).
def holo_in(dur=1.5, hit=0.30):
    n = int(dur * SR); t = np.arange(n) / SR; nh_ = int(hit * SR)
    u = np.clip(t / hit, 0, 1)
    fp = 196.0 * 2 ** (u ** 1.6 * 7 / 12)                                                # G3 gliding up a fifth
    chord = sum(saw(fp * r_, nh=22, detune=dv, phase=k) for k, (r_, dv) in enumerate(((1, -0.10), (1, 0.11), (1.5, 0.06), (2, -0.08), (3, 0.04))))
    cut = 260 * (7500 / 260) ** (u ** 1.3) * np.exp(-np.maximum(t - hit, 0) / 0.16) + 180
    chord = svf(chord, cut, q=3.2) * (u ** 1.5) * np.exp(-np.maximum(t - hit, 0) / 0.12) * 0.30
    chordL = chord; chordR = np.roll(chord, int(0.0007 * SR))
    scan = np.stack([svf(pink(n) * 4, 1500 * (9000 / 1500) ** np.clip(t / (hit + 0.12), 0, 1) * m, q=4.0, mode="bp") for m in (1.0, 1.12)], 1)
    scan *= (np.exp(-0.5 * ((t - hit * 0.8) / 0.11) ** 2))[:, None] * 0.55
    chat = grains(dur, 16, 1400, 5200, glen=0.016, seed=11, t0=hit - 0.18, t1=hit + 0.20, rise="up") * 0.42
    lock = bell(1174.66, dur - hit, ((1.0, 1.0, 1.0), (1.5, 0.5, 0.9), (2.0, 0.42, 0.7), (2.52, 0.2, 0.5), (3.0, 0.24, 0.5), (4.0, 0.12, 0.35), (5.04, 0.07, 0.25)), tau=0.30, beat=2.2, seed=21) * 0.42
    ping = np.sin(2 * np.pi * 2349.3 * t[: n - nh_] + 1.8 * np.sin(2 * np.pi * 3520 * t[: n - nh_]) * np.exp(-t[: n - nh_] / 0.01)) * np.exp(-t[: n - nh_] / 0.035) * 0.22
    tt = t[: n - nh_]; thump = np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.13) * 0.55 + (np.sin(2 * np.pi * np.cumsum(140 + 90 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.06)) * 0.35
    spark = grains(dur, 14, 4200, 9800, glen=0.018, seed=31, t0=hit + 0.05, t1=dur * 0.8) * (np.exp(-np.maximum(t - hit, 0) / 0.30))[:, None] * 0.12
    y = mixl(n, (0, np.stack([chordL, chordR], 1)), (0, scan), (0, chat), (hit, lock), (hit, st(ping)), (hit, st(thump)), (0, spark))
    y = plate(widen(sat(y, 1.15), 0.3), t60=1.0, wet=0.26, bright=10000, damp=0.55)
    return fade(y, 0.02, 0.25)
# holo_out = the same interface powering down: chord falls and the filter closes, a few descending data blips, a soft low "dock"
def holo_out(dur=0.75, fall=0.26):
    n = int(dur * SR); t = np.arange(n) / SR; u = np.clip(t / fall, 0, 1)
    fp = 293.66 * 2 ** (-u ** 0.8 * 7 / 12)
    chord = sum(saw(fp * r_, nh=20, detune=dv, phase=k) for k, (r_, dv) in enumerate(((1, -0.10), (1, 0.11), (1.5, 0.06), (2, -0.08))))
    chord = svf(chord, 5200 * (240 / 5200) ** u, q=2.8) * np.exp(-t / 0.13) * 0.34
    air = np.stack([svf(pink(n) * 4, 6500 * (500 / 6500) ** u * m, q=3.0, mode="bp") for m in (1.0, 1.1)], 1) * (np.exp(-t / 0.10))[:, None] * 0.45
    chat = grains(dur, 6, 1300, 4200, glen=0.016, seed=41, t0=0.0, t1=fall, rise="down") * 0.36
    tt = t[: n - int(fall * SR)]; dock = (np.sin(2 * np.pi * np.cumsum(70 + 50 * np.exp(-tt / 0.025)) / SR) * np.exp(-tt / 0.09) + 0.4 * np.sin(2 * np.pi * np.cumsum(170 + 60 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.05)) * 0.40
    y = mixl(n, (0, np.stack([chord, np.roll(chord, 30)], 1)), (0, air), (0, chat), (fall, st(dock)))
    return fade(plate(widen(sat(y, 1.1), 0.3), t60=0.5, wet=0.20, bright=8000), 0.004, 0.12)
# blip = one datum landing: a two-note glass arpeggio (FM), a tiny click and one ping-pong echo
def blip(f1=1318.5, f2=1975.5, dur=0.34):
    n = int(dur * SR); y = np.zeros((n, 2))
    def note(fq, m_idx=0.9, tau=0.034):
        m = int(0.12 * SR); tt = np.arange(m) / SR
        return (np.sin(2 * np.pi * fq * tt + m_idx * np.sin(2 * np.pi * fq * 2.0 * tt) * np.exp(-tt / 0.008)) + 0.25 * np.sin(2 * np.pi * fq * 3.01 * tt) * np.exp(-tt / 0.012)) * np.exp(-tt / tau) * (1 - np.exp(-tt / 0.0006))
    a, b = note(f1), note(f2, tau=0.040)
    click = hp(rng.standard_normal(int(0.004 * SR)), 4000) * 0.12
    y = mixl(n, (0, autopan(a, 0.4, 0.4)), (0.045, autopan(b, 0.6, 0.6)), (0, st(click)), (0.125, autopan(b * 0.28, 0.15, 0.15)), (0.205, autopan(b * 0.12, 0.85, 0.85)))
    return fade(plate(y, t60=0.3, wet=0.14, bright=11000), 0.0005, 0.05)
save("holo_in", holo_in(), -9)
save("holo_out", holo_out(), -11)
save("blip", blip(), -12)

# 10) clicks for small things (floating note medallions, list items, a value lighting up, accent words in the captions).
# click = a mouse button: press + lighter release ~75 ms later; each is a hard plastic snap (very short broadband transient),
# the switch's body resonances (2.3 / 3.6 / 5.1 kHz, a few ms) and a small low knock of the shell, in a tiny dry room.
def _snap(n, level=1.0, bright=1.0, seed=0):
    r = np.random.default_rng(seed); t = np.arange(n) / SR
    snap = hp(r.standard_normal(n), 2500) * np.exp(-t / 0.0011) * 0.9
    res = sum(a * np.sin(2 * np.pi * f * bright * t + p) * np.exp(-t / tau) for f, a, tau, p in ((2300, 1.0, 0.0045, 0.3), (3600, 0.7, 0.0032, 1.1), (5100, 0.45, 0.0022, 2.0), (1150, 0.35, 0.006, 0.7)))
    knock = np.sin(2 * np.pi * np.cumsum(210 + 160 * np.exp(-t / 0.004)) / SR) * np.exp(-t / 0.009) * 0.55
    return (snap + res * 0.6 + knock) * level * (1 - np.exp(-t / 0.00015))
def click(two=True, dur=0.16):
    n = int(dur * SR); y = np.zeros(n); m = int(0.05 * SR)
    y[:m] += _snap(m, 1.0, 1.0, seed=3)
    if two: i = int(0.075 * SR); y[i:i + m] += _snap(m, 0.55, 1.12, seed=5)
    return fade(plate(sat(y, 1.2), t60=0.12, wet=0.08, bright=9000, predelay=0.004), 0.0002, 0.03)
save("click", click(), -9)
save("click_soft", click(two=False, dur=0.10), -11)

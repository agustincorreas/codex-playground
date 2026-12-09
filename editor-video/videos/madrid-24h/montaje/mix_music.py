"""Final mix for the montage: processed voice + ambience + live tablao + music (looped on bar lines, ducked under the voice) + SFX.
usage: mix_music.py <editdir> <project.json> <out.wav>
"""
import sys, json, subprocess, re, os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt

ED, PJ, OUTW = sys.argv[1:4]
SR = 48000
P = json.load(open(PJ)); TL = json.load(open(f"{ED}/timeline.json"))
DUR = P["duration"]; N = int(round(DUR * SR))
MUSIC = "/tmp/claude-0/s/370074138533/scratchpad/work/music/sh48.wav"

def run(cmd): subprocess.run(cmd, check=True)
def loud(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    tail = r[r.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", tail).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail).group(1))
def fit(x):
    x = x[:N]; return np.pad(x, (0, N - len(x))) if len(x) < N else x
def to_lufs(x, target, tmp):
    sf.write(tmp, np.stack([x, x], 1).astype(np.float32), SR, subtype="FLOAT"); I, _ = loud(tmp)
    return x * 10 ** ((target - I) / 20)

# ---- segment times
t = 0.0; talk = []; live = []
for s in TL["segs"]:
    if s["kind"] == "talk": talk.append((t, t + s["dur"]))
    if s["kind"] == "live": live.append((t, t + s["dur"]))
    t += s["dur"]
L0, L1 = (live[0][0], live[-1][1]) if live else (None, None)

# ---- voice: pipeline chain, then level
vchain = P["audio_cfg"]["voice_chain"]
run(["ffmpeg", "-v", "error", "-y", "-i", f"{ED}/stems/voice.wav", "-af", f"{vchain},highpass=f=70", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", f"{ED}/stems/voice_p.wav"])
v, _ = sf.read(f"{ED}/stems/voice_p.wav"); v = fit(v.astype(np.float64))
v = to_lufs(v, -15.0, f"{ED}/stems/_t.wav")

# ---- ambience: high-passed, compressed, well under the voice
run(["ffmpeg", "-v", "error", "-y", "-i", f"{ED}/stems/amb.wav", "-af", "highpass=f=110,acompressor=threshold=-28dB:ratio=3:attack=10:release=200:makeup=4dB", "-c:a", "pcm_f32le", f"{ED}/stems/amb_p.wav"])
a, _ = sf.read(f"{ED}/stems/amb_p.wav"); a = fit(a.astype(np.float64)); a = to_lufs(a, -27.0, f"{ED}/stems/_t.wav") if np.abs(a).max() > 0 else a

# ---- live tablao: its own music, at speech level
l, _ = sf.read(f"{ED}/stems/live.wav"); l = fit(l.astype(np.float64))
run(["ffmpeg", "-v", "error", "-y", "-i", f"{ED}/stems/live.wav", "-af", "highpass=f=45,acompressor=threshold=-22dB:ratio=2.5:attack=15:release=250:makeup=3dB", "-c:a", "pcm_f32le", f"{ED}/stems/live_p.wav"])
l, _ = sf.read(f"{ED}/stems/live_p.wav"); l = fit(l.astype(np.float64))
if live:
    seg = l[int(L0 * SR):int(L1 * SR)]
    sf.write(f"{ED}/stems/_t.wav", np.stack([seg, seg], 1).astype(np.float32), SR, subtype="FLOAT"); I, _ = loud(f"{ED}/stems/_t.wav")
    l *= 10 ** ((-15.5 - I) / 20)
    fi = int(0.35 * SR); l[int(L0 * SR):int(L0 * SR) + fi] *= np.linspace(0, 1, fi)
    fo = int(0.5 * SR); e = int(L1 * SR); l[e - fo:e] *= np.linspace(1, 0, fo)

# ---- music: track bars 8..96 s loop; part 1 until the tablao, part 2 from 50 s after it
m, _ = sf.read(MUSIC); m = m.astype(np.float64)
def music_from(start, length, loop=(8.0, 96.0)):
    out = []; pos = start; need = int(length * SR); xf = int(0.03 * SR)
    while sum(len(o) for o in out) < need:
        stop = loop[1]
        chunk = m[int(pos * SR):int(stop * SR) + xf].copy()
        if out:   # tiny crossfade at the loop seam (both ends sit on a downbeat)
            prev = out[-1]; k = min(xf, len(prev), len(chunk))
            prev[-k:] = prev[-k:] * np.linspace(1, 0, k)[:, None] + chunk[:k] * np.linspace(0, 1, k)[:, None]; chunk = chunk[k:]
        out.append(chunk); pos = loop[0]
    return np.concatenate(out)[:need]
mus = np.zeros((N, 2))
if live:
    p1 = music_from(8.0, L0 + 0.6); mus[:len(p1)] += p1
    fo = int(0.9 * SR); s1 = int((L0 + 0.6) * SR); mus[s1 - fo:s1] *= np.linspace(1, 0, fo)[:, None]; mus[s1:] = 0
    r0 = L1 - 0.5; p2 = music_from(50.0, DUR - r0); s2 = int(r0 * SR); mus[s2:s2 + len(p2)] += p2[:N - s2]
    fi = int(0.8 * SR); mus[s2:s2 + fi] *= np.linspace(0, 1, fi)[:, None]
else:
    p1 = music_from(8.0, DUR); mus += p1
fo = int(1.4 * SR); mus[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
sf.write(f"{ED}/stems/_t.wav", mus.astype(np.float32), SR, subtype="FLOAT"); Im, _ = loud(f"{ED}/stems/_t.wav"); mus *= 10 ** ((-17.0 - Im) / 20)
# ducking under the voice: -13 dB inside talk spans, eased attack/release
g = np.ones(N)
for a0, a1 in talk: g[int(max(0, a0 - 0.12) * SR):int(min(DUR, a1 + 0.08) * SR)] = 10 ** (-13 / 20)
k = int(0.22 * SR); ker = np.hanning(2 * k + 1); ker /= ker.sum()
g = np.convolve(g, ker, mode="same"); mus *= g[:, None]

# ---- sfx (same levelling as audio_build: K-weighted 100 ms loudness targets)
def kweight(sig):
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]; a1 = [1.0, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]; a2 = [1.0, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, sig, axis=0), axis=0)
def k100(sig):
    kk = kweight(sig); n = int(0.1 * SR); p = (kk ** 2).sum(1)
    if len(p) < n: return -99.0
    return -0.691 + 10 * np.log10(np.convolve(p, np.ones(n) / n, mode="valid").max() + 1e-12)
fx = np.zeros((N, 2))
for e in P.get("sfx", []):
    s, _ = sf.read(f"{P['audio_cfg']['sfx_dir']}/{e['name']}.wav"); s = s.astype(np.float64)
    if s.ndim == 1: s = np.stack([s, s], 1)
    if e.get("hp"): s = sosfilt(butter(2, e["hp"], btype="high", fs=SR, output="sos"), s, axis=0)
    pan = e.get("pan", 0.0); s = s * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)])[None, :] * np.sqrt(2)
    gg = 10 ** ((e.get("k100", -24.0) - 2.0 - k100(s)) / 20); cap = 10 ** (e.get("max_peak_db", -9.0) / 20)
    if np.abs(s).max() * gg > cap: gg = cap / np.abs(s).max()
    p0 = int(round((e["t"] - e.get("pre", 0.0)) * SR))
    if p0 < 0: s = s[-p0:]; p0 = 0
    n = min(len(s), N - p0)
    if n > 0: fx[p0:p0 + n] += s[:n] * gg

mix = np.stack([v, v], 1) + np.stack([a, a], 1) + np.stack([l, l], 1) + mus + fx
nf = int(0.02 * SR); mix[:nf] *= np.linspace(0, 1, nf)[:, None]
sf.write(f"{ED}/stems/mix_pre.wav", mix.astype(np.float32), SR, subtype="FLOAT")
I, _ = loud(f"{ED}/stems/mix_pre.wav")
run(["ffmpeg", "-v", "error", "-y", "-i", f"{ED}/stems/mix_pre.wav", "-af", f"volume={-14.0 - I:.2f}dB,aresample=192000,alimiter=limit=0.89:attack=3:release=60:level=disabled,aresample={SR}",
     "-c:a", "pcm_s24le", OUTW])
x, _ = sf.read(OUTW); x = np.concatenate([x[143:], np.zeros((143, 2))]); x[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]
sf.write(OUTW, x, SR, subtype="PCM_24")
print("mix", loud(OUTW), "voice", loud(f"{ED}/stems/voice_p.wav")[0])

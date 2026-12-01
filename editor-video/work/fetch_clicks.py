"""Real mouse click for small on-screen things (the synthesized one sounded artificial). usage: fetch_clicks.py <sfx dir>
Source: Mixkit "Mouse click close" (id 1113), Mixkit Sound Effects Free License. It is a recorded press + release (about 125 ms apart).
click.wav = press + release;  click_soft.wav = the press alone. No processing beyond trimming, a rumble filter and short fades."""
import sys, os, subprocess, tempfile, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
out = sys.argv[1]; os.makedirs(out, exist_ok=True); SR = 48000
URL = "https://assets.mixkit.co/active_storage/sfx/1113/1113-preview.mp3"
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["curl", "-sSL", "--fail", "--retry", "3", "--max-time", "60", "-o", f"{d}/c.mp3", URL], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/c.mp3", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_f32le", f"{d}/c.wav"], check=True)
    x, _ = sf.read(f"{d}/c.wav")
x = sosfiltfilt(butter(2, 120, btype="high", fs=SR, output="sos"), x, axis=0)
m = np.abs(x).max(1); env = np.sqrt(np.convolve(m ** 2, np.ones(96) / 96, "same")); on = np.where(env > env.max() * 0.2)[0]
ons = [on[0]] + [b for a, b in zip(on, on[1:]) if b - a > 0.05 * SR]          # press, release
assert len(ons) >= 2, "expected a press and a release"
a = max(0, ons[0] - int(0.004 * SR))
def cut(b, rel):
    y = x[a:b].copy(); n = int(rel * SR); y[-n:] *= (np.cos(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]; y[:48] *= np.linspace(0, 1, 48)[:, None]
    return y / np.abs(y).max() * 10 ** (-9 / 20)
sf.write(f"{out}/click.wav", cut(ons[1] + int(0.16 * SR), 0.06).astype(np.float32), SR, subtype="FLOAT")
sf.write(f"{out}/click_soft.wav", cut(ons[1] - int(0.012 * SR), 0.02).astype(np.float32), SR, subtype="FLOAT")
print("click: press at 0.004 s, release at %.3f s" % ((ons[1] - a) / SR))

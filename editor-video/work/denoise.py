"""Steady background noise (room hum, air conditioning, hiss) removed from the source voice -> a wav the voice chain reads.
usage: denoise.py <in48k.wav> <out48k.wav> [floor_db=-16] [over=1.6]
The noise spectrum is learnt from the recording itself (per-frequency level of its quietest frames, in 30 s blocks so it can drift),
then a Wiener filter with decision-directed smoothing (no "musical" twinkling) lowers it under the voice AND in the pauses by the same amount,
so the noise no longer comes and goes with the speech. floor_db is the most any frequency is ever turned down."""
import sys, numpy as np, soundfile as sf
from scipy.signal import stft, istft
from scipy.ndimage import uniform_filter1d
x, sr = sf.read(sys.argv[1]); x = x.mean(1) if x.ndim > 1 else x
floor = 10 ** ((float(sys.argv[3]) if len(sys.argv) > 3 else -16.0) / 20); over = float(sys.argv[4]) if len(sys.argv) > 4 else 1.6
N, H = 2048, 512
_, _, Y = stft(x, sr, nperseg=N, noverlap=N - H); P = np.abs(Y) ** 2; F, T = P.shape
B = int(30 * sr / H); Np = np.zeros_like(P)
for a in range(0, T, B):
    blk = P[:, max(0, a - B // 2):a + B + B // 2]
    q = np.percentile(blk, 12, axis=1) * 2.2                  # quiet-frame level -> mean noise power (bias of a low percentile of a chi-square)
    Np[:, a:a + B] = uniform_filter1d(q, 5)[:, None]
G = np.ones_like(P); prev = np.ones(F); alpha = 0.97
for t in range(T):
    post = P[:, t] / (Np[:, t] + 1e-20)
    prio = alpha * prev + (1 - alpha) * np.maximum(post - 1, 0)
    g = np.maximum(prio / (prio + over), floor); G[:, t] = g; prev = g ** 2 * post
G = uniform_filter1d(G, 3, axis=0)
_, y = istft(Y * G, sr, nperseg=N, noverlap=N - H); y = y[:len(x)]
sf.write(sys.argv[2], y.astype(np.float32), sr, subtype="FLOAT")
print("denoised: mean gain %.1f dB" % (20 * np.log10(G.mean())))

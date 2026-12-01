"""Blind dereverberation of the source voice (WPE, single channel) -> a wav the voice chain reads instead of the camera audio.
usage: dereverb.py <in48k.wav> <out48k.wav> [taps=18] [delay=3] [mix=1.0]
WPE predicts the late reverberation of each STFT bin from its own past (taps frames, skipping `delay` frames so the direct sound and
early reflections are untouched) and subtracts it; mix<1 blends some of the original back."""
import sys, numpy as np, soundfile as sf
from scipy.signal import stft, istft
from nara_wpe.wpe import wpe
x, sr = sf.read(sys.argv[1]); x = x.mean(1) if x.ndim > 1 else x
taps = int(sys.argv[3]) if len(sys.argv) > 3 else 18; delay = int(sys.argv[4]) if len(sys.argv) > 4 else 3; mix = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
N, H = 2048, 512
_, _, Y = stft(x, sr, nperseg=N, noverlap=N - H)             # (F, T)
out = np.zeros_like(Y); B = 3000                             # blocks of ~32 s so the room estimate can follow him leaning in and out
for a in range(0, Y.shape[1], B):
    blk = Y[:, max(0, a - 200):a + B]
    Z = wpe(blk[:, None, :], taps=taps, delay=delay, iterations=4, statistics_mode="full")[:, 0, :]
    out[:, a:a + B] = Z[:, a - max(0, a - 200):]
_, y = istft(out, sr, nperseg=N, noverlap=N - H); y = y[:len(x)]
y = mix * y + (1 - mix) * x[:len(y)]
sf.write(sys.argv[2], y.astype(np.float32), sr, subtype="FLOAT")
print("in rms %.1f dB  out rms %.1f dB" % (20 * np.log10(np.sqrt((x ** 2).mean())), 20 * np.log10(np.sqrt((y ** 2).mean()))))

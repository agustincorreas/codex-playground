"""Sprite sheet from a stock clip, for broll() panels (a moving picture behind the speaker).
usage: sprite.py <clip.mp4> <out.jpg> <t0> <dur> [fw=675] [fh=347] [cols=9] [fps=30]   -> prints cols,frames,fw,fh for the plan"""
import sys, subprocess, numpy as np, cv2
clip, out, t0, dur = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
fw, fh, cols, fps = [int(v) for v in (sys.argv[5:9] + ["675", "347", "9", "30"][len(sys.argv) - 5:])]
vf = f"fps={fps},scale={fw}:{fh}:force_original_aspect_ratio=increase:flags=lanczos,crop={fw}:{fh}"
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(dur), "-i", clip, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, fh, fw, 3); n = len(fr); rows = -(-n // cols)
sheet = np.zeros((rows * fh, cols * fw, 3), np.uint8)
for k in range(n): sheet[(k // cols) * fh:(k // cols + 1) * fh, (k % cols) * fw:(k % cols + 1) * fw] = fr[k]
cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 90])
print(f"{out}: cols={cols} frames={n} fw={fw} fh={fh} fps={fps}  sheet {sheet.shape[1]}x{sheet.shape[0]}")

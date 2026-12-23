#!/usr/bin/env python3
"""Hide a gesture (reaching to the camera to pause/start) that overlaps a word: the voice stays whole, the picture of those
frames is rebuilt by slowing down the clean frames next to it (optical-flow interpolation).

usage: retime.py <project.json> a:b:va:vb [...]     source seconds: frames a..b are replaced with the clean stretch va..vb
Writes <patch_dir>/f_<source frame>.png (graded like render.py) and drops the cached mattes of those frames.
"""
import sys, json, os, subprocess, numpy as np, cv2
P = json.load(open(sys.argv[1])); W, H, FPS = P["w"], P["h"], 30; out = P["patch_dir"]; os.makedirs(out, exist_ok=True)
vf = f"scale={W}:{H}:in_color_matrix=bt709:in_range=tv:out_range=pc:flags=lanczos,format=gbrp,{'hflip,' if P.get('hflip') else ''}{P.get('grade') or 'null'},format=bgr24"
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
for spec in sys.argv[2:]:
    a, b, va, vb = [int(round(float(x) * FPS)) for x in spec.split(":")]
    n = vb - va + 1
    raw = subprocess.run(["ffmpeg", "-v", "fatal", "-ss", f"{(va - 0.5) / FPS:.6f}", "-i", P["src"], "-an", "-vf", vf, "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); assert len(F) == n
    G = [cv2.cvtColor(cv2.resize(f, (W // 2, H // 2)), cv2.COLOR_BGR2GRAY) for f in F]; fl = {}
    for f in range(a, b + 1):
        x = (f - a) / max(1, b - a) * (n - 1); i = min(int(x), n - 2); u = x - i
        if u < 0.04: im = F[i]
        elif u > 0.96: im = F[i + 1]
        else:
            if i not in fl: fl[i] = [cv2.resize(dis.calc(G[p], G[q], None), (W, H)) * 2 for p, q in ((i, i + 1), (i + 1, i))]
            f01, f10 = fl[i]
            w0 = cv2.remap(F[i], gx - u * f01[..., 0], gy - u * f01[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            w1 = cv2.remap(F[i + 1], gx - (1 - u) * f10[..., 0], gy - (1 - u) * f10[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            im = cv2.addWeighted(w0, 1 - u, w1, u, 0)
        cv2.imwrite(f"{out}/f_{f:06d}.png", im, [cv2.IMWRITE_PNG_COMPRESSION, 1])
        m = f"{P.get('matte_cache')}/m_{f:06d}.png"
        if os.path.exists(m): os.remove(m)
    print(f"{spec}: {b - a + 1} cuadros reemplazados con {n}")

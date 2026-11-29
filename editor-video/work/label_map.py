"""Where the product labels are on screen over the edit: per sampled time, the rows/columns holding bright print inside a dark bottle.
usage: label_map.py <edl.json> <out.json> [hflip=1] [debug_dir]"""
import os, sys, json, subprocess, math
import numpy as np, cv2
S = os.environ.get("VIDEO_EDIT_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.load(open(sys.argv[1])); HF = (sys.argv[3] if len(sys.argv) > 3 else "1") == "1"; dbg = sys.argv[4] if len(sys.argv) > 4 else None
segs = E["segments"]; FPS = 30; W, H = 540, 960
acc = [0.0]
for s in segs: acc.append(acc[-1] + s["out"] - s["in"])
def src_frame(t):
    i = min(len(segs) - 1, max(0, int(np.searchsorted(acc, t + 0.1 / FPS, side="right") - 1)))
    return int(math.floor((segs[i]["in"] + (t - acc[i])) * FPS + 0.1))
step = 0.1; times = [round(k * step, 3) for k in range(int(acc[-1] / step))]
need = {}
for t in times: need.setdefault(src_frame(t), []).append(t)
vf = f"scale={W}:{H}:flags=area" + (",hflip" if HF else "")
dec = subprocess.Popen(["ffmpeg", "-v", "fatal", "-i", f"{S}/dl/src/raw.mov", "-an", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-vsync", "0", "-"], stdout=subprocess.PIPE, bufsize=W * H * 3 * 8)
out = []; k = -1; last = max(need); ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
while k < last:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    k += 1
    if k not in need: continue
    fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3); hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV); v = hsv[..., 2]; hh = hsv[..., 0]; sa = hsv[..., 1]
    dark = ((v < 70) | ((v < 120) & (hh < 22) & (sa > 110))).astype(np.uint8)          # black glass, or deep amber glass
    dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, ker)
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark, 8); mask = np.zeros((H, W), np.uint8)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 3600 or st[i, cv2.CC_STAT_TOP] < 300: continue    # bottles are big and below the face
        comp = (lab == i).astype(np.uint8); cnt, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        hull = np.zeros((H, W), np.uint8); cv2.drawContours(hull, cnt, -1, 1, -1)      # filled outline: holes = print on the glass
        mask |= (hull & (1 - comp) & (v > 110).astype(np.uint8))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    ys, xs = np.where(mask > 0); sc = 1080 / W
    boxes = []
    if len(ys) > 30:
        n2, lab2, st2, _ = cv2.connectedComponentsWithStats(cv2.dilate(mask, np.ones((13, 29), np.uint8)), 8)
        for i in range(1, n2):
            x, y, w, h, a = st2[i]
            if (mask[y:y + h, x:x + w] > 0).sum() >= 30: boxes.append([int(x * sc), int(y * sc), int((x + w) * sc), int((y + h) * sc)])
    for t in need[k]: out.append({"t": t, "boxes": boxes})
    if dbg and k % 45 == 0:
        im = fr.copy(); im[mask > 0] = (0, 255, 0)
        for b in boxes: cv2.rectangle(im, (int(b[0] / sc), int(b[1] / sc)), (int(b[2] / sc), int(b[3] / sc)), (0, 0, 255), 1)
        cv2.imwrite(f"{dbg}/{k:05d}.jpg", im)
dec.kill(); out.sort(key=lambda o: o["t"])
json.dump({"step": step, "samples": out}, open(sys.argv[2], "w")); print("samples", len(out))

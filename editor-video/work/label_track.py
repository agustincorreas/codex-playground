"""Where is the product's label plate on screen? Finds the bright plate enclosed by the black bottle on clean stills of the edit
(render.py --no-overlay --stills <dir> every 0.2 s) so captions can step aside instead of covering the perfume's name.
usage: label_track.py <stills dir> <out.json> [debug_sheet.jpg]"""
import sys, os, glob, json
import numpy as np, cv2
d, out = sys.argv[1], sys.argv[2]
res = []; dbg = []
for f in sorted(glob.glob(f"{d}/still_*.jpg")):
    t = float(os.path.basename(f)[6:-4]); im = cv2.imread(f); H, W = im.shape[:2]
    sm = cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA); hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV)
    dark = (hsv[:, :, 2] < 46).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark, 8); best = None
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 1500 or w < 35 or h < 35: continue                      # the bottle is a large black body
        comp = (lab[y:y + h, x:x + w] == i).astype(np.uint8)
        ff = np.pad(comp, 1); cv2.floodFill(ff, None, (0, 0), 2); holes = (ff[1:-1, 1:-1] == 0).astype(np.uint8)
        hn, hl, hs, _ = cv2.connectedComponentsWithStats(holes, 8)
        for j in range(1, hn):
            hx, hy, hw, hh, ha = hs[j]
            if ha < 350 or hw < 18 or hh < 18 or not (0.55 < hw / hh < 1.8) or ha < 0.6 * hw * hh: continue   # a squarish, solid plate
            v = hsv[y + hy:y + hy + hh, x + hx:x + hx + hw, 2][hl[hy:hy + hh, hx:hx + hw] == j].mean()
            if v < 80: continue
            if best is None or ha > best[0]: best = (ha, (x + hx) * 4, (y + hy) * 4, hw * 4, hh * 4)
    box = list(map(int, best[1:])) if best else None
    res.append({"t": t, "box": box})
    if len(sys.argv) > 3:
        s2 = cv2.resize(im, (180, 320))
        if box: cv2.rectangle(s2, (box[0] // 6, box[1] // 6), ((box[0] + box[2]) // 6, (box[1] + box[3]) // 6), (0, 255, 0), 2)
        dbg.append(s2)
json.dump(res, open(out, "w"))
print("stills", len(res), "with a plate", sum(1 for r in res if r["box"]))
if dbg:
    dbg = dbg[::3]
    while len(dbg) % 20: dbg.append(np.zeros_like(dbg[0]))
    cv2.imwrite(sys.argv[3], np.vstack([np.hstack(dbg[i:i + 20]) for i in range(0, len(dbg), 20)]), [cv2.IMWRITE_JPEG_QUALITY, 80])

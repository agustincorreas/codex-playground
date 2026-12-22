"""cutout.py <src> <dst.png> [x0,y0,x1,y1 as fractions]: recorta el objeto principal de una foto (rembg), limpia restos y guarda PNG con transparencia."""
import sys, numpy as np, cv2
from rembg import remove, new_session
from PIL import Image, ImageOps
im = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert("RGB")
if len(sys.argv) > 3:
    a, b, c, e = [float(v) for v in sys.argv[3].split(",")]; W, H = im.size; im = im.crop((int(a * W), int(b * H), int(c * W), int(e * H)))
im.thumbnail((1400, 1400))
o = np.array(remove(im, session=new_session("isnet-general-use")))
m = (o[..., 3] > 110).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
if n > 1:
    big = st[1:, cv2.CC_STAT_AREA].max(); keep = np.zeros_like(m)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] >= 0.08 * big: keep[lab == k] = 1
    o[..., 3] = np.where(keep > 0, o[..., 3], 0)
out = Image.fromarray(o); out = out.crop(out.getbbox()); out.thumbnail((700, 700)); out.save(sys.argv[2]); print(sys.argv[2], out.size)

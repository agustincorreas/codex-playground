"""Recorta el fondo blanco de una foto de frasco (Fragrantica) para flyby. usage: cutout.py <in.jpg> <out.png> [g = también blancos sueltos]"""
import sys, cv2, numpy as np
src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src); h, w = im.shape[:2]
mask = np.zeros((h + 2, w + 2), np.uint8)
for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
    cv2.floodFill(im.copy(), mask, p, (0, 0, 0), (8, 8, 8), (8, 8, 8), cv2.FLOODFILL_MASK_ONLY | (255 << 8) | 8)
a = ((mask[1:-1, 1:-1] == 0) & ~((im.min(2) > 246) if len(sys.argv) > 3 else False)).astype(np.uint8) * 255
a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), np.uint8)), (3, 3), 0)
ys, xs = np.where(a > 0)
cv2.imwrite(dst, np.dstack([im, a])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); print(dst)

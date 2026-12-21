"""Ken Burns sprite from a still: kb.py <img> <out.jpg> <frames> <cx 0..1> <z0> <z1> [fw fh cols]"""
import sys, cv2, numpy as np
img, out, n, cx, z0, z1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
fw, fh, cols = [int(v) for v in (sys.argv[7:10] + ["624", "507", "9"][len(sys.argv) - 7:])]
im = cv2.imread(img); H, W = im.shape[:2]; rows = -(-n // cols); sheet = np.zeros((rows * fh, cols * fw, 3), np.uint8)
for k in range(n):
    z = z0 + (z1 - z0) * k / max(1, n - 1); ch = H / z; cw = ch * fw / fh
    x0 = min(max(cx * W - cw / 2, 0), W - cw); y0 = (H - ch) / 2
    M = np.float32([[fw / cw, 0, -x0 * fw / cw], [0, fh / ch, -y0 * fh / ch]])
    sheet[(k // cols) * fh:(k // cols + 1) * fh, (k % cols) * fw:(k % cols + 1) * fw] = cv2.warpAffine(im, M, (fw, fh), flags=cv2.INTER_AREA)
cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 92]); print(out, n)

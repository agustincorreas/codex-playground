# Texturas de la casa de la torre. Uso: python3 tools/texturas_casa.py CARPETA_CON_ORIGINALES
# Originales: Poly Haven (CC0), archivos <nombre>_{diff,nor,arm}_2k.jpg. Azulejo y pliegues de tela: generados acá.
# Salida: assets/{t1,t2}/c_<nombre>_d.webp (color) y _n.webp (R,G = normal; B = rugosidad)
import sys, os, numpy as np, concurrent.futures as cf
from PIL import Image
O = sys.argv[1]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)
# nombre: (origen, color medio sRGB, saturación propia, contraste, rugosidad media, variación, giro 90°, tamaño t1, tamaño t2)
M = {
 'piso':     ('wood_floor_worn', (126, 80, 48), .9, 1.0, .42, 1.0, 0, 1024, 2048),
 'techo':    ('wood_planks', (138, 80, 46), .7, 1.15, .62, 1.0, 0, 1024, 2048),
 'viga':     ('coated_pine', (92, 50, 30), .6, .9, .58, 1.0, 0, 1024, 2048),
 'mesa':     ('coated_pine', (142, 92, 54), .7, .85, .45, 1.0, 0, 1024, 2048),
 'rustica':  ('wood_table_large', (118, 82, 54), .8, 1.0, .6, 1.0, 0, 512, 2048),
 'mesada':   ('wooden_floor_02', (176, 118, 68), .9, .9, .4, 1.0, 0, 512, 1024),
 'deck':     ('wood_planks', (128, 98, 74), .7, 1.1, .75, 1.0, 0, 512, 2048),
 'veta':     ('oak_veneer_01', (188, 188, 188), 0, 1.0, .5, 1.0, 1, 512, 1024),
 'baldosa':  ('terracotta_floor_tiles', (146, 70, 45), 1.0, .95, .36, 1.2, 0, 1024, 2048),
 'verde':    ('terracotta_floor_tiles', (96, 122, 106), .12, .75, .34, 1.2, 0, 512, 2048),
 'yeso':     ('beige_wall_001', (237, 232, 221), .5, 1.6, .85, 1.0, 0, 1024, 2048),
 'lino':     ('rough_linen', (226, 220, 208), .1, 1.3, .93, .6, 0, 512, 1024),
 'arpillera':('hessian_380', (200, 200, 200), .12, 1.0, .93, .6, 0, 512, 1024),
 'lana':     ('poly_wool_herringbone', (196, 196, 196), .1, 1.0, .95, .5, 0, 512, 1024),
 'cuero':    ('brown_leather', (152, 88, 50), .8, 1.0, .5, 1.0, 0, 512, 1024),
}
def guardar(n, d, nr, s1, s2):
    for s, c in ((s1, 't1'), (s2, 't2')):
        for a, m, q in ((d, 'd', 84), (nr, 'n', 88)):
            Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((s, s), Image.LANCZOS).save(f'{A}/{c}/c_{n}_{m}.webp', quality=q, method=5)
def mat(x):
    n, (o, col, sat, con, ru, rv, g, s1, s2) = x
    L = lambda m: np.asarray(Image.open(f'{O}/{o}_{m}_2k.jpg').convert('RGB')).astype(np.float32) / 255
    d, nm, arm = lin(L('diff')), L('nor'), L('arm')
    if g: # la veta siempre corre en U
        d, arm = np.rot90(d).copy(), np.rot90(arm).copy(); nm = np.rot90(nm).copy(); nx, ny = nm[..., 0].copy(), nm[..., 1].copy(); nm[..., 0], nm[..., 1] = 1 - ny, nx
    lu = (d * [.2126, .7152, .0722]).sum(2, keepdims=True); med = d.mean((0, 1)); r = lu / lu.mean(); c = d / med
    v = (r * (1 - sat) + c * sat); v = np.clip(v, 1e-3, 6) ** con; v /= v.mean((0, 1)); t = lin(np.array(col) / 255.)
    v = v * t * (.55 + .45 * arm[..., :1] / max(arm[..., 0].max(), .1)); v *= t / v.mean((0, 1))
    R = np.clip(ru + (arm[..., 1] - arm[..., 1].mean()) * rv, .08, 1); guardar(n, srgb(v), np.dstack([nm[..., 0], nm[..., 1], R]), s1, s2); return n
def ruido(s, k, sd, an=1.):
    f = np.fft.fft2(np.random.default_rng(sd).standard_normal((s, s))); q = np.fft.fftfreq(s) * s; X, Y = np.meshgrid(q, q); r = np.hypot(X, Y * an); z = np.real(np.fft.ifft2(f * np.exp(-(r / k) ** 2))); return z / z.std()
def norm(h, k): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; N = np.dstack([-gx, gy, np.ones_like(h)]); return N / np.linalg.norm(N, axis=2, keepdims=True) * .5 + .5
def azulejo(_): # 1,2 m = 8 piezas de 15 cm, esmalte apenas ondulado
    s, k = 2048, 8; y, x = np.mgrid[0:s, 0:s] / s * k; cx, cy = x.astype(int), y.astype(int); J = np.random.default_rng(3).random((k, k, 3)); j = J[cy, cx]; b = np.minimum(np.minimum(x % 1, 1 - x % 1), np.minimum(y % 1, 1 - y % 1))
    p = np.clip((b - .012) / .03, 0, 1); p = p * p * (3 - 2 * p); on = ruido(s, 14, 5); h = p * 6 + on * .35 + (x % 1 - .5) * (j[..., 0] - .5) * 4 * p + (y % 1 - .5) * (j[..., 1] - .5) * 4 * p
    c = np.array([232, 227, 214]) / 255 * (.97 + .05 * j[..., 2:3]) * (1 + .008 * on[..., None]); ju = np.array([176, 168, 152]) / 255 * (1 + .05 * ruido(s, 200, 6)[..., None]); c = ju * (1 - p[..., None]) + c * p[..., None]
    n = norm(h, .35); n[..., 2] = .85 - .72 * p; guardar('azulejo', c, n, 512, 2048); return 'azulejo'
def pliegue(_): # arrugas de tela suelta: crestas deformadas; B = altura
    s = 1024; y, x = np.mgrid[0:s, 0:s]; h = np.zeros((s, s)); m = lambda a, u, v: a[np.mod(v.astype(int), s), np.mod(u.astype(int), s)]
    for i, (k, w, an) in enumerate(((5, 1., .6), (9, .5, 1.6), (17, .2, 1.))):
        a = ruido(s, k, 20 + i, an); u = x + 60 * ruido(s, 3, 30 + i); v = y + 60 * ruido(s, 3, 40 + i); h += w * np.exp(-np.abs(m(a, u, v)) * 1.7)
    f = np.fft.fft2(h); q = np.fft.fftfreq(s) * s; X, Y = np.meshgrid(q, q); h = np.real(np.fft.ifft2(f * np.exp(-(np.hypot(X, Y) / 70) ** 2))); n = norm(h, 9); n[..., 2] = (h - h.min()) / (h.max() - h.min()); guardar('pliegue', n, n, 512, 1024)
    for c in ('t1', 't2'): os.remove(f'{A}/{c}/c_pliegue_d.webp')
    return 'pliegue'
if __name__ == '__main__':
    with cf.ProcessPoolExecutor(4) as P:
        for j in [P.submit(azulejo, 0), P.submit(pliegue, 0)] + [P.submit(mat, x) for x in M.items()]: print(j.result(), end=' ', flush=True)

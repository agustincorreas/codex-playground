"""Corto de terror: tratamiento cuadro a cuadro (sin textos salvo el título).
Tiempo retorcido (reversa, bucles, cámara lenta, movimiento a saltos), cuerpos que se tuercen (slit-scan), apariciones por doble
exposición, simetrías, eco en túnel, cuatro looks (luna fría, visión nocturna, negativo, rojo) y daño de película que termina en quemadura.
uso: python3 -I fx.py <crudo> <salida.mp4> <carpeta-tipografías> [--preview t1,t2,... <carpeta>]"""
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30; SW, SH = 576, 1024
src, out, FONTS = sys.argv[1:4]
PREVIEW = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 4 else None
PDIR = sys.argv[6] if PREVIEW else None
HIT, CUT, END, TOTAL = 54.9, 58.6, 62.6, 63.0
STUTTER = [22.0, 37.2, 44.0, 50.6]
STROBE = [(13.8, 17.3), (29.0, 32.1), (41.2, 45.2)]
MIRROR = [(38.5, 41.2), (45.2, 49.0)]
rng = np.random.default_rng(7)
def sm(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)
def within(t, spans): return any(a <= t < b for a, b in spans)
def ip(t, xs, ys): return float(np.interp(t, xs, ys))

b = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f"fps={FPS},hqdn3d=2:2:5:5,scale={SW}:{SH}", '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], capture_output=True).stdout
SRC = np.frombuffer(b, np.uint8).reshape(-1, SH, SW, 3); NS = len(SRC)
sy, sx = np.mgrid[0:SH, 0:SW].astype(np.float32); ROWS = np.arange(SH)
GH1 = SRC[int(44.5 * FPS)]
GH2 = SRC[int(47.0 * FPS)].copy(); GH2[:, :SW // 2] = GH2[:, SW // 2:][:, ::-1]

def src_time(t):
    st = t
    for a in STUTTER:
        if a <= t < a + .9: return a - .3 + ((t - a) % .3)
    if 26 <= t < 29: st = 29 - (t - 26)
    elif 52.4 <= t < HIT: st = 52.4 + (t - 52.4) * .5
    elif HIT <= t < HIT + .6: st = 53.65
    if within(t, STROBE): st = np.floor(st * 7.5) / 7.5
    return st
def frame_src(x):
    x = min(max(x, 0), NS - 1.001); i = int(x); a = x - i
    return SRC[i] if a < .02 else cv2.addWeighted(SRC[i], 1 - a, SRC[i + 1], a, 0)

def twisted(t):
    st = src_time(t)
    S = ip(t, [19, 21, 25.5, 26, 41.2, 42, 45, 45.2, 49, 50, 52.3, 52.4], [0, 10, 16, 0, 0, 14, 18, 0, 0, 12, 20, 0])
    if S > .5 and not any(a <= t < a + .9 for a in STUTTER):       # cada fila viene de otro instante: los cuerpos se retuercen
        idx = np.clip(np.round(st * FPS - S * (.5 + .5 * np.sin(ROWS / SH * 6.283 + t * 1.5))), 0, NS - 1).astype(int)
        f = SRC[idx, ROWS]
    else: f = frame_src(st * FPS)
    a = ip(t, [7.3, 7.4, 7.55, 7.65, 10.4, 13.2, 13.7, 13.8], [0, .28, .28, 0, 0, .32, .32, 0])
    if a > 0: f = cv2.max(f, cv2.convertScaleAbs(GH1, alpha=a * (.55 + .45 * rng.random())))        # aparición en el campo vacío
    A = 5.5 * sm((t - 14) / 34); T = ip(t, [29, 30, 32, 32.1, 49, 52, 58.6], [0, .2, .2, 0, 0, .22, .22])
    if A > .05 or T > 0:
        mx = sx + A * np.sin(sy / 55 + t * 1.1) + A * .5 * np.sin(sy / 17 - t * 2.3)
        my = SH * .52 + (sy - SH * .52) * (1 - T) + A * .6 * np.sin(sx / 70 + t * .9)                 # T: figuras más altas y flacas
        f = cv2.remap(f, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    for a0, b0 in MIRROR:
        if a0 <= t < b0:
            m = f.copy(); m[:, :SW // 2] = f[:, SW // 2:][:, ::-1]
            k = min(1, (t - a0) / .5, (b0 - t) / .3); f = cv2.addWeighted(f, 1 - k, m, k, 0)
    return cv2.resize(f, (W, H), interpolation=cv2.INTER_LANCZOS4)

# --- looks ---
x = np.arange(256) / 255.0
def lut3(bf, gf, rf): return [np.clip(c * 255, 0, 255).astype(np.uint8) for c in (bf, gf, rf)]
v = np.clip(x ** .55 * 1.5, 0, 1); hi = np.clip(v - .8, 0, 1)
L_NV = lut3(v * .30 + hi * 3, v, v * .16 + hi * 3.5)
v = 1 - np.clip(x ** .5 * 1.55 - .08, 0, 1); v = np.clip((v - .5) * 1.5 + .42, 0, 1)
L_NEG = lut3(v * .98, v * .93, v * .84)
v = np.clip((x ** .7 - .3) * 1.9, 0, 1); hi = np.clip(v - .75, 0, 1)
L_RED = lut3(v * .03 + hi * .5, v * .04 + hi * 1.2, v * .95 + .04)
LUT = (np.clip((x ** .74 - .5) * 1.3 + .47, 0, 1) * 255).astype(np.uint8)
lum = np.array([.114, .587, .299]); TINT = np.array([[1.08], [1.03], [.82]])
def mono(g, l3): return cv2.merge([cv2.LUT(g, l) for l in l3])
def weights(t):
    nv = ip(t, [15.5, 19, 25.8, 26, 29, 29.2, 31.8, 32.1], [0, 1, 1, 0, 0, 1, .4, 0])
    neg = ip(t, [26, 26.1, 28.9, 29, 45.2, 45.8, 48.6, 49], [0, 1, 1, 0, 0, .75, .75, 0])
    if 34 <= t < 38.5: neg = sm((np.sin((t - 34) * 2.6 - 1.2) - .35) * 3)
    red = ip(t, [47, 49, 52, 58.6], [0, .25, 1, 1])
    return nv, neg, red
def look(f, t):
    nv, neg, red = weights(t)
    if HIT <= t < HIT + .6: neg = 1.0 if int((t - HIT) * FPS) % 4 < 2 and t - HIT < .4 else 0.0
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    s_ = .34 - .26 * sm((t - 34) / 10)
    o = cv2.LUT(cv2.transform(f, (np.eye(3) * s_ + (1 - s_) * lum[None, :]) * TINT), LUT)
    if nv > 0: o = cv2.addWeighted(o, 1 - nv, mono(g, L_NV), nv, 0)
    if red > 0: o = cv2.addWeighted(o, 1 - red, mono(g, L_RED), red, 0)
    if neg > 0: o = cv2.addWeighted(o, 1 - neg, mono(g, L_NEG if red < .5 else [L_NEG[0] // 6, L_NEG[1] // 6, L_NEG[2]]), neg, 0)
    small = cv2.resize(o, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    br = cv2.GaussianBlur(cv2.subtract(small, 150), (0, 0), 7)
    return cv2.add(o, cv2.resize(cv2.convertScaleAbs(br, alpha=1.7 + 1.2 * nv), (W, H), interpolation=cv2.INTER_LINEAR))

# --- película dañada ---
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W * .78)) ** 2 + ((yy - H * .47) / (H * .66)) ** 2)
VIG = np.repeat(np.clip(1.08 - r ** 2.2 * 1.3, .04, 1.0)[..., None], 3, 2)
GRAIN = [cv2.resize(rng.normal(0, 15, (H // 2, W // 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR) for _ in range(6)]
BURN = cv2.resize(cv2.GaussianBlur(rng.random((60, 34)).astype(np.float32), (0, 0), 2.2), (W, H), interpolation=cv2.INTER_CUBIC)
BURN = (np.argsort(np.argsort(BURN.ravel())).reshape(H, W) / (H * W)).astype(np.float32)   # uniforme: k = fracción quemada
def film(f, t, i, e):
    b_, g_, r_ = cv2.split(f); c = (W / 2, H / 2)                     # aberración cromática
    r_ = cv2.warpAffine(r_, cv2.getRotationMatrix2D(c, 0, 1.008 + .02 * e), (W, H), borderMode=cv2.BORDER_REFLECT)
    b_ = cv2.warpAffine(b_, cv2.getRotationMatrix2D(c, 0, .993 - .02 * e), (W, H), borderMode=cv2.BORDER_REFLECT)
    f = cv2.merge([b_, g_, r_])
    y0 = int(((t * .19) % 1) * (H + 400)) - 200                       # banda de arrastre que baja
    if 0 < y0 < H - 130 and t > 13.8:
        f[y0:y0 + 110] = np.roll(f[y0:y0 + 110], int(rng.integers(-60, 60)), 1)
        f[y0:y0 + 110:3] = cv2.add(f[y0:y0 + 110:3], int(rng.integers(20, 70)))
    for _ in range(int(rng.random() < .3) + int(rng.random() < .1)):  # rayas y polvo
        xs = int(rng.integers(0, W)); cv2.line(f, (xs, 0), (xs + int(rng.integers(-8, 8)), H), (150, 150, 150), 1)
    for _ in range(rng.poisson(.8)):
        cv2.circle(f, (int(rng.integers(0, W)), int(rng.integers(0, H))), int(rng.integers(2, 7)), (8, 8, 8), -1)
    xf = f.astype(np.float32)
    fl = 1 - .1 * rng.random()
    if rng.random() < (.06 if t > 19 else .025): fl *= .5
    xf = xf * VIG * fl + GRAIN[int(rng.integers(0, 6))][::(1 if i % 2 else -1), ::(1 if i % 3 else -1), None]
    if 56.0 <= t < CUT:                                               # la película se quema
        k = sm((t - 56.0) / 2.55) * 1.08; d = (BURN - (1 - k))[..., None]      # d>0: quemado; borde naranja, centro negro
        rim = np.clip(1 - np.abs(d - .03) / .06, 0, 1); core = np.clip(d / .03, 0, 1)
        xf = xf * (1 - core) + rim * np.array([30, 130, 255], np.float32) * (.8 + .2 * rng.random()) + np.clip(1 - np.abs(d - .02) / .012, 0, 1) * 120
    return np.clip(xf, 0, 255).astype(np.uint8)

fnt = ImageFont.truetype(f"{FONTS}/SpecialElite-Regular.ttf", 60)
img = Image.new('L', (W, 200), 0); ImageDraw.Draw(img).text((W // 2, 100), "e l   m a i z a l", font=fnt, fill=255, anchor='mm')
TITLE = np.asarray(img.filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)[..., None] / 255

def frame_at(t, i, trail):
    e = np.exp(-(t - HIT) / .3) if t >= HIT else 0.0
    if t >= END: f = np.zeros((H, W, 3), np.uint8)
    elif t >= CUT:
        a = sm((t - 59.6) / 2.8) * .62 * (.6 + .4 * rng.random()); z = 1.0 + .08 * (t - CUT) / 4
        g = cv2.resize(GH2, (W, H), interpolation=cv2.INTER_LANCZOS4)
        g = cv2.warpAffine(g, cv2.getRotationMatrix2D((W * .5, H * .45), 0, z), (W, H), borderMode=cv2.BORDER_REFLECT)
        f = cv2.convertScaleAbs(look(g, 40.0), alpha=a)
    else:
        f = twisted(t)
        if t < 13.8: z = 1.0 + .12 * sm(t / 13.8)
        elif t >= 47: z = 1.05 + .10 * sm((t - 47) / 7.9)
        else: z = 1.05 + .015 * np.sin(t * .7)
        M = cv2.getRotationMatrix2D((W / 2, H / 2), float(rng.normal(0, 1.3) * e + .3 * np.sin(t * 1.3)), z + .2 * min(e, 1))
        M[0, 2] += rng.normal(0, 26) * e + 3 * np.sin(t * 2.1); M[1, 2] += rng.normal(0, 26) * e + 3 * np.cos(t * 1.7) + rng.normal(0, 1.2)
        f = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        if trail is not None and (19 <= t < 32 or 34 <= t < CUT):
            if t >= 34:                                               # eco en túnel: la estela se aleja girando
                k = sm((t - 34) / 6)
                trail = cv2.warpAffine(trail, cv2.getRotationMatrix2D((W / 2, H * .45), .35 * k, 1 + .022 * k), (W, H), borderMode=cv2.BORDER_REFLECT)
            trail = cv2.max(f, cv2.convertScaleAbs(trail, alpha=.90 + .05 * sm((t - 19) / 30))); f = cv2.addWeighted(f, .45, trail, .55, 0)
        else: trail = f.copy()
        f = look(f, t)
    f = film(f, t, i, e)
    if 1.0 <= t < 4.4:
        a = min(1, (t - 1.0) / 1.0, (4.4 - t) / .8) * (.75 + .2 * rng.random()); y = 1290
        f[y:y + 200] = np.clip(f[y:y + 200] * (1 - TITLE * a) + np.array([205, 222, 226]) * TITLE * a, 0, 255).astype(np.uint8)
    return f, trail

if PREVIEW:
    for t in PREVIEW:
        trail = None
        for k in range(12): f, trail = frame_at(max(t - (11 - k) / FPS, 0), k, trail)
        cv2.imwrite(f"{PDIR}/p_{t:05.1f}.jpg", f)
    sys.exit()
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], stdin=subprocess.PIPE)
trail = None
for i in range(int(TOTAL * FPS)):
    f, trail = frame_at(i / FPS, i, trail)
    enc.stdin.write(f.tobytes())
    if i % 300 == 0: print(i, flush=True)
enc.stdin.close(); enc.wait()

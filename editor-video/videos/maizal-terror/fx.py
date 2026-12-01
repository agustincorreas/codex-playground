"""Tratamiento de terror cuadro a cuadro: grado frío, estela fantasma, grano, viñeta, parpadeo, glitch y textos.
uso: python3 -I fx.py <crudo> <salida.mp4> <carpeta-tipografías> [--preview t1,t2,... <carpeta>]"""
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30
src, out, FONTS = sys.argv[1:4]
PREVIEW = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 4 else None
PDIR = sys.argv[6] if PREVIEW else None
CUT, TOTAL = 58.6, 63.0
HITS = [(18.8, .35), (33.8, .4), (54.9, 1.3), (58.6, 1.0)]
BLACK = [(17.3, 18.75), (32.1, 33.75)]
GHOST = [(19.0, 32.0), (34.0, 58.6)]
MIRROR = [(38.5, 41.2), (45.2, 49.0)]
STUTTER = [22.0, 37.2, 44.0, 50.6]
FLASH = [(9.5, 36.6), (24.3, 53.45), (41.7, 53.5), (50.2, 14.0)]   # (momento, cuadro del crudo que aparece 2 cuadros)
LOOP = 61.9
SW, SH = 576, 1024
rng = np.random.default_rng(7)

def font(name, size): return ImageFont.truetype(f"{FONTS}/{name}", size)
def text_layer(lines, fnt, color, glow=0, glow_color=None, spacing=10):
    """devuelve (bgr float, alpha float, x, y) de un bloque de texto centrado horizontalmente"""
    img = Image.new('RGBA', (W, 700), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.multiline_text((W // 2, 350), lines, font=fnt, fill=color, anchor='mm', align='center', spacing=spacing)
    if glow:
        g = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
        gd.multiline_text((W // 2, 350), lines, font=fnt, fill=glow_color or color, anchor='mm', align='center', spacing=spacing)
        g = g.filter(ImageFilter.GaussianBlur(glow)); img = Image.alpha_composite(Image.alpha_composite(g, g), img)
    a = np.asarray(img).astype(np.float32)
    return a[..., 2::-1].copy(), a[..., 3:4] / 255.0
def comp(frame, layer, yc, alpha=1.0, dx=0, dy=0):
    bgr, a = layer; y0 = int(yc - 350 + dy)
    ys, ye = max(0, y0), min(H, y0 + 700)
    if ye <= ys: return
    b = bgr[ys - y0:ye - y0]; al = a[ys - y0:ye - y0] * alpha
    if dx: b = np.roll(b, dx, 1); al = np.roll(al, dx, 1)
    reg = frame[ys:ye].astype(np.float32)
    frame[ys:ye] = np.clip(reg * (1 - al) + b * al, 0, 255).astype(np.uint8)

TYPE = font('SpecialElite-Regular.ttf', 62); CREEP = font('Creepster-Regular.ttf', 170)
TITLE = font('Creepster-Regular.ttf', 250); SMALL = font('SpecialElite-Regular.ttf', 42); HUDF = font('VT323-Regular.ttf', 58)
RED = (200, 12, 12, 255); BONE = (228, 226, 214, 255)
MID = font('SpecialElite-Regular.ttf', 56)
def cap(txt): return text_layer(txt, TYPE, BONE, 6, (0, 0, 0, 255))
C0 = cap("Dicen que con luna llena…")
CAPS = [(4.3, 8.1, C0, 1400), (8.7, 12.9, cap("…algo sale del maizal."), 1400), (20.5, 23.5, cap("Entraron cinco."), 1400),
        (27.0, 29.6, cap("Contalas de nuevo."), 1400), (36.0, 39.5, cap("Ahora son seis."), 1400),
        (45.6, 48.8, cap("¿Por qué no se mueven?"), 1400), (50.0, 52.2, cap("No la mires."), 1400), (LOOP + .2, 63.1, C0, 1400)]
BLK = [(17.42, 18.72, text_layer("no las cuentes.", MID, BONE), 960),
       (32.22, 33.72, text_layer("una no vino\ncon ustedes.", MID, BONE), 960)]
T_TITLE = text_layer("E L   M A I Z A L", font('SpecialElite-Regular.ttf', 92), BONE, 10, (120, 0, 0, 255))
T_SUB = text_layer("¿las contaste bien?", MID, BONE)

def hud(frame, t):
    date, rec = "30/11/2026", "REC"
    if t >= LOOP: t -= LOOP
    if t < 17.3: s = int(22 + t)
    elif t < 33.75: s = 40 + int(t * 2) % 2
    elif t < 54.9:
        s = 40 - int((t - 33.75) * 3)
        if int(t * FPS) % 23 < 5: date = "00/00/0000"
        if int(t * FPS) % 97 < 5: rec = "TE VEO"
    else: s = None
    s = 0 if s is None else s; hh, mm, ss = 21, 29 + s // 60, s % 60
    if t >= 54.9: hh, mm, ss, date = 3, 33, 33, "00/00/0000"
    img = Image.new('RGBA', (W, 120), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    if t % 1.0 < .55: d.ellipse((70, 42, 104, 76), fill=(230, 20, 20, 255))
    d.text((120, 60), rec, font=HUDF, fill=(235, 235, 235, 255), anchor='lm')
    d.text((W - 70, 60), f"{date}  {hh:02d}:{mm:02d}:{ss:02d}", font=HUDF, fill=(235, 235, 235, 255), anchor='rm')
    a = np.asarray(img).astype(np.float32); al = a[..., 3:4] / 255 * .85
    y = 300; frame[y:y + 120] = (frame[y:y + 120] * (1 - al) + a[..., 2::-1] * al).astype(np.uint8)

# máscara: viñeta + líneas de barrido
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W * .78)) ** 2 + ((yy - H * .47) / (H * .66)) ** 2)
VIG = np.clip(1.08 - r ** 2.2 * 1.25, .05, 1.0); VIG[::4] *= .9; VIG[1::4] *= .96
VIG = np.repeat(VIG[..., None], 3, 2)
GRAIN = [cv2.resize(rng.normal(0, 11, (H // 2, W // 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR) for _ in range(6)]
# desaturar + virar a verde azulado (BGR)
lum = np.array([.114, .587, .299]); TINT = np.array([[1.02], [1.06], [.84]])
LUT = (np.clip(((np.arange(256) / 255.0) ** .74 - .5) * 1.3 + .47, 0, 1) * 255).astype(np.uint8)

def hit_env(t):
    e = 0.0
    for th, g in HITS:
        if t >= th: e = max(e, g * np.exp(-(t - th) / .33))
    return e
def within(t, spans): return any(a <= t < b for a, b in spans)
def sm(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)

def glitch(f, e):
    f = f.copy(); sh = int(18 * e) + 2
    f[..., 2] = np.roll(f[..., 2], sh, 1); f[..., 0] = np.roll(f[..., 0], -sh, 1)
    for _ in range(int(3 + 7 * e)):
        y = rng.integers(0, H - 10); h = rng.integers(8, 120); f[y:y + h] = np.roll(f[y:y + h], int(rng.integers(-140, 140) * min(e, 1)), 1)
    return f

def src_time(t):
    for a in STUTTER:
        if a <= t < a + .9: return a - .3 + ((t - a) % .3)
    if 26 <= t < 29: return 29 - (t - 26)
    if 52.4 <= t < 55.0: return 52.4 + (t - 52.4) * .5
    return t
def src_frame(st):
    x = min(max(st * FPS, 0), len(SRC) - 1.001); i = int(x); a = x - i
    return SRC[i] if a < .02 else cv2.addWeighted(SRC[i], 1 - a, SRC[i + 1], a, 0)
sy, sx = np.mgrid[0:SH, 0:SW].astype(np.float32)
def twisted(t):
    f = src_frame(src_time(t))
    A = 5.5 * sm((t - 14) / 34)
    if A > .05:
        mx = sx + A * np.sin(sy / 55 + t * 1.1) + A * .5 * np.sin(sy / 17 - t * 2.3)
        my = sy + A * .6 * np.sin(sx / 70 + t * .9)
        f = cv2.remap(f, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    for a, b in MIRROR:
        if a <= t < b:
            m = f.copy(); m[:, :SW // 2] = f[:, SW // 2:][:, ::-1]
            k = min(1, (t - a) / .5, (b - t) / .3); f = cv2.addWeighted(f, 1 - k, m, k, 0)
    return cv2.resize(f, (W, H), interpolation=cv2.INTER_LANCZOS4)
def process(raw, t, trail):
    e = hit_env(t)
    if t < 13.8: z = 1.0 + .12 * sm(t / 13.8)
    elif t >= 47: z = 1.05 + .10 * sm((t - 47) / 7.9)
    else: z = 1.05 + .015 * np.sin(t * .7)
    z += .16 * min(e, 1)
    M = cv2.getRotationMatrix2D((W / 2, H / 2), float(rng.normal(0, 1.1) * e + .25 * np.sin(t * 1.3)), z)
    M[0, 2] += rng.normal(0, 24) * e + 3 * np.sin(t * 2.1); M[1, 2] += rng.normal(0, 24) * e + 3 * np.cos(t * 1.7)
    f = cv2.warpAffine(raw, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if within(t, GHOST) and trail is not None:
        trail = cv2.max(f, cv2.convertScaleAbs(trail, alpha=.90 + .05 * sm((t - 19) / 30))); f = cv2.addWeighted(f, .45, trail, .55, 0)
    else: trail = f.copy()
    s_ = .38 - .28 * sm((t - 14) / 36); f = cv2.LUT(cv2.transform(f, (np.eye(3) * s_ + (1 - s_) * lum[None, :]) * TINT), LUT)
    sm_ = cv2.resize(f, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    br = cv2.GaussianBlur(cv2.subtract(sm_, 150), (0, 0), 6)
    f = cv2.add(f, cv2.resize(cv2.convertScaleAbs(br, alpha=1.5), (W, H), interpolation=cv2.INTER_LINEAR))
    return f, trail, e

def finish(f, t, e, i):
    if e > .22: f = glitch(f, e)
    for th, g in HITS:
        if g > .8 and th < CUT and 0 <= t - th < 3.5 / FPS and int((t - th) * FPS) % 2 == 0: f = 255 - f
    x = f.astype(np.float32)
    if e > .05: x[..., 2] += 70 * min(e, 1.2); x[..., :2] *= 1 - .25 * min(e, 1)
    fl = 1 - .07 * rng.random()
    if rng.random() < (.05 if within(t, GHOST) else .02): fl *= .55
    x = x * VIG * fl + GRAIN[int(rng.integers(0, 6))][::(1 if i % 2 else -1), ::(1 if i % 3 else -1), None]
    return np.clip(x, 0, 255).astype(np.uint8)

def overlays(f, t):
    for a, b, lay, y in CAPS:
        if a <= t < b: comp(f, lay, y, min(1, (t - a) / .5, (b - t) / .4) * (.82 + .18 * rng.random()), dy=int(rng.integers(-1, 2)))
    for a, b, lay, y in BLK:
        if a <= t < b:
            k = min(1, (t - a) / .4); comp(f, lay, y, .8 * k); comp(f, lay, y, .3 * k, dx=int(14 * np.sin(t * 5)), dy=int(40 + 10 * np.sin(t * 3)))
    if 59.4 <= t < LOOP:
        k = t - 59.4; a = min(1, k / 1.2) * (.8 + .2 * rng.random())
        comp(f, T_TITLE, 900, a, dx=int(rng.integers(-2, 3)))
        if k > 1.3: comp(f, T_SUB, 1040, min(1, (k - 1.3) / .6) * .9)
    if t < CUT or t >= LOOP: hud(f, t)

def frame_at(raw, t, i, trail):
    fl = [sf for ft, sf in FLASH if 0 <= t - ft < 2 / FPS]
    if t >= LOOP: f, trail, e = process(cv2.resize(src_frame(t - LOOP), (W, H), interpolation=cv2.INTER_LANCZOS4), 0.0, None)
    elif t >= CUT: f = np.zeros((H, W, 3), np.uint8); e = hit_env(t) * .4
    elif fl:
        f, _, e = process(cv2.resize(src_frame(fl[0]), (W, H), interpolation=cv2.INTER_LANCZOS4), t, None); f = cv2.convertScaleAbs(f, alpha=1.25); e = 0
    else: f, trail, e = process(twisted(t), t, trail)
    if any(abs(t - x) < 1.5 / FPS for x in (26.0, 29.0) + tuple(STUTTER)): e = max(e, .45)
    f = finish(f, t, e, i)
    if CUT <= t < LOOP and e > .2: f = glitch(f, e)
    overlays(f, t)
    return f, trail

b = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f"fps={FPS},hqdn3d=2:2:5:5,scale={SW}:{SH}", '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], capture_output=True).stdout
SRC = np.frombuffer(b, np.uint8).reshape(-1, SH, SW, 3)
if PREVIEW:
    for t in PREVIEW:
        trail = None
        for k in range(10): f, trail = frame_at(None, max(t - (9 - k) / FPS, 0), k, trail)
        cv2.imwrite(f"{PDIR}/p_{t:05.1f}.jpg", f)
    sys.exit()
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], stdin=subprocess.PIPE)
trail = None
for i in range(int(TOTAL * FPS)):
    f, trail = frame_at(None, i / FPS, i, trail)
    enc.stdin.write(f.tobytes())
    if i % 300 == 0: print(i, flush=True)
enc.stdin.close(); enc.wait()

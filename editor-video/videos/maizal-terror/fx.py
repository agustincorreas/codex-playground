"""Tratamiento de terror cuadro a cuadro: grado frío, estela fantasma, grano, viñeta, parpadeo, glitch y textos.
uso: python3 -I fx.py <crudo> <salida.mp4> <carpeta-tipografías> [--preview t1,t2,... <carpeta>]"""
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30
src, out, FONTS = sys.argv[1:4]
PREVIEW = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 4 else None
PDIR = sys.argv[6] if PREVIEW else None
CUT, TOTAL = 58.6, 63.0
HITS = [(13.8, .55), (18.8, .9), (33.8, .9), (52.9, 1.3), (58.6, 1.0)]
BLACK = [(17.3, 18.75), (32.1, 33.75)]
GHOST = [(19.0, 32.0), (34.0, 52.5)]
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
CAPS = [(4.3, 8.1, text_layer("Dicen que con luna llena…", TYPE, BONE, 6, (0, 0, 0, 255)), 1400),
        (8.7, 12.9, text_layer("…algo sale del maizal.", TYPE, BONE, 6, (0, 0, 0, 255)), 1400)]
BLK = [(17.42, 18.72, text_layer("NO ESTÁN\nSOLOS", CREEP, RED, 18), 900),
       (32.22, 33.72, text_layer("CORRAN", font('Creepster-Regular.ttf', 230), RED, 18), 900)]
T_TITLE = text_layer("EL\nMAIZAL", TITLE, RED, 26, spacing=0)
T_SUB = text_layer("basado en hechos (casi) reales", SMALL, BONE)

def hud(frame, t):
    s = int(22 + t); hh, mm, ss = 21, 29 + s // 60, s % 60
    img = Image.new('RGBA', (W, 120), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    if t % 1.0 < .55: d.ellipse((70, 42, 104, 76), fill=(230, 20, 20, 255))
    d.text((120, 60), "REC", font=HUDF, fill=(235, 235, 235, 255), anchor='lm')
    d.text((W - 70, 60), f"30/11/2026  {hh}:{mm:02d}:{ss:02d}", font=HUDF, fill=(235, 235, 235, 255), anchor='rm')
    a = np.asarray(img).astype(np.float32); al = a[..., 3:4] / 255 * .85
    y = 300; frame[y:y + 120] = (frame[y:y + 120] * (1 - al) + a[..., 2::-1] * al).astype(np.uint8)

# máscara: viñeta + líneas de barrido
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W * .78)) ** 2 + ((yy - H * .47) / (H * .66)) ** 2)
VIG = np.clip(1.08 - r ** 2.2 * 1.25, .05, 1.0); VIG[::4] *= .9; VIG[1::4] *= .96
VIG = np.repeat(VIG[..., None], 3, 2)
GRAIN = [cv2.resize(rng.normal(0, 11, (H // 2, W // 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR) for _ in range(6)]
# desaturar + virar a verde azulado (BGR)
s = .38; lum = np.array([.114, .587, .299]); Mx = (np.eye(3) * s + (1 - s) * lum[None, :]) * np.array([[1.02], [1.06], [.84]])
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

def process(raw, t, trail):
    e = hit_env(t)
    if t < 13.8: z = 1.0 + .12 * sm(t / 13.8)
    elif t >= 47: z = 1.05 + .09 * sm((t - 47) / 5.9) * (1 if t < 52.9 else 0) + (.04 if t >= 52.9 else 0)
    else: z = 1.05 + .015 * np.sin(t * .7)
    z += .16 * min(e, 1)
    M = cv2.getRotationMatrix2D((W / 2, H / 2), float(rng.normal(0, 1.1) * e + .25 * np.sin(t * 1.3)), z)
    M[0, 2] += rng.normal(0, 24) * e + 3 * np.sin(t * 2.1); M[1, 2] += rng.normal(0, 24) * e + 3 * np.cos(t * 1.7)
    f = cv2.warpAffine(raw, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if within(t, GHOST) and trail is not None:
        trail = cv2.max(f, cv2.convertScaleAbs(trail, alpha=.90)); f = cv2.addWeighted(f, .5, trail, .5, 0)
    else: trail = f.copy()
    f = cv2.LUT(cv2.transform(f, Mx), LUT)
    sm_ = cv2.resize(f, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    br = cv2.GaussianBlur(cv2.subtract(sm_, 150), (0, 0), 6)
    f = cv2.add(f, cv2.resize(cv2.convertScaleAbs(br, alpha=1.5), (W, H), interpolation=cv2.INTER_LINEAR))
    return f, trail, e

def finish(f, t, e, i):
    if e > .22: f = glitch(f, e)
    for th, g in HITS:
        if g > .8 and th < CUT and 0 <= t - th < 2.5 / FPS and int((t - th) * FPS) != 1: f = 255 - f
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
        if a <= t < b and rng.random() > .12: comp(f, lay, y, .75 + .25 * rng.random(), dx=int(rng.integers(-6, 7)), dy=int(rng.integers(-4, 5)))
    if t >= 59.4:
        k = t - 59.4; a = min(1, k / .08) * (.8 + .2 * rng.random()) * min(1, (TOTAL - t) / .7)
        if not (.25 < k < .33 or .55 < k < .6): comp(f, T_TITLE, 880, a, dx=int(rng.integers(-3, 4)) + (int(rng.integers(-60, 60)) if k < .5 else 0))
        if k > 1.1: comp(f, T_SUB, 1250, min(1, (k - 1.1) / .6) * min(1, (TOTAL - t) / .7) * .9)
    if t < CUT: hud(f, t)

def frame_at(raw, t, i, trail):
    if t >= CUT: f = np.zeros((H, W, 3), np.uint8); e = hit_env(t) * .4
    else: f, trail, e = process(raw, t, trail)
    f = finish(f, t, e, i)
    if t >= CUT and e > .2: f = glitch(f, e)
    overlays(f, t)
    return f, trail

VF = f"fps={FPS},hqdn3d=2:2:5:5,scale={W}:{H}:flags=lanczos"
if PREVIEW:
    for t in PREVIEW:
        raw = None
        if t < CUT:
            b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(max(t - .4, 0)), '-i', src, '-vf', VF, '-frames:v', '13', '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], capture_output=True).stdout
            fr = np.frombuffer(b, np.uint8).reshape(-1, H, W, 3); trail = None
            for k, raw in enumerate(fr): f, trail = frame_at(raw, t - .4 + k / FPS if t >= .4 else k / FPS, k, trail)
        else: f, _ = frame_at(None, t, 3, None)
        cv2.imwrite(f"{PDIR}/p_{t:05.1f}.jpg", f)
    sys.exit()
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', VF, '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], stdin=subprocess.PIPE)
trail = None
for i in range(int(TOTAL * FPS)):
    t = i / FPS; raw = None
    if t < CUT:
        b = dec.stdout.read(W * H * 3)
        raw = np.frombuffer(b, np.uint8).reshape(H, W, 3) if len(b) == W * H * 3 else np.zeros((H, W, 3), np.uint8)
    f, trail = frame_at(raw, t, i, trail)
    enc.stdin.write(f.tobytes())
    if i % 300 == 0: print(i, flush=True)
dec.kill(); enc.stdin.close(); enc.wait()

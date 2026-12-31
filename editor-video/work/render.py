"""Frame-accurate compositor: source video (EDL cuts + animated zoom + grade) + RGBA overlay frames + final audio -> mp4.

usage: render.py <project.json> <out.mp4> [--t0 SEC --t1 SEC] [--scale 0.5] [--crf N] [--preset P] [--no-overlay] [--stills DIR t1,t2,...]

project.json:
  src, fps, w, h
  segments: [{in, out}]  kept source spans in seconds (same list the audio builder uses)
  grade: ffmpeg filter chain applied on decode (optional)
  zoom: keyframes over OUTPUT time [{t, s, cx, cy, ease}] ; s>=1, (cx,cy) = source pixel kept at frame centre.
        ease on a keyframe describes how we ARRIVE at it from the previous one: 'cut' (hold previous, jump at t), 'linear', 'inout', 'out'.
  overlay_dir: directory with manifest.json + RGBA PNGs (optional)
  audio: wav to mux (optional)
  cutaways: [{file, src_in, t0, t1, push}] full-frame inserts (close-ups filmed apart): from t0 to t1 of the edit they replace the picture, the voice goes on;
        captions and front titles stay on top, back graphics are not drawn (there is no speaker to sit behind).
"""
import sys, json, subprocess, os, math, argparse
import numpy as np, cv2

ap = argparse.ArgumentParser()
ap.add_argument("project"); ap.add_argument("out")
ap.add_argument("--t0", type=float, default=0.0); ap.add_argument("--t1", type=float, default=None)
ap.add_argument("--scale", type=float, default=1.0)
ap.add_argument("--crf", type=int, default=16); ap.add_argument("--preset", default="slow")
ap.add_argument("--no-overlay", action="store_true")
ap.add_argument("--stills", nargs=2, default=None, help="DIR and comma separated output times: write JPG stills instead of a video")
a = ap.parse_args()

P = json.load(open(a.project))
W, H, FPS = P["w"], P["h"], P["fps"]
SK = float(P.get("src_scale", 1.0)); SW, SH = int(round(W * SK)), int(round(H * SK))     # source decoded above the output size (4K footage), so punch-ins keep real detail
BW = P.get("bw")                             # [t0, t1] of the edit in black and white (blooper hook); graphics keep their colour
BWS = [] if not BW else ([BW] if not isinstance(BW[0], (list, tuple)) else BW)      # one range or several
GL = [int(round(t * P["fps"])) for t in P.get("glitch") or []]                          # cuts with a digital glitch over them
segs = P["segments"]
acc = [0.0]
for s in segs: acc.append(acc[-1] + (s["out"] - s["in"]))
total = acc[-1]
FRZ = P.get("freeze")                       # {"at": edit time where the picture holds, "dim": 0..1}
N = int(round(P.get("duration", total) * FPS)) if FRZ else int(round(total * FPS))

def src_frame_for(k):
    t = k / FPS + 1e-3                   # tolerance: cut times are frame-snapped but stored with 3 decimals
    i = min(len(segs) - 1, max(0, int(np.searchsorted(acc, t, side="right") - 1)))
    return int(math.floor((segs[i]["in"] + (t - acc[i])) * FPS + 1e-6))

src_idx = [src_frame_for(min(k, int(round(FRZ["at"] * FPS))) if FRZ else k) for k in range(N)]

EASE = {
    "linear": lambda u: u,
    "inout": lambda u: u * u * (3 - 2 * u),
    "out": lambda u: 1 - (1 - u) ** 3,
    "in": lambda u: u ** 3,
}
kf = sorted(P.get("zoom") or [{"t": 0, "s": 1.0}], key=lambda z: z["t"])
for z in kf:
    z.setdefault("ax", W / 2); z.setdefault("ay", H / 2)
def _centre(s, ax, ay):
    # zoom about an anchor: the anchor pixel keeps its screen position while the picture scales around it
    return ax + (W / 2 - ax) / s, ay + (H / 2 - ay) / s
def zoom_at(t):
    if t <= kf[0]["t"]:
        z = kf[0]; return (z["s"],) + _centre(z["s"], z["ax"], z["ay"])
    for i in range(1, len(kf)):
        if t < kf[i]["t"]:
            p, q = kf[i - 1], kf[i]
            e = q.get("ease", "cut")
            if e == "cut": return (p["s"],) + _centre(p["s"], p["ax"], p["ay"])
            u = EASE[e]((t - p["t"]) / max(1e-9, q["t"] - p["t"]))
            s = math.exp(math.log(p["s"]) + (math.log(q["s"]) - math.log(p["s"])) * u)   # geometric interpolation: constant-speed push
            return (s,) + _centre(s, p["ax"] + (q["ax"] - p["ax"]) * u, p["ay"] + (q["ay"] - p["ay"]) * u)
    z = kf[-1]; return (z["s"],) + _centre(z["s"], z["ax"], z["ay"])

def affine(s, cx, cy):
    # keep the crop window inside the frame
    hw, hh = W / (2 * s), H / (2 * s)
    cx = min(max(cx, hw), W - hw); cy = min(max(cy, hh), H - hh)
    return np.array([[s, 0, W / 2 - s * cx], [0, s, H / 2 - s * cy]], dtype=np.float64)

ovdir = None if a.no_overlay else P.get("overlay_dir")
manifest = None
if ovdir and os.path.exists(os.path.join(ovdir, "manifest.json")):
    manifest = json.load(open(os.path.join(ovdir, "manifest.json")))
bkdir = None if a.no_overlay else P.get("overlay_back_dir")
manifest_b = None
if bkdir and os.path.exists(os.path.join(bkdir, "manifest.json")):
    manifest_b = json.load(open(os.path.join(bkdir, "manifest.json")))
_cache = {"f": None, "img": None}
_cache_b = {"f": None, "img": None}
def overlay_for(k, manifest=None, ovdir=None, _cache=None):
    manifest = manifest if manifest is not None else globals()["manifest"]; ovdir = ovdir or globals()["ovdir"]; _cache = _cache if _cache is not None else globals()["_cache"]
    if not manifest or k >= len(manifest) or manifest[k] is None: return None
    f = manifest[k]
    if _cache["f"] != f:
        im = cv2.imread(os.path.join(ovdir, f), cv2.IMREAD_UNCHANGED)
        if im.ndim == 3 and im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)      # a fully opaque frame (full-frame picture) is saved without alpha
        al = im[:, :, 3]
        ys, xs = np.where(al > 0)
        if len(ys) == 0: _cache.update(f=f, img=None)
        else:
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            _cache.update(f=f, img=(y0, y1, x0, x1, im[y0:y1, x0:x1, :3].astype(np.uint16), al[y0:y1, x0:x1].astype(np.uint16)[:, :, None]))
    return _cache["img"]

# ---- person matte (Robust Video Matting) so "back" overlays sit behind the speaker
_rvm = {"sess": None, "rec": None, "last": -99}
MATTE_W, MATTE_H = 540, 960
def has_back(k): return bool(manifest_b) and 0 <= k < len(manifest_b) and manifest_b[k] is not None
MCACHE = P.get("matte_cache") or os.path.join(os.path.dirname(os.path.abspath(a.project)), "matte_cache")
def matte_src(frame, k):
    """Alpha matte (uint8, half-res) of the speaker for the un-zoomed source frame shown at output frame k; cached per source frame."""
    f = src_idx[k]
    fn = os.path.join(MCACHE, f"m_{f:06d}.png")
    if os.path.exists(fn):
        m = cv2.imread(fn, cv2.IMREAD_GRAYSCALE)
        if m is not None: return m
    import onnxruntime as ort
    if _rvm["sess"] is None:
        os.makedirs(MCACHE, exist_ok=True)
        so = ort.SessionOptions(); so.intra_op_num_threads = 4
        _rvm["sess"] = ort.InferenceSession(P.get("matte_model", ((os.environ.get("VIDEO_EDIT_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/models/rvm/rvm_resnet50_fp32.onnx")), so, providers=["CPUExecutionProvider"])
    if _rvm["rec"] is None or f != _rvm["last"] + 1:
        _rvm["rec"] = [np.zeros([1, 1, 1, 1], np.float32)] * 4      # reset temporal state on any discontinuity (cuts included)
    small = cv2.resize(frame, (MATTE_W, MATTE_H), interpolation=cv2.INTER_AREA)
    src = (small[:, :, ::-1].astype(np.float32) / 255.0).transpose(2, 0, 1)[None]
    r = _rvm["rec"]
    fgr, pha, *rec = _rvm["sess"].run([], {"src": src, "r1i": r[0], "r2i": r[1], "r3i": r[2], "r4i": r[3], "downsample_ratio": np.array([0.5], np.float32)})
    _rvm["rec"] = rec; _rvm["last"] = f
    m = np.clip(pha[0, 0] * 255 + 0.5, 0, 255).astype(np.uint8)
    cv2.imwrite(fn, m)
    return m

CUTW = [dict(c, k0=int(round(c["t0"] * FPS)), k1=int(round(c["t1"] * FPS))) for c in P.get("cutaways") or []]
_cw = {"i": None, "p": None, "j": -1, "im": None}
def cutaway_for(k):
    """Frame of the insert shown at output frame k (scaled and cropped to fill, same grade), or None."""
    i = next((i for i, c in enumerate(CUTW) if c["k0"] <= k < c["k1"]), None)
    if i is None: return None
    c = CUTW[i]; j = k - c["k0"]
    if _cw["i"] != i or j <= _cw["j"] - 1 or j > _cw["j"] + 1:
        if _cw["p"]: _cw["p"].kill(); _cw["p"].wait()
        _cw.update(i=i, j=j - 1, p=subprocess.Popen(["ffmpeg", "-v", "fatal", "-ss", f"{c['src_in'] + j / FPS:.4f}", "-i", c["file"], "-an", "-vf",
            f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:in_color_matrix=bt709:out_range=pc:flags=lanczos,crop={W}:{H},format=gbrp,{P.get('grade') or 'null'},format=bgr24",
            "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE, bufsize=W * H * 6))
    if j != _cw["j"]:
        b = _cw["p"].stdout.read(W * H * 3)
        if len(b) < W * H * 3: raise SystemExit(f"insert {c['file']} ends before {c['t1']:.2f}s of the edit")
        _cw.update(j=j, im=np.frombuffer(b, np.uint8).reshape(H, W, 3))
    z = 1.0 + c.get("push", 0.04) * j / max(1, c["k1"] - c["k0"])
    im = cv2.warpAffine(_cw["im"], affine(z, W / 2, H / 2), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    amt = P.get("sharpen", 0.0)
    return cv2.addWeighted(im, 1 + amt, cv2.GaussianBlur(im, (5, 5), 1.0), -amt, 0) if amt > 0 else im
def draw_front(frame, k):
    ov = overlay_for(k)
    if ov is None: return frame
    y0, y1, x0, x1, rgb, al = ov
    reg = frame[y0:y1, x0:x1].astype(np.uint16)
    frame = frame.copy() if not frame.flags.writeable else frame
    frame[y0:y1, x0:x1] = ((reg * (255 - al) + rgb * al + 127) // 255).astype(np.uint8)
    return frame

OCC = {}     # output frame -> share of the back-layer card pixels hidden by the speaker (for the automatic QA)
def compose(frame, k):
    cw = cutaway_for(k)
    if cw is not None: return draw_front(cw, k)
    s, cx, cy = zoom_at(k / FPS)
    zoomed = abs(s - 1.0) > 1e-4 or abs(cx - W / 2) > 0.01 or abs(cy - H / 2) > 0.01
    need_m = bool(manifest_b) and (has_back(k) or any(has_back(k + j) for j in range(1, 9)))
    msmall = matte_src(frame, k) if need_m else None                 # on the un-zoomed frame (also a few frames ahead, to warm the temporal state)
    if SK != 1.0 and s >= 1.2:                                       # crop straight from the larger source
        frame = cv2.warpAffine(frame, affine(s, cx, cy) @ np.diag([1 / SK, 1 / SK, 1.0]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    else:
        if SK != 1.0: frame = cv2.resize(frame, (W, H), interpolation=cv2.INTER_AREA)
        if zoomed: frame = cv2.warpAffine(frame, affine(s, cx, cy), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    if any(a_ <= k / FPS < b_ - 1e-4 for a_, b_ in BWS):
        g = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
        g = np.clip((g - 0.5) * 1.18 + 0.47, 0, 1)                  # a little more contrast: it must read as a deliberate look
        frame = cv2.cvtColor((g * 255 + 0.5).astype(np.uint8), cv2.COLOR_GRAY2BGR)
    amt = P.get("sharpen", 0.0) * (1.5 if s > 1.04 else 1.0)       # a little more on punch-ins (the picture is scaled up there)
    if amt > 0:
        blur = cv2.GaussianBlur(frame, (5, 5), 1.0)
        frame = cv2.addWeighted(frame, 1 + amt, blur, -amt, 0)
    if need_m:
        ob = overlay_for(k, manifest_b, bkdir, _cache_b)
        if ob is not None:
            m = cv2.resize(msmall, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255.0
            if zoomed: m = cv2.warpAffine(m, affine(s, cx, cy), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            y0, y1, x0, x1, rgb, al = ob
            vis = (al[:, :, 0].astype(np.float32) / 255.0) * (1.0 - m[y0:y1, x0:x1])
            solid = al[:, :, 0] > 128
            if solid.sum() > 400: OCC[k] = round(float(m[y0:y1, x0:x1][solid].mean()), 3)
            reg = frame[y0:y1, x0:x1].astype(np.float32)
            frame = frame.copy()
            frame[y0:y1, x0:x1] = np.clip(reg * (1 - vis[:, :, None]) + rgb.astype(np.float32) * vis[:, :, None] + 0.5, 0, 255).astype(np.uint8)
    if FRZ and k / FPS > FRZ["at"]:
        u = min(1.0, (k / FPS - FRZ["at"]) / 0.5)
        frame = cv2.convertScaleAbs(frame, alpha=1.0 - FRZ.get("dim", 0.15) * u * u * (3 - 2 * u), beta=0)   # reads as a deliberate end plate
    return draw_front(frame, k)

def glitch(img, j):
    """Digital glitch over a cut; j = frames from the cut (-3..1): colour blocks first, then torn horizontal bands and split channels."""
    r = np.random.RandomState(911 + j); out = img.copy(); amp = {-3: .15, -2: .35, -1: .7, 0: 1.0, 1: .45}[j]
    y = 0
    while y < H:
        h = int(r.randint(24, 190)); dx = int(r.uniform(-1, 1) * 150 * amp) if r.rand() < .35 + .5 * amp else 0
        if dx: out[y:y + h] = np.roll(out[y:y + h], dx, axis=1)
        y += h
    s = int(4 + 20 * amp); out[:, :, 2] = np.roll(out[:, :, 2], s, axis=1); out[:, :, 0] = np.roll(out[:, :, 0], -s, axis=1)
    for _ in range(int(3 + 5 * amp)):
        x0, y0, w, h = r.randint(0, W - 200), r.randint(0, H - 200), r.randint(120, 520), r.randint(30, 150); c = r.randint(3)
        b = out[y0:y0 + h, x0:x0 + w].astype(np.int16); b[:, :, c] += int(70 * amp); out[y0:y0 + h, x0:x0 + w] = np.clip(b, 0, 255).astype(np.uint8)
    if j == 0: out = cv2.resize(cv2.resize(out, (W // 14, H // 14), interpolation=cv2.INTER_AREA), (W, H), interpolation=cv2.INTER_LINEAR) // 2 + out // 2
    return out

k0 = max(0, int(round(a.t0 * FPS))); k1 = N if a.t1 is None else min(N, int(round(a.t1 * FPS)))
still_ks = None
if a.stills:
    os.makedirs(a.stills[0], exist_ok=True)
    still_ks = sorted({min(N - 1, max(0, int(round(float(t) * FPS)))) for t in a.stills[1].split(",")})
    k0, k1 = still_ks[0], still_ks[-1] + 1

first_src = src_idx[k0]
grade = P.get("grade") or "null"
seek_frame = max(0, first_src - FPS)
def open_dec(seek_frame):
    dec = ["ffmpeg", "-v", "fatal"] + (["-ss", f"{(seek_frame - 0.5) / FPS:.6f}"] if seek_frame > 0 else []) + ["-i", P["src"], "-an",
       "-vf", f"scale={SW}:{SH}:in_color_matrix=bt709:in_range=tv:out_range=pc:flags=lanczos,format=gbrp,{'hflip,' if P.get('hflip') else ''}{grade},format=bgr24",
       "-f", "rawvideo", "-pix_fmt", "bgr24", "-vsync", "0", "-"]
    return subprocess.Popen(dec, stdout=subprocess.PIPE, bufsize=SW * SH * 3 * 2)
pd = open_dec(seek_frame)

enc = None
if not still_ks:
    ow, oh = int(W * a.scale) // 2 * 2, int(H * a.scale) // 2 * 2
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    aud = P.get("audio")
    if aud and os.path.exists(aud):
        cmd += ["-ss", f"{k0 / FPS:.6f}", "-t", f"{(k1 - k0) / FPS:.6f}", "-i", aud]
    vf = f"scale={ow}:{oh}:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p"
    cmd += ["-vf", vf, "-c:v", "libx264", "-preset", a.preset, "-crf", str(a.crf), "-profile:v", "high", "-level", "4.2",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
            "-x264-params", "keyint=60:min-keyint=30:bframes=3"]
    if aud and os.path.exists(aud): cmd += ["-c:a", "aac", "-b:a", "256k", "-ar", "48000"]
    cmd += ["-movflags", "+faststart", "-shortest", a.out]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

fsz = SW * SH * 3
class Reader:
    """Sequential source-frame access with a one-frame look-ahead (needed to repair the exporter's periodic chroma glitch)."""
    def __init__(self, first): self.idx = first - 1; self.buf = {}
    def _read(self):
        b = pd.stdout.read(fsz)
        if len(b) < fsz: return False
        self.idx += 1; self.buf[self.idx] = np.frombuffer(b, np.uint8).reshape(SH, SW, 3)
        for old in [i for i in self.buf if i < self.idx - 3]: del self.buf[old]
        return True
    def get(self, f):
        while self.idx < f:
            if not self._read(): break
        return self.buf.get(f)
    def peek(self, f):
        while self.idx < f:
            if not self._read(): return None
        return self.buf.get(f)
rd = Reader(seek_frame)
DEFECT = int(P.get("chroma_defect_period", 0))
def fixed_frame(f):
    fr = rd.get(f)
    if fr is None: return None
    if DEFECT and f > 0 and f % DEFECT == 0:
        prev = rd.buf.get(f - 1); nxt = rd.peek(f + 1); fr = rd.buf.get(f)
        if prev is not None and nxt is not None:
            ycc = [cv2.cvtColor(x, cv2.COLOR_BGR2YCrCb) for x in (prev, fr, nxt)]
            cb = np.median(np.stack([y[:, :, 2] for y in ycc]), axis=0).astype(np.uint8)   # 3-frame temporal median of Cb only
            out = ycc[1].copy(); out[:, :, 2] = cb
            fr = cv2.cvtColor(out, cv2.COLOR_YCrCb2BGR)
    return fr
last_f = None; frame = None
for k in range(k0, k1):
    need = src_idx[k]
    if still_ks is not None and k not in still_ks:
        continue
    if need != last_f:
        if need < rd.idx - 2 or need > rd.idx + 60:                          # segments may come in any order: jump instead of reading through
            pd.kill(); pd.wait(); sf_ = max(0, need - FPS); pd = open_dec(sf_); rd = Reader(sf_)
        if DEFECT and need % DEFECT == 0 and need > 0: rd.get(need - 1)       # make sure the previous frame is buffered
        frame = fixed_frame(need); last_f = need
    if frame is None: raise SystemExit(f"decode ended early at output frame {k} (need src {need}, at {rd.idx})")
    out = compose(frame, k)
    for g_ in GL:
        if -3 <= k - g_ <= 1: out = glitch(out, k - g_)
    if still_ks is not None:
        cv2.imwrite(os.path.join(a.stills[0], f"still_{k / FPS:07.2f}.jpg"), out, [cv2.IMWRITE_JPEG_QUALITY, 92])
    else:
        enc.stdin.write(np.ascontiguousarray(out).tobytes())
    if (k - k0) % 300 == 0: print(f"  frame {k - k0}/{k1 - k0}", flush=True)
pd.kill()
if enc:
    enc.stdin.close(); enc.wait()
if enc and OCC: json.dump({str(k): v for k, v in sorted(OCC.items())}, open(os.path.splitext(a.out)[0] + ".occlusion.json", "w"))
print("done", a.out, "frames", k1 - k0, "duration", (k1 - k0) / FPS)

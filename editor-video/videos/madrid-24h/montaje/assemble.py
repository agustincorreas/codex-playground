"""Montage assembler for "Madrid en 24 horas".
Reads the edit list from cut.py (ENTRIES), resolves word-based cut points on each clip, tightens long pauses inside talk spans,
and writes:  src.mov (1080x1920 30 fps picture, already in edit order), stems/{voice,amb,live}.wav (48 kHz mono, edit timeline),
edl.json (pipeline-compatible: one segment, words in edit time with sentence ids), timeline.json (segment table with labels).
usage: assemble.py <cut.py> <outdir> [--preview] [--only-audio]
"""
import sys, os, json, subprocess, wave, re, unicodedata, math
import numpy as np, soundfile as sf

W = "/tmp/claude-0/s/370074138533/scratchpad/work"
FPS = 30; SR = 48000
cutfile, OUT = sys.argv[1], sys.argv[2]
PREVIEW = "--preview" in sys.argv; ONLY_AUDIO = "--only-audio" in sys.argv
os.makedirs(OUT + "/pieces", exist_ok=True); os.makedirs(OUT + "/stems", exist_ok=True)

def raw(clip):
    for ext in (".MOV", ".mov"):
        p = f"{W}/raw/{clip}{ext}"
        if os.path.exists(p): return p
    raise SystemExit("no clip " + clip)
_dur = {}
def clip_dur(clip):
    if clip not in _dur: _dur[clip] = float(json.load(open(f"{W}/meta/{clip}.json"))["format"]["duration"])
    return _dur[clip]

# ---------------------------------------------------------------- words per clip (whisper if present, else parakeet starts)
def _n(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)
_words = {}
def words(clip):
    if clip in _words: return _words[clip]
    fw = f"{W}/fw/{clip}.json"
    if os.path.exists(fw):
        ws = [dict(w) for w in json.load(open(fw))["words"]]
    else:
        pk = json.load(open(f"{W}/pk/{clip}.json"))["words"]
        ws = []
        for i, w in enumerate(pk):
            nxt = pk[i + 1]["s"] if i + 1 < len(pk) else w["s"] + 0.6
            ws.append({"w": w["w"], "s": w["s"], "e": min(nxt - 0.02, w["s"] + 0.07 * max(3, len(w["w"])) + 0.1)})
    ws = [w for w in ws if _n(w["w"])]
    _words[clip] = ws; return ws
def find(clip, phrase, after=0.0):
    toks = [_n(x) for x in phrase.split()]; ws = words(clip)
    for i in range(len(ws) - len(toks) + 1):
        if ws[i]["s"] + 1e-6 < after: continue
        if all(_n(ws[i + k]["w"]) == toks[k] for k in range(len(toks))): return i, i + len(toks) - 1
    raise SystemExit(f"{clip}: phrase not found: {phrase!r}  (have: {' '.join(w['w'] for w in ws)})")

# ---------------------------------------------------------------- level envelope (5 ms hop) for snapping cut points into silence
_env = {}
def env(clip):
    if clip not in _env:
        with wave.open(f"{W}/wav/{clip}.wav") as f: x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
        hop = 80; n = len(x) // hop
        e = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-7)
        e = np.convolve(e, np.ones(4) / 4, mode="same")
        _env[clip] = e
    return _env[clip]
def quiet_floor(clip, t0, t1):
    e = env(clip); a, b = int(t0 / 0.005), int(t1 / 0.005)
    return np.percentile(e[a:b], 10) if b > a + 10 else -60
def snap_out(clip, t_last_e, limit):
    """End of the last kept word: walk forward from the aligner's end until the level falls near the room floor (max +0.35 s)."""
    e = env(clip); fl = quiet_floor(clip, max(0, t_last_e - 3), min(clip_dur(clip), t_last_e + 3)) + 8
    k = int(t_last_e / 0.005); kmax = int(min(limit, t_last_e + 0.35) / 0.005)
    while k < kmax and k < len(e) and (e[k:k + 32] > fl).any(): k += 1   # stop only after 160 ms of quiet (not in a syllable dip)
    return min(limit, k * 0.005 + 0.06)
def snap_in(clip, t_first_s, limit):
    e = env(clip); fl = quiet_floor(clip, max(0, t_first_s - 3), t_first_s + 3) + 8
    k = int(t_first_s / 0.005); kmin = int(max(limit, t_first_s - 0.25) / 0.005)
    while k > kmin and e[k] > fl: k -= 1
    return max(limit, k * 0.005 - 0.05)

_pk = {}
def pk_next_start(clip, w, t):
    import json, re, unicodedata
    if clip not in _pk: _pk[clip] = json.load(open(f"{W}/pk/{clip}.json"))["words"]
    n = lambda x: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", x.lower()).encode("ascii", "ignore").decode())
    c = [p["s"] for p in _pk[clip] if n(p["w"]) == n(w) and abs(p["s"] - t) < 0.6]
    return min(c, key=lambda s: abs(s - t)) if c else None

def talk_span(clip, first, last, after=0.0, gap_max=0.34, keep_gap=0.17):
    """Word-accurate span [first .. last] on clip, split at long internal pauses. Returns list of (in, out) and the kept words."""
    ws = words(clip)
    i0, _ = find(clip, first, after); _, i1 = find(clip, last, ws[i0]["s"])
    prev_e = ws[i0 - 1]["e"] if i0 > 0 else 0.0
    next_s = ws[i1 + 1]["s"] if i1 + 1 < len(ws) else clip_dur(clip)
    t_in = snap_in(clip, ws[i0]["s"], (prev_e + ws[i0]["s"]) / 2)
    lim = (ws[i1]["e"] + next_s) / 2 if i1 + 1 < len(ws) else clip_dur(clip) - 0.02
    if i1 + 1 < len(ws) and next_s - ws[i1]["e"] < 0.06:   # whisper made the words abut: take the next word's start from parakeet
        pk = pk_next_start(clip, ws[i1 + 1]["w"], next_s)
        lim = max(lim, min(pk - 0.03, ws[i1]["e"] + 0.4)) if pk else max(lim, min(ws[i1]["e"] + 0.35, clip_dur(clip) - 0.02))
    t_out = snap_out(clip, ws[i1]["e"], lim)
    # long silences inside the span (measured on the level, not on the aligner's word edges) are shortened to keep_gap
    e = env(clip); fl = quiet_floor(clip, t_in, t_out) + 7
    k0, k1 = int(t_in / 0.005), int(t_out / 0.005)
    spans = []; a = t_in; k = k0 + 10
    while k < k1 - 10:
        if e[k] < fl:
            r = k
            while r < k1 and e[r] < fl: r += 1
            if (r - k) * 0.005 > gap_max:
                b = k * 0.005 + keep_gap * 0.6
                if b - a < 0.25: a = max(a, r * 0.005 - keep_gap * 0.6)          # silence right at the start: just start later
                elif r >= k1 - 2: t_out = min(t_out, b + 0.1); break             # silence running to the end: end earlier
                else: spans.append((a, b)); a = r * 0.005 - keep_gap * 0.4
            k = r
        else: k += 1
    spans.append((a, t_out))
    return spans, ws[i0:i1 + 1]

FIX = {"leticia": "Letizia", "suarete": "sorete", "zarzuela": "Zarzuela", "xviii": "XVIII", "xvii": "XVII"}
def fixw(w):
    core = re.sub(r"[^\wáéíóúñü]", "", w.lower())
    return w.replace(re.sub(r"[.,;:!?¿¡]", "", w), FIX[core]) if core in FIX else w
def fr(t): return round(t * FPS) / FPS

# ---------------------------------------------------------------- resolve the edit list
ns = {"talk_span": talk_span}
exec(open(cutfile).read(), ns)
ENTRIES = ns["ENTRIES"]
segs = []          # each: {kind, clip, a_in, dur, pic:[(clip, in, dur)], label, sent}
WORDS = []; t = 0.0; sent = 0
for ent in ENTRIES:
    kind = ent["k"]
    if kind == "talk":
        clip = ent["clip"]; spans, kept = talk_span(clip, ent["first"], ent["last"], ent.get("after", 0.0), gap_max=ent.get("gap_max", 0.34))
        if ent.get("out"): spans[-1] = (spans[-1][0], ent["out"])
        if ent.get("spans"): spans = [tuple(x) for x in ent["spans"]]   # tramos fijados a mano (en el clip)
        pics = ent.get("pic")            # optional picture override: list of (clip, in) filling the talk time in order, or (clip, in, dur)
        sid = ent.get("sent", sent); sent = max(sent, sid) + 1
        span_t0 = t; seg_map = []
        for (a, b) in spans:
            d = fr(b - a)
            if d <= 0.05: continue
            segs.append({"kind": "talk", "clip": clip, "a_in": a, "dur": d, "label": ent.get("label"), "sent": sid, "span_t0": span_t0})
            seg_map.append((a, a + d, t))
            t += d
        def mapt(x):
            for (a0, a1, t0) in seg_map:
                if x < a0: return t0
                if x <= a1: return t0 + x - a0
            return seg_map[-1][2] + seg_map[-1][1] - seg_map[-1][0]
        for w in kept:
            s0, e0 = mapt(w["s"]), mapt(w["e"])
            if e0 - s0 < 0.06: e0 = s0 + 0.06
            core = re.sub(r"[^\wáéíóúñü]", "", w["w"].lower()); efix = ent.get("fix", {})
            if core in efix and efix[core] == "" and WORDS and WORDS[-1]["sent"] == sid: WORDS[-1]["e"] = round(e0, 3); continue
            ww = w["w"].replace(re.sub(r"[.,;:!?¿¡]", "", w["w"]), efix[core]) if core in efix else fixw(w["w"])
            WORDS.append({"w": ww, "s": round(s0, 3), "e": round(e0, 3), "sent": sid})
        total = t - span_t0
        if pics:
            # picture override over the whole span (J-cut b-roll). Entries: ("same", None, dur) keeps his own picture for that stretch.
            tt = span_t0; out = []
            for k, p in enumerate(pics):
                dur = p[2] if len(p) > 2 and p[2] else (span_t0 + total - tt)
                dur = fr(min(dur, span_t0 + total - tt))
                out.append((p[0], p[1], dur, tt)); tt += dur
            ent["_pic_over"] = out
            for s in segs:
                if s.get("span_t0") == span_t0 and s["kind"] == "talk": s["over"] = out
        ent["_t"] = (span_t0, t)
    else:
        clip, a, d = ent["clip"], ent["in"], fr(ent["dur"])
        segs.append({"kind": kind, "clip": clip, "a_in": a, "dur": d, "label": ent.get("label"), "vol": ent.get("vol")})
        ent["_t"] = (t, t + d); t += d
TOTAL = t
print(f"total {TOTAL:.2f}s, {len(segs)} pieces, {len(WORDS)} words")

# picture list in edit time: (t0, dur, clip, in)
pic = []; tt = 0.0; done_over = set()
for s in segs:
    if "over" in s:
        key = s["span_t0"]
        if key not in done_over:
            done_over.add(key); sp_start = key
            pos = sp_start
            for (c, a, d, t0) in s["over"]:
                if c == "same":     # his own picture: follow the (possibly jump-cut) talk audio pieces
                    for s2 in segs:
                        if s2.get("span_t0") == key:
                            st = sum(x["dur"] for x in segs[:segs.index(s2)])
                            lo, hi = max(st, t0), min(st + s2["dur"], t0 + d)
                            if hi - lo > 0.02: pic.append((lo, hi - lo, s2["clip"], s2["a_in"] + (lo - st)))
                else:
                    pic.append((t0, d, c, a))
    else:
        pic.append((tt, s["dur"], s["clip"], s["a_in"]))
    tt += s["dur"]
pic.sort()
json.dump({"total": TOTAL, "segs": segs, "pic": pic, "entries": [{k: v for k, v in e.items() if not k.startswith("_pic")} for e in ENTRIES]},
          open(f"{OUT}/timeline.json", "w"), ensure_ascii=False, indent=1, default=str)

# ---------------------------------------------------------------- edl.json for build_project.py
hard = []                                     # picture cuts that change clip (jump cuts inside one clip are not hard cuts for captions/zooms)
for k_, p_ in enumerate(pic):
    if k_ == 0 or p_[2] != pic[k_ - 1][2]: hard.append([p_[0], p_[0] + p_[1]])
    else: hard[-1][1] = p_[0] + p_[1]
json.dump({"segments": [{"in": round(a_, 4), "out": round(b_, 4)} for a_, b_ in hard], "words": WORDS, "duration": round(TOTAL, 4), "cuts": []},
          open(f"{OUT}/edl.json", "w"), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- audio stems
def read_audio(clip, a, d):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, a):.4f}", "-i", raw(clip), "-t", f"{d:.4f}", "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(np.float64)
    n = int(round(d * SR))
    return np.pad(x, (0, max(0, n - len(x))))[:n]
N = int(round(TOTAL * SR)) + SR
stem = {k: np.zeros(N) for k in ("voice", "amb", "live")}
tt = 0.0
for s in segs:
    n0 = int(round(tt * SR)); x = read_audio(s["clip"], s["a_in"], s["dur"])
    fi = int((0.012 if s["kind"] == "talk" else 0.04) * SR); fo = int((0.035 if s["kind"] == "talk" else 0.06) * SR)
    x[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)) ** 2; x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    if s.get("vol") is not None: x *= 10 ** (s["vol"] / 20)
    key = {"talk": "voice", "live": "live"}.get(s["kind"], "amb")
    if s["kind"] != "hook": stem[key][n0:n0 + len(x)] += x
    tt += s["dur"]
for k, v in stem.items(): sf.write(f"{OUT}/stems/{k}.wav", v[:int(round(TOTAL * SR))].astype(np.float32), SR, subtype="FLOAT")
if ONLY_AUDIO: sys.exit(0)

# ---------------------------------------------------------------- picture pieces
HLG = lambda c: c.startswith("video-")
def vf_for(clip):
    m = json.load(open(f"{W}/meta/{clip}.json"))
    v = [s for s in m["streams"] if s["codec_type"] == "video"][0]
    w, h = v["width"], v["height"]
    if abs(v.get("side_data_list", [{}])[0].get("rotation", 0)) == 90: w, h = h, w
    tm = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p," if HLG(clip) else ""
    return f"{tm}scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1,fps={FPS}"
lst = []
for k, (t0, d, c, a) in enumerate(pic):
    p = f"{OUT}/pieces/{k:03d}.mp4"; nfr = int(round(d * FPS))
    if nfr <= 0: continue
    key = f"{c}|{a:.3f}|{nfr}"
    stamp = p + ".key"
    if not (os.path.exists(p) and os.path.exists(stamp) and open(stamp).read() == key):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, a):.4f}", "-i", raw(c), "-an", "-vf", vf_for(c), "-frames:v", str(nfr),
                        "-c:v", "libx264", "-preset", "veryfast" if PREVIEW else "medium", "-crf", "20" if PREVIEW else "12", "-pix_fmt", "yuv420p",
                        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", str(FPS), p], check=True)
        got = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip() or 0)
        if got < nfr:   # clip ended early: pad by holding the last frame
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-vf", f"tpad=stop_mode=clone:stop={nfr - got}", "-frames:v", str(nfr), "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", p + ".tmp.mp4"], check=True)
            os.replace(p + ".tmp.mp4", p)
        open(stamp, "w").write(key)
    lst.append(f"file '{p}'")
open(f"{OUT}/pieces.txt", "w").write("\n".join(lst) + "\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/pieces.txt", "-i", f"{OUT}/stems/voice.wav", "-map", "0:v", "-map", "1:a",
                "-c:v", "copy", "-c:a", "pcm_s16le", f"{OUT}/src.mov"], check=True)
print("src.mov", subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUT}/src.mov"], capture_output=True, text=True).stdout.strip())

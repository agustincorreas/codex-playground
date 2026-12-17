"""Play the kept segments in another order than the source (e.g. a closing recorded in a separate clip that sits earlier in raw.mov).
usage: edl_reorder.py <edl.json> <out.json> <a>-<b> [<a>-<b> ...]
  one range (source seconds): every segment whose in-point is in [a, b) goes last, in order;
  several ranges: they are the play order, and every segment has to start inside one of them.
Words are re-timed and listed in play order; each cut keeps its info when its two sides stay neighbours, and the new joins are
listed as type "reorder". render.py re-seeks the source when the edit jumps back. Run it before edl_prepend.py."""
import sys, json
E = json.load(open(sys.argv[1]))
R = [tuple(float(x) for x in r.split("-")) for r in sys.argv[3:]]
old = E["segments"]
if len(R) == 1:
    a, b = R[0]; R = [(-1e9, a), (b, 1e9), (a, b)]
def rank(s):
    ks = [k for k, (a, b) in enumerate(R) if a <= s["in"] < b]
    assert ks, f"segment {s} starts outside every range"
    return ks[0]
segs = sorted(old, key=rank)          # stable: keeps the source order inside each range
moved = [s for s, o in zip(segs, old) if s is not o]
acc = [0.0]
for s in segs: acc.append(acc[-1] + s["out"] - s["in"])
def to_out(t):
    if t is None: return None
    for k, s in enumerate(segs):
        if s["in"] - 1e-6 <= t <= s["out"] + 1e-6: return round(acc[k] + (t - s["in"]), 3)
    return None
for w in E["words"]:
    w["s"], w["e"] = to_out(w["src_s"]), to_out(w["src_e"])
E["words"].sort(key=lambda w: (w["s"] is None, w["s"] if w["s"] is not None else 0))
byedge = {(c.get("cut_out"), c.get("cut_in")): c for c in E["cuts"] if "cut_out" in c}
words_src = sorted(E["words"], key=lambda w: w["src_s"])
def word_near(t, after):
    ws = [w for w in words_src if (w["src_e"] <= t + 0.05 if after else w["src_s"] >= t - 0.05)]
    return (ws[-1] if after else ws[0])["w"] if ws else ""
cuts = [c for c in E["cuts"] if "cut_out" not in c]
for k in range(len(segs) - 1):
    o, i = round(segs[k]["out"], 3), round(segs[k + 1]["in"], 3)
    c = byedge.get((o, i)) or {"type": "reorder", "kind": "reorder", "kept": 0.0, "after": word_near(o, True), "before": word_near(i, False),
                               "cut_out": o, "cut_in": i, "removed": 0.0}
    c["out_time"] = round(acc[k + 1], 3); cuts.append(c)
E["segments"] = segs; E["cuts"] = cuts; E["duration"] = round(acc[-1], 3)
E["reorder"] = R
json.dump(E, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print(f"reordered {len(segs)} segments -> {E['duration']:.2f}s")
for c in cuts:
    if c["type"] == "reorder": print(f"  new join @out {c['out_time']:.2f}: …{c['after']} | {c['before']}…  (src {c['cut_out']} -> {c['cut_in']})")

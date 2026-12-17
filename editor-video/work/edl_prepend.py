"""Put wordless source clips (b-roll: product shots without voice) in front of an edit.
usage: edl_prepend.py <edl.json> <out.json> <in>-<out> [<in>-<out> ...]      (source seconds, in play order)
The clips must go forward in the source (render.py decodes it in one pass): pick b-roll shots in their recorded order.
Every word, cut and the duration move later by the b-roll length; build_project, audio_build, render and qa_auto read the result
like any other EDL (the b-roll joins are hard cuts)."""
import sys, json
E = json.load(open(sys.argv[1]))
FPS = 30.0; snap = lambda t: round(float(t) * FPS) / FPS
pre = [{"in": round(snap(a), 4), "out": round(snap(b), 4)} for a, b in (x.split("-") for x in sys.argv[3:])]
assert all(a["out"] <= b["in"] for a, b in zip(pre, pre[1:])), "b-roll clips must be in source order"
L = sum(s["out"] - s["in"] for s in pre)
E["segments"] = pre + E["segments"]
for w in E["words"]:
    for k in ("s", "e"):
        if w[k] is not None: w[k] = round(w[k] + L, 3)
acc = 0.0; head = []
for s in pre:
    acc += s["out"] - s["in"]
    head.append({"type": "broll", "kind": "broll", "cut_out": s["out"], "cut_in": None, "removed": 0.0, "out_time": round(acc, 3), "after": "b-roll", "before": ""})
for c in E["cuts"]:
    if "out_time" in c: c["out_time"] = round(c["out_time"] + L, 3)
E["cuts"] = head + E["cuts"]
E["duration"] = round(E["duration"] + L, 3)
E["broll"] = pre
json.dump(E, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print(f"b-roll {L:.2f}s ({len(pre)} clips) + edit -> {E['duration']:.2f}s")

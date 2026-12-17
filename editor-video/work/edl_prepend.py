"""Put wordless source clips (b-roll: product shots without voice) in front of an edit.
usage: edl_prepend.py <edl.json> <out.json> [--at <t>] <in>-<out> [<in>-<out> ...]      (source seconds, in play order)
  --at <t>: insert the b-roll at the cut nearest to edit second t (e.g. right after a spoken intro) instead of in front.
Pick the b-roll shots in their recorded order (render.py re-seeks on a jump back, but forward is cheaper).
Every word, cut and the duration move later by the b-roll length; build_project, audio_build, render and qa_auto read the result
like any other EDL (the b-roll joins are hard cuts)."""
import sys, json
E = json.load(open(sys.argv[1]))
args = sys.argv[3:]; at = 0.0
if args[0] == "--at": at = float(args[1]); args = args[2:]
FPS = 30.0; snap = lambda t: round(float(t) * FPS) / FPS
pre = [{"in": round(snap(a), 4), "out": round(snap(b), 4)} for a, b in (x.split("-") for x in args)]
L = sum(s["out"] - s["in"] for s in pre)
acc = [0.0]
for s in E["segments"]: acc.append(acc[-1] + s["out"] - s["in"])
k = min(range(len(E["segments"])), key=lambda j: abs(acc[j] - at)) if at > 0 else 0   # insert before segment k
T = round(acc[k], 3)
E["segments"] = E["segments"][:k] + pre + E["segments"][k:]
for w in E["words"]:
    for f in ("s", "e"):
        if w[f] is not None and w[f] >= T - 1e-6: w[f] = round(w[f] + L, 3)
t = T; head = []
for s in pre:
    t += s["out"] - s["in"]
    head.append({"type": "broll", "kind": "broll", "cut_out": s["out"], "cut_in": None, "removed": 0.0, "out_time": round(t, 3), "after": "b-roll", "before": ""})
for c in E["cuts"]:
    if "out_time" in c and c["out_time"] > T + 1e-6: c["out_time"] = round(c["out_time"] + L, 3)
cut_list = [c for c in E["cuts"] if not ("out_time" in c and c["out_time"] > T + 1e-6)] + head + [c for c in E["cuts"] if "out_time" in c and c["out_time"] > T + 1e-6]
E["cuts"] = cut_list
E["duration"] = round(E["duration"] + L, 3)
E["broll"] = pre; E["broll_at"] = T
json.dump(E, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print(f"b-roll {L:.2f}s ({len(pre)} clips) at {T:.2f}s -> {E['duration']:.2f}s")

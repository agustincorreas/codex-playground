"""Montaje de la cata: tramos del crudo en orden de aparición. uso: tramos.py <edl.json>  (usa analysis/src_words.json)"""
import json, os, sys
S = os.environ["VIDEO_EDIT_ROOT"]
T = [("hook", 93.90, 95.80), ("nombre", 4.62, 8.00), ("nunca", 8.22, 11.50), ("pocas", 11.80, 13.27), ("abrir", 20.60, 24.30), ("pablo", 24.88, 28.50), ("miren", 31.22, 33.75),
     ("como", 58.62, 60.20), ("m1", 67.0, 67.6), ("m2", 72.0, 72.6), ("m4", 81.3, 82.1), ("pop", 84.2, 85.75), ("lindo", 86.62, 88.17), ("corcho", 89.08, 91.0), ("servir", 92.9, 95.9),
     ("probar", 97.15, 99.35), ("catador", 102.06, 107.13), ("color1", 109.36, 110.70), ("color2", 110.93, 112.25), ("color3", 113.37, 114.80), ("color4", 116.70, 121.45),
     ("nariz", 124.5, 125.8), ("aroma", 126.75, 129.65), ("algo", 136.90, 139.35), ("boca", 143.9, 145.9), ("apoya", 148.75, 149.5), ("espect", 157.85, 159.15), ("verdad", 159.80, 162.02), ("pata", 162.78, 164.42),
     ("scotch", 165.76, 167.27), ("malt", 168.42, 169.80), ("suave", 176.15, 177.75), ("alcohol", 178.03, 180.15), ("miel", 181.10, 184.30), ("esp", 185.68, 186.80), ("mad", 187.25, 188.15),
     ("fresca", 193.18, 195.55), ("despues", 195.90, 199.60), ("madera", 200.24, 201.45), ("felic", 202.50, 207.19), ("cierre", 229.64, 238.45)]
fr = lambda t: round(t * 30) / 30
W = json.load(open(f"{S}/analysis/src_words.json"))["words"]; segs = []; words = []; cuts = []; t = 0.0
for n, a, b in T:
    a, b = fr(a), fr(b)
    if segs: cuts.append({"type": "content", "out_time": round(t, 3), "cut_out": segs[-1]["out"], "cut_in": round(a, 3)})
    segs.append({"in": round(a, 4), "out": round(b, 4), "name": n})
    for i, w in enumerate(W):
        if a <= (w["s"] + w["e"]) / 2 <= b: words.append({"i": i, "w": w["w"], "sent": w["sent"], "src_s": w["s"], "src_e": w["e"], "s": round(t + max(0, w["s"] - a), 3), "e": round(t + min(w["e"], b) - a, 3)})
    t += b - a
json.dump({"junctions": [], "segments": segs, "duration": round(t, 3), "cuts": cuts, "words": words, "config": {}}, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
print(f"{t:.2f}s, {len(segs)} tramos"); x = 0
for s in segs: print(f"  {x:6.2f} {s['name']:8s}", " ".join(w["w"] for w in words if x - .01 <= w["s"] < x + s["out"] - s["in"])); x += s["out"] - s["in"]

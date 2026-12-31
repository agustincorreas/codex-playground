"""Arma un EDL con los tramos en otro orden (versiones de prueba con otra estructura). uso: reorder_edl.py base.json salida.json in-out in-out ...
Los tiempos son del crudo; las palabras se toman de analysis/src_words.json según el tramo en que caen (menos las de --skip i,j)."""
import sys, json, os
S = os.environ["VIDEO_EDIT_ROOT"]; args = [a for a in sys.argv[1:] if not a.startswith("--skip=")]
skip = {int(i) for a in sys.argv if a.startswith("--skip=") for i in a[7:].split(",")}
E = json.load(open(args[0])); src = json.load(open(f"{S}/analysis/src_words.json"))["words"]; segs = []; words = []; t = 0.0
for a in args[2:]:
    i, o = (round(float(x) * 30) / 30 for x in a.split("-")); segs.append({"in": round(i, 4), "out": round(o, 4)})
    for k, w in enumerate(src):
        if k not in skip and i <= (w["s"] + w["e"]) / 2 < o:
            words.append({"i": k, "w": w["w"], "sent": w["sent"], "src_s": w["s"], "src_e": w["e"], "s": round(t + w["s"] - i, 3), "e": round(t + w["e"] - i, 3)})
    t += o - i
E.update(segments=segs, words=words, duration=round(t, 4), cuts=[], junctions=[])
json.dump(E, open(args[1], "w"), ensure_ascii=False, indent=1); print(len(segs), "tramos", len(words), "palabras", round(t, 2), "s")

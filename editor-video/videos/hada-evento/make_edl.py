"""Historia de un evento hecha con varias tomas sueltas (no un crudo hablado a cámara): la lista de cortes se escribe a mano.
El crudo (dl/src/raw.mov) es la unión de las tomas en el orden de CLIPS, cada una llevada a 1080x1920 / 30 cuadros.
En un salón con ruido no hay silencios reales: los cortes caen en los mínimos de nivel (vad.py) y nunca dentro de una frase.
uso: make_edl.py <out_edl.json>     (escribe también analysis/src_words.json)
"""
import os, sys, json
S = os.environ["VIDEO_EDIT_ROOT"]
CLIPS = ["IMG_7931", "IMG_7932", "IMG_7933", "IMG_7934", "IMG_7935", "IMG_7936", "IMG_7930"]
SEGS = [(0.0, 4.9),        # 7931 llegada: brindis, salón, el fotógrafo
        (5.6, 9.6),        # 7932 paneo de las mesas
        (10.6, 13.0),      # 7933 «Santi, ¿cómo lo estás pasando?»
        (22.3, 24.6),      # 7933 «Obvio, siempre»
        (25.1, 27.5),      # 7934 «Tranquilo con el vino, Pablo»
        (29.25, 30.9),     # 7934 risa
        (32.3, 35.5),      # 7934 «esto lo edita»
        (36.4, 38.9),      # 7935 los sillones
        (43.1, 47.1),      # 7936 «¿Ustedes son las darks de la perfumería?» «¡Obvio!»
        (48.9333, 50.6)]   # 7930 cierre en la cava
# palabras: alineación forzada (falign.py) corregida a mano donde el ruido del salón la corrió (fin de «pasando», la frase 1)
W = [("Santi,", 0, 10.967, 11.267), ("¿cómo", 0, 11.667, 11.827), ("lo", 0, 11.867, 11.907), ("estás", 0, 11.907, 12.047), ("pasando?", 0, 12.067, 12.45),
     ("Obvio,", 1, 22.52, 22.90), ("siempre,", 1, 23.15, 23.42), ("boludo.", 1, 23.55, 23.85),
     ("Tranquilo", 2, 25.636, 26.036), ("con", 2, 26.076, 26.216), ("el", 2, 26.256, 26.336), ("vino,", 2, 26.356, 26.616), ("Pablo.", 2, 26.816, 27.257),
     ("Esto", 3, 34.321, 34.481), ("lo", 3, 34.501, 34.581), ("edita.", 3, 34.581, 34.901),
     ("¿Ustedes", 4, 43.707, 43.947), ("son", 4, 43.987, 44.127), ("las", 4, 44.507, 44.647), ("darks", 4, 44.727, 45.007), ("de", 4, 45.027, 45.087), ("la", 4, 45.127, 45.187),
     ("perfumería?", 4, 45.227, 45.768), ("¡Obvio!", 5, 45.968, 46.368),
     ("Hada.", 6, 50.30, 50.50)]   # marca de final (no se dice ni se muestra): el pipeline cierra el video en la última palabra
snap = lambda t: round(round(t * 30) / 30, 4)
segs = [{"in": snap(a), "out": snap(b)} for a, b in SEGS]
acc = [0.0]
for s in segs: acc.append(acc[-1] + s["out"] - s["in"])
def to_out(t):
    for k, s in enumerate(segs):
        if s["in"] - 1e-6 <= t <= s["out"] + 1e-6: return round(acc[k] + t - s["in"], 3)
    raise SystemExit(f"palabra fuera de los segmentos: {t}")
src = [{"w": w, "norm": w.lower().strip("¿?¡!.,"), "sent": s, "s": a, "e": b, "score": -1.0} for w, s, a, b in W]
json.dump({"words": src}, open(f"{S}/analysis/src_words.json", "w"), ensure_ascii=False, indent=1)
words = [{"i": i, "w": w["w"], "sent": w["sent"], "src_s": w["s"], "src_e": w["e"], "s": to_out(w["s"]), "e": to_out(w["e"])} for i, w in enumerate(src)]
json.dump({"junctions": [], "segments": segs, "duration": round(acc[-1], 3), "cuts": [], "words": words, "config": {"clips": CLIPS}}, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
print(f"edición {acc[-1]:.2f} s, {len(segs)} segmentos"); [print(f"  {acc[k]:6.2f}  src {s['in']:.2f}-{s['out']:.2f}") for k, s in enumerate(segs)]

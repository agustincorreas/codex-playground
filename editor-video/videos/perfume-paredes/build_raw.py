"""Concatena los clips elegidos (en orden de historia) en dl/src/raw.mov 1080x1920@30, con B-roll de imagen sobre el audio original.
uso: build_raw.py <root>"""
import sys, json, subprocess, os
R = sys.argv[1]; C = f"{R}/dl/clips"; T = f"{R}/dl/tmp"; os.makedirs(T, exist_ok=True)
# (clip, in, out, [(broll_clip, broll_in, at_offset_in_piece, dur)])
P = [
 ("IMG_7686", 0.00, 18.45, []),
 ("IMG_7687", 0.40, 3.40, []),
 ("IMG_7688", 1.55, 10.60, []),
 ("IMG_7693", 9.70, 29.04, []),
 ("IMG_7697", 0.45, 10.66, []),
 ("IMG_7689", 0.00, 18.60, []),
 ("IMG_7690", 0.00, 64.98, []),
 ("IMG_7691", 5.40, 15.90, []),
 ("IMG_7692", 0.00, 5.20, []),
 ("IMG_7691", 15.90, 27.60, []),
 ("IMG_7693", 0.00, 8.30, []),
]
VF = "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p,setsar=1"
parts = []; t = 0.0; table = []
for k, (c, a, b, _) in enumerate(P):
    o = f"{T}/p{k:02d}.mov"
    N = int(round((b - a) * 30)); D = N / 30
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-i", f"{C}/{c}.MOV", "-t", f"{D:.6f}", "-vf", VF, "-af", "apad", "-frames:v", str(N),
                    "-c:v", "libx264", "-crf", "12", "-preset", "fast", "-g", "15", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", o], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", o]))
    table.append({"k": k, "clip": c, "in": a, "out": b, "raw_start": round(t, 3), "dur": round(d, 3)}); t += d; parts.append(o)
open(f"{T}/list.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{T}/list.txt", "-c", "copy", f"{R}/dl/src/raw_nobroll.mov"], check=True)
json.dump(table, open(f"{R}/dl/src/pieces.json", "w"), indent=1)
for r in table: print(r)

# Pasos hechos a mano después (para reproducir raw.mov):
# 1) p01 (IMG_7688): rehecho sin su primer cuadro (duplicado tras el seek):
#    -vf "select='gte(n\,1)',setpts=N/30/TB" con el audio del p01 anterior; volver a concatenar.
# 2) B-roll de imagen sobre raw_nobroll.mov (audio intacto, MD5 del audio sin cambios):
#    IMG_7694 (-ss 0.15, 4,75 s) en raw 88,94 s (mostrador con los 4 lanzamientos);
#    IMG_7696 a velocidad normal (3,16 s) en raw 144,00 s (paneo de la góndola, "modo bestia").

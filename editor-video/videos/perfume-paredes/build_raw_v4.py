"""raw v4 = Paredes en ESPN (video de contexto) + calle (IMG_7686) + llegada a Privée (IMG_7687, le abren la puerta) + resto del raw v2.
Cada pieza se codifica aparte con su número exacto de cuadros y muestras, y se concatena sin recodificar."""
import subprocess, sys, json, os
R = sys.argv[1]; C = f"{R}/dl/clips"; T = f"{R}/dl/tmp4"; os.makedirs(T, exist_ok=True)
CTX_GAIN = -11.0   # el clip de ESPN viene a ~-6,5 LUFS; la voz del crudo está a ~-17
ENC = ["-c:v", "libx264", "-crf", "12", "-preset", "fast", "-g", "15", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2"]
CTXV = ("fps=30,crop=1080:692:0:602,split[f][b];[b]scale=-2:1920,crop=1080:1920,boxblur=28:2,eq=brightness=-0.22:saturation=0.8[bb];"
        "[bb][f]overlay=0:520,format=yuv420p,setsar=1")
PIECES = [("contexto.mov", 3.26, 47, "ctx"), ("contexto.mov", 12.18, 32, "ctx"), ("contexto.mov", 0.00, 28, "ctx"),
          ("RAW", 0, 554, "raw"), ("IMG_7687.MOV", 0.50, 63, "cam"), ("RAW", 644, 5379 - 644, "raw")]
out = []
for k, (clip, ss, n, kind) in enumerate(PIECES):
    o = f"{T}/h{k}.mov"; D = n / 30
    if kind == "raw":
        src = f"{R}/dl/src/raw_v2.mov"   # raw v2: build_raw.py + B-roll
        vf = f"[0:v]trim=start_frame={ss}:end_frame={ss+n},setpts=PTS-STARTPTS[v]"
        af = f"[0:a]atrim=start_sample={ss*1600}:end_sample={(ss+n)*1600},asetpts=PTS-STARTPTS[a]"
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", src]
    else:
        vf = f"[0:v]{CTXV if kind == 'ctx' else 'fps=30,scale=1080:1920:flags=lanczos,format=yuv420p,setsar=1'},trim=end_frame={n},setpts=PTS-STARTPTS[v]"
        g = f",volume={CTX_GAIN}dB" if kind == "ctx" else ""
        af = f"[0:a]aresample=48000,aformat=channel_layouts=stereo{g},atrim=end_sample={n*1600},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,areverse,afade=t=in:d=0.012,areverse[a]"
        cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{ss}", "-i", f"{C}/{clip}"]
    subprocess.run(cmd + ["-filter_complex", vf + ";" + af, "-map", "[v]", "-map", "[a]", "-frames:v", str(n), *ENC, o], check=True)
    nf = int(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", o]))
    ad = float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=duration", "-of", "csv=p=0", o]))
    print(k, clip, n, nf, round(ad, 4), round(D, 4)); assert nf == n and abs(ad - D) < 0.002, (k, nf, ad)
    out.append(o)
open(f"{T}/list.txt", "w").write("".join(f"file '{p}'\n" for p in out))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{T}/list.txt", "-c", "copy", f"{R}/dl/src/raw_v4.mov"], check=True)
H = sum(n for _, _, n, kd in PIECES if kd != "raw") / 30
json.dump({"hook_dur": H, "map": [[0, 554 / 30, H], [644 / 30, 5379 / 30, H - 90 / 30]]}, open(f"{R}/dl/src/v4_map.json", "w"))
print("hook", H)

# Palabras: las de la calle (oraciones 3–5) quedan 2,1 s antes que en v3; las 0–15 (Paredes) con tiempos de faster-whisper.

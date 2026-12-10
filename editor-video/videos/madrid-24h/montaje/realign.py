"""Forced-align the edit's words on the assembled voice stem and write them back into edl.json. usage: realign.py <editdir>"""
import sys, json, subprocess, os, re
ED = sys.argv[1]; V = "/tmp/claude-0/s/370074138533/scratchpad/ve"
E = json.load(open(f"{ED}/edl.json"))
SPOKEN = {"1993": "milnovecientosnoventaytres", "1883": "milochocientosochentaytres", "110": "cientodiez", "ii": "segundo", "12": "doce",
          "11": "once", "50": "cincuenta", "25": "veinticinco", "xviii": "dieciocho", "xvii": "diecisiete", "24": "veinticuatro", "30": "treinta", "15": "quince", "23": "veintitres", "38": "treintayocho", "28": "veintiocho", "44": "cuarentaycuatro", "29": "veintinueve", "18": "dieciocho", "4711": "cuarentaysieteonce", "9": "nueve", "90": "noventa", "17": "diecisiete", "36": "treintayseis", "45": "cuarentaycinco", "14": "catorce"}
lines = {}
for w in E["words"]:
    core = re.sub(r"[^\w]", "", w["w"].lower())
    tok = w["w"].replace(" ", "")
    if core in SPOKEN: tok = f"{tok}|{SPOKEN[core]}"
    lines.setdefault(w["sent"], []).append(tok)
open(f"{ED}/transcript.txt", "w").write("\n".join(" ".join(lines[k]) for k in sorted(lines)) + "\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ED}/stems/voice.wav", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", f"{ED}/voice16.wav"], check=True)
subprocess.run(["python3", "-I", f"{V}/work/falign.py", f"{ED}/voice16.wav", f"{ED}/transcript.txt", f"{ED}/aligned.json"], check=True, env={**os.environ, "VIDEO_EDIT_ROOT": V})
A = json.load(open(f"{ED}/aligned.json"))["words"]
assert len(A) == len(E["words"]), (len(A), len(E["words"]))
for w, a in zip(E["words"], A):
    w["s0"], w["e0"] = w["s"], w["e"]; w["s"], w["e"] = a["s"], a["e"]; w["score"] = a["score"]
T = json.load(open(f"{ED}/timeline.json")); t = 0; talk = []
for sg in T["segs"]:
    if sg["kind"] == "talk": talk.append((t, t + sg["dur"]))
    t += sg["dur"]
inside = lambda x: any(a - 0.01 <= x <= b + 0.01 for a, b in talk)
W = E["words"]; nbad = 0
for w in W:      # keep the aligner's times only when they are plausible; otherwise the (mapped) whisper times
    if not (abs(w["s"] - w["s0"]) < 0.5 and inside(w["s"]) and inside(w["e"]) and w["e"] - w["s"] < 1.3):
        w["s"], w["e"] = w["s0"], w["e0"]; nbad += 1
for a, b in zip(W, W[1:]):
    if a["e"] > b["s"]: a["e"] = max(a["s"] + 0.05, b["s"])
    a["e"] = min(a["e"], a["s"] + 1.2)
print("fallback words:", nbad, "of", len(W))
json.dump(E, open(f"{ED}/edl.json", "w"), ensure_ascii=False, indent=1)
bad = [(w["w"], w["s"], w["s0"]) for w in E["words"] if abs(w["s"] - w["s0"]) > 0.6]
print("moved >0.6 s:", bad[:30])

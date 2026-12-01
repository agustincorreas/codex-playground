"""Sound bank for transitions: recorded/designed swooshes (the synthesized ones sounded poor). usage: fetch_bank.py <sfx dir>
Source: Mixkit free sound effects (Mixkit Sound Effects Free License). Each file is trimmed so its loudest point sits 0.25 s in
(blocks.py places it with pre=...), mildly faded, and peak-normalised; nothing else is done to it.
The four in USE are what the blocks play; the rest of BANK is downloaded next to them (<sfx dir>/bank/) to audition alternatives."""
import sys, os, subprocess, tempfile, json, numpy as np, soundfile as sf
out = sys.argv[1]; os.makedirs(f"{out}/bank", exist_ok=True); SR = 48000; LEAD = 0.25
BANK = {166: "Fast small sweep transition", 168: "Fast air sweep transition", 174: "Fast sweep transition", 175: "Short transition sweep",
        164: "Fast sweeping transition", 1464: "Quick swoosh accent", 1461: "Short wind swoosh", 3115: "Fast transitions swoosh",
        1490: "Fast whoosh transition", 3114: "Fast sci fi transition sweep", 3120: "Technology transition slide", 1481: "Cinematic swoosh"}
USE = {"swoosh_in": 168,      # a technical sheet / infographic opens
       "swoosh_out": 175,     # ... and closes
       "swoosh_card": 166,    # small cards, brand badge, bottle fly-by
       "swoosh_title": 174}   # big titles and the product lockup
def load(i):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["curl", "-sSL", "--fail", "--retry", "3", "--max-time", "60", "-o", f"{d}/a.mp3", f"https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3"], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.mp3", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_f32le", f"{d}/a.wav"], check=True)
        return sf.read(f"{d}/a.wav")[0]
def prep(x):
    m = x.mean(1); env = np.sqrt(np.convolve(m ** 2, np.ones(960) / 960, "same")); pk = int(env.argmax())
    act = np.where(env > env.max() * 0.03)[0]; a = max(0, pk - int(LEAD * SR)); b = min(len(x), act[-1] + int(0.15 * SR))
    y = x[a:b].copy()
    if pk - a < int(LEAD * SR): y = np.concatenate([np.zeros((int(LEAD * SR) - (pk - a), 2)), y])
    n = int(0.012 * SR); y[:n] *= np.linspace(0, 1, n)[:, None]; n = int(0.08 * SR); y[-n:] *= (np.cos(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]
    return y / np.abs(y).max() * 10 ** (-9 / 20)
man = []
for i, title in BANK.items():
    y = prep(load(i)); sf.write(f"{out}/bank/{i}.wav", y.astype(np.float32), SR, subtype="FLOAT")
    for name, j in USE.items():
        if j == i: sf.write(f"{out}/{name}.wav", y.astype(np.float32), SR, subtype="FLOAT")
    man.append({"id": i, "title": title, "seconds": round(len(y) / SR, 2), "used_as": [n for n, j in USE.items() if j == i],
                "source_url": f"https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3", "license": "Mixkit Sound Effects Free License"})
json.dump(man, open(f"{out}/bank/manifest.json", "w"), ensure_ascii=False, indent=1)
print("bank:", len(man), "sounds;", ", ".join(f"{n}={j}" for n, j in USE.items()))

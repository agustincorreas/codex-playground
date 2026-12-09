"""Cut a short full-screen insert (b-roll the owner filmed) out of a clip: a few shots, hard cuts, optional speed-up, freeze and push-in.
usage: insert_clip.py <src.mov | 1080x1920 still> <out.mp4> <spec.json>
spec: [{"in": s, "out": s, "speed": 1.0, "hold": 0.0, "zoom": [1.0, 1.15], "anchor": [x, y], "ease": "out" | "linear"}, ...]   (times in source seconds; hold = seconds the
last frame of the shot stays; zoom runs over the whole shot, hold included, about the anchor pixel of the 1080x1920 frame). Output: 1080x1920, 30 fps, no sound."""
import sys, json, subprocess, math
import numpy as np, cv2
src, out, spec = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
W, H, FPS = 1080, 1920, 30
def frames(t0, t1):
    if src.lower().endswith((".jpg", ".jpeg", ".png")):                 # a still: one frame, use "hold" for its length
        return cv2.resize(cv2.imread(src), (W, H), interpolation=cv2.INTER_AREA)[None]
    p = subprocess.run(["ffmpeg", "-v", "fatal", "-ss", f"{t0:.4f}", "-t", f"{t1 - t0:.4f}", "-i", src, "-an", "-vf", f"fps={FPS},scale={W}:{H}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8); return a.reshape(-1, H, W, 3)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "10",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", out], stdin=subprocess.PIPE)
total = 0
for sh in spec:
    fr = frames(sh["in"], sh["out"]); sp = sh.get("speed", 1.0)
    if len(fr) > 2 and np.abs(fr[0].astype(np.int16) - fr[1]).mean() < 0.3: fr = fr[1:]      # the seek can repeat the first frame: a duplicate reads as a stutter on the cut
    n_play = max(1, int(round(len(fr) / sp))); n_hold = int(round(sh.get("hold", 0.0) * FPS)); n = n_play + n_hold
    z0, z1 = sh.get("zoom", [1.0, 1.0]); ax, ay = sh.get("anchor", [W / 2, H / 2])
    for k in range(n):
        f = fr[min(len(fr) - 1, int(k * sp))] if k < n_play else fr[-1]
        u = k / max(1, n - 1)
        if sh.get("ease", "out") == "out": u = 1 - (1 - u) ** 2        # quick start, soft landing (use "linear" on a still, so it never stops moving)
        s = math.exp(math.log(z0) + (math.log(z1) - math.log(z0)) * u)
        if abs(s - 1) > 1e-4:
            f = cv2.warpAffine(f, np.array([[s, 0, ax - s * ax], [0, s, ay - s * ay]], np.float64), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        enc.stdin.write(np.ascontiguousarray(f).tobytes()); total += 1
enc.stdin.close(); enc.wait()
print("insert", out, "frames", total, f"{total / FPS:.3f}s", "shots", len(spec))

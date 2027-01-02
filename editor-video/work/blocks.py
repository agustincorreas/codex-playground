# Reusable graphic blocks (exec'd inside build_project.py before the video's own plan.py; uses item(), d(), ts(), te(), sent_span(), next_cut(), asset(), ZOOM, SFX, OPT, DUR, FREEZE_AT, CUTS, E, S).
# Grammar borrowed from the creator's reference edit and refined:
#   - captions, keyword titles and the product lockup share ONE anchor (centre x~490, baseline ~y=1290); captions hide while a title is up
#   - information lives in ONE slim slot top-left, over the shelves and BEHIND the speaker (person matte): never on his face, never on the bottle
#   - punch-ins: eased pop on a key word, then a slow linear release (resets only on hard cuts)
#   - no graphic or caption straddles a hard cut; sounds only on entrances, kept well under the voice
import math
F = 1 / 30.0
W_, H_ = 1080, 1920

# ===================================================================================================================== ZOOM
AX, AY = 610, 690                      # default zoom anchor (screen coords of the un-mirrored picture): between the eyes in most takes
def zkey(t, s, ease="cut", ax=AX): ZOOM.append({"t": round(t, 4), "s": s, "ax": ax, "ay": AY, "ease": ease})
def gesture(t, s, pop=0.30, hold=0.5, release=2.0, until_cut=False, ax=AX):
    """Eased pop to scale s at time t, hold, then an eased release to 1.0 (or snap back on the next cut).
    ax moves the anchor toward the right edge when the bottle is held there, so the push never crops the product."""
    zkey(t, 1.0, "cut", ax); zkey(t + pop, s, "out", ax)
    cut = next_cut(t)
    if until_cut or t + pop + hold + 0.4 > cut:
        zkey(cut - 0.0005, s * 1.012 if until_cut else s, "linear", ax); zkey(cut, 1.0, "cut")
    else:
        end = min(t + pop + hold + release, cut)
        zkey(t + pop + hold, s, "cut", ax); zkey(end, 1.0, "inout", ax)
def zoom_sa(t):
    """(scale, anchor x) at time t — mirrors render.py's interpolation."""
    ks = sorted(ZOOM, key=lambda z: z["t"])
    if t <= ks[0]["t"]: return ks[0]["s"], ks[0]["ax"]
    for a, b in zip(ks, ks[1:]):
        if t < b["t"]:
            if b["ease"] == "cut": return a["s"], a["ax"]
            u = (t - a["t"]) / max(1e-9, b["t"] - a["t"])
            u = {"linear": u, "inout": u * u * (3 - 2 * u), "out": 1 - (1 - u) ** 3}[b["ease"]]
            return math.exp(math.log(a["s"]) + (math.log(b["s"]) - math.log(a["s"])) * u), a["ax"] + (b["ax"] - a["ax"]) * u
    return ks[-1]["s"], ks[-1]["ax"]

# ===================================================================================================================== LAYOUT HELPERS
SIL = json.load(open(f"{S}/analysis/{OPT.get('silhouette', 'silhouette_v5.json')}"))
def person_left(t0, t1, y0, y1, pct=4):
    """Left-most x of the speaker on screen (un-mirrored picture, after zoom) for rows y0..y1 during [t0,t1]; free space is x < this."""
    rows = SIL["rows"]; vals = []
    for smp in SIL["samples"]:
        if smp["t"] < t0 - 0.15 or smp["t"] > t1 + 0.15: continue
        s, ax = zoom_sa(smp["t"]); best = 99999
        for y, xr, xl in zip(rows, smp["right"], smp["left"]):   # measured on the source: a mirrored source is flipped on screen
            if xr < 0: continue
            ys = AY + s * (y - AY); xs = (W_ - xr) if HFLIP else xl
            if y0 - 10 <= ys <= y1 + 10: best = min(best, ax + s * (xs - ax))
        if best < 99999: vals.append(best)
    if not vals: return 380
    vals.sort(); return vals[min(len(vals) - 1, int(len(vals) * pct / 100))]
LEFT, TOP = 72, 292                    # safety margin: Instagram eats a strip of every edge when it publishes; nothing sits closer than 72 px to a side (and y >= 285 for the 4:5 feed crop)
SAFE = LEFT
WIDTHS = [212, 240, 270, 300]          # the slot has four widths only, so card edges do not wander
LAYOUT = []
def column(t_in, t_out, y0, y1, w_max=300):
    free = person_left(t_in, t_out, y0, y1) - 18 - LEFT
    return max([w for w in WIDTHS if w <= min(free, w_max)] or [WIDTHS[0]])
def out_on_cut(t_out, outdur=0.20):
    """No element straddles a hard cut: if its exit would cross one, it finishes exactly on the cut."""
    for c in CUTS:
        if t_out - 0.45 < c < t_out + outdur + 0.02: return c - outdur - 0.005
    return t_out
def card(t_in, t_out, inner, h_est, y=TOP, cls="glass pad", layer="back", w_max=300, instant=False, name=""):
    """Slim glass card, top-left, behind the speaker; width follows the free column next to him for the time it is up."""
    t_out = out_on_cut(t_out)
    w = column(t_in, t_out, y, y + h_est, w_max=w_max)
    body = f'<div class="abs {cls}" style="left:{LEFT}px;top:{y}px;width:{w}px" {d(in_=t_in, anim="none" if instant else "up", dur=0.36, dist=30, out=t_out, outanim="down", outdur=0.20)}>{inner}</div>'
    item(t_in, t_out + 0.3, body, layer=layer)
    LAYOUT.append((name, round(t_in, 2), round(t_out, 2), w))
    return w, t_out

STAR = '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" fill="{fill}"/></svg>'
def stars(value, t0):
    out = ""
    for i in range(5):
        frac = max(0.0, min(1.0, value - i))
        inner = (STAR.format(fill="rgba(255,255,255,.24)") +
                 f'<div style="position:absolute;left:0;top:0;width:{frac * 32:.1f}px;height:32px;overflow:hidden">{STAR.format(fill="var(--gold)")}</div>')
        out += f'<div style="position:relative;width:32px;height:32px" {d(in_=t0 + i * 0.05, anim="pop", dur=0.26)}>{inner}</div>'
    return f'<div style="display:flex;gap:3px">{out}</div>'
ICON = {
 "check": '<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>',
 "cross": '<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.8" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
 "bubble": '<svg viewBox="0 0 48 48" width="{s}" height="{s}" fill="none" stroke="var(--gold)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M41 23c0 8.3-7.6 15-17 15-2.3 0-4.5-.4-6.5-1.1L8 40l2.4-7.3C8.3 30 7 26.6 7 23 7 14.7 14.6 8 24 8s17 6.7 17 15z"/></svg>',
}
def icon(name, s=44): return ICON[name].replace("{s}", str(s))
# sound: K-weighted 100 ms loudness targets against a -14 LUFS voice whose peaks reach about -9 LUFS. Tent-pole cues sit ~9 dB under those peaks,
# card/note cues ~12 dB under (the reference mixes its effects at voice level; we stay discreet but audible on a phone speaker).
def snd(t, name, k100=-21.0, **kw): SFX.append({"t": round(max(0.0, t), 3), "name": name, "k100": k100, **kw})
CARD_SND, POP_SND, TICK_SND = -24.0, -23.0, -25.0       # at least ~8 dB under the simultaneous voice
def title_out(sent, phrase, gap=0.22):
    """Titles leave just before the next caption card appears."""
    return ts(sent, phrase) - gap


# ===================================================================================================================== BLOCKS
# Every block takes absolute times on the edit timeline (use ts()/te()/sent_span() in the video's plan) and adds items + sounds.
CX = 490                                # caption/title centre (the speaker and the product usually sit right of centre)
def _dx(cx): return int(cx - 540)

def hook_tag(t_out, kicker, question, cx=540, top=800, size=128):
    """The hook as a TITLE in the middle of the frame, on screen from frame 0 (never a small tag in a corner: if it is not worth a
    centred title, do not show it). question: a few words (use <br> for two lines); kicker: the pill under it. Sits above the captions."""
    t_out = out_on_cut(t_out)
    item(0.0, t_out + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" {d(in_=0.0, anim="none", out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="kw-num goldtext" style="font-size:{size}px;line-height:.96;letter-spacing:-0.01em;white-space:nowrap" {d(in_=0.0, anim="none", out=t_out, outanim="down", outdur=0.18)}>{question}</div><br>
   <div class="kw-lab pill" {d(in_=0.0, anim="none", out=t_out, outanim="down", outdur=0.18)}>{kicker}</div>
 </div></div>""", cls="kw")
    LAYOUT.append(("hook title", 0.0, round(t_out, 2), 0))

def hook_swap(steps, t_out, kicker, cx=540, top=820, size=112):
    """A hook title that corrects itself: the first line is on screen from frame 0, gets struck through, and is replaced by the next one
    (e.g. "Los más quemados" -> struck -> "Los más vendidos" -> "Los que más gustan"), so a negative opener does not stay as the message.
    steps = [(text, time it appears (ignored for the first), time it is struck through or None)]; one line each, a few words."""
    t_out = out_on_cut(t_out)
    for n, (text, t_in, t_strike) in enumerate(steps):
        t0 = 0.0 if n == 0 else t_in
        t1 = steps[n + 1][1] if n + 1 < len(steps) else t_out
        last = n + 1 == len(steps)
        strike = (f'<div class="grow" style="position:absolute;left:-3%;width:106%;top:54%;height:{max(8, size // 11)}px;border-radius:6px;background:var(--white);box-shadow:0 2px 10px rgba(0,0,0,.5)" '
                  f'{d(in_=t_strike, anim="grow", dur=0.26, out=t1, outanim="cut")}></div>') if t_strike is not None else ""
        item(t0 - (0.0 if n == 0 else 0.05), t1 + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" {d(in_=t0, anim="none", out=t1, outanim="fade" if last else "cut", outdur=0.18)}></div>
   <div style="position:relative;display:inline-block" {d(in_=t0, anim="none" if n == 0 else "pop", dur=0.34, out=t1, outanim="down" if last else "shrink", outdur=0.18 if last else 0.12)}>
     <div class="kw-num goldtext" style="font-size:{size}px;line-height:1.0;letter-spacing:-0.01em;white-space:nowrap">{text}</div>{strike}</div><br>
   <div class="kw-lab pill" {d(in_=t0, anim="none", out=t1, outanim="down" if last else "cut", outdur=0.18)}>{kicker}</div>
 </div></div>""", cls="kw")
        if t_strike is not None: snd(t_strike, "tick", TICK_SND)
        if n: snd(t0 - 0.02, "pop_high", POP_SND)
    LAYOUT.append(("hook title", 0.0, round(t_out, 2), 0))

def place_panel(t, t_out, photo, country, flag, kicker="Viaje", y=292, h=440):
    """A recognisable place of a country he names, as a wide photo across the TOP MIDDLE of the frame, BEHIND the speaker (matte), with the
    flag and the country's name on it. Use it for trips instead of a small photo at one side."""
    src = asset(photo)
    if not src: return
    t_out = out_on_cut(t_out); w = W_ - 2 * SAFE
    item(t - 0.05, t_out + 0.3, f"""<div class="abs broll" style="left:{SAFE}px;top:{y}px;width:{w}px;height:{h}px" {d(in_=t, anim="scale", dur=0.40, out=t_out, outanim="fade", outdur=0.22)}>
      <img src="{src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1 !important;transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.012")}>
      <div class="broll-shade"></div>
      <div class="broll-chip" style="display:flex;align-items:center;gap:12px;padding:9px 18px 9px 10px" {d(in_=t + 0.18, anim="up", dist=14, dur=0.3)}>
        <img src="{asset(flag)}" style="height:34px;width:auto;border-radius:5px;opacity:1 !important"><span><span style="color:var(--gold)">{kicker}</span> · {country}</span></div></div>""", layer="back")
    LAYOUT.append(("place", round(t, 2), round(t_out, 2), w))
    snd(t, "whoosh_soft", CARD_SND - 1.0, pre=0.22)


def big_title(t, t_out, big, label, unit="", cx=CX, top=1052, hit=(-25.5, -27.0), riser=None, label_delay=0.10):
    """Big serif keyword (a number, a word) with a pill label under it; replaces the captions while it is up."""
    u = f'<span style="font-size:.42em;letter-spacing:0;margin-left:.08em">{unit}</span>' if unit else ""
    item(t - 0.05, t_out + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" {d(in_=t - 0.03, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="kw-num goldtext" {d(in_=t - 0.03, anim="scale", dur=0.42, out=t_out, outanim="down", outdur=0.18)}>{big}{u}</div><br>
   <div class="kw-lab pill" {d(in_=t + label_delay, anim="up", dist=18, dur=0.30, out=t_out, outanim="down", outdur=0.18)}>{label}</div>
 </div></div>""", cls="kw")
    if riser is not None: snd(t - 0.85, "riser", riser)
    snd(t - 0.03, "sub_hit", hit[0], hp=38, max_peak_db=-12.0); snd(t - 0.01, "shimmer_short", hit[1])

def lockup(t, t_script, t_pill, t_out, main, script, pill_html, cx=410, top=1056, scale=1.0):
    """Product name: heavy sans line + gold italic serif line + pill (brand · launch)."""
    item(t - 0.05, t_out + 0.25, f"""
 <div class="center lockup" style="left:{cx / scale - 540:.0f}px;top:{top / scale:.0f}px;zoom:{scale}">
   <div class="glow" style="width:880px;margin-left:-440px" {d(in_=t - 0.03, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="lk-main" style="word-spacing:0.16em" {d(in_=t - 0.03, anim="up", dist=44, dur=0.36, out=t_out, outanim="down", outdur=0.18)}>{main}</div>
   <div class="lk-script goldtext" {d(in_=t_script - 0.03, anim="up", dist=30, dur=0.36, out=t_out, outanim="down", outdur=0.18)}>{script}</div>
   <div class="lk-kick pill" {d(in_=t_pill - 0.03, anim="up", dist=14, dur=0.30, out=t_out, outanim="fade", outdur=0.16)}>{pill_html}</div>
 </div>""", cls="lk")
    snd(t - 0.05, "whoosh_soft", -24.0, pre=0.22)

def rank_title(t, t_out, pill, main, sub=None, cx=540, top=1365, w=900, size=122, dark=False):
    """Name plate for tops, readable over a busy shirt: solid gold pill (Puesto N) + the name in ONE white heavy line (fitted to w) + optional
    second line in white italic serif, over a soft dark halo. ~260 px tall. dark=True: black letters and no halo, for a light wall."""
    ink, sh = ("var(--ink)", "none") if dark else ("#fff", "0 3px 4px rgba(0,0,0,.6),0 0 26px rgba(0,0,0,.55)")
    t_out = out_on_cut(t_out, 0.18); o = dict(out=t_out, outanim="down", outdur=0.16)
    s2 = f'<div {d(in_=t + 0.10, anim="up", dist=22, dur=0.28, **o)}><span style="display:inline-block;margin-top:2px;font:italic 400 70px/1.05 var(--serif);color:{ink};text-shadow:{sh}">{sub}</span></div>' if sub else ""
    item(t - 0.04, t_out + 0.25, f"""<div class="abs" style="left:{_dx(cx)}px;top:{top}px;width:1080px;text-align:center;white-space:nowrap">
      <div class="glow" style="{"display:none;" if dark else ""}width:1240px;height:560px;margin:-280px 0 0 -620px;background:radial-gradient(closest-side,rgba(0,0,0,.66),rgba(0,0,0,.44) 50%,rgba(0,0,0,0))" {d(in_=t - 0.02, anim="fade", dur=0.2, out=t_out, outanim="fade", outdur=0.16)}></div>
      <div style="position:relative"><div {d(in_=t + 0.04, anim="pop", dur=0.30, **o)}><span style="display:inline-block;padding:9px 26px 10px;border-radius:999px;background:var(--gold);color:var(--ink);font:800 36px/1 var(--sans);letter-spacing:.06em;text-transform:uppercase">{pill}</span></div>
      <div {d(in_=t - 0.02, anim="up", dist=36, dur=0.30, **o)}><span data-fitw="{w}" data-fitmax="{size}" style="display:inline-block;margin-top:10px;font:900 {size}px/1 var(--sans);letter-spacing:-.03em;word-spacing:.12em;color:{ink};text-shadow:{sh}">{main}</span></div>{s2}</div></div>""", cls="kw")
    LAYOUT.append(("rank title", round(t, 2), round(t_out, 2), main)); snd(t - 0.05, "whoosh_soft", -24.0, pre=0.22)

def bottle_card(t, t_out, img, name, sub, snd_db=None):
    """A bottle cut-out with its name (e.g. the original of the line)."""
    card(t, t_out, f"""<div class="saga1"><img src="{asset(img)}" {d(in_=t + 0.08, anim="none", drift="0,-2,0.010")}>
   <div class="saga-name">{name}</div><div class="saga-yr">{sub}</div></div>""", 470, w_max=240, name="saga")
    snd(t, "whoosh_short", CARD_SND - 1.5 if snd_db is None else snd_db, pre=0.16)

def rating_card(t, t_out, value, votes, source="Fragrantica", snd_db=None):
    """Community rating out of 5 with stars; value like 4.3, votes like '+1.800 votos'."""
    txt = f"{value:.1f}".replace(".", ",")
    card(t, t_out, f"""
   <div class="kicker gold pk">{source}</div>
   <div class="rate"><span class="rate-num goldtext" {d(in_=t + 0.12, anim="fade", dur=0.34, count=f"{value - 0.7:.1f},{value:.1f}")}>{txt}</span><span class="rate-of">/ 5</span></div>
   {stars(value, t + 0.22)}
   <div class="rate-votes" {d(in_=t + 0.45, anim="fade", dur=0.3)}>{votes}</div>""", 300, name="rating")
    snd(t, "whoosh_short", CARD_SND - 1.5 if snd_db is None else snd_db, pre=0.16)

MED = 190; TOP_M = 240; PITCH = 306      # medallions start a little higher than the cards (pictures, not text) so two fit above his shoulder
def medal(img, kick, name, t, t_out, slot, pan=-0.3, sound="pop_soft", right=False):
    """Round note picture with a glass label (kicker: Salida / Corazón / Fondo). slot 0 = top, 1 = under it.
    right=True: top-right instead, when he leans to the left and would hide it."""
    src = asset(img)
    if not src: return
    w = column(t, t_out, TOP_M + slot * PITCH, TOP_M + slot * PITCH + 290, w_max=300)
    x = LEFT + 44 + max(0, (min(w, 270) - MED - 88) // 2); y = TOP_M + slot * PITCH      # the label under the medallion is 44 px wider on each side: it too stays inside the margin
    if right: x = W_ - LEFT - 44 - MED
    item(t - 0.08, t_out + 0.3, f"""<div class="abs medal" style="left:{x}px;top:{y}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}>
        <img src="{src}" style="transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.014")}></div>""", layer="back")
    item(t - 0.08, t_out + 0.3, f"""<div class="abs note-lab" style="left:{x - 44}px;top:{y + MED + 10}px;width:{MED + 88}px" {d(in_=t + 0.06, anim="up", dist=16, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}>
        <div class="note-chip"><div class="kicker gold">{kick}</div><div class="note-name">{name}</div></div></div>""", layer="back")
    snd(t - 0.05, sound, POP_SND, pan=pan)

def _li(ic, txt, ti, t_card):
    return (f'<div class="li"><div class="li-dim" {d(in_=t_card + 0.18, anim="fade", dur=0.3)}>{icon(ic, 24)}<span>{txt}</span></div>'
            f'<div class="li-on" {d(in_=ti - 0.04, anim="fade", dur=0.20)}>{icon(ic, 24)}<span>{txt}</span></div></div>')
def pros_cons(t, t_out, t_cons, pros, cons, head_pro="A favor", head_con="En contra"):
    """One card, two halves; pros/cons are lists of (text, time it lights up)."""
    p = "".join(_li("check", x, ti, t) for x, ti in pros); c = "".join(_li("cross", x, ti, t) for x, ti in cons)
    card(t, t_out, f"""<div class="kicker gold pk">{head_pro}</div>{p}
   <div class="sec"><div class="kslot"><div class="kicker kick-dim" {d(in_=t + 0.18, anim="fade", dur=0.3, out=t_cons, outanim="fade", outdur=0.12)}>{head_con}</div><div class="kicker" {d(in_=t_cons, anim="fade", dur=0.2)}>{head_con}</div></div>
   {c}</div>""", 520, name="pros/cons")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for _, ti in pros + cons: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)

def photo_tiles(t, t_out, tiles):
    """Stacked photo tiles: list of (image, big word, small line, time)."""
    w = column(t, t_out, TOP, TOP + 360)
    tile = lambda img, big, small, ti: (f'<div class="tile" {d(in_=ti, anim="up", dist=22, dur=0.32, out=t_out, outanim="down", outdur=0.2)}><img src="{asset(img)}" {d(in_=ti, anim="none", drift="0,0,0.012")}>'
                                        f'<div class="shade"></div><div class="txt"><b>{big}</b><span>{small}</span></div></div>')
    item(t, t_out + 0.3, f'<div class="abs tiles" style="left:{LEFT}px;top:{TOP}px;width:{w}px">{"".join(tile(*x) for x in tiles)}</div>', layer="back")
    LAYOUT.append(("when", round(t, 2), round(t_out, 2), w))
    snd(t, "whoosh_short", CARD_SND, pre=0.16)

def scoreboard(t, t_out, title, rows):
    """Two-row answer card. rows = [(label, value, time it is revealed, bar %, gold?)]; values start as '?'."""
    body = ""
    for n, (lab, val, tv, pct, gold) in enumerate(rows):
        t_in = t + 0.14 + n * 0.08; late = 0.25 if gold else 0.0
        body += f"""
   <div class="dur-row" {d(in_=t_in, anim="fade", dur=0.25)}><div class="dur-head"><div class="dur-lab">{lab}</div></div>
      <div class="dur-slot"><b class="dur-val q" {d(in_=t_in + 0.06, anim="fade", dur=0.25, out=tv + (0.20 if gold else -0.02), outanim="fade", outdur=0.12)}>?</b><b class="dur-val {'g ' if gold else ''}on" {d(in_=tv + late, anim="up", dist=10, dur=0.26)}>{val}</b></div>
      <div class="bar-track"><div class="bar-fill {'gold ' if gold else ''}grow" style="width:{pct}%" {d(in_=tv, anim="grow", dur=0.9 if gold else 0.6)}></div></div></div>"""
    card(t, t_out, f"""
   <div class="kicker gold pk">{title}</div>{body}""", 360, name="48h card")
    snd(t, "whoosh_short", CARD_SND, pre=0.16); snd(rows[0][2], "pop_soft", POP_SND, pan=-0.3)

def cta_card(t, dur, kicker, lines_html):
    """Comment prompt; lines_html uses <br> and <i> for the accent word."""
    t_out = t + dur
    w_cta = column(t, out_on_cut(t_out), TOP, TOP + 280, w_max=270)
    card(t, t_out, f"""<div class="cta-row">{icon("bubble", 40)}<div class="kicker gold pk" style="margin:0">{kicker}</div></div>
   <div class="cta-q" style="font-size:{44 if w_cta >= 240 else 37}px">{lines_html}</div>""", 280, w_max=270, name="cta")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)

def end_plate(t, t_word_end, word, pill_html, cx=400, top=1098):
    """Closing verdict plate held over the frozen last frame; its sound waits for the end of the last word."""
    item(t - 0.05, DUR, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px">
   <div class="plate" {d(in_=t + 0.08, anim="pop", dur=0.38)}><div class="final goldtext">{word}</div></div><br>
   <div class="pill endk" {d(in_=t + 0.36, anim="up", dist=14, dur=0.36)}>{pill_html}</div>
 </div>""", cls="kw")
    snd(t_word_end + 0.04, "shimmer_low", -21.0)

def check_list(t, t_out, title, items):
    """One glass card with a title and ticked lines that light up as he says them. items = [(text, time)]."""
    card(t, t_out, f'<div class="kicker gold pk">{title}</div>' + "".join(_li("check", x, ti, t) for x, ti in items), 120 + 62 * len(items), name="list")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for _, ti in items: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)

def flyby(img, t, y=330, h=520, dur=0.85, rtl=False, opacity=0.92):
    """A bottle cut-out (no background) that crosses the frame quickly BEHIND the speaker when he names another perfume.
    Brief on purpose: it is a visual reference, not a product placement."""
    src = asset(img)
    if not src: return
    x0 = W_ + 40 if rtl else -h; v = (-(W_ + h + 80) if rtl else (W_ + h + 80)) / dur
    item(t - 0.02, t + dur + 0.05, f"""<img class="abs" src="{src}" style="left:{x0}px;top:{y}px;height:{h}px;width:auto;opacity:{opacity};filter:drop-shadow(0 14px 22px rgba(0,0,0,.35))" {d(in_=t, anim="none", drift=f"{v:.0f},0,0", out=t + dur, outanim="cut")}>""", layer="back")
    snd(t, "whoosh_short", CARD_SND - 3.0, pre=0.10, pan=0.3 if rtl else -0.3)

def brand_badge(t, t_out, name, logo=None, kicker="Marca", label=None):
    """The brand on screen when he names it: its logo if we have the file (white or light on transparent: the card is dark),
    otherwise the name set as a wordmark. label: the name written small under a logo that is only an emblem."""
    src = asset(logo) if logo else None
    inner = f'<img src="{src}" style="display:block;width:100%;height:auto;opacity:1 !important">' if src else f'<div class="brand-word">{name}</div>'
    if src and label: inner += f'<div style="margin-top:10px;font:800 21px/1.15 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--white);text-align:center">{label}</div>'
    card(t, t_out, f'<div class="kicker gold pk">{kicker}</div>{inner}', 150, w_max=240, name="brand")
    snd(t, "whoosh_short", CARD_SND - 2.5, pre=0.16)


def logo_title(t, t_out, logo, pill_html=None, cx=540, top=1056, w=820):
    """A brand's own wordmark as a centred title (white/light logo on transparent) when he says where to buy or who the partner is;
    replaces the captions while it is up (HIDE the spoken name). pill_html: a short line under it."""
    src = asset(logo)
    if not src: return
    pill = f'<br><div class="kw-lab pill" {d(in_=t + 0.12, anim="up", dist=14, dur=0.30, out=t_out, outanim="fade", outdur=0.16)}>{pill_html}</div>' if pill_html else ""
    item(t - 0.05, t_out + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" style="width:880px;margin-left:-440px" {d(in_=t - 0.03, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <img src="{src}" style="position:relative;display:block;width:{w}px;height:auto;filter:drop-shadow(0 6px 18px rgba(0,0,0,.55))" {d(in_=t - 0.03, anim="up", dist=40, dur=0.36, out=t_out, outanim="down", outdur=0.18)}>{pill}
 </div></div>""", cls="lk")
    snd(t - 0.05, "whoosh_soft", -24.0, pre=0.22)


def country_badge(t, t_out, country, flag, kicker="Origen"):
    """The flag of a country he names (where a perfume comes from, or where he is travelling), with its name under it.
    flag: an image file, e.g. https://flagcdn.com/w320/ae.png (public domain). For a trip use kicker="Viaje"."""
    inner = (f'<img src="{asset(flag)}" style="display:block;width:100%;height:auto;border-radius:10px;opacity:1 !important">'
             f'<div style="margin-top:10px;font:800 24px/1.15 var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--white);overflow-wrap:anywhere">{country}</div>')
    card(t, t_out, f'<div class="kicker gold pk">{kicker}</div>{inner}', 230, w_max=212, name="country")
    snd(t, "whoosh_short", CARD_SND - 2.5, pre=0.16)


# ===================================================================================================================== INFOGRAPHICS
# Extra blocks for rhythm: a moving picture behind the speaker, gauges, comparisons, a map. Same slot, same glass, same sounds.
def broll(sprite, t, t_out, cols, frames, fw, fh, fps=30, y=292, h=520, label=None, snd_db=None):
    """A stock clip playing in a wide panel BEHIND the speaker (he stays in front through the matte).
    sprite = sheet made by work/sprite.py; keep it short (2-3 s) and never together with cards."""
    src = asset(sprite)
    if not src: return
    t_out = out_on_cut(t_out); w = W_ - 2 * LEFT; k = max(w / fw, h / fh)
    chip = f'<div class="broll-chip" {d(in_=t + 0.18, anim="up", dist=14, dur=0.3)}>{label}</div>' if label else ""
    item(t - 0.05, t_out + 0.3, f"""<div class="abs broll" style="left:{LEFT}px;top:{y}px;width:{w}px;height:{h}px" {d(in_=t, anim="scale", dur=0.40, out=t_out, outanim="fade", outdur=0.22)}>
      <div style="position:absolute;left:{(w - fw * k) / 2:.1f}px;top:{(h - fh * k) / 2:.1f}px;width:{fw}px;height:{fh}px;transform:scale({k:.4f});transform-origin:0 0">
        <div style="width:{fw}px;height:{fh}px;background-image:url('{src}');background-repeat:no-repeat;opacity:1 !important" {d(in_=t - 0.05, anim="none", sprite=f"{cols},{frames},{fps},{fw},{fh}")}></div></div>
      <div class="broll-shade"></div>{chip}</div>""", layer="back")
    LAYOUT.append(("b-roll", round(t, 2), round(t_out, 2), w))
    snd(t, "whoosh_soft", CARD_SND - 1.0 if snd_db is None else snd_db, pre=0.22)

def ring_card(t, t_out, title, big, sub, share, t_fill=None, unit=""):
    """Ring gauge with a number in the middle (e.g. hours of wear on a 12 h dial). share = 0..1 of the ring drawn at t_fill."""
    tf = t + 0.2 if t_fill is None else t_fill; C = 2 * math.pi * 74
    z = min(180, column(t, out_on_cut(t_out), TOP, TOP + 330, w_max=240) - 46) / 180
    card(t, t_out, f"""<div class="kicker gold pk">{title}</div>
   <div class="ring" style="zoom:{z:.3f}"><svg viewBox="0 0 180 180" width="180" height="180"><circle cx="90" cy="90" r="74" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="12"/>
     <g transform="rotate(-90 90 90)"><circle cx="90" cy="90" r="74" fill="none" stroke="var(--gold)" stroke-width="12" stroke-linecap="round" stroke-dasharray="{C:.1f}" stroke-dashoffset="{C:.1f}" {d(in_=tf, anim="dash", dur=0.9, dash=f"{C:.1f},{share}")}/></g></svg>
     <div class="ring-num" {d(in_=tf + 0.05, anim="pop", dur=0.34)}>{big}<span>{unit}</span></div></div>
   <div class="ring-sub" style="font-size:{25 if z > 0.95 else 22}px" {d(in_=tf + 0.30, anim="fade", dur=0.3)}>{sub}</div>""", 330, w_max=240, name="ring")
    snd(t, "whoosh_short", CARD_SND, pre=0.16); snd(tf, "pop_soft", POP_SND, pan=-0.3)

def meter_card(t, t_out, title, rows, foot=None):
    """Level meters, five segments each. rows = [(label, level 0..5, time it lights up)]."""
    body = ""; hh = 110 + 78 * len(rows) + (50 if foot else 0)
    tight = ' style="font-size:20px;letter-spacing:.06em"' if column(t, out_on_cut(t_out), TOP, TOP + hh) <= 212 else ""   # long labels must fit a narrow slot
    for lab, lvl, ti in rows:
        segs = "".join('<i class="seg">' + (f'<b {d(in_=ti + 0.06 * k, anim="fade", dur=0.16)}></b>' if k < lvl else "") + '</i>' for k in range(5))
        body += f'<div class="mt-row" {d(in_=t + 0.16, anim="fade", dur=0.25)}><div class="dur-lab"{tight}>{lab}</div><div class="segs">{segs}</div></div>'
        snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)
    if foot: body += f'<div class="mt-foot" {d(in_=rows[-1][2] + 0.45, anim="fade", dur=0.3)}>{foot}</div>'
    card(t, t_out, f'<div class="kicker gold pk"{tight}>{title}</div>{body}', hh, name="meter")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)

def bars_card(t, t_out, title, rows, foot=None, t_foot=None):
    """Comparison bars with the value written out. rows = [(label, value, time, bar %, gold?)]; foot = the take-away line."""
    body = ""; wv = column(t, out_on_cut(t_out), TOP, TOP + 120 + 128 * len(rows)); fs = {212: 41, 240: 47, 270: 53}.get(wv, 58)
    for lab, val, tv, pct, gold in rows:
        body += f"""<div class="dur-row" {d(in_=tv - 0.04, anim="up", dist=12, dur=0.28)}><div class="dur-lab">{lab}</div>
      <b class="bar-val{' g' if gold else ''}" style="font-size:{fs}px">{val}</b><div class="bar-track"><div class="bar-fill {'gold ' if gold else ''}grow" style="width:{pct}%" {d(in_=tv, anim="grow", dur=0.8)}></div></div></div>"""
    if foot: body += f'<div class="mt-foot big" {d(in_=t_foot, anim="pop", dur=0.34)}>{foot}</div>'
    card(t, t_out, f'<div class="kicker gold pk">{title}</div>{body}', 120 + 128 * len(rows) + (70 if foot else 0), name="bars")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for r in rows[1:]: snd(r[2] - 0.03, "pop_soft", POP_SND, pan=-0.3)
    if foot: snd(t_foot - 0.03, "pop_high", POP_SND, pan=-0.3)

def duo_card(t, t_out, title, rows):
    """Two products side by side in words: rows = [(product picture, name, line, time)]; each lights up when he points at it."""
    body = ""
    for img, name, line, ti in rows:
        src = asset(img)
        body += f"""<div class="duo" {d(in_=ti - 0.04, anim="up", dist=16, dur=0.30)}><div class="duo-name">{name}</div>
      <div class="duo-row"><div class="duo-pic"><img src="{src}"></div><div class="duo-line">{line}</div></div></div>"""
        snd(ti - 0.04, "pop_soft", POP_SND, pan=-0.3)
    card(t, t_out, f'<div class="kicker gold pk">{title}</div>{body}', 90 + 175 * len(rows), name="duo")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)

def map_card(t, t_out, kicker, place, path, pin, box="0 0 100 100"):
    """Country outline that draws in, with a pin. path/pin/box come from the video's plan (SVG path data in the same viewBox)."""
    fs = {212: 38, 240: 44}.get(column(t, out_on_cut(t_out), TOP, TOP + 330, w_max=270), 50)   # the name must fit the slot
    card(t, t_out, f"""<div class="kicker gold pk" style="white-space:normal;line-height:1.2">{kicker}</div>
   <svg viewBox="{box}" width="100%" style="display:block;overflow:visible"><path d="{path}" fill="rgba(255,255,255,.10)" stroke="var(--gold)" stroke-width="1.4" stroke-linejoin="round" {d(in_=t + 0.12, anim="wipe", dur=0.7)}/>
     <circle cx="{pin[0]}" cy="{pin[1]}" r="3.4" fill="var(--gold)" {d(in_=t + 0.75, anim="pop", dur=0.3)}/><circle cx="{pin[0]}" cy="{pin[1]}" r="7.5" fill="none" stroke="var(--gold)" stroke-width="1" {d(in_=t + 0.85, anim="pop", dur=0.4)}/></svg>
   <div class="map-name" style="font-size:{fs}px" {d(in_=t + 0.55, anim="up", dist=12, dur=0.3)}>{place}</div>""", 360, w_max=270, name="map")
    snd(t, "whoosh_short", CARD_SND, pre=0.16); snd(t + 0.75, "pop_high", POP_SND, pan=-0.3)

def store_card(t, t_out, kicker, price, lines, t_price=None):
    """Where to buy: price in big type and ticked lines. lines = [(text, time)]."""
    tp = t + 0.15 if t_price is None else t_price
    fs = {212: 38, 240: 50, 270: 64}.get(column(t, out_on_cut(t_out), TOP, TOP + 190 + 62 * len(lines)), 84)
    card(t, t_out, f"""<div class="kicker gold pk" style="white-space:normal;line-height:1.2">{kicker}</div><div class="store-price goldtext" style="font-size:{fs}px" {d(in_=tp, anim="pop", dur=0.34)}>{price}</div>"""
         + "".join(_li("check", x, ti, t) for x, ti in lines), 215 + 62 * len(lines), name="store")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for _, ti in lines: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)

def cutaway(file, src_in, t, t_out, push=0.04, snd_db=None):
    """A close-up the owner filmed apart, FULL FRAME over the speech from t to t_out (the voice goes on). file: name inside dl/src; src_in: second of the
    insert where it starts. Titles and captions stay on top; do not put cards or medals (back layer) in the same stretch. Hard cut in and out."""
    CUTAWAYS.append({"file": f"{S}/dl/src/{file}", "src_in": src_in, "t0": round(t, 4), "t1": round(t_out, 4), "push": push})
    CUTS[:] = [c for c in CUTS if not t + 0.02 < c < t_out - 0.02]        # the speech cuts under it are not visible: titles may stay across them
    LAYOUT.append(("cutaway " + file, round(t, 2), round(t_out, 2), W_))
    snd(t, "whoosh_soft", CARD_SND - 1.0 if snd_db is None else snd_db, pre=0.18)

def behind(img, t, t_out, x=72, y=330, h=560, opacity=0.96):
    """A bottle cut-out that shows up BEHIND the speaker where he points ('this one, back here'): brief, no name on it."""
    src = asset(img)
    if not src: return
    t_out = out_on_cut(t_out)
    item(t - 0.05, t_out + 0.3, f"""<img class="abs" src="{src}" style="left:{x}px;top:{y}px;height:{h}px;width:auto;opacity:{opacity};filter:drop-shadow(0 16px 26px rgba(0,0,0,.40))" {d(in_=t, anim="pop", dur=0.38, drift="0,-6,0.012", out=t_out, outanim="shrink", outdur=0.2)}>""", layer="back")
    snd(t, "whoosh_short", CARD_SND - 2.0, pre=0.12, pan=-0.3)

def shot(img, t, t_out, x=None, y=290, w=330, layer="back"):
    """A screenshot the owner sent (a shop listing, a post) as a rounded card; by default behind the speaker, beside the head."""
    src = asset(img)
    if not src: return
    x = W_ - SAFE - w if x is None else max(SAFE, min(x, W_ - SAFE - w))     # never closer than the safety margin to an edge
    t_out = out_on_cut(t_out)
    item(t - 0.05, t_out + 0.3, f"""<img class="abs" src="{src}" style="left:{x}px;top:{y}px;width:{w}px;height:auto;border-radius:22px;box-shadow:0 18px 40px rgba(0,0,0,.42)" {d(in_=t, anim="up", dist=26, dur=0.36, drift="0,-5,0.010", out=t_out, outanim="fade", outdur=0.2)}>""", layer=layer)
    snd(t, "whoosh_short", CARD_SND - 2.0, pre=0.14, pan=0.3)

# ===================================================================================================================== RAW MATERIALS
def insert(imgs, t, t_out, cx=660, cy=1290, w=250, gap=24, sound="pop_soft", snd_db=None, pan=0.0):
    """Materia prima como recorte PNG suelto (sin recuadro, sin fondo, sin rótulo): chico, en el medio del cuadro, entra con un pop cuando
    la nombra y se va con la palabra. imgs: un archivo o una lista (p. ej. cítrico = limón + bergamota, uno al lado del otro).
    Los PNG van recortados con transparencia (rembg) en assets/. cx, cy: centro del grupo; w: ancho de cada recorte."""
    imgs = [imgs] if isinstance(imgs, str) else list(imgs)
    srcs = [s for s in (asset(i) for i in imgs) if s]
    if not srcs: return
    t_out = min(out_on_cut(t_out, 0.0), DUR)
    n = len(srcs); total = n * w + (n - 1) * gap; x0 = int(cx - total / 2)
    for k, src in enumerate(srcs):
        tk = t + 0.09 * k
        item(tk - 0.06, t_out + 0.25, f"""<div class="abs" style="left:{x0 + k * (w + gap)}px;top:{int(cy - w / 2)}px;width:{w}px;height:{w}px;display:flex;align-items:center;justify-content:center" {d(in_=tk - 0.04, anim="pop", dur=0.34, out=t_out, outanim="shrink", outdur=0.16)}>
          <img src="{src}" style="max-width:100%;max-height:100%;opacity:1 !important;filter:drop-shadow(0 10px 16px rgba(0,0,0,.45)) drop-shadow(0 0 2px rgba(0,0,0,.35))" {d(in_=tk - 0.04, anim="none", drift="0,-6,0.05")}></div>""", cls="kw")
        if sound: snd(tk - 0.04, sound if k == 0 else "pop_high", POP_SND if snd_db is None else snd_db, pan=pan)
    LAYOUT.append(("insert", round(t, 2), round(t_out, 2), total))

# ===================================================================================================================== COLLABS (several people on camera)
VERIFIED = '<svg viewBox="0 0 40 40" width="{s}" height="{s}" style="flex:none"><path fill="#0095f6" d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Z"/><path fill="#fff" d="m17.6 27.6-7.2-7.1 2.5-2.5 4.7 4.6 9.6-9.6 2.5 2.5z"/></svg>'
def ig_card(t, t_out, photo, user, followers, cx, y, verified=True, dist=210, scale=1.0):
    """Who is talking: a small account card (picture, user name, tick, followers) that comes out from BEHIND the speaker's head and goes back.
    cx: centre of his head on screen; y: top of the card, so that its bottom edge sits just above the head. Data must be checked on the profile;
    verified only if the account really carries the tick."""
    src = asset(photo)
    if not src: return
    t_out = out_on_cut(t_out, 0.24); tick = VERIFIED.replace("{s}", "30") if verified else ""
    item(t - 0.02, t_out + 0.3, f"""<div class="abs" style="left:{cx - 400:.0f}px;top:{y}px;width:800px;text-align:center"><div style="display:inline-block;transform-origin:50% 100%" {d(in_=t, anim="rise", dur=0.46, dist=float(dist), out=t_out, outanim="sink", outdur=0.24)}>
      <div style="zoom:{scale};display:inline-flex;align-items:center;gap:18px;padding:14px 30px 14px 15px;border-radius:30px;background:rgba(11,14,19,.95);box-shadow:0 14px 34px rgba(0,0,0,.34),0 0 0 1.5px rgba(255,255,255,.14);text-align:left">
        <div style="flex:none;width:92px;height:92px;border-radius:50%;padding:4px;box-sizing:border-box;background:conic-gradient(from 200deg,#feda75,#fa7e1e,#d62976,#962fbf,#d62976,#fa7e1e,#feda75)"><img src="{src}" style="display:block;width:100%;height:100%;box-sizing:border-box;border-radius:50%;border:4px solid #0b0e13;object-fit:cover;opacity:1 !important"></div>
        <div><div style="display:flex;align-items:center;gap:9px;font:800 35px/1.15 var(--sans);letter-spacing:-.01em;color:#fff;white-space:nowrap"><span>{user}</span>{tick}</div>
          <div style="margin-top:4px;font:500 28px/1.15 var(--sans);color:rgba(255,255,255,.80);white-space:nowrap"><b style="font-weight:800;color:#fff">{followers}</b> seguidores</div></div></div></div></div>""", layer="back")
    LAYOUT.append(("ig", round(t, 2), round(t_out, 2), user))
    snd(t, "whoosh_short", CARD_SND - 1.0, pre=0.12); snd(t + 0.20, "pop_soft", POP_SND)

def frame_on(t, x0, y0, s, push=0.0, t_end=None, ease="cut", dur=0.0):
    """Reframe on one person: (x0, y0) = top-left corner of the crop in source pixels, s = zoom. push: slow extra zoom until t_end.
    A hard cut by default; with dur, an eased move. Use with src_scale > 1 (4K footage) so the punch-in stays sharp."""
    k = 1 - 1 / s if s > 1.0001 else 1.0
    ax, ay = (x0 / k, y0 / k) if s > 1.0001 else (540.0, 960.0)
    if dur: ZOOM.append({"t": round(t + dur, 4), "s": s, "ax": ax, "ay": ay, "ease": ease})
    else: ZOOM.append({"t": round(t, 4), "s": s, "ax": ax, "ay": ay, "ease": "cut"})
    if push and t_end: ZOOM.append({"t": round(t_end - 0.0005, 4), "s": s * (1 + push), "ax": ax, "ay": ay, "ease": "linear"})

# ===================================================================================================================== SENDA (version B, trial reel)
# Editing grammar measured on @sendaolfativa (videos/senda/ESTILO.md): still framings that change with a hard cut, one tag for every perfume, no music.
SENDA_GRADE = "curves=master='0/0 0.12/0.07 0.30/0.225 0.55/0.50 0.75/0.735 0.90/0.885 1/0.975',colorbalance=rs=.015:bs=.05:bm=.02,huesaturation=saturation=-0.05"
def senda_tag(t, t_out, img, name, y=1575):
    """The perfume he names: | NAME | on the left (opens from its centre, then the two bars grow) and the picture (bottle, or box + bottle) on the right."""
    src = asset(img)
    if not src: return
    t_out = out_on_cut(t_out, 0.2); fs = 66 if max(len(x) for x in name.split("<br>")) <= 11 else 52
    bar = f'<div style="width:9px;height:112px;background:#fff;box-shadow:3px 4px 0 rgba(0,0,0,.7),0 0 16px rgba(0,0,0,.45)" {d(in_=t + 0.42, anim="vwipe", dur=0.22, out=t_out, outanim="blur", outdur=0.2)}></div>'
    item(t - 0.02, t_out + 0.25, f"""<div class="abs" style="left:150px;top:{y - 60}px;height:120px;width:390px;display:flex;align-items:center;justify-content:space-between">{bar}
      <div style="font:400 {fs}px/1.02 var(--sans);text-transform:uppercase;text-align:center;color:#fff;text-shadow:3px 4px 0 rgba(0,0,0,.75),0 0 14px rgba(0,0,0,.55),0 0 34px rgba(0,0,0,.45);white-space:nowrap" {d(in_=t + 0.06, anim="cwipe", dur=0.45, out=t_out, outanim="blur", outdur=0.2)}>{name}</div>{bar}</div>
      <div class="abs" style="left:580px;top:{y - 175}px;width:380px;height:350px;display:flex;align-items:center;justify-content:center" {d(in_=t, anim="fade", dur=0.36, ease="linear", out=t_out, outanim="blur", outdur=0.2)}><img src="{src}" style="max-width:100%;max-height:100%;opacity:1 !important;filter:drop-shadow(0 8px 14px rgba(0,0,0,.4))"></div>""")
    LAYOUT.append(("senda tag", round(t, 2), round(t_out, 2), name)); snd(t, "whoosh_soft", CARD_SND - 1.0, pre=0.12)

def comment_card(t, t_out, user, text, photo=None, y=1235, bottles=()):
    """The follower's question that the video answers, up while he reads it (no captions meanwhile: HIDE those words or script them in [ ]).
    Only REAL comments (text, user and picture as they are): never make one up. bottles: pictures of the perfumes the comment names, over the card."""
    av = f'<img src="{asset(photo)}" style="width:104px;height:104px;border-radius:50%;object-fit:cover;flex:none;opacity:1 !important">' if photo else '<div style="width:104px;height:104px;border-radius:50%;flex:none;background:#3a3d45"></div>'
    fl = "".join(f'<img src="{asset(b)}" style="height:210px;width:auto;opacity:1 !important" {d(in_=tb, anim="pop", dur=0.25, out=t_out, outanim="fade", outdur=0.2)}>' for b, tb in bottles)
    if fl: item(t, t_out + 0.25, f'<div class="abs" style="left:140px;top:{y - 205}px;width:800px;display:flex;justify-content:center;gap:26px">{fl}</div>')
    item(max(0, t), t_out + 0.25, f"""<div class="abs" style="left:140px;top:{y}px;width:800px;box-sizing:border-box;background:rgba(6,7,9,.95);border-radius:30px;padding:26px 30px;display:flex;gap:24px;align-items:center" {d(in_=max(0.0, t), anim="none" if t <= 0.05 else "fade", dur=0.12, out=t_out, outanim="fade", outdur=0.2)}>{av}
      <div style="font:700 36px/1.28 'Inter Tight',sans-serif;color:#fff"><span style="font-weight:500;color:#aeb3bd">@{user.lstrip('@')}</span> {text}</div></div>""")

def jump_cuts(t0, t1, frames, min_gap=1.2, max_gap=3.4):
    """Still framings that change with a hard cut, on the real cuts and at the start of phrases, every 1.2-3.4 s. frames: [(x0, y0, zoom), ...] in rotation."""
    marks = {round(c + 0.0005, 4) for c in CUTS if t0 + .05 < c < t1 - .3}; real = set(marks)
    for a, b in zip(WORDS, WORDS[1:]):
        if t0 + .05 < b["s"] < t1 - .5 and (a["sent"] != b["sent"] or a["w"][-1] in ".,;:?!"): marks.add(round(b["s"] - 0.04, 4))
    ws = [w["s"] - 0.04 for w in WORDS if t0 < w["s"] < t1]; seq = [t0]
    for m in sorted(marks):
        while m - seq[-1] > max_gap:                                # nothing to hang the change on: use a word near 2.4 s
            c = [w for w in ws if seq[-1] + min_gap < w < min(m - min_gap, seq[-1] + max_gap)]
            if not c: break
            seq.append(round(min(c, key=lambda w: abs(w - seq[-1] - 2.4)), 4))
        if m in real or m - seq[-1] >= min_gap:
            if m in real and len(seq) > 1 and m - seq[-1] < 0.5 and seq[-1] not in real: seq.pop()
            seq.append(m)
    for n, t in enumerate(seq): frame_on(t, *frames[n % len(frames)])
    return seq

# ===================================================================================================================== TITLE PAIRINGS (version A)
# Three pairings the owner chose from a reel (31/12/2026). Magari, Bootzy Condensed and Hopeless Romantic are paid fonts: free look-alikes stand in for them.
def font_title(t, t_out, style, main, sub, y=430, color=None, t_sub=None, w=900, h=380, glow=False, sub_dy=0, sub_css=None):
    """Short title over the head, main word(s) + second line. style: "editorial" (tall high-contrast serif + spaced Raleway), "firma" (extra wide Syne with a
    signature written over it), "gotica" (arched blackletter + heavy condensed line, small echoes at the sides). One style per video; color matches the perfume.
    h: tallest letter size (editorial). glow: soft dark halo behind it, for titles that sit on a light shirt instead of over the head.
    sub_dy (firma): px the signature goes down; with a one-line title in two words it covers the letters at 0, ~95 leaves it crossing only their feet.
    sub_css (firma): CSS of a plain second line instead of the handwritten one (the owner rejected the handwriting on 1/1/2027)."""
    t_sub = t + 0.18 if t_sub is None else t_sub; t_out = out_on_cut(t_out, 0.15); n = len(main)
    sh = "text-shadow:0 3px 5px rgba(0,0,0,.35),0 0 30px rgba(0,0,0,.35)"
    a = d(in_=t, anim="fade", dur=0.08, out=t_out, outanim="fade", outdur=0.12); b = d(in_=t_sub, anim="fade", dur=0.12, out=t_out, outanim="fade", outdur=0.12)
    if style == "editorial":
        c = color or "#CDFBDD"
        html = f"""<div {a}><div style="display:inline-block;transform:scaleX(.62);margin:0 -40%"><span data-fitw="{w}" data-fitmax="{h}" style="display:inline-block;font:900 200px/.98 'Playfair Display',serif;text-transform:uppercase;letter-spacing:-.01em;color:{c};{sh}">{main}</span></div></div>
          <div {b}><span style="display:inline-block;margin-top:14px;font:600 44px/1.2 Raleway,sans-serif;letter-spacing:.17em;padding-left:.17em;text-transform:uppercase;color:#fff;{sh}">{sub}</span></div>"""
    elif style == "firma":
        c = color or "#FF1A12"
        second = (f'<div {b}><span style="display:inline-block;margin-top:{26 + sub_dy}px;color:#fff;{sub_css};{sh}">{sub}</span></div>' if sub_css else
                  f'''<div {b}><span data-fitw="{int(w * .8)}" data-fitmax="190" style="display:inline-block;margin-top:-1.2em;position:relative;top:{sub_dy - 30}px;font:400 150px/1 Whisper,cursive;-webkit-text-stroke:1.5px #fff;color:#fff;text-shadow:0 2px 5px rgba(0,0,0,.6)">{sub}</span></div>''')
        html = f"""<div {a}><div style="display:inline-block;transform:scale(1.25,1.45)"><span data-fitw="{w}" data-fitmax="230" style="display:inline-block;font:800 120px/1 Syne,sans-serif;text-transform:uppercase;letter-spacing:-.03em;color:{c};{sh}">{main}</span></div></div>
          {second}"""
    else:
        c = color or "#FFD400"; k = f"arc{int(t * 1000)}"; cond = "font-family:Archivo,sans-serif;font-weight:900;font-stretch:62%;letter-spacing:-.045em;word-spacing:.14em;text-transform:uppercase;color:#fff"
        echo = f'<span style="{cond};font-size:26px;line-height:1;opacity:1">{sub}</span>' if len(sub) <= 18 else ""
        html = f"""<div {a}><svg width="1080" height="330" viewBox="0 0 1080 330" style="display:block;overflow:visible;filter:drop-shadow(0 3px 5px rgba(0,0,0,.4))"><path id="{k}" d="M 70 318 Q 540 170 1010 318" fill="none"/>
          <text data-fitw="{w}" data-fitmax="290" style="font:400 200px 'Pirata One',serif;fill:{c}" text-anchor="middle"><textPath href="#{k}" startOffset="50%">{main.upper()}</textPath></text></svg></div>
          <div style="display:flex;align-items:center;justify-content:center;gap:28px;margin-top:-34px" {b}>{echo}<span data-fitw="{int(w * .54)}" data-fitmax="110" style="display:inline-block;{cond};font-size:90px;line-height:1;{sh}">{sub}</span>{echo}</div>"""
    halo = f'<div class="glow" style="width:1300px;height:640px;margin:-320px 0 0 -650px;background:radial-gradient(closest-side,rgba(0,0,0,.62),rgba(0,0,0,.40) 50%,rgba(0,0,0,0))" {a}></div>' if glow else ""
    html = f'<div style="position:relative">{html}</div>'
    item(t - 0.02, t_out + 0.2, f'<div class="abs" style="left:0;top:{y}px;width:1080px;text-align:center;white-space:nowrap">{halo}{html}</div>')
    LAYOUT.append(("font title " + style, round(t, 2), round(t_out, 2), main)); snd(t, "pop_soft", CARD_SND - 1.0)

# Ping pong de perfumes con Nobleman (Chile) — dos personas en un sillón, una sola toma abierta en 4K.
# Lo propio de este video: quién dice cada oración, los planos (abierto / plano de quien habla, recortado de la misma toma),
# subtítulos debajo de la pera de quien habla, título de cada categoría y los frascos con su nombre.
# Lo ejecuta work/build_project.py:  build_project.py <edl.json> <proyecto> --video videos/ping-pong-nobleman --theme pingpong
import statistics as _st
HFLIP = False            # cámara trasera: el texto de la gorra se lee bien
SUPERSAMPLE = 2          # se decodifica a 2160x3840 para que los planos recortados queden nítidos
CHROMA_DEFECT = 0
END_WORD = (72, "sí")
END_HOLD = 0.55
AUDIO = {"music": {"file": f"{S}/assets/music/mixkit-lofi-04.mp3", "lufs": -32.0, "start": 8.98, "fade_in": 0.04}}   # pedido del dueño para este video: música libre (Mixkit «Lo-Fi 04»), ~18 dB bajo la voz
MARGIN = 120             # Instagram se come los bordes: nada a menos de 120 px de los costados ni por encima de y = 340
TOPY = 340
DISPLAY_EXTRA = {"nen": "Neon", "rse": "Rose"}      # el frasco dice NEØN RØSE; en el subtítulo va legible
CAPTIONS = {   # solo las oraciones con un corte interno: ninguna tarjeta cruza el corte
    7: "árabe | para | mí~ es el | Eau de *Brun* | de~ French | *Avenue*",
    9: "y~ nicho | para | mí~ al~ principio | de~ año era | el~ *Wasabi* | *Klub* | pero | llevo | un~ mes completo | utilizando | *Neøn* *Røse* | de~ House of | *Cosmo*",
    43: "para | mí~ es el | *Amouage* | *Outlands*",
    50: "para | mí~ el~ que~ yo | pude presenciar | a~ nivel de | organización | evento | el~ del~ *Hawas* *Gold* | *Digger*",
    65: "para mí | es~ el~ *Acqua* | di *Giò* | *Profumo* | el~ de~ la~ tapa | imantada | y~ las~ letras | glossy",
}
HIDE = {66: "Me encanta"}                           # dicho entre risas, encima del otro
EMPH = set("million black brun avenue wasabi klub nen rse cosmo gentleman society sport green phantom bharara decision amouage guerlain lheure bleue will armani toy boy moschino outlands "
           "hawas gold digger rayhaan tiesto acqua gio profumo tsar cleef asco meh podrida adictivo locura inolvidable impresionante".split())

# ---------------------------------------------------------------- quién habla (A = Agus, a la izquierda; N = Nobleman, a la derecha)
_A = {3, 5, 17, 18, 20, 23, 24, 26, 31, 33, 34, 41, 42, 46, 48, 52, 57, 60, 64, 68, 69, 71}
SPEAKER = {s: ("A" if s in _A else "N") for s in {w["sent"] for w in WORDS}}

# ---------------------------------------------------------------- caras (work/faces.py) y tiempo de edición -> tiempo del crudo
_FACES = json.load(open(f"{S}/analysis/faces.json"))
_SEG = []; _a = 0.0
for _s in E["segments"]:
    _SEG.append((_a, _s["in"], _s["out"])); _a += _s["out"] - _s["in"]
def src_t(t):
    for a, i, o in reversed(_SEG):
        if t >= a - 1e-6: return min(o, i + (t - a))
    return _SEG[0][1]
def face(who, t0, t1):
    """(centro x, pera y) medianos de esa persona entre dos tiempos de edición, en píxeles del cuadro abierto."""
    a, b = src_t(t0), src_t(max(t0, t1 - 0.05))
    if b < a: a, b = b, a
    v = [r[who] for r in _FACES if who in r and a - 0.25 <= r["t"] <= b + 0.25 and r[who][1] < 1000]
    if not v: v = [r[who] for r in _FACES if who in r and r[who][1] < 1000 and abs(r["t"] - a) < 3]
    return _st.median(x + w / 2 for x, y, w, h in v), _st.median(y + h for x, y, w, h in v)

# ---------------------------------------------------------------- planos: (oración o tiempo, "W" abierto | "A" | "N", escala)
LEAD = 0.045
def _t(sent, phrase=None): return (ts(sent, phrase) if phrase else sent_span(sent)[0]) - LEAD - 0.012
SHOTS_SPEC = [
    (0.0, "W", 1.0),
    (_t(6), "N", 2.1), (_t(7), "N", 2.3), (_t(8), "W", 1.0), (_t(9), "N", 2.1), (_t(10), "W", 1.0), (_t(11), "N", 2.3),
    (_t(17), "A", 2.1), (_t(18), "A", 2.3), (_t(20), "A", 2.1), (_t(23), "W", 1.0),
    (_t(25), "N", 2.1), (_t(26), "W", 1.0), (_t(33), "A", 2.1), (_t(34), "A", 2.3), (_t(39), "W", 1.0),
    (_t(41), "A", 2.1), (_t(42), "A", 2.3), (_t(43), "N", 2.1), (_t(44), "N", 2.3), (_t(45), "W", 1.0),
    (_t(50), "N", 2.1), (_t(51), "W", 1.0), (_t(56, "el escenario"), "N", 2.3),
    (_t(57), "A", 2.1), (_t(57, "Rayhaan"), "W", 1.0),
    (_t(65), "N", 2.1), (_t(67), "N", 2.3), (_t(68), "A", 2.1), (_t(69), "A", 2.3), (_t(69, "y encima"), "W", 1.0),
]
SHOTS = None            # [(t0, t1, tipo, escala, cx, cy)] una vez ajustados a las tarjetas de subtítulos
CHIN_DY = 112           # en los planos de una persona la pera queda 112 px (del crudo) arriba del centro
def _shots():
    global SHOTS
    if SHOTS is not None: return SHOTS
    ts_ = [max(0.0, a) for a, _, _ in SHOTS_SPEC]
    cards = sorted({round(c["t0"], 4) for c in CAPS_ALL})
    for i, t in enumerate(ts_):                       # un cambio de plano cae justo en un corte cercano (un solo salto) o, si no hay, al inicio de una tarjeta: nunca parte una tarjeta
        if not i: continue
        near = [c for c in CUTS if abs(c - t) <= 0.30 and not any(k["t0"] < c - 0.02 and k["last_e"] > c for k in CAPS_ALL)]
        if near: c = min(near, key=lambda c: abs(c - t)); ts_[i] = round(c * 30) / 30 - 0.001
        elif cards: ts_[i] = round(min(cards, key=lambda c: abs(c - t)) * 30) / 30 - 0.001
    out = []
    for i, (_, kind, s) in enumerate(SHOTS_SPEC):
        t0 = ts_[i]; t1 = ts_[i + 1] if i + 1 < len(ts_) else 1e9
        if kind == "W": cx, cy = 540.0, 960.0
        else:
            fx, chin = face(kind, t0, min(t1, t0 + 30))
            hw, hh = 540 / s, 960 / s
            cx = min(max(fx + (-28 if kind == "A" else 28) / s * 2, hw), 1080 - hw); cy = min(max(chin + CHIN_DY, hh), 1920 - hh)
        out.append((t0, t1, kind, s, cx, cy))
    SHOTS = out; return out
def shot_at(t):
    r = _shots()[0]
    for sh in _shots():
        if t >= sh[0] - 1e-6: r = sh
    return r
def to_screen(sh, x, y): return 540 + sh[3] * (x - sh[4]), 960 + sh[3] * (y - sh[5])

# ---------------------------------------------------------------- subtítulos: del lado de quien habla, debajo de la pera
CAPS_ALL = []
def CAP_PLACE(c):
    if not CAPS_ALL: CAPS_ALL.extend(CAPS)
    sh = shot_at(c["t0"] + 0.03); who = SPEAKER[c["sent"]]
    t0, t1 = sent_span(c["sent"]); t0 = max(t0, sh[0]); t1 = min(t1, sh[1])
    fx, chin = face(who, t0, max(t1, t0 + 0.2)); x, y = to_screen(sh, fx, chin)
    size = 54 if sh[2] == "W" else 74
    half = len(c["text"]) * size * 0.285 + 10
    cx = min(max(x, MARGIN + half), 1080 - MARGIN - half)
    return {"cx": round(cx), "bottom": round(y + (104 if sh[2] == "W" else 178)), "size": size}

# ---------------------------------------------------------------- categorías y frascos
SHORT = {"Mejor lanzamiento 2026": "Mejor de 2026", "Peor lanzamiento del año": "Peor del año", "Peor perfume de la historia": "Peor de la historia", "Mejor evento 2026": "Mejor evento", "Mejor perfume de la historia": "Mejor de la historia"}
CATS = [  # (oración que la abre, hasta, número, título en dos líneas, etiqueta corta)
    (5, 20, "1", "Mejor lanzamiento", "de 2026", "Mejor lanzamiento 2026"),
    (23, 34, "2", "Peor lanzamiento", "del año", "Peor lanzamiento del año"),
    (39, 46, "3", "El peor perfume", "de la historia", "Peor perfume de la historia"),
    (48, 57, "4", "Mejor evento", "de 2026", "Mejor evento 2026"),
    (64, 72, "5", "El mejor perfume", "de la historia", "Mejor perfume de la historia"),
]
PICKS = [  # (oración, palabra en la que aparece, quién, imagen, marca / rubro, nombre)
    (6, "One", "N", "1-million-black.jpg", "Diseñador · Rabanne", "1 Million<br>Black"),
    (7, "Eau", "N", "french-avenue-brun.jpg", "Árabe · French Avenue", "Eau de Brun"),
    (9, "Wasabi", "N", "wasabi-club.jpg", "Nicho · Room 1015", "Wasabi Klub"),
    (9, "Neøn", "N", "neon-rose.jpg", "Nicho · House of Cosmo", "Neøn Røse"),
    (17, "Gentleman", "A", "gentleman-society-sport.jpg", "Diseñador · Givenchy", "Gentleman<br>Society Sport"),
    (18, "Green", "A", "green-phantom.jpg", "Árabe · Bharara", "Green Phantom"),
    (20, "Decision", "A", "decision.jpg", "Nicho · Amouage", "Decision"),
    (25, "Guerlain", "N", "lheure-bleue-2026.jpg", "Guerlain", "L’Heure Bleue"),
    (33, "I", "A", "i-will.jpg", "Giorgio Armani", "I Will"),
    (41, "Toy", "A", "toy-boy.jpg", "Moschino", "Toy Boy"),
    (43, "Amouage", "N", "outlands.jpg", "Amouage", "Outlands"),
    (50, "Hawas", "N", "hawas-gold-digger.jpg", "Rasasi", "Hawas<br>Gold Digger"),
    (65, "Acqua", "N", "acqua-di-gio-profumo.jpg", "Giorgio Armani", "Acqua di Giò<br>Profumo"),
    (68, "Tsar", "A", "tsar.jpg", "Van Cleef &amp; Arpels", "Tsar"),
]

PICK_END = {"hawas-gold-digger.jpg": lambda: _t(57)}     # el frasco del evento se va cuando pasan a hablar de la otra fiesta

def _tile(x, y, w, h, img, kick, name, t_in, t_out, pop, name_px, chip_w):
    """Frasco en una ficha clara + nombre en vidrio oscuro debajo. pop=False: ya estaba en pantalla en el plano anterior."""
    src = asset("pp/" + img)
    a_in = "pop" if pop else "none"; cx = x + w / 2
    tag, _, brand = kick.rpartition(" · ")                 # «Nicho · Amouage»: el rubro va como etiqueta sobre la ficha, la marca en letras arriba del nombre
    kpx = min(22 if w > 200 else 17, int((chip_w - 40) / (max(len(x) for x in brand.replace("&amp;", "&").split("<br>")) * 0.74)))
    tagh = f'<div class="kicker gold tiletag" style="font-size:{15 if w > 200 else 12}px">{tag}</div>' if tag else ""
    item(t_in - 0.03, t_out, f"""<div class="abs tilepic" style="left:{x:.0f}px;top:{y:.0f}px;width:{w}px;height:{h}px" {d(in_=t_in, anim=a_in, dur=0.34, out=t_out - 0.001, outanim="cut")}><img src="{src}">{tagh}</div>
      <div class="abs note-lab" style="left:{cx - chip_w / 2:.0f}px;top:{y + h + 10:.0f}px;width:{chip_w}px" {d(in_=t_in + (0.08 if pop else 0.0), anim="up" if pop else "none", dist=14, dur=0.28, out=t_out - 0.001, outanim="cut")}>
        <div class="note-chip"><div class="kicker gold" style="font-size:{kpx}px;white-space:nowrap">{brand}</div><div class="note-name" style="font-size:{name_px}px;line-height:1.02">{name}</div></div></div>""")
    if pop: snd(t_in - 0.02, "pop_high" if x > 540 else "pop_soft", POP_SND - 5.0, pan=-0.25 if x < 540 else 0.25)

def _cat_pill(t0, t1, label, x=None, instant=True):
    """Etiqueta de la categoría mientras dura: arriba al centro en el plano abierto, en la esquina libre en los planos de uno."""
    pos = "left:0;width:1080px;text-align:center" if x is None else (f"left:{x}px" if x < 540 else f"right:{1080 - x}px")
    item(t0, t1, f'<div class="abs" style="top:{TOPY}px;{pos}"><div class="pill catpill" {d(in_=t0, anim="none" if instant else "up", dist=14, dur=0.26, out=t1 - 0.001, outanim="cut")}>{label}</div></div>')

def _cat_title(t, t_out, num, l1, l2):
    """Título de la categoría en la zona libre de la cortina, con un destello corto de transición."""
    item(t - 0.06, t + 0.40, f'<div class="abs" style="inset:0;background:rgba(255,255,255,.30)" {d(in_=t - 0.06, anim="fade", dur=0.05, out=t - 0.01, outanim="fade", outdur=0.36)}></div>')
    item(t - 0.05, t_out + 0.25, f"""
 <div class="center" style="top:{TOPY + 8}px"><div class="titlebox">
   <div class="glow" style="width:1000px;margin-left:-500px;height:520px;margin-top:-260px" {d(in_=t - 0.03, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="pill" style="position:relative" {d(in_=t - 0.03, anim="down", dist=16, dur=0.28, out=t_out, outanim="up", outdur=0.16)}>Ping pong · <b>{num} / 5</b></div><br>
   <div class="kw-num goldtext cat1" {d(in_=t - 0.01, anim="scale", dur=0.40, out=t_out, outanim="up", outdur=0.18)}>{l1}</div><br>
   <div class="kw-num cat2" {d(in_=t + 0.10, anim="up", dist=22, dur=0.32, out=t_out, outanim="up", outdur=0.18)}>{l2}</div>
 </div></div>""", cls="kw")
    snd(t - 0.10, "whoosh_soft", -27.5, pre=0.22); snd(t - 0.01, "sub_hit", -27.5, hp=38, max_peak_db=-12.0); snd(t + 0.01, "shimmer_short", -29.5)

def _panel(t, t_out, photo, label, y=TOPY, h=392, first=True, pos="50% 50%"):
    """Foto del evento a lo ancho de la cortina, DETRÁS de ellos (matte), con una etiqueta."""
    src = asset("pp/" + photo); w = W_ - 2 * MARGIN
    item(t - 0.05, t_out + 0.01, f"""<div class="abs broll" style="left:{MARGIN}px;top:{y}px;width:{w}px;height:{h}px" {d(in_=t, anim="scale" if first else "fade", dur=0.40 if first else 0.22, out=t_out - 0.001, outanim="cut")}>
      <img src="{src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{pos};opacity:1 !important;transform:scale(1.05)" {d(in_=t - 0.05, anim="none", drift="0,0,0.016")}>
      <div class="broll-shade"></div>
      <div class="broll-chip" style="display:flex;align-items:center;gap:12px;padding:9px 18px 9px 10px" {d(in_=t + (0.18 if first else 0.0), anim="up" if first else "none", dist=14, dur=0.3)}>
        <img src="{asset('pp/ae.png')}" style="height:34px;width:auto;border-radius:5px;opacity:1 !important"><span>{label}</span></div></div>""", layer="back")
    if first: snd(t, "whoosh_soft", CARD_SND - 1.0, pre=0.22)
    else: snd(t, "tick", TICK_SND)

VSPRITE = dict(cols=9, frames=159, fw=630, fh=390, fps=30)     # lo completa work/sprite.py (clip propio de Agus en la fiesta, sin su audio)
def _vpanel(t, t_out, sprite, label, y=TOPY, h=520):
    """Clip del evento en movimiento, DETRÁS de ellos (matte), con la misma etiqueta que las fotos."""
    src = asset("pp/" + sprite); w = W_ - 2 * MARGIN; V = VSPRITE; k = max(w / V["fw"], h / V["fh"])
    item(t - 0.05, t_out + 0.01, f"""<div class="abs broll" style="left:{MARGIN}px;top:{y}px;width:{w}px;height:{h}px" {d(in_=t, anim="scale", dur=0.40, out=t_out - 0.001, outanim="cut")}>
      <div style="position:absolute;left:{(w - V["fw"] * k) / 2:.1f}px;top:{(h - V["fh"] * k) / 2:.1f}px;width:{V["fw"]}px;height:{V["fh"]}px;transform:scale({k:.4f});transform-origin:0 0">
        <div style="width:{V["fw"]}px;height:{V["fh"]}px;background-image:url('{src}');background-repeat:no-repeat;opacity:1 !important" {d(in_=t - 0.05, anim="none", sprite=f'{V["cols"]},{V["frames"]},{V["fps"]},{V["fw"]},{V["fh"]}')}></div></div>
      <div class="broll-shade"></div>
      <div class="broll-chip" style="display:flex;align-items:center;gap:12px;padding:9px 18px 9px 10px" {d(in_=t + 0.18, anim="up", dist=14, dur=0.3)}>
        <img src="{asset('pp/ae.png')}" style="height:34px;width:auto;border-radius:5px;opacity:1 !important"><span>{label}</span></div></div>""", layer="back")
    snd(t, "whoosh_soft", CARD_SND - 3.0, pre=0.22)

def plan():
    shots = _shots()
    # ---- planos (cortes secos entre planos; dentro de cada uno, un empuje lento)
    for t0, t1, kind, s, cx, cy in shots:
        t1 = min(t1, DUR); push = 1.018 if kind == "W" else 1.04
        for tt, ss, ease in ((t0, s, "cut"), (t1 - 0.0005, s * (1 + (push - 1) * min(1.0, (t1 - t0) / 6.0)), "linear")):
            cxx = cx if kind != "W" else 540.0; cyy = cy if kind != "W" else 880.0
            if kind == "W" and ss <= 1.0001: ax, ay = 540.0, 880.0
            elif kind == "W": ax, ay = 540.0, 880.0
            else: ax, ay = (ss * cxx - 540) / (ss - 1), (ss * cyy - 960) / (ss - 1)
            ZOOM.append({"t": round(tt, 4), "s": round(ss, 5), "ax": round(ax, 2), "ay": round(ay, 2), "ease": ease})
    print("planos:"); [print(f"    {a:7.2f}-{min(b, DUR):7.2f}  {k}  x{s}") for a, b, k, s, _, _ in shots]

    # ---- apertura
    t_out = _t(5) - 0.10
    item(0.0, t_out + 0.25, f"""
 <div class="center" style="top:{TOPY}px"><div class="titlebox">
   <div class="glow" style="width:1000px;margin-left:-500px;height:520px;margin-top:-260px" {d(in_=0.0, anim="none", out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="kw-num goldtext" style="font-size:170px;line-height:.9" {d(in_=0.0, anim="none", out=t_out, outanim="up", outdur=0.18)}>Ping pong</div><br>
   <div class="kw-num cat2" style="font-size:84px" {d(in_=0.0, anim="none", out=t_out, outanim="up", outdur=0.18)}>de perfumes</div><br>
   <div class="kw-lab pill" {d(in_=ts(3, "Nobleman") - 0.05, anim="up", dist=16, dur=0.3, out=t_out, outanim="up", outdur=0.16)}>Agus <b>×</b> Nobleman</div>
 </div></div>""", cls="kw")
    snd(ts(3, "Nobleman") - 0.05, "pop_soft", POP_SND - 5.0)

    # ---- categorías: título al abrir, etiqueta mientras dura, frascos de cada uno
    for (s0, s1, num, l1, l2, label) in CATS:
        c0 = _t(s0); c1 = _t(CATS[[c[0] for c in CATS].index(s0) + 1][0]) if s0 != CATS[-1][0] else DUR
        first_answer = min(sh[0] for sh in shots if sh[0] > c0 + 0.5)        # el título dura hasta el primer cambio de plano (la primera respuesta)
        _cat_title(c0 + 0.02, first_answer - 0.22, num, l1, l2)
        picks = [(ts(ps, pw) - 0.04, who, img, kick, name) for ps, pw, who, img, kick, name in PICKS if s0 <= ps <= s1]
        for t0, t1, kind, s, cx, cy in shots:
            a, b = max(t0, first_answer), min(t1, c1)
            if b - a < 0.2: continue
            people = ("A", "N") if kind == "W" else (kind,)
            if kind == "W" and not any(PANELS_IN(a, b)): _cat_pill(a, b, label)
            elif kind != "W": _cat_pill(a, b, SHORT[label], x=MARGIN + 12 if kind == "A" else 1080 - MARGIN - 12)     # en los planos de uno: corta, arriba del frasco
            if kind == "W" and any(PANELS_IN(a, b)): continue                   # con la foto del evento detrás no van frascos
            for who in people:
                mine = [p for p in picks if p[1] == who and p[0] < b - 0.25]
                for n, (tp, _, img, kick, name) in enumerate(mine):
                    t_in = max(tp, a); t_o = min(b, mine[n + 1][0]) if n + 1 < len(mine) else b
                    if img in PICK_END: t_o = min(t_o, PICK_END[img]())
                    if t_o - t_in < 0.25: continue
                    if kind == "W":
                        fx, chin = face(who, a, b); x = min(max(fx, MARGIN + 140), 1080 - MARGIN - 140)
                        _tile(x - 68, TOPY + 52, 136, 181, img, kick, name, t_in, t_o, tp >= a - 0.01, 29, 270)
                    else:
                        _tile(MARGIN + 12 if who == "A" else 1080 - MARGIN - 12 - 220, TOPY + 54, 220, 293, img, kick, name, t_in, t_o, tp >= a - 0.01, 40, 244)

    # ---- mención: «prefiero echarme Sécrétions Magnifiques»
    t = ts(44, "Sécrétions") - 0.04
    _tile(MARGIN + 22, TOPY + 54, 150, 200, "secretions-magnifiques.jpg", "Etat Libre<br>d’Orange", "Sécrétions<br>Magnifiques", t, min(shot_at(t)[1], te(44, "esa") + 0.1), True, 27, 194)

    # ---- eventos: fotos detrás, en la cortina
    for n, (t0, t1, photo, label) in enumerate(PANELS()):
        if photo.endswith(".sprite.jpg"): print(f"panel de video: {t0:.3f}-{t1:.3f} ({t1 - t0:.2f} s)"); _vpanel(t0, t1, photo, label); continue
        _panel(t0, t1, photo, label, first=(n in (0, 3)), pos="50% 24%" if "gala" in photo else "50% 50%")

def PANELS():
    a = _t(51) + 0.05; b = ts(56, "gente") - 0.05; c = ts(56, "de la manera") - 0.05; d_ = shot_at(ts(56, "el escenario") + 0.1)[0]
    e = shot_at(ts(57, "Rayhaan") + 0.2)[0] + 0.03; f = max(c for c in CUTS if c <= sent_span(64)[0] + 0.05)
    return [(a, b, "ev_hawas_hall.jpg", "<span style='color:var(--gold)'>Hawas Gold Digger</span> · La Perle, Dubái"),
            (b, c, "ev_hawas_stage.jpg", "<span style='color:var(--gold)'>Hawas Gold Digger</span> · La Perle, Dubái"),
            (c, d_, "ev_hawas_bottle.jpg", "<span style='color:var(--gold)'>Hawas Gold Digger</span> · La Perle, Dubái"),
            (e, f, "ev_rayhaan_tiesto.sprite.jpg", "<span style='color:var(--gold)'>Rayhaan × Tiësto</span> · Dubái")]
def PANELS_IN(a, b): return [1 for t0, t1, _, _ in PANELS() if t0 < b - 0.1 and t1 > a + 0.1]

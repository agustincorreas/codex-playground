# Madrid en 24 horas — montaje de viaje (muchos clips). La imagen ya viene armada en src.mov (assemble.py + cut.py);
# acá van subtítulos, rótulos de lugar, datos, títulos y zooms. Sonido de gráficos discreto: la música la mezcla mix_music.py.
HFLIP = False
END_WORD = None
EMPH = {_n(x) for x in "almudena ciudadela árabe 1993 110 felipe letizia buckingham zarzuela valenciana pollo españoles romanos navidad diciembre 25 secreto pérez guernica picasso cítrica lavanda guitarras quorum 15 regalado sculpture 23 38 28 44 29 18".split()}
CAPTIONS = {}
HIDE = {}
TL = json.load(open(OPT["timeline"]))

def _sent_of(phrase, nth=0):
    toks = [_n(x) for x in phrase.split()]; hits = []
    for i in range(len(WORDS) - len(toks) + 1):
        if all(_n(WORDS[i + k]["w"]) == toks[k] for k in range(len(toks))) and len({WORDS[i + k]["sent"] for k in range(len(toks))}) == 1:
            hits.append(WORDS[i]["sent"])
    if len(hits) <= nth: raise SystemExit(f"plan: phrase not found: {phrase!r}")
    return hits[nth]
def at(phrase, nth=0): return ts(_sent_of(phrase, nth), phrase)
def end(phrase, nth=0): return te(_sent_of(phrase, nth), phrase)
def hide(phrase):
    HIDE[_sent_of(phrase)] = phrase

# words covered by a title (no caption while the title is up)
for p in ["1993 o sea hace nada", "110 años para hacerla", "las 11 y 50 y está todo el mundo"]:
    try: hide(p)
    except SystemExit as e: print("  (hide)", e)

def place(t, t_out, name, kicker="Madrid"):
    """Place chip, top-left in the safe area, in front of the picture (travel footage: no matte)."""
    fs = 42 if len(name) <= 13 else 34
    card(t, t_out, f'<div class="kicker gold pk">📍 {kicker}</div><div style="font:800 {fs}px/1.1 var(--sans);letter-spacing:.01em;color:var(--white);margin-top:10px">{name}</div>',
         140, layer="front", w_max=300, name="place")
    snd(t, "whoosh_short", CARD_SND - 3.0, pre=0.16)

def fact(t, t_out, kicker, big, sub=None):
    inner = f'<div class="kicker gold pk" style="white-space:normal;line-height:1.2">{kicker}</div><div style="font:400 {46 if len(big) > 9 else 54}px/1.04 var(--serif);color:var(--gold);margin-top:10px;white-space:nowrap">{big}</div>'
    if sub: inner += f'<div style="font:700 24px/1.2 var(--sans);color:var(--white);margin-top:8px">{sub}</div>'
    card(t, t_out, inner, 200, layer="front", w_max=300, name="fact")
    snd(t, "whoosh_short", CARD_SND - 2.0, pre=0.16)

def title_over(t_in, t_out, kicker, question, cx=540, top=800, size=128):
    """hook_tag, but it comes in at t_in (the video opens on the price, not on the title)."""
    t_out = out_on_cut(t_out)
    item(t_in, t_out + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" {d(in_=t_in, anim="fade", dur=0.2, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="kw-num goldtext" style="font-size:{size}px;line-height:.96;letter-spacing:-0.01em;white-space:nowrap" {d(in_=t_in, anim="scale", dur=0.3, out=t_out, outanim="down", outdur=0.18)}>{question}</div><br>
   <div class="kw-lab pill" {d(in_=t_in + 0.1, anim="up", dist=14, dur=0.25, out=t_out, outanim="down", outdur=0.18)}>{kicker}</div>
 </div></div>""", cls="kw")
    LAYOUT.append(("hook title", round(t_in, 2), round(t_out, 2), 0))

def plan():
    # cierre: la despedida en el avión (sin voz) va después de la última palabra; la imagen corre hasta el final, sin congelar
    global FREEZE_AT, DUR
    FREEZE_AT = SPEECH_END - 0.04; DUR = SPEECH_END
    # ---- gancho: título centrado sobre los fogonazos
    # gancho: primero el precio del Quorum (habla), después el título sobre los fogonazos
    fl = [e for e in TL["entries"] if e["k"] == "hook"]
    title_over(fl[0]["_t"][0], fl[-1]["_t"][1] - 0.02, "Todo lo que hice", "Un día<br>en Madrid", size=112, top=760)
    for e in fl: snd(e["_t"][0], "tick", TICK_SND - 2.0)
    gesture(at("regalado") - 0.05, 1.08, hold=0.4, release=0.8, ax=540)

    # ---- rótulos de lugar (al empezar cada lugar, ~2.4 s o hasta el final del tramo)
    for e in TL["entries"]:
        if not e.get("label") or e["k"] == "hook": continue
        t0, t1 = e["_t"]
        if e["label"].startswith("Tablao"): continue
        place(t0 + 0.08, min(t0 + 2.6, max(t1 - 0.25, t0 + 1.6)), e["label"])

    # ---- catedral
    try: fact(at("del árabe") - 0.05, end("Ciudadela") + 0.6, "Del árabe", "al-mudayna", "= la ciudadela")
    except SystemExit as e: print('  (opt)', e)
    try: t = at("1993"); big_title(t, at("con Juan") - 0.22, "1993", "Se terminó", cx=540, top=1150)
    except SystemExit as e: print('  (opt)', e)
    try: t = at("110 años"); big_title(t, end("hacerla") + 0.35, "110", "años de obra", cx=540, top=1150)
    except SystemExit as e: print('  (opt)', e)
    try: fact(at("se casaron") - 0.05, end("Letizia") + 0.4, "Boda real · 2004", "Felipe y Letizia")
    except SystemExit as e: print('  (opt)', e)
    try:
        if at("más grande") > fl[0]["_t"][0]: fact(at("más grande") - 0.05, end("Buckingham") + 0.5, "Palacio Real", "+3.400", "salas · 135.000 m²")
        else: fact(at("tiene miles") - 0.05, end("habitaciones") + 0.5, "Palacio Real", "+3.400", "salas · 135.000 m²")   # versión con el palacio de gancho
    except SystemExit as e: print('  (opt)', e)
    try: fact(at("viven en las afueras") - 0.05, end("zarzuela") + 0.45, "Los reyes viven en", "La Zarzuela")
    except SystemExit as e: print('  (opt)', e)
    # ---- San Miguel
    try: t = at("las 11 y 50"); big_title(t, at("con copa") - 0.22, "11:50", "de la mañana", cx=540, top=1150)
    except SystemExit as e: print('  (opt)', e)
    # ---- perfumerías: lo que tiene Padilla, se va tildando a medida que lo nombra
    try:
        t = at("Charlie") - 0.1; its = [(x, at(x)) for x in ["Charlie", "Obsession", "Cabotín", "4711"]]
        card(t, end("4711") + 0.5, '<div class="kicker gold pk">En Padilla</div>' + "".join(_li("check", x, ti, t) for x, ti in its), 120 + 62 * len(its), layer="front", name="list")
        snd(t, "whoosh_short", CARD_SND, pre=0.16)
        for _, ti in its: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)
    except (SystemExit, IndexError) as e: print('  (opt)', e)
    # ---- colonia clásica
    try:
        t = at("Huele") - 0.05; its = [("Cítricos", at("cítrica")), ("Lavanda", at("lavanda")), ("Hierbas verdes", at("hierbas verdes"))]
        card(t, end("verdes") + 0.45, '<div class="kicker gold pk">Álvarez Gómez</div>' + "".join(_li("check", x, ti, t) for x, ti in its), 120 + 62 * len(its), layer="front", name="list")
        snd(t, "whoosh_short", CARD_SND, pre=0.16)
        for _, ti in its: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)
    except (SystemExit, IndexError) as e: print('  (opt)', e)
    # ---- Guernica
    try:
        g = [e for e in TL["entries"] if e["k"] == "amb" and e["clip"] == "IMG_7611"][0]["_t"]
        fact(g[0] + 0.05, g[1] - 0.25, "Picasso · 1937", "Guernica")
    except (SystemExit, IndexError) as e: print('  (opt)', e)
    # ---- tablao
    try:
        tb = [e for e in TL["entries"] if (e.get("label") or "").startswith("Tablao")][0]["_t"]
        lockup(tb[0] + 0.15, tb[0] + 0.45, tb[0] + 0.8, tb[0] + 5.6, "TORRES BERMEJAS", "tablao",
               '<span style="font-size:62px;letter-spacing:.04em">Acá tocaron Camarón y Paco de Lucía</span>', cx=540, top=1290, scale=0.8)
    except (SystemExit, IndexError) as e: print('  (opt)', e)

    # ---- zooms suaves en palabras clave (solo donde habla a cámara)
    for p, s in [("Ciudadela", 1.08), ("Buckingham", 1.09), ("españoles", 1.09), ("romanos", 1.08), ("el 25", 1.08), ("Ratón Pérez", 1.09), ("Picasso", 1.08), ("vibra navideña", 1.07)]:
        try: gesture(at(p) - 0.05, s, hold=0.4, release=1.4, ax=540)
        except SystemExit as e: print("  (zoom)", e)

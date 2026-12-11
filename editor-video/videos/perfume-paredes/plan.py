# El perfume de Paredes — vlog en Édition Privée (Buenos Aires): ¿está el Montale de Paredes? ¿son originales? + 4 novedades + los más modo bestia.
# Crudo v3: gancho = Paredes en ESPN (recorte del video de contexto, oraciones 0–2) + IMG_7687 (llegada a Privée, sin voz);
# después IMG_7686…7697 (ver build_raw.py). B-roll de imagen: IMG_7694 (mesa), IMG_7696 (estante).
# Tema neutro (default, acento dorado sobre la remera azul): títulos y nombres en grande, pocas tarjetas.
HFLIP = False                     # el texto de los frascos ya se lee derecho
END_WORD = (26, "Impresionante")
EMPH = {"trucho", "originales", "unica", "oficiales", "agotadisimo", "discontinuando", "bestia", "hypeado", "vendido", "bomba",
        "impresionante", "encanto", "paris", "rebajado", "agua", "comprado", "intenso", "intensos"}
HIDE = {22: "los perfumes más modo bestia de la marca"}
CAP_DY = {16: 300}
CAPTIONS = {
 12: "claro~ que~ sí | nosotros | somos~ los | *únicos* | distribuidores | en~ la~ Argentina | *oficiales* | tratamos | directamente | con~ la~ marca | así~ que~ sí | obvio~ que~ sí | que~ son | *originales*",
 13: "ahora | me~ puse | a~ buscar | el~ de~ Paredes | ese~ no~ está | [y no solo está agotado sino que me dicen que la marca lo está discontinuando y que no se va a conseguir más] | pero~ sí | que~ lo~ tenían | acá | y~ él~ lo | podría~ haber | *comprado* | acá",
}                # frascos sobre la mesa (B-roll): subtítulos por debajo de las etiquetas

def plan():
    C = 540

    def name(sent, first, script_word, main, script, pill, last=None, cx=320, scale=0.74, zoom=True):
        """Nombre del perfume en grande cuando lo dice (frasco a la derecha: el título va corrido a la izquierda y más chico)."""
        t = ts(sent, first)
        t_out = min(max(te(sent, last or script_word) + 0.35, t + 1.40), next_cut(t) - 0.20)
        no_caps(t, t_out)                                                          # sin subtítulos debajo del título
        t_s = min(ts(sent, script_word), t + 0.30, t_out - 0.75); t_p = min(t_s + 0.14, t_out - 0.60)
        lockup(t, max(t + 0.05, t_s), max(t + 0.10, t_p), t_out, main, script, pill, cx=cx, top=1056, scale=scale)
        if zoom: gesture(t - 0.05, 1.07, until_cut=True, ax=C)
        return t, t_out

    def no_caps(t0, t1):
        for c in [c for c in CAPS if c["t0"] < t1 + 0.12 and c["t1"] > t0]:
            CAPS.remove(c)
            ITEMS[:] = [it for it in ITEMS if not ('capitem' in it[:40] and f'data-t0="{max(0.0, c["t0"]):.3f}"' in it[:80])]

    def note_right(img, kick, nm, t, t_out, slot=0, sound="pop_soft"):
        """Medallón de nota arriba a la DERECHA (en este vlog la cabeza ocupa siempre el costado izquierdo y lo taparía);
        va delante, sobre el estante, en momentos en que el frasco no llega a esa zona."""
        src = asset(img); x = W_ - SAFE - 44 - MED; y = TOP + slot * 312; t_out = out_on_cut(t_out)
        item(t - 0.08, t_out + 0.3, f"""<div class="abs medal" style="left:{x}px;top:{y}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}>
            <img src="{src}" style="transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.014")}></div>""", layer="front")
        item(t - 0.08, t_out + 0.3, f"""<div class="abs note-lab" style="left:{x - 44}px;top:{y + MED + 10}px;width:{MED + 88}px" {d(in_=t + 0.06, anim="up", dist=16, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}>
            <div class="note-chip"><div class="kicker gold">{kick}</div><div class="note-name">{nm}</div></div></div>""", layer="front")
        snd(t - 0.05, sound, POP_SND, pan=0.3)
        LAYOUT.append(("note " + nm, round(t, 2), round(t_out, 2), MED))

    def hook_at(t, t_out, kicker, question, cx=540, top=800, size=112):
        """El título del gancho, centrado como hook_tag, pero entrando en t (después de la cita de Paredes)."""
        t_out = out_on_cut(t_out)
        item(t - 0.05, t_out + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" {d(in_=t, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="kw-num goldtext" style="font-size:{size}px;line-height:.96;letter-spacing:-0.01em;white-space:nowrap" {d(in_=t, anim="scale", dur=0.42, out=t_out, outanim="down", outdur=0.18)}>{question}</div><br>
   <div class="kw-lab pill" {d(in_=t + 0.18, anim="up", dist=18, dur=0.30, out=t_out, outanim="down", outdur=0.18)}>{kicker}</div>
 </div></div>""", cls="kw")
        snd(t - 0.03, "sub_hit", -25.5, hp=38, max_peak_db=-12.0); snd(t - 0.01, "shimmer_short", -27.0)
        LAYOUT.append(("hook title", round(t, 2), round(t_out, 2), 0))

    def jump_zooms(t_from, s=1.07):
        """Ritmo: en tramos sin otro zoom, uno sí y uno no entra un poco más cerrado desde el corte (vuelve en el corte siguiente)."""
        segs = [(0.0 if k == 0 else CUTS[k - 1] + 0.002, CUTS[k] if k < len(CUTS) else DUR) for k in range(len(CUTS) + 1)]
        flip = False
        for a, b in segs:
            if a < t_from or b - a < 0.9: continue
            if any(a + 0.01 < z["t"] < b - 0.01 for z in ZOOM): flip = False; continue
            flip = not flip
            if flip: zkey(a - 0.0015, s, "cut", ax=C); zkey(b - 0.0005, s + 0.006, "linear", ax=C); zkey(b, 1.0, "cut", ax=C)

    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)

    # ---- gancho: Paredes en ESPN → llegada a Privée (título) → calle, frente a la perfumería
    hook_at(te(2, "nomás") + 0.03, te(4, "Montale") + 0.20, "Buscándolo en Argentina", "El perfume<br>de <i>Paredes</i>", size=112)
    gesture(ts(1, "rebajado") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(5, "si son originales") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- adentro: la marca
    t = ts(7, "Montale") - 0.05
    brand_badge(t, min(te(8, "marca") + 0.30, next_cut(te(8, "marca")) - 0.20), "Montale", kicker="Marca")

    # ---- Montale Paris ≠ solo en París
    gesture(ts(10, "solo se consigan") - 0.05, 1.08, hold=0.8, release=2.0, ax=C)
    name(10, "Édition Privée", "Privée", "ÉDITION", "Privée", "Distribuidor oficial", last="oficiales", zoom=False)

    # ---- el empleado: ¿son originales?
    t = ts(12, "nosotros somos") - 0.05
    check_list(t, min(te(12, "son originales") + 0.40, next_cut(t) - 0.20), "Édition Privée",
               [("Distribuidor oficial", ts(12, "únicos distribuidores")), ("Directo con la marca", ts(12, "tratamos")), ("Originales", ts(12, "son originales"))])
    gesture(ts(12, "obvio que sí") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- el de Paredes no está
    t = ts(13, "agotado"); t_out = min(te(13, "conseguir más") + 0.10, next_cut(t) - 0.20)
    no_caps(ts(13, "y no solo") - 0.05, t_out)
    big_title(t, t_out, "Agotado", "Y discontinuado", cx=C, label_delay=ts(13, "discontinuando") - t)
    gesture(ts(13, "él lo podría") - 0.05, 1.09, until_cut=True, ax=C)

    # ---- 4 novedades
    name(17, "Cedrat", "Lova", "CEDRAT", "Lova", "Montale&nbsp;·&nbsp;<b>Novedad</b>")
    name(19, "Wild", "Pears", "WILD", "Pears", "Montale&nbsp;·&nbsp;<b>Novedad</b>")
    t = ts(19, "pera")
    note_right("fragrantica/note_pear.jpg", "Huele a", "Pera", t, min(te(19, "intensa") + 0.6, next_cut(t) - 0.25))
    name(20, "Mango", "Manga", "MANGO", "Manga", "Montale&nbsp;·&nbsp;<b>Novedad</b>")
    t = ts(20, "frutal")
    note_right("fragrantica/note_mango.jpg", "Frutal", "Mango", t, min(te(20, "tropical") + 0.50, next_cut(t) - 0.25))
    name(21, "Fougères", "Marine", "FOUGÈRES", "Marine", "Montale&nbsp;·&nbsp;<b>Novedad</b>")
    gesture(ts(21, "mi estilo") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- los más modo bestia
    t = ts(22, "modo bestia")
    big_title(t, min(te(22, "la marca") + 0.10, next_cut(t) - 0.20), "Modo bestia", "Los más potentes de Montale", cx=C)
    name(22, "Arabians", "Tonka", "ARABIANS", "Tonka", "El más vendido", last="todos", cx=282, scale=0.64)
    t_r, t_c = ts(23, "rosas"), ts(23, "café")
    t_o = min(t_c + 0.75, next_cut(t_r) - 0.25)                       # antes de que levante el frasco hasta arriba
    note_right("fragrantica/note_rose.jpg", "Nota", "Rosa", t_r, t_o, 0)
    note_right("fragrantica/note_coffee.jpg", "Nota", "Café", t_c, t_o, 1, sound="pop_high")
    name(23, "este es", "impresionante", "RISTRETTO", "Café", "Montale&nbsp;·&nbsp;<b>Intense</b>", last="impresionante")
    name(24, "Starry", "Nights", "STARRY", "Nights", "Montale&nbsp;·&nbsp;<b>Intense</b>", last="bomba", cx=250, scale=0.6)
    gesture(ts(24, "súper intenso") - 0.05, 1.08, until_cut=True, ax=C)
    name(25, "Aoud", "Night", "AOUD", "Night", "Montale", last="Night", zoom=False)
    gesture(ts(26, "Impresionante") - 0.05, 1.10, until_cut=True, ax=C)
    jump_zooms(te(4, "Montale") + 0.5)
    zkey(DUR, 1.04, "inout")

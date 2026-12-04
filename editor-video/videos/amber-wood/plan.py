# Amber Wood (Ajmal, 2014) — reseña a cámara, frasco negro con placa dorada. Tema: default (negro y dorado).
# Usa dos inserts del dueño (dl/src/ins_6986.mov: frasco, tapa, atomizador; ins_6988.mov: frasco en mano) y dos fotos de la madera de agar.
HFLIP = False                           # la toma no está espejada (la placa del frasco se lee bien)
END_WORD = (33, "opiniones")
SRC_DUPS = [1988, 6172]                 # cuadros repetidos al pasar el crudo (4K) a 1080p / 30 fps constantes
EMPH = {"bestia", "joya", "lujo", "aromatica", "frutal", "terroso", "oscuridad", "elegancia", "sofisticacion", "elegante", "sofisticado",
        "masculino", "dulce", "agresivo", "duracion", "calidad", "nicho", "perfumazo", "comentarios", "locura"}
HIDE = {0: "modo bestia", 5: "Amber Wood de Ajmal", 28: "Más de 8 horas"}
CAPTIONS = {
 0: "este~ es | un perfume | árabe | [modo bestia] | y~ estoy seguro | de~ que~ no~ lo conocés",
 5: "y~ estoy hablando | [de Amber Wood de Ajmal]",
 7: "esto~ es~ una *joya* | total | *lujo*",
 17: "bueno acá | se va | hacia algo | *terroso* | que~ le~ da *oscuridad* | que~ le~ da *elegancia* | que~ le~ da | *sofisticación*",
 21: "yo~ lo recomendaría | para ocasiones | de oficina | elegantes",
 25: "y después | en~ la base | es~ un perfume | que~ está sostenido | por notas | amaderadas | y ambaradas | que~ le~ dan | un~ tono *dulce* | y hacen | la madera | mucho más | llevable | mucho más | agradable | y~ para nada | *agresivo*",
 27: "eso sí | lo~ que~ es | *agresivo* | en~ este perfume | es~ la *duración* | es~ un perfume | como dije | en~ la intro | modo *bestia*",
 33: "me gustaría | que~ en~ los | *comentarios* | de~ este video | me dejen | sus opiniones",
}

def plan():
    global POP_SND
    POP_SND = -24.5
    C = 540
    # ---- zooms
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(0, "modo bestia") - 0.05, 1.10, hold=0.8, release=1.6, ax=C)
    gesture(ts(8, "otro nivel") - 0.05, 1.08, hold=0.5, release=1.8, ax=C)
    gesture(ts(11, "locura") - 0.05, 1.07, hold=0.5, release=1.8, ax=C)
    gesture(ts(20, "ultra") - 0.05, 1.08, hold=0.5, release=1.6, ax=C)
    gesture(ts(27, "modo bestia") - 0.05, 1.10, until_cut=False, hold=0.5, release=1.2, ax=C)
    gesture(ts(31, "perfumazo") - 0.05, 1.10, until_cut=True, ax=C)
    zkey(ts(33, "me dejen"), 1.0, "cut"); zkey(DUR, 1.05, "inout")

    # ---- gancho
    t = ts(0, "modo bestia")
    big_title(t, title_out(0, "y estoy"), '<span style="display:inline-block;font-size:.60em;line-height:.9">Modo<br>bestia</span>', "Perfume árabe", cx=C, top=1070)

    # ---- producto
    lockup(ts(5, "Amber"), ts(5, "Wood"), ts(5, "de Ajmal"), title_out(6, "Esto", 0.10), "AMBER", "Wood", "Ajmal&nbsp;·&nbsp;<b>2014</b>", cx=720)      # a la derecha: no tapa la placa del frasco
    insert_clip(ts(6, "Esto") - 0.06, ts(6, "y de los") - 0.04, "ins_6988.mov", 2.3)              # el frasco en la mano, placa al frente
    insert_clip(sent_span(7)[0] - 0.06, sent_span(7)[1] + 0.12, "ins_6986.mov", 5.35, crop=1.15)  # "una joya total, lujo": la tapa dorada (recortado abajo: no se ven los shorts)

    # ---- por qué va a otro nivel
    check_list(ts(8, "no es dupe") - 0.05, sent_span(8)[1] + 0.20, "Otro nivel",
               [("No es dupe", ts(8, "dupe")), ("No es inspiración", ts(8, "inspiración")), ("No huele sintético", ts(8, "sintético")), ("Materias primas naturales", ts(8, "naturales"))])

    # ---- las plantaciones propias: el árbol, la madera, la marca
    t_tree, t_wood = ts(10, "sus propias") - 0.05, ts(10, "agarwood") - 0.22
    cutaway("stock/aquilaria_assam.jpg", t_tree, t_wood, "Assam, India", "Aquilaria", "Foto: BhuyanBhaskar · CC BY 4.0 · Wikimedia Commons", focus="50% 40%")
    cutaway("stock/agarwood_kyara.jpg", t_wood, sent_span(10)[1] + 0.22, "La madera del oud", "Agarwood", "Foto: Wikimedia Commons · CC0", focus="40% 50%")
    brand_badge(ts(11, "el nivel") - 0.05, sent_span(11)[1] + 0.20, "Ajmal", logo="extra/logo_ajmal_2x.png", kicker="Desde 1951")

    # ---- a qué huele
    insert_clip(sent_span(13)[0] - 0.10, ts(15, "aromática") - 0.06, "ins_6986.mov", 1.9, crop=1.15)   # el frasco de cerca (el tramo de la aplicación no va: se ven los shorts)
    t_la, t_ma, t_ca = ts(15, "lavanda"), ts(15, "manzana"), ts(15, "cardamomo")
    t_end15 = ts(16, "tiene un corazón") - 0.10
    medal("fragrantica/note_lavender.jpg", "Salida", "Lavanda", t_la, t_ca - 0.14, 0)
    medal("fragrantica/note_apple.jpg", "Salida", "Manzana", t_ma, t_end15, 1, sound="pop_high")
    medal("fragrantica/note_cardamom.jpg", "Salida", "Cardamomo", t_ca, t_end15, 0)
    medal("fragrantica/note_iris.jpg", "Corazón", "Iris", ts(16, "raíz") - 0.05, sent_span(16)[1] + 0.05, 0, sound="pop_high")

    # ---- cuándo usarlo (+ dato que no dice: todo el año)
    t = ts(21, "para ocasiones") - 0.05; t_year = ts(22, "donde") - 0.02
    items = [("Oficina elegante", ts(21, "oficina")), ("Ocasiones especiales", ts(22, "ocasiones"))]
    card(t, sent_span(22)[1] + 0.30, '<div class="kicker gold pk">Ocasiones</div>' + "".join(_li("check", x, ti, t) for x, ti in items) +
         f'<div class="sec"><div class="kslot"><div class="kicker kick-dim" {d(in_=t + 0.18, anim="fade", dur=0.3, out=t_year, outanim="fade", outdur=0.12)}>Estación</div><div class="kicker gold" {d(in_=t_year, anim="fade", dur=0.2)}>Estación</div></div>'
         f'<div class="allyear" {d(in_=t_year, anim="up", dist=12, dur=0.3)}>Todo el año</div></div>', 330, name="ocasiones")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for _, ti in items: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)
    snd(t_year, "pop_soft", POP_SND, pan=-0.3)

    # ---- fondo
    t_wo, t_am = ts(25, "amaderadas") - 0.03, ts(25, "ambaradas") - 0.03
    medal("fragrantica/note_wood.jpg", "Fondo", "Maderas", t_wo, ts(25, "mucho más llevable") - 0.10, 0)
    medal("fragrantica/note_amber.jpg", "Fondo", "Ámbar", t_am, ts(25, "mucho más llevable") - 0.10, 1, sound="pop_high")

    # ---- duración
    t = ts(28, "Más")
    big_title(t, title_out(28, "se siente"), "+8", "Horas en piel", unit="h", cx=C, hit=(-26.5, -27.5))
    check_list(ts(28, "se siente") - 0.05, sent_span(28)[1] + 0.25, "En piel",
               [("Se siente", ts(28, "se siente")), ("Proyecta", ts(28, "proyecta")), ("Dura", ts(28, "dura")), ("Es rico", ts(28, "es rico")), ("Genera cumplidos", ts(28, "genera"))])

    # ---- comentarios
    cta_card(ts(33, "en los comentarios") - 0.06, 2.9, "Comenten", "¿Lo<br><i>conocían</i>?")

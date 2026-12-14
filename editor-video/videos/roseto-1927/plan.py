# Roseto 1927 — discovery set de los nuevos lanzamientos (N° 6, 76, 90 y 94) por los 99 años de la marca; se lo trajo Bruno, uno de los dueños.
# Tema amber (acento dorado sobre la remera negra; orador centrado, subtítulos más abajo). Sin logos: la marca va en letras.
HFLIP = False
END_WORD = (49, "video")
EMPH = {"argentina", "bomba", "impresionante", "lujo", "acaramelado", "dulce", "amaderado", "especiado", "nicho", "oscuro", "profundo", "intenso",
        "tremendo", "encanto", "verde", "fresco", "aromatico", "floral", "diurno", "calor", "espectacular", "riquisimo", "fresca", "citrica",
        "bergamota", "lavanda", "clasicos", "oficina", "versatil", "raro", "limpia", "sutil", "comentarios", "trayectoria", "historia",
        "originales", "unicas", "recomendadisimos", "spoiler", "bisnieto", "lanzamientos", "oud"}
CAP_DY = {k: -220 for k in (33, 35, 40, 43, 45, 46, 48, 49)}     # desde el N° 94 los cuatro frascos quedan parados en la mesa: los subtítulos suben para no taparlos
CAPTIONS = {
 2: "existe | una~ marca | *argentina* | de perfumes | que~ cumple | casi~ 100~ años | y~ estoy seguro | que~ no~ lo~ sabías",
 3: "se llama | [Roseto 1927]",
 7: "pero~ tengo | un *spoiler* | hay~ uno | de~ estos | cuatro perfumes | que~ están~ acá",
 8: "que~ lo~ tenía | puesto *Bruno* | uno~ de~ los~ dueños | cuando~ me~ lo | trajo | y~ cuando~ lo | saludé | le~ dije | lo~ que~ tenés | puesto | es~ una *bomba* | es *impresionante* | ese perfume | así~ que~ ahora | les~ voy~ a~ decir | cuál es",
 12: "y~ es~ este | [el número 6]",
 13: "esto~ es | *impresionante*",
 19: "vamos~ ahora | [con el número 76]",
 21: "pero~ lo~ que~ sí | les~ puedo decir | es~ que~ tiene | un perfil | más *verde* | *fresco* | *aromático* | *floral*",
 25: "[y ahora el número 90]",
 27: "y~ me remite | al~ estilo | de~ perfumes | *clásicos* | masculinos | de~ los~ que | me~ gustan~ a~ mí | como~ podría~ ser | el~ Sauvage | el~ Bleu | de~ Chanel",
 30: "este | lo~ veo~ más | de~ *oficina* | también | *versátil* | de~ uso~ diario",
 31: "y~ por~ último | [el número 94]",
 35: "esto | probablemente | tenga | un~ ingrediente | que~ se~ llama | Iso~ E~ Super | que~ termina | oliendo | como~ a~ una | madera *limpia* | un~ poquito | aterciopelado | *cálido* | pero~ muy | imperceptible | muy *sutil*",
 40: "número~ 6 | a~ primeras | impresiones | se~ lleva | el~ puesto | número~ 1",
 43: "después~ el | número~ 90 | que~ es~ el~ que | me~ recuerda | un~ poquito | a~ Bleu | de~ Chanel",
 46: "si~ alguno | probó | el~ 94 | y~ lo~ siente | me~ lo~ dejan | en~ los~ *comentarios*",
 48: "celebro~ que~ haya | una~ opción | en~ *Argentina* | con~ tanta | *trayectoria* | tanta *historia* | y~ tanto | para~ contar | con~ este | nivel~ de~ calidad | con~ propuestas | *originales* | y~ *únicas* | así~ que | *recomendadísimos* | todos~ los | perfumes | de~ Roseto",
}

def plan():
    C = 540
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(8, "bomba") - 0.05, 1.09, hold=0.6, release=1.6, ax=C)
    gesture(ts(13, "impresionante") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(18, "Tremendo") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(33, "raro") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(48, "recomendadísimos") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- gancho: marca argentina de casi 100 años
    hook_tag(te(2, "sabías") - 0.05, "Marca argentina", "99 años", top=1150, size=120)
    t = ts(2, "argentina")
    country_badge(t, te(2, "sabías") - 0.10, "Argentina", "flags/ar.png", kicker="Marca")
    t = ts(3, "Roseto")
    lockup(t, ts(3, "1927") + 0.15, ts(3, "1927") + 0.45, next_cut(t) - 0.20, "ROSETO", "1927", "Perfumería&nbsp;de&nbsp;nicho", cx=C, top=1056)
    # ---- el discovery set que trajo el bisnieto del fundador
    t = ts(6, "discovery") - 0.05
    check_list(t, te(6, "probar") + 0.05, "Discovery set", [("4 nuevos", ts(6, "lanzamientos")), ("99 años", ts(6, "lanzamientos") + 0.5)])
    # ---- Bruno (fotos que mandó el dueño)
    # la foto con la bolsa es de cuando vino a traerlos: va con "me trajo este discovery set"
    shot("owner/bruno_bolsa.jpg", ts(6, "bisnieto") - 0.05, te(6, "probar") + 0.05, y=290, w=300)
    shot("owner/bruno_selfie.jpg", ts(8, "Bruno") - 0.05, te(8, "perfume") + 0.10, y=290, w=300)

    # ---- N° 6 (el que tenía puesto Bruno)
    t = ts(12, "el número")
    lockup(t, t, t + 0.15, next_cut(t) - 0.20, "ROSETO", "N°&nbsp;6", "El&nbsp;que&nbsp;tenía&nbsp;Bruno", cx=C, top=1056)
    t_ou, t_ca, t_wd, t_sp = ts(14, "oud"), ts(14, "acaramelado"), ts(15, "amaderado"), ts(15, "especiado")
    medal("fragrantica/note_oud.jpg", "N° 6", "Oud", t_ou, t_wd - 0.12, 0)
    medal("fragrantica/note_caramel.jpg", "N° 6", "Caramelo", t_ca, t_wd - 0.12, 0, side="right", pan=0.3, sound="pop_high")
    medal("fragrantica/note_woods.jpg", "N° 6", "Maderas", t_wd, te(16, "poner") + 0.05, 0, sound="pop_high")
    medal("fragrantica/note_spices.jpg", "N° 6", "Especias", t_sp, te(16, "poner") + 0.05, 0, side="right", pan=0.3)
    flyby("fragrantica/bottle_stronger_with_you.png", ts(17, "Stronger") - 0.05, y=330, h=480)

    # ---- N° 76
    t = ts(19, "el número")
    lockup(t, t, t + 0.15, next_cut(t) - 0.20, "ROSETO", "N°&nbsp;76", "Nuevo&nbsp;lanzamiento", cx=C, top=1056)
    t = ts(21, "perfil") - 0.05
    check_list(t, te(21, "floral") + 0.40, "N° 76", [("Verde", ts(21, "verde")), ("Fresco", ts(21, "fresco")), ("Aromático", ts(21, "aromático")), ("Floral", ts(21, "floral"))])
    t = ts(22, "diurno") - 0.05
    check_list(t, te(22, "calor") + 0.30, "Ideal para", [("De día", ts(22, "diurno")), ("Calor", ts(22, "calor"))])

    # ---- N° 90
    t = ts(25, "el número")
    lockup(t, t, t + 0.15, next_cut(t) - 0.20, "ROSETO", "N°&nbsp;90", "Nuevo&nbsp;lanzamiento", cx=C, top=1056)
    t_be, t_la = ts(26, "bergamota"), ts(26, "lavanda")
    medal("fragrantica/note_bergamot.jpg", "Salida", "Bergamota", t_be, te(26, "lavanda") + 0.45, 0)
    medal("fragrantica/note_lavender.jpg", "Salida", "Lavanda", t_la, te(26, "lavanda") + 0.45, 1, sound="pop_high")
    flyby("fragrantica/bottle_sauvage.png", ts(27, "Sauvage") - 0.05, y=330, h=470)
    flyby("fragrantica/bottle_bleu_de_chanel.png", ts(27, "Bleu") - 0.05, y=330, h=470, rtl=True)
    t = ts(30, "oficina") - 0.05
    check_list(t, te(30, "diario") + 0.30, "Ideal para", [("Oficina", ts(30, "oficina")), ("Uso diario", ts(30, "uso"))])

    # ---- N° 94
    t = ts(31, "el número")
    lockup(t, t, t + 0.15, next_cut(t) - 0.20, "ROSETO", "N°&nbsp;94", "Nuevo&nbsp;lanzamiento", cx=C, top=1056)
    t = ts(35, "Iso")
    medal("fragrantica/note_cedar.jpg", "Iso E Super", "Madera limpia", t, te(35, "sutil") + 0.10, 0, side="right")

    # ---- ranking
    t = ts(40, "Número") - 0.05
    bars_card(t, te(45, "percibir") + 0.20, "Mi ranking",
              [("N° 6", "1°", ts(40, "puesto"), 100, True), ("N° 90", "2°", ts(43, "90"), 75, False),
               ("N° 76", "3°", ts(45, "76"), 50, False), ("N° 94", "4°", ts(45, "94"), 25, False)])
    cta_card(ts(46, "Si") - 0.06, te(46, "comentarios") - ts(46, "Si") + 0.25, "Comenten", "¿Probaron<br>el <i>N° 94</i>?")
    # ---- cierre: la marca en letras
    t = ts(48, "Argentina")
    brand_badge(t, te(48, "historia") + 0.30, "Roseto 1927", kicker="Perfumería argentina")
    for e in SFX: e["k100"] -= 1.5      # efectos 1,5 dB más abajo para esta voz (margen ≥ 7 dB)

# Hada (Yasmin Aste) — lanzamiento de su perfume femenino inspirado en un clásico discontinuado. Un solo plan para las cuatro versiones.
# Las cuatro son el video completo y solo cambia la intro (pedido del dueño, 17/12/2026):
#   cuerpo = «Imaginate…» + historia + reseña + «Muy pronto…» + dónde se consigue (clip de la carpeta «Version 1») + «Les dejo…»
#   v1 = b-roll del frasco + cuerpo        v2 = cuerpo (arranca directo en «Imaginate…»)
#   v3 = intro suelta + cuerpo              v4 = intro suelta + b-roll + cuerpo
# El clip de dónde se consigue queda antes en raw.mov: edl_reorder.py lo pone entre «Muy pronto…» y «Les dejo…».
# El crudo (raw.mov) une intro hablada (0–11,5), b-roll mudo (11,5–23,6), Versión 1 (23,6–54,2) y Versión 2 (54,2–215); las tomas a
# cámara ya vienen desespejadas en raw.mov (el b-roll es de la cámara trasera y no se toca), por eso HFLIP = False.
# Cada bloque se arma solo si su frase está en el EDL de esa versión.
HFLIP = False
SENTS = {w["sent"] for w in WORDS}
BROLL = E.get("broll"); BROLL_AT = E.get("broll_at", 0.0)     # el b-roll puede ir al principio o después de la intro suelta
END_WORD = (21, "Hada") if 21 in SENTS else (5, "leo")
EMPH = {"problema", "imposible", "ahora", "fisicas", "online", "argentina", "lamentablemente", "solo", "imperatore", "comentarios",
        "fanaticas", "esperando", "desaparece", "siempre", "identificaba", "recuerdos", "vos", "muchisimas", "fabricar", "femenina", "joya",
        "masculino", "testeando", "frescura", "acidez", "delicadeza", "limpio", "sutil", "elegante", "sumamente", "femenino", "sofisticado",
        "intensidad", "original", "duracion", "proyeccion", "naturales", "calidad", "impresionante", "sensacion", "extranan", "amar",
        "pronto", "locales", "probar", "nueva"}
HIDE = {0: "Este es considerado uno de los mejores perfumes femeninos de la historia", 1: "imposible de conseguir", 6: "desaparece para siempre",
        8: "decidió dejar de fabricar el Féerie", 11: "Hada", 14: "como una segunda piel", 15: "de entre 4 y 5 horas", 17: "nunca se dejan de amar", 18: "creamos Hada", 20: "Muy pronto va a estar disponible"}
CAP_DY = {3: 110}
CAP_DX = {6: -220, 8: -220, 11: -220}     # en esas frases sostiene el Féerie a la derecha
CAPTIONS = {
 0: "[este es considerado uno de los mejores perfumes femeninos de la historia] | pero~ tiene | un~ gran | *problema*",
 1: "es~ casi | [imposible de conseguir] | hoy~ en~ día",
 2: "hasta *ahora*",
 3: "lo~ van~ a~ poder | conseguir | en~ todas~ las | *sucursales* | *físicas* | de~ Yasmin Aste | que~ tiene | Haedo | Villa Crespo | Ramos Mejía | Palermo | que~ es~ la | *nueva* sucursal | y~ también | en~ la~ tienda | *online* | con~ envío | a~ toda~ la | *Argentina*",
 4: "y~ *lamentablemente* | yo~ sé~ que | me~ mira~ gente | de~ muchos | otros~ países | por~ ahora | *solo* | va~ a~ estar | disponible | en~ *Argentina* | al~ igual~ que | *Imperatore*",
 5: "déjenme~ en~ los | *comentarios* | cuántas~ son | *fanáticas* | del~ Féerie | y~ cuántas | estaban | *esperando* | que~ salga | una~ inspiración | como~ Hada | que~ las~ leo",
 6: "imaginate | que~ tu~ perfume | *favorito* | [desaparece para siempre] | ese~ perfume~ que | te~ *identificaba* | que~ te~ trae | *recuerdos* | que~ sentís | que~ fue~ hecho | especialmente | para~ *vos*",
 8: "bueno~ yo~ sé~ que | eso~ les~ pasó | a~ *muchísimas* | de~ ustedes | cuando | Van Cleef | [decidió dejar de fabricar el Féerie]",
 9: "y~ les~ quiero | contar | que~ después | de~ haber~ creado | junto~ a | Yasmin Aste | *Imperatore* | que~ es~ mi | perfume | *masculino* | inspirado | en~ el~ Tsar | de~ Van Cleef",
 11: "decidimos | hacer~ lo~ mismo | con~ esta | *joya* | de~ la~ perfumería | *femenina* | y~ así | es~ que~ nació | [Hada]",
 13: "lo~ estuve | *testeando* | durante | bastante~ tiempo | y~ lo~ que~ más | me~ gusta | de~ este~ perfume | es~ cómo | logra~ combinar | la~ *frescura* | y~ la~ *acidez* | de~ los~ frutos | rojos | los~ cítricos | con~ la~ *delicadeza* | de~ las~ flores | y~ un~ fondo | almizclado | que~ huele~ a | *limpio* | *sutil* | *elegante* | y~ apenitas | dulce",
 14: "creo~ que~ *Hada* | es~ un~ perfume | *sumamente* | *femenino* | *elegante* | *sofisticado* | acompaña | [como una segunda piel] | no~ tiene~ la | *intensidad* | de~ otros | perfumes | de~ hecho | respeta | la~ intensidad | *original* | del~ Féerie | que~ tampoco | es~ un~ perfume | súper | duradero | e~ intenso",
 15: "de~ hecho | este~ *Hada* | al~ igual~ que | el~ Féerie | en~ mi~ piel~ tiene | una~ *duración* | [de entre 4 y 5 horas] | con~ una | *intensidad* | y~ una~ *proyección* | muy~ similares | a~ las~ del | *original* | sobre~ todo | la~ primera~ hora | hora~ y~ media | cuando~ te~ lo | aplicás",
 16: "esto~ tiene | materias~ primas | *naturales* | está~ hecho | con~ una~ *calidad* | *impresionante* | [porque nuestro] | nuestro~ objetivo | nunca~ fue | hacer~ un~ perfume | más~ intenso | más~ dulce | o~ más~ potente | sino~ que~ fue | poder | *recuperar* | esa~ *sensación* | que~ generaba | el~ Féerie | y~ que~ tantas | mujeres | *extrañan*",
 17: "porque~ sabemos | con~ Yasmin | que~ hay~ perfumes | que~ se~ pueden | dejar~ de | *fabricar* | pero~ que | [nunca se dejan de amar]",
 18: "y~ por~ eso | [creamos Hada]",
 20: "[muy pronto va a estar disponible] | en~ todos~ los | *locales* | y~ en~ la~ tienda | *online* | de~ Yasmin Aste",
 21: "les~ dejo | todos~ los | detalles | en~ la~ descripción | de~ este~ video | y~ déjenme~ en~ los | *comentarios* | cuántas | *fanáticas* | del~ Féerie | les~ gustaría | *probar* | el~ *Hada*",
}
C = 660           # columna de títulos y subtítulos: él queda a la derecha y el frasco a la izquierda, abajo

def fit(word, width=680):
    """Big serif words are set for short numbers (330 px); a whole word is scaled so it stays inside ~660 px."""
    size = min(330, int(width / (0.45 * len(word))))
    return f'<span style="font-size:{size}px">{word}</span>'

def plan():
    AXF = 720                                     # ancla del zoom: entre sus ojos
    zkey(0.0, 1.0, ax=AXF)

    # ---------------------------------------------------------------- apertura
    if BROLL:
        b0 = BROLL[0]["out"] - BROLL[0]["in"]     # primer plano del b-roll: el frasco de frente
        hook_tag(BROLL_AT + b0 - 0.25, "Nuevo · Yasmin Aste", "<i>Hada</i>", cx=540, top=1470, size=150, t_in=BROLL_AT)
        snd(BROLL_AT + 0.02, "shimmer_low", -27.0)
    if 0 in SENTS:
        zkey(0.0, 1.08, ax=AXF); zkey(0.40, 1.0, "out", ax=AXF)
        hook_tag(te(0, "historia") + 0.15, "Femeninos de la historia", "Uno de los<br><i>mejores</i>", cx=790, top=1330, size=92)
        gesture(ts(0, "gran problema") - 0.05, 1.09, until_cut=False, ax=AXF)
        t = ts(1, "imposible")
        big_title(t, min(te(1, "conseguir") + 0.35, next_cut(t) - 0.25), fit("Imposible"), "de conseguir", cx=C)
        gesture(ts(2, "hasta") - 0.05, 1.10, until_cut=True, ax=AXF)

    # ---------------------------------------------------------------- Versión 1: dónde se consigue
    if 3 in SENTS:
        t = ts(3, "sucursales")
        check_list(t - 0.05, te(3, "Argentina") + 0.5, "Dónde", [("Sucursales", t), ("Tienda online", ts(3, "tienda online")),
                                                             ("Envíos al país", ts(3, "envío"))])
        gesture(ts(3, "Yasmin Aste") - 0.05, 1.07, hold=0.6, release=2.0, ax=AXF)
    if 4 in SENTS:
        t = ts(4, "solo")
        country_badge(t - 0.05, min(te(4, "Imperatore") + 0.3, next_cut(t) - 0.22), "Argentina", "flags/ar.png", kicker="Por ahora solo en")
        gesture(t - 0.05, 1.08, hold=0.5, release=2.0, ax=AXF)
    if 5 in SENTS:
        cta_card(ts(5, "Déjenme") - 0.06, 3.6, "Comenten", "¿Lo estaban<br><i>esperando</i>?")
        gesture(ts(5, "Hada") - 0.05, 1.08, until_cut=True, ax=AXF)

    # ---------------------------------------------------------------- Versión 2: la historia, cómo huele, el objetivo
    if 6 in SENTS:
        t = ts(6, "desaparece")
        big_title(t, te(6, "siempre") + 0.30, fit("Desaparece", 480), "para siempre", cx=360)
        gesture(ts(6, "especialmente") - 0.05, 1.07, hold=0.4, release=1.6, ax=AXF)
    if 8 in SENTS:
        t = ts(8, "decidió")
        big_title(t, min(te(8, "Féerie") + 0.25, next_cut(t) - 0.25), fit("Discontinuado", 480), "Dejó de fabricarse", cx=360)
    if 9 in SENTS:
        t = ts(9, "Yasmin Aste")
        brand_badge(t - 0.05, te(9, "Imperatore") + 0.9, "Yasmin Aste", kicker="Junto a")
        flyby("fragrantica/bottle_tsar.png", ts(9, "Tsar") - 0.05, y=320, h=460)
    if 11 in SENTS:
        t = ts(11, "Hada")
        t_out = min(te(11, "Hada") + 0.9, next_cut(t) - 0.20)
        lockup(t, t + 0.12, t + 0.26, t_out, "HADA", "Así nació", "Yasmin Aste · Femenino", cx=640, top=1330, scale=0.72)
        gesture(ts(11, "Hada") - 0.05, 1.09, until_cut=True, ax=AXF)
    if 13 in SENTS:
        t1, t2, t3, t4 = ts(13, "frutos rojos"), ts(13, "cítricos"), ts(13, "flores"), ts(13, "almizclado")
        photo_tiles(t1 - 0.05, t3 - 0.25, [("fragrantica/note_redberries.jpg", "Frutos rojos", "Acidez", t1 - 0.05),
                                           ("fragrantica/note_citruses.jpg", "Cítricos", "Frescura", t2 - 0.03)])
        snd(t2 - 0.04, "pop_high", POP_SND, pan=-0.3)
        photo_tiles(t3 - 0.05, ts(13, "huele") - 0.15, [("fragrantica/note_jasmine.jpg", "Flores", "Delicadeza", t3 - 0.05),
                                                        ("fragrantica/note_musk.jpg", "Almizcle", "Fondo", t4 - 0.03)])
        snd(t4 - 0.04, "pop_high", POP_SND, pan=-0.3)
        t = ts(13, "limpio")
        check_list(t - 0.05, te(13, "dulce") + 0.7, "Huele a", [("Limpio", t), ("Sutil", ts(13, "sutil")), ("Elegante", ts(13, "elegante")),
                                                                ("Apenas dulce", ts(13, "apenitas"))])
    if 14 in SENTS:
        gesture(ts(14, "sumamente") - 0.05, 1.07, hold=0.6, release=2.0, ax=AXF)
        t = ts(14, "segunda piel")
        big_title(t, te(14, "piel") + 0.30, fit("Segunda piel"), "Así acompaña", cx=C)
    if 15 in SENTS:
        t = ts(15, "entre")
        big_title(t, te(15, "horas") + 0.45, "4–5", "Duración en mi piel", unit="h", cx=C)
        gesture(ts(15, "proyección") - 0.05, 1.07, hold=0.5, release=2.0, ax=AXF)
    if 16 in SENTS:
        t = ts(16, "materias")
        check_list(t - 0.05, te(16, "impresionante") + 0.35, "Hada", [("Materias primas naturales", ts(16, "naturales")),
                                                                        ("Gran calidad", ts(16, "calidad"))])     # él se inclina hacia la tarjeta después
        gesture(ts(16, "recuperar") - 0.05, 1.08, hold=0.6, release=2.0, ax=AXF)
    if 17 in SENTS:
        t = ts(17, "nunca")
        big_title(t, min(te(17, "amar") + 0.35, next_cut(t) - 0.25), fit("Nunca", 520), "se dejan de amar", cx=700)
    if 18 in SENTS:
        t = ts(18, "creamos")
        big_title(t, min(te(18, "Hada") + 0.55, next_cut(t) - 0.25), "<i>" + fit("Hada", 360) + "</i>", "Yasmin Aste", cx=750)
        gesture(t - 0.05, 1.09, until_cut=True, ax=AXF)
    if 20 in SENTS:
        t = ts(20, "Muy")
        big_title(t, te(20, "disponible") + 0.30, fit("Muy pronto", 520), "Locales y tienda online", cx=730)
    if 21 in SENTS:
        cta_card(ts(21, "déjenme") - 0.06, 3.8, "Comenten", "¿Lo quieren<br><i>probar</i>?")
        gesture(ts(21, "probar") - 0.05, 1.08, until_cut=True, ax=AXF)
    zkey(DUR, 1.04, "inout", ax=AXF)
    # efectos que quedaban a menos de 7 dB de la voz (qa_auto)
    if 3 in SENTS: soften(ts(3, "sucursales") - 0.45, ts(3, "sucursales") + 0.05, 5.0)
    if 13 in SENTS: soften(ts(13, "frutos rojos") - 0.45, ts(13, "frutos rojos") + 0.05, 2.0, {"whoosh_short"})

def soften(t0, t1, db, names=None):
    for e in SFX:
        if t0 <= e["t"] <= t1 and (names is None or e["name"] in names): e["k100"] = e.get("k100", -21.0) - db

# Hada (Yasmin Aste) — lanzamiento de su perfume femenino inspirado en el Féerie. Un solo plan para las cuatro versiones (pedido del
# dueño, 17/12/2026): «Version 1» y «Version 2» son dos videos distintos, cada uno con su propia intro; la intro suelta de la carpeta
# de afuera (la que tiene «intro» en el nombre) reemplaza a la propia en v3 y v4. Las tomas mudas de la caja y el frasco son INSERTS
# sobre la voz mientras describe el perfume, nunca una intro.
#   v1 = Versión 1 completa (su intro «Este es uno de los perfumes femeninos más difíciles…») + cierre «Lo van a poder conseguir…»
#   v2 = Versión 2 completa (su intro «Imaginate…»)
#   v3 = intro suelta + Versión 1 sin su intro                  v4 = intro suelta + Versión 2 sin su intro («Imaginate…» y «Van Cleef
#        decidió dejar de fabricar el Féerie», que dependen de ella)
# raw.mov = intro suelta 0–11,5 · tomas mudas 11,5–23,6 · cierre de la Versión 1 23,6–54,2 · Versión 2 54,2–215,07 ·
#           Versión 1 completa 215,07–395,1 (todo desespejado salvo las tomas mudas, que son de la cámara trasera: HFLIP = False).
# La Versión 1 termina con un final trabado («…que tiene Haedo, Villa Crespo…»): se corta en «les presento Hada» y sigue el
# cierre grabado aparte (edl_reorder.py lo pone al final).
HFLIP = False
SENTS = {w["sent"] for w in WORDS}
BROLL = E.get("broll"); BROLL_AT = E.get("broll_at", 0.0)     # (ya no se usa: las tomas mudas van como insert)
SHOT = {"caja": (11.7, 3.3), "frasco": (15.75, 4.0)}     # tomas mudas en raw.mov: (inicio, duración máxima)
def product_shot(name, t0, t1):
    """Inserta la toma muda `name` sobre la voz de t0 a t1 (sin pasarse de lo que dura la toma)."""
    src, mx = SHOT[name]; assert t1 - t0 <= mx, (name, t1 - t0); insert(t0, src, t1 - t0)

END_WORD = (21, "Hada") if 21 in SENTS else (5, "leo")
EMPH = {"problema", "imposible", "ahora", "fisicas", "online", "argentina", "lamentablemente", "solo", "imperatore", "comentarios",
        "fanaticas", "esperando", "desaparece", "siempre", "identificaba", "recuerdos", "vos", "muchisimas", "fabricar", "femenina", "joya",
        "masculino", "testeando", "frescura", "acidez", "delicadeza", "limpio", "sutil", "elegante", "sumamente", "femenino", "sofisticado",
        "intensidad", "original", "duracion", "proyeccion", "naturales", "calidad", "impresionante", "sensacion", "extranan", "amar",
        "pronto", "locales", "probar", "nueva", "dificiles", "mundo", "vida", "discontinuado", "legion", "buscando", "fresco",
        "frutal", "mandarina", "rosa", "amaderado", "intensos", "acompanan", "avasallan", "empalagosos", "trabajar", "testeos",
        "volatil", "esencia", "personalidad", "invadir", "presento", "decidi", "2008"}
HIDE = {0: "Este es considerado uno de los mejores perfumes femeninos de la historia", 1: "imposible de conseguir", 6: "desaparece para siempre",
        8: "decidió dejar de fabricar el Féerie", 11: "Hada", 14: "como una segunda piel", 15: "de entre 4 y 5 horas", 17: "nunca se dejan de amar", 18: "creamos Hada", 20: "Muy pronto va a estar disponible",
        22: "Este es uno de los perfumes femeninos más difíciles de conseguir en el mundo", 24: "está discontinuado, pero que tiene una legión de fanáticas",
        26: "Hada, mi nuevo perfume femenino", 31: "como una segunda piel", 35: "de entre 4 y 5 horas", 39: "les presento Hada"}
CAP_DY = {3: 110}
CAP_DX = {6: -220, 8: -220, 11: -220, 22: 100, 23: 100, 24: 100}     # 6/8/11: el Féerie a la derecha (Versión 2); 22–24: a la izquierda (Versión 1)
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
 14: "creo~ que~ *Hada* | es~ un~ perfume | [sumamente femenino elegante sofisticado] | acompaña | [como una segunda piel] | [no tiene la intensidad de otros perfumes] | de~ hecho | respeta | la~ intensidad | *original* | del~ Féerie | que~ tampoco | es~ un~ perfume | súper | duradero | e~ intenso",
 15: "de~ hecho | este~ *Hada* | al~ igual~ que | el~ Féerie | en~ mi~ piel~ tiene | una~ *duración* | [de entre 4 y 5 horas] | con~ una | *intensidad* | y~ una~ *proyección* | muy~ similares | a~ las~ del | *original* | sobre~ todo | la~ primera~ hora | hora~ y~ media | cuando~ te~ lo | aplicás",
 16: "esto~ tiene | materias~ primas | *naturales* | está~ hecho | con~ una~ *calidad* | *impresionante* | [porque nuestro] | nuestro~ objetivo | nunca~ fue | hacer~ un~ perfume | más~ intenso | más~ dulce | o~ más~ potente | sino~ que~ fue | poder | *recuperar* | esa~ *sensación* | que~ generaba | el~ Féerie | y~ que~ tantas | mujeres | *extrañan*",
 17: "porque~ sabemos | con~ Yasmin | que~ hay~ perfumes | que~ se~ pueden | dejar~ de | *fabricar* | pero~ que | [nunca se dejan de amar]",
 18: "y~ por~ eso | [creamos Hada]",
 20: "[muy pronto va a estar disponible] | en~ todos~ los | *locales* | y~ en~ la~ tienda | *online* | de~ Yasmin Aste",
 22: "[este es uno de los perfumes femeninos más difíciles de conseguir en el mundo] | pero~ yo | *decidí* | hacer~ algo | al~ respecto | para~ traerlo | a~ la~ *vida*",
 23: "estoy~ hablando | de~ Féerie | de~ Van~ Cleef | &~ Arpels",
 24: "este~ es~ un | perfume | del~ año | *2008* | que~ ya | dejó~ de | fabricarse | [está discontinuado pero que tiene una legión de fanáticas] | que~ hasta | el~ día~ de~ hoy | lo~ siguen | *buscando*",
 26: "y~ creamos | [Hada mi nuevo perfume femenino]",
 29: "lo~ estuve | *testeando* | en~ mí | y~ también | en~ mujeres | de~ mi~ familia | durante | bastante~ tiempo | y~ te~ tengo | que~ decir | que~ *Hada* | es~ un~ perfume | *fresco* | *frutal* | porque~ tiene~ una | salida~ de | frutos~ rojos | apenas~ dulce | apenas~ ácida | un~ puntito | de~ *mandarina*",
 30: "y~ después | aparece~ un | *corazón* | de~ flores | sutiles | femeninas | flores~ blancas | un~ puntito | de~ *rosa* | para~ terminar | en~ un~ fondo | levemente | *amaderado* | dulcecito | rico",
 32: "si~ te~ gustan | los~ perfumes | *intensos* | creo~ que~ Hada | no~ es~ para~ *vos*",
 34: "esto~ creo~ que | es~ un~ perfume | para~ las~ mujeres | que~ les~ gustan | [los aromas que acompañan que no avasallan que no se sienten ni intensos ni empalagosos] | y~ que~ sirven | para~ el | día~ a~ día | para~ *trabajar* | o~ para~ hacer | actividades | donde~ no~ querés | que~ el~ perfume | sobresalga | de~ una~ manera | demasiado | *intensa*",
 37: "y~ creo~ que | mantiene~ las | características | del~ perfume | *original* | porque~ este | por~ lo~ menos | en~ mi~ *experiencia* | no~ es~ un | perfume | ni~ muy~ intenso | ni~ que~ proyecte | tanto | ni~ que | dure~ tanto",
 38: "esto~ tiene | materias~ primas | *naturales* | adentro~ de | su~ composición | lo~ que~ lo~ hacen | bastante | más~ *volátil* | y~ justamente | queríamos | mantener | la~ *esencia* | y~ la~ *personalidad* | del~ perfume | original | porque~ creo~ que | no~ todos~ los | perfumes | tienen~ que | *invadir* | una~ habitación | o~ anunciar | tu~ llegada | 5~ metros | antes",
 31: "agradable | *elegante* | *sutil* | *fresco* | acompaña | se~ siente | [como una segunda piel]",
 35: "en~ todos~ los | *testeos* | que~ hicimos | *Hada*~ tiene~ una | *duración* | [de entre 4 y 5 horas] | con~ una | *proyección* | bastante | *intensa* | la~ primera~ hora | hora~ y~ media",
 39: "así~ que | para~ todas | las~ mujeres | que~ *extrañaban* | Féerie | o~ que~ lo | quieren | conocer | [les presento Hada]",
 21: "les~ dejo | todos~ los | detalles | en~ la~ descripción | de~ este~ video | y~ déjenme~ en~ los | *comentarios* | cuántas~ *fanáticas* | del~ Féerie | les~ gustaría | *probar* | el~ *Hada*",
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
    if 0 in SENTS:
        zkey(0.0, 1.08, ax=AXF); zkey(0.40, 1.0, "out", ax=AXF)
        hook_tag(te(0, "historia") + 0.15, "Femeninos de la historia", "Uno de los<br><i>mejores</i>", cx=790, top=1330, size=92)
        gesture(ts(0, "gran problema") - 0.05, 1.09, until_cut=False, ax=AXF)
        t = ts(1, "imposible")
        big_title(t, min(te(1, "conseguir") + 0.35, next_cut(t) - 0.25), fit("Imposible"), "de conseguir", cx=C)
        gesture(ts(2, "hasta") - 0.05, 1.10, until_cut=True, ax=AXF)

    # ---------------------------------------------------------------- Versión 1 (su intro, la historia, cómo huele, para quién)
    if 22 in SENTS:
        hook_tag(te(22, "mundo") + 0.15, "De conseguir en el mundo", "Uno de los más<br><i>difíciles</i>", cx=740, top=1330, size=80)
        gesture(ts(22, "traerlo") - 0.05, 1.08, hold=0.5, release=1.6, ax=AXF)
    if 24 in SENTS:
        t = ts(24, "discontinuado")
        big_title(t, min(te(24, "fanáticas") + 0.25, next_cut(t) - 0.25), fit("Discontinuado", 480), "Del año 2008", cx=720)
        gesture(ts(24, "buscando") - 0.05, 1.07, hold=0.5, release=1.8, ax=AXF)
    if 25 in SENTS:
        brand_badge(ts(25, "Yasmin Aste") - 0.05, te(25, "Imperatore") + 0.9, "Yasmin Aste", kicker="Junto a")
        flyby("fragrantica/bottle_tsar.png", ts(25, "Tsar") - 0.05, y=320, h=460)
    if 26 in SENTS:
        t = ts(26, "Hada")
        t_out = min(te(26, "femenino") + 0.35, next_cut(t) - 0.20)
        lockup(t, t + 0.12, t + 0.26, t_out, "HADA", "Mi nuevo", "Yasmin Aste · Femenino", cx=700, top=1330, scale=0.72)
        gesture(t - 0.05, 1.09, until_cut=True, ax=AXF)
    if 29 in SENTS:
        t1, t2 = ts(29, "frutos rojos"), ts(29, "mandarina")
        photo_tiles(t1 - 0.05, ts(30, "corazón") - 0.25, [("fragrantica/note_redberries.jpg", "Frutos rojos", "Salida", t1 - 0.05),
                                                          ("fragrantica/note_mandarin.jpg", "Mandarina", "Salida", t2 - 0.03)])
        snd(t2 - 0.04, "pop_high", POP_SND, pan=-0.3)
    if 30 in SENTS:
        t3, t4, t5 = ts(30, "flores blancas"), ts(30, "rosa"), ts(30, "amaderado")
        photo_tiles(t3 - 0.05, t5 - 0.25, [("fragrantica/note_whiteflowers.jpg", "Flores blancas", "Corazón", t3 - 0.05),
                                           ("fragrantica/note_rose.jpg", "Rosa", "Corazón", t4 - 0.03)])
        snd(t4 - 0.04, "pop_high", POP_SND, pan=-0.3)
        photo_tiles(t5 - 0.05, te(30, "rico") + 0.3, [("fragrantica/note_woody.jpg", "Amaderado", "Fondo", t5 - 0.05)])
    if 31 in SENTS:
        t = ts(31, "elegante")
        check_list(t - 0.05, te(31, "acompaña") + 0.3, "Se siente", [("Elegante", t), ("Sutil", ts(31, "sutil")), ("Fresco", ts(31, "fresco"))])
        t = ts(31, "como una")
        big_title(t, min(te(31, "piel") + 0.35, next_cut(t) - 0.25), fit("Segunda piel"), "Así acompaña", cx=C)
    if 32 in SENTS:
        gesture(ts(32, "no es") - 0.05, 1.08, until_cut=True, ax=AXF)
    if 34 in SENTS:
        t = ts(34, "los aromas") - 0.05; t2 = ts(34, "ni intensos") - 0.05      # el frasco y la caja mientras describe a quién le va
        product_shot("frasco", t, t2); product_shot("caja", t2, te(34, "empalagosos") + 0.10)
        t = ts(34, "día a día")
        check_list(t - 0.05, te(34, "intensa") + 0.4, "Ideal para", [("Día a día", t), ("Trabajar", ts(34, "trabajar")),
                                                                      ("Actividades", ts(34, "actividades"))])
    if 35 in SENTS:
        t = ts(35, "entre")
        big_title(t, te(35, "horas") + 0.45, "4–5", "Duración en sus testeos", unit="h", cx=C)
        gesture(ts(35, "proyección") - 0.05, 1.07, hold=0.5, release=2.0, ax=AXF)
    if 37 in SENTS:
        gesture(ts(37, "experiencia") - 0.05, 1.07, hold=0.5, release=2.0, ax=AXF)
    if 38 in SENTS:
        t = ts(38, "materias")
        check_list(t - 0.05, te(38, "personalidad") + 0.6, "Hada", [("Materias primas naturales", ts(38, "naturales")),
                                                                     ("La esencia del original", ts(38, "esencia"))])
        gesture(ts(38, "invadir") - 0.05, 1.08, hold=0.6, release=2.0, ax=AXF)
    if 39 in SENTS:
        t = ts(39, "presento")
        big_title(t, min(te(39, "Hada") + 0.55, next_cut(t) - 0.25), "<i>" + fit("Hada", 360) + "</i>", "Yasmin Aste", cx=750)
        gesture(t - 0.05, 1.09, until_cut=True, ax=AXF)

    # ---------------------------------------------------------------- cierre de la Versión 1: dónde se consigue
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
        product_shot("frasco", ts(14, "sumamente") - 0.05, te(14, "sofisticado") + 0.10)     # el frasco de frente mientras lo describe
        t = ts(14, "segunda piel")
        big_title(t, te(14, "piel") + 0.30, fit("Segunda piel"), "Así acompaña", cx=C)
        product_shot("caja", ts(14, "no tiene") - 0.05, te(14, "perfumes") + 0.10)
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
    if 29 in SENTS: soften(ts(29, "frutos rojos") - 0.45, ts(29, "frutos rojos") + 0.05, 2.5, {"whoosh_short"})
    if 31 in SENTS: soften(ts(31, "elegante") - 0.5, ts(31, "elegante") + 0.1, 3.5)
    if 18 in SENTS: soften(ts(18, "creamos") - 0.1, ts(18, "creamos") + 0.05, 2.5)
    if 34 in SENTS: soften(ts(34, "día a día") - 0.1, ts(34, "actividades") + 0.1, 2.0, {"tick"})

def soften(t0, t1, db, names=None):
    for e in SFX:
        if t0 <= e["t"] <= t1 and (names is None or e["name"] in names): e["k100"] = e.get("k100", -21.0) - db

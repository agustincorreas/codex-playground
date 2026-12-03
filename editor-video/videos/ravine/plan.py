# Ravine Ice y Ravine Ginger (French Avenue) — reseña doble a cámara, cajas blanca y verde. Tema: ice (subtítulos más abajo: las cajas van a la altura del pecho).
HFLIP = False
END_WORD = (30, "leo")
EMPH = {"citrico", "fresco", "veraniego", "marino", "mineral", "saladito", "originalidad", "nicho", "australiana", "acuatico", "ambarado", "dulce", "amaderados",
        "original", "interesante", "cuotas", "oficial", "link", "calor", "versatil", "comentarios"}
HIDE = {2: "Ravine Ice de French Avenue", 13: "Ravine Ginger también de French Avenue"}
CAPTIONS = {
 2: "apenas probé | este perfume | que~ se~ llama | [Ravine Ice de French Avenue] | dije | este~ es~ un | clásico | *cítrico* | *fresco* | *veraniego* | que~ lo~ es",
 5: "después entendí | porque | me~ fui a~ fijar | que~ esto | es~ una | inspiración | en~ un~ perfume | *nicho* | bastante raro | poco conocido | que~ se~ llama | Pacific Rock | Moss | de~ la~ marca | *australiana* | Goldfield | &~ Banks",
 14: "que~ también | se~ inspira | en~ otro perfume | de~ Goldfield | &~ Banks | que~ es~ el | Ingenious | Ginger",
 16: "y~ en~ este | caso | lo~ que~ te~ puedo | decir de este | es~ que~ este | es~ un~ poquito más | *acuático* | más *fresco* | más *cítrico*",
 21: "pero después | decís | ah~ no~ pará | ahí empieza | a~ aparecer | lo~ *ambarado* | un~ poquito más | *dulce* | con~ puntitos | *amaderados* | y~ se~ pone | bien | bien *original* | e~ *interesante*",
 26: "el~ *link* | lo~ voy | a~ dejar | en~ mis historias | y~ también | va~ a~ quedar | fijado | en~ mi~ perfil",
 27: "cualquiera | de~ estos | dos perfumes | yo~ te~ lo | recomiendo | para situaciones | informales | de~ *calor*",
 30: "déjenme | en~ los~ *comentarios* | si~ alguno | de~ ustedes ya | probó | estos~ dos | lanzamientos | de~ la~ marca | que~ los~ leo",
}
import json as _json
_AUS = _json.load(open(f"{VIDEO}/aus_path.json"))

def plan():
    global POP_SND
    POP_SND = -24.0
    C = 540; TT = 1236
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(4, "jamás") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(21, "pará") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(22, "5") - 0.05, 1.08, hold=0.6, release=1.4, ax=C)
    zkey(ts(30, "que los"), 1.0, "cut"); zkey(DUR, 1.05, "inout")

    # ---- gancho y primer perfume
    t = ts(2, "Ravine")
    hook_tag(next_cut(t) - 0.25, "Ravine", '<span style="font-size:48px">Ice vs<br>Ginger</span>')
    lockup(t, ts(2, "Ice"), ts(2, "de French"), next_cut(t) - 0.20, "RAVINE", "Ice", "French&nbsp;Avenue", cx=C, top=TT)
    t = ts(2, "cítrico")
    medal("fragrantica/note_lemon.jpg", "Salida", "Cítricos", t, next_cut(t) - 0.25, 0)
    # ---- el giro: el mar, detrás de él
    t = ts(4, "me iba")
    broll("stock/broll_waves.jpg", t, ts(4, "apenitas") - 0.15, 9, 96, 675, 347)
    t_ma, t_mi, t_sa = ts(4, "marino"), ts(4, "mineral"), ts(4, "saladito")
    medal("fragrantica/note_sea.jpg", "El giro", "Marino", t_ma, t_sa - 0.14, 0)
    medal("fragrantica/note_mineral.jpg", "El giro", "Mineral", t_mi, te(4, "giro") + 0.10, 1, sound="pop_high")
    medal("fragrantica/note_salt.jpg", "El giro", "Sal", t_sa, te(4, "giro") + 0.10, 0)
    # ---- la inspiración
    t = ts(5, "que se llama") - 0.05
    map_card(t, next_cut(ts(5, "australiana")) - 0.22, "Inspiración nicho", "Australia", _AUS["path"], _AUS["sydney"], box=f"-4 -4 {_AUS['w'] + 8} {_AUS['h'] + 8}")
    t = ts(5, "Pacific")
    behind("fragrantica/bottle_pacific_rock_moss.png", t, min(te(5, "Moss") + 1.1, next_cut(t) - 0.25), x=850, y=290, h=470)   # el original, sin nombre
    # ---- segundo perfume
    t = ts(14, "Ingenious")
    behind("fragrantica/bottle_ingenious_ginger.png", t, te(14, "Ginger") + 0.05, x=800, y=290, h=470)
    t = ts(13, "Ravine")
    lockup(t, ts(13, "Ginger"), ts(13, "también"), next_cut(t) - 0.20, "RAVINE", "Ginger", "French&nbsp;Avenue", cx=C, top=TT)
    medal("fragrantica/note_ginger.jpg", "Salida", "Jengibre", ts(13, "Ginger"), next_cut(t) - 0.25, 0)
    t_ac, t_ci = ts(16, "acuático"), ts(16, "cítrico")
    medal("fragrantica/note_water.jpg", "De entrada", "Acuático", t_ac, next_cut(t_ci) - 0.25, 0)
    medal("fragrantica/note_lemon.jpg", "De entrada", "Cítricos", t_ci, next_cut(t_ci) - 0.25, 1, sound="pop_high")
    t_am, t_wd = ts(21, "ambarado"), ts(21, "amaderados")
    medal("fragrantica/note_amber.jpg", "Con las horas", "Ámbar", t_am, te(21, "interesante") - 0.10, 0)
    medal("fragrantica/note_cedar.jpg", "Con las horas", "Maderas", t_wd, te(21, "interesante") - 0.10, 1, sound="pop_high")
    # ---- duración, precio y dónde
    t = ts(22, "Duración") - 0.03
    ring_card(t, next_cut(t) - 0.22, "Duración", "5–6", "Dentro del promedio", 6 / 12, t_fill=ts(22, "5") - 0.04, unit="h")
    t = ts(24, "por") - 0.05
    shot("owner/ml_ice.jpg", ts(24, "90") - 0.05, ts(24, "tienda") - 0.12, x=812, y=290, w=250)       # publicaciones de Mercado Libre que mandó el dueño
    shot("owner/ml_ginger.jpg", ts(24, "tienda") + 0.05, te(24, "Argentina") + 0.05, x=812, y=290, w=250)
    store_card(t, te(24, "Argentina") + 0.05, "Tienda oficial", "–$90 mil", [("En cuotas", ts(24, "cuotas")), ("French Avenue", ts(24, "French")), ("Mercado Libre", ts(24, "Mercado"))], t_price=ts(24, "90") - 0.04)
    check_list(ts(26, "El link") - 0.03, te(26, "perfil") + 0.05, "Dónde", [("Link en historias", ts(26, "historias")), ("Fijado en el perfil", ts(26, "fijado"))])
    # ---- cuándo usar cada uno
    t = ts(27, "informales")
    broll("stock/broll_beach.jpg", t, ts(28, "Este") - 0.25, 9, 79, 675, 347, label="Días de calor")
    duo_card(ts(28, "Este") - 0.05, te(29, "día", 1) + 0.05, "¿Cuándo?",
             [("fragrantica/box_ginger.jpg", "Ginger", "Tarde y noche<br>Más dulce", ts(28, "Este")), ("fragrantica/box_ice.jpg", "Ice", "Día a día<br>Ultra fresco", ts(29, "este"))])
    cta_card(ts(30, "en los comentarios") - 0.06, 3.3, "Comenten", "¿Ya<br>probaron<br><i>alguno</i>?")
    for e in SFX: e["k100"] -= 2.5      # efectos 2,5 dB más abajo para esta voz

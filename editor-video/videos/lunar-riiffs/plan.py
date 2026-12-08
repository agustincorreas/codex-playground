# Lunar Pulse y Lunar Blush (Riiffs) — reseña en el evento de lanzamiento en Madrid. Tema lunar (blanco + un acento rosa de la marca), pocas tarjetas.
HFLIP = False
END_WORD = (21, "estilo")
EMPH = {"madrid", "franceses", "originales", "nicho", "imitaciones", "boca", "fresca", "bergamota", "versatil", "tremendo", "hit", "vainilla", "cafe",
        "encantar", "fascinar", "divisivo", "unico", "comentarios", "estilo"}
HIDE = {0: "Lunar Blush y Lunar Pulse los nuevos lanzamientos de la marca", 9: "Lunar Pulse a mí me huele", 15: "Y Lunar Blush es un perfume"}
CAPTIONS = {
 0: "me~ vine hasta | *Madrid* | España | solamente | para~ el~ lanzamiento | de~ estos | dos perfumes | de~ Riiffs | [Lunar Blush y Lunar Pulse los nuevos lanzamientos de la marca]",
 2: "yo~ ya | le~ había hecho | primeras | impresiones | a~ estos perfumes | y~ ahora son | segundas | impresiones | porque los estoy | pudiendo probar | un~ poco | más | y~ hasta hablé | con~ la~ perfumista",
 3: "y~ ese es | un~ punto | importantísimo | que~ les quiero | decir",
 4: "es~ decir | estos~ dos | perfumes | se~ hicieron | con~ perfumistas | *franceses* | son creaciones | totalmente | *originales*",
 5: "incluso | son perfumistas | que~ hacen | perfumes | *nicho*",
 6: "para~ todos | los~ que~ dicen | que~ los~ perfumes | árabes | son todas | *imitaciones* | o~ cosas | que~ huelen | sintéticas | o~ de~ baja | calidad",
 7: "bueno | acá | Riiffs | con~ Lunar Pulse | y~ Lunar Blush | les tapó | la~ *boca* | a~ todos",
 12: "es~ un~ perfume | *versátil* | fácil de gustar | verano | para~ todo | el~ año",
 13: "pero~ es | *tremendo* | lo~ rico | que~ es",
 14: "y~ creo | que~ este | va~ a~ ser | un~ *hit* | porque | le~ va~ a~ gustar | absolutamente | a~ todo | el~ mundo | un~ poquito | más | al~ público | masculino",
 17: "y~ yo creo | que~ va~ a~ ser | un~ perfume | que~ a~ la~ mitad | de~ las~ mujeres | les~ va | a~ *encantar* | les~ va | a~ *fascinar*",
 18: "y~ a~ la~ otra | mitad | van~ a~ decir | tiene | demasiado | intensa | la~ parte | del~ *café*",
 20: "por~ eso | me~ gustan | muchísimo | estos dos | lanzamientos | que~ hizo Riiffs | acá en *Madrid*",
 21: "déjenme | en~ los | *comentarios* | cuál | de~ los~ dos | va~ más | con~ su~ *estilo*",
}

def plan():
    C = 540; TT = 1150
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    # ---- gancho + viaje
    hook_tag(ts(0, "solamente") - 0.12, "Lanzamiento · Riiffs", "Hasta Madrid", top=1010, size=120)
    place_panel(ts(0, "solamente") , ts(0, "Lunar") - 0.25, "stock/madrid_granvia.jpg", "España", "flags/es.png", kicker="Madrid")
    t = ts(0, "Lunar")
    lockup(t, t + 0.12, t + 0.24, ts(0, "y Lunar") - 0.05, "LUNAR", "Blush", "Riiffs", cx=C, top=TT)
    t = ts(0, "Lunar", 1)
    lockup(t, t + 0.12, t + 0.24, te(0, "marca") + 0.05, "LUNAR", "Pulse", "Los nuevos de Riiffs", cx=C, top=TT)
    # ---- quién los hizo
    t = ts(4, "estos") - 0.05
    check_list(t, te(5, "nicho") + 0.25, "Perfumistas", [("Franceses", ts(4, "franceses")), ("Originales", ts(4, "originales")), ("Hacen nicho", ts(5, "nicho"))])
    gesture(ts(7, "tapó") - 0.05, 1.09, until_cut=True, ax=C)
    brand_badge(ts(7, "Riiffs") - 0.05, te(7, "Blush") + 0.1, "Riiffs")
    # ---- Lunar Pulse
    t = ts(9, "Lunar")
    lockup(t, t + 0.12, t + 0.24, te(9, "huele") + 0.02, "LUNAR", "Pulse", "El azul", cx=C, top=TT)
    medal("fragrantica/note_bergamot.jpg", "Salida", "Bergamota", ts(10, "bergamota"), te(10, "tropical") + 0.05, 0)
    check_list(ts(11, "Tiene") - 0.05, te(12, "año") + 0.15, "Lunar Pulse", [("Fresco", ts(11, "fresco")), ("Aromático", ts(11, "aromático")), ("Especiado", ts(11, "especiado")), ("Todo el año", ts(12, "todo"))])
    gesture(ts(14, "hit") - 0.05, 1.09, hold=0.6, release=1.6, ax=C)
    # ---- Lunar Blush
    t = ts(15, "Lunar")
    lockup(t, t + 0.12, t + 0.24, te(15, "perfume") + 0.02, "LUNAR", "Blush", "El rosa", cx=C, top=TT)
    t_out = te(15, "salida") + 0.10
    medal("fragrantica/note_vanilla.jpg", "Fondo", "Vainilla", ts(15, "vainilla"), t_out, 0)
    medal("fragrantica/note_coffee.jpg", "Para mí", "Café", ts(15, "café"), t_out, 1, sound="pop_high")
    pros_cons(ts(17, "a la mitad") - 0.05, te(18, "café") + 0.2, ts(18, "a la otra") - 0.04,
              [("Les encanta", ts(17, "encantar"))], [("Mucho café", ts(18, "café"))], head_pro="Una mitad", head_con="La otra")
    gesture(ts(19, "divisivo") - 0.05, 1.08, hold=0.5, release=1.8, ax=C)
    cta_card(ts(21, "en los comentarios") - 0.06, 2.6, "Comenten", "¿Pulse<br>o <i>Blush</i>?")

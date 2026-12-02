# Proud of You Absolute (Fragrance World) — reseña a cámara, frasco ámbar. Tema: amber (subtítulos más abajo: el frasco va a la altura del pecho).
HFLIP = False
END_WORD = (33, "perfil")
EMPH = {"atractivos", "seductores", "dupe", "carisimo", "belleza", "locura", "lavanda", "citrico", "oscuro", "amaderado", "avainillado", "vainilla", "ron",
        "seductor", "masculino", "citas", "cercania", "duradero", "proyecta", "estela", "fraccion", "comentarios", "link", "perfil"}
HIDE = {0: "40 lucas en Argentina", 4: "Proud of You Absolute de Fragrance World", 29: "3 4 horitas"}
CAPTIONS = {
 0: "este~ es | uno de~ los | perfumes | más *atractivos* | y~ *seductores* | que~ existen | para hombre | y~ vale | [40 lucas en Argentina]",
 4: "y~ estoy | hablando de | [Proud of You Absolute de Fragrance World]",
 6: "trata de~ ser | un~ *dupe* | uno a~ uno | del~ perfume | que~ tengo | para acá | atrás",
 15: "es~ una~ *belleza* | una~ *locura* | total | aromático | con~ esa *lavanda* | que~ le~ da | el~ toque | *masculino*",
 19: "entonces | es~ bien *seductor* | bien *masculino* | atractivo | ideal para~ *citas* | ideal para | una~ salida | de~ *cercanía*",
 21: "bueno | porque esta | versión | no~ es | de~ lo~ más | *duradero* | ni~ de~ lo~ que~ más | *proyecta*",
 22: "ni~ se~ caracteriza | por~ dejar | mucha *estela* | o~ mucha | proyección",
 25: "obviamente vale | una~ *fracción* | de~ lo~ que~ vale | el~ original | entonces tampoco | le vamos | a~ poder pedir | que~ dure | 14 horas | y~ sea | un~ modo bestia | por~ 43 mil | pesos",
 26: "que~ creo que | es~ lo~ que~ está | en~ la~ tienda | oficial | de~ Fragrance | World | en~ Mercado | Libre",
}

def plan():
    global POP_SND
    POP_SND = -24.0
    C = 540; TT = 1232                      # centro y altura de títulos (debajo del frasco)
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(0, "40") - 0.05, 1.10, hold=0.8, release=1.6, ax=C)
    gesture(ts(9, "carísimo") - 0.05, 1.08, hold=0.5, release=1.8, ax=C)
    gesture(ts(15, "locura") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(17, "ron") - 0.05, 1.08, hold=0.5, release=1.8, ax=C)
    gesture(ts(29, "3") - 0.05, 1.10, hold=0.7, release=1.6, ax=C)
    zkey(ts(33, "y también"), 1.0, "cut"); zkey(DUR, 1.05, "inout")

    # ---- gancho: lo que promete y lo que cuesta
    hook_tag(ts(0, "y vale") - 0.10, "Árabe", '<span style="font-size:36px">¿Seductor?</span>')
    big_title(ts(0, "40"), min(te(0, "Argentina") + 0.05, next_cut(ts(0, "40")) - 0.19), '<span style="font-size:.52em">$40.000</span>', "En&nbsp;Argentina", cx=640, top=TT + 60)
    shot("owner/ml_listing.jpg", ts(0, "y vale") - 0.05, next_cut(ts(0, "40")) - 0.22)           # la publicación de Mercado Libre que mandó el dueño
    # ---- producto y marca
    t = ts(4, "Proud")
    lockup(t, ts(4, "Absolute"), ts(4, "de Fragrance"), next_cut(t) - 0.20, '<span style="font-size:.74em">PROUD OF YOU</span>', "Absolute", "Fragrance&nbsp;World", cx=C, top=TT)
    # ---- "el perfume que tengo para acá atrás": aparece detrás de él, donde señala
    behind("fragrantica/bottle_swy_absolutely.png", ts(6, "del perfume") + 0.05, te(6, "atrás") + 0.05, x=690, y=300, h=470)
    # ---- precios
    t = ts(9, "El original") - 0.05
    bars_card(t, te(10, "pico") + 0.10, "Precio", [("Original", "$300 mil", ts(9, "300") - 0.04, 100, False),
                                                  ("En oferta", "$200 mil", ts(10, "200") - 0.04, 70, False),
                                                  ("Proud of You", "$40 mil", ts(10, "200", 1) - 0.04, 14, True)])
    # ---- a qué huele: un medallón por cada nota que nombra
    medal("fragrantica/note_lavender.jpg", "Aromático", "Lavanda", ts(15, "lavanda"), te(15, "masculino") - 0.05, 0)
    t_ci, t_ma, t_va = ts(16, "cítrico"), ts(16, "amaderado"), ts(16, "avainillado")
    medal("fragrantica/note_lemon.jpg", "Salida", "Cítricos", t_ci, min(ts(16, "transformando"), next_cut(t_ci) - 0.2), 0)
    t_mix = ts(17, "mezclada") - 0.12
    medal("fragrantica/note_cedar.jpg", "Fondo", "Madera", t_ma, t_mix, 0, sound="pop_high")
    medal("fragrantica/note_vanilla.jpg", "Fondo", "Vainilla", t_va, t_mix, 1)
    medal("fragrantica/note_rum.jpg", "El toque", "Ron", ts(17, "ron"), ts(18, "con los otros"), 0, sound="pop_high")
    # ---- para cuándo: un clip detrás de él
    t = ts(19, "ideal")
    broll("stock/broll_toast.jpg", t, te(19, "cercanía") + 0.10, 9, 85, 675, 347, label="Ideal para citas")
    # ---- rendimiento, sin vueltas
    meter_card(ts(21, "porque") - 0.05, te(23, "cuenta") + 0.05, "Rendimiento",
               [("Duración", 2, ts(21, "duradero")), ("Proyección", 2, ts(21, "proyecta")), ("Estela", 2, ts(22, "estela"))], foot="De cercanía")
    # ---- precio y dónde
    t = ts(25, "por") - 0.05
    shot("owner/ml_listing.jpg", ts(26, "tienda") - 0.10, te(26, "Libre") + 0.05)
    store_card(t, te(26, "Libre") + 0.05, "Tienda oficial", "$43.000", [("Fragrance World", ts(26, "Fragrance")), ("Mercado Libre", ts(26, "Mercado"))], t_price=ts(25, "43") - 0.04)
    # ---- duración
    t3 = ts(29, "3")
    ring_card(ts(29, "y la duración") - 0.05, te(29, "¿ok?") + 0.05, "Duración", "3–4", "Y reaplicás", 4 / 12, t_fill=t3 - 0.04, unit="h")
    big_title(t3, min(ts(29, "te va") - 0.10, next_cut(t3) - 0.19), "3–4", "Horitas", unit="h", cx=700, top=TT, hit=(-27.0, -28.0))
    # ---- comentarios y link
    t = ts(25, "original") - 0.10
    behind("fragrantica/bottle_swy_absolutely.png", t, t + 1.25, x=690, y=300, h=470)
    cta_card(ts(32, "en los comentarios") - 0.06, 3.3, "Comenten", "¿Este<br>o el<br><i>original</i>?")
    check_list(ts(33, "en mis") - 0.05, DUR, "Dónde", [("Link en historias", ts(33, "historias")), ("Tienda oficial", ts(33, "tienda")), ("Fijado en el perfil", ts(33, "fijado"))])
    for e in SFX: e["k100"] -= 2.5      # la voz de esta toma es baja: efectos 2,5 dB más abajo

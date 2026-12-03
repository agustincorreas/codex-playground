# Skip Ciclos Cortos (colaboración) — a cámara en el lavadero, tres jabones (verde, azul, rosa). Tema: skip (subtítulos más abajo: la botella va a la altura del pecho).
HFLIP = False
END_WORD = (16, "todos")
PINK, BLUE = "#ff62ab", "#62adff"            # el verde azulado es el acento del tema; rosa y azul para las palabras dichas con esas botellas en la mano
EMPH = {"lore", "detergentes", "fragancias", "fragancia", "perfumistas", "limpieza", "jaboncito", "huele", "ozonico", "pepino", "serio",
        "unico", "colapinto", "supermercado", "tres", "favorito", "comentarios"}
EMPH_COLOR = {"jaboncito": BLUE, "unico": BLUE, "colapinto": BLUE, "ozonico": PINK, "huele": PINK, "serio": PINK, "favorito": PINK, "tres": BLUE}
HIDE = {1: "Skip Ciclos Cortos", 4: "perfume adentro"}
CAPTIONS = {
 0: "después | de~ todo | el~ *lore* | de~ los | *detergentes* | en~ Chile | me~ llamó Skip | y~ me~ dijo",
 1: "Agus | queremos | que~ vos seas | el~ que~ reseñe | las~ *fragancias* | [de los Skip Ciclos Cortos]",
 2: "y~ yo~ le~ digo | pero~ qué | el~ jabón | de~ lavar | la~ ropa | también tiene | *fragancia*",
 3: "sí~ obviamente | Skip | trabaja | con~ *perfumistas* | que~ crean | las~ *fragancias* | de~ sus jabones | de~ lavar | la~ ropa | y~ absolutamente | todos~ los | productos | de~ *limpieza* | que~ existen",
 4: "así~ que | aunque ustedes | no~ lo~ crean | este *jaboncito* | tiene | [perfume adentro]",
 5: "y~ ustedes | me~ preguntarán | a~ qué~ *huele* | el~ jabón | de~ lavar | la~ ropa | Skip | Ciclos Cortos",
 13: "ah~ y~ lo~ más | importante | de~ todo | es~ que~ no~ soy | el~ *único* | al~ que~ le | gustan | las~ *fragancias* | de~ Skip",
 14: "si~ se~ preguntaron | alguna vez | a~ qué~ *huele* | Franco | *Colapinto* | bueno | créanme | que~ *huele* | a~ Skip | Ciclos Cortos",
 15: "yo~ sé | que~ fuiste | al~ *supermercado* | y~ te~ compraste | alguno | de~ estos *tres* | así que",
 16: "dejame en los | *comentarios* | cuál~ es | tu~ *favorito* | o~ el~ que~ más | usaste | de~ todos",
}

def plan():
    global POP_SND
    POP_SND = -24.0
    C = 540; TT = 1236
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "fragancia") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(5, "huele") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(14, "créanme") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- gancho: el lore de Chile y el llamado de Skip
    t_ins = next_cut(ts(1, "Skip")) + 0.002 - 1.40            # el insert termina justo en el corte
    hook_tag(te(0, "Chile") + 0.30, "Skip", '<span style="display:block;font-size:44px;line-height:1.12;white-space:nowrap">¿A qué huele<br>el jabón?</span>')
    country_badge(ts(0, "detergentes") - 0.05, te(0, "Chile") + 0.30, "Chile", "stock/flag_cl.png", kicker="El lore", y=478)
    # ---- lavarropas: puerta, corte, perilla en Rápido 15' (0:15)
    insert_clip("owner/insert_lavarropas.mp4", t_ins, 1.40, cuts=(0.50,))
    lockup(ts(1, "Skip"), ts(1, "Ciclos"), ts(1, "Cortos"), next_cut(ts(1, "Skip")) - 0.20, "SKIP", '<span style="font-size:.8em;white-space:nowrap">Ciclos Cortos</span>', "Lavado&nbsp;de&nbsp;<b>15&nbsp;minutos</b>", cx=C, top=1300)
    # ---- sí, tiene perfume
    t = ts(3, "Skip") - 0.03
    brand_badge(t, ts(3, "las") - 0.12, "Skip")
    check_list(ts(3, "las") + 0.02, te(3, "existen") + 0.10, "Con perfume", [("Jabón de ropa", ts(3, "jabones")), ("Limpieza", ts(3, "productos"))])
    t = ts(4, "perfume")
    big_title(t, next_cut(t) - 0.20, '<span style="font-size:.62em">Perfume</span>', "adentro del jabón", cx=C, top=TT)
    # ---- el chiste de aquel video: ozónico y pepino
    t = ts(6, "ozónico")
    medal("fragrantica/note_ozonic.jpg", "¿Nota?", "Ozónico", t, next_cut(t) - 0.22, 0)
    t = ts(7, "pepino"); t2 = ts(7, "ozónico")
    medal("fragrantica/note_cucumber.jpg", "¿Nota?", "Pepino", t, next_cut(t) - 0.22, 0)
    medal("fragrantica/note_ozonic.jpg", "¿Nota?", "Ozónico", t2, next_cut(t) - 0.22, 1, sound="pop_high")
    # ---- Colapinto: la foto a pantalla completa mientras lo nombra
    insert_clip("owner/insert_colapinto.mp4", ts(14, "Franco") - 0.04, 1.40)
    # ---- cierre
    cta_card(ts(16, "en los comentarios") - 0.06, 3.2, "Comenten", "¿Cuál es<br>tu <i>favorito</i>?")
    for e in SFX: e["k100"] -= 2.5

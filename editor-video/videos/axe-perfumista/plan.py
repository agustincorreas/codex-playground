# Versión reel (1:40): la cata completa, con las entregas y aciertos de las asistentes y el top 3.
exec(open(f"{S}/videos/axe-perfumista/comun.py").read())
END_WORD = (77, "tres")
EMPH = {"ojos", "nariz", "olfato", "ciegas", "axe", "antifaz", "white", "vetiver", "cherry", "spritz", "blue", "lavender", "asistente", "nada", "adivinar", "fresco", "aromatico", "amaderado", "elegante",
        "vamos", "encanta", "frutal", "inconfundible", "dulce", "caramelo", "top", "clasico", "espectacular", "locura", "favorito"}
HIDE = {**VOCES, 37: "White Vetiver", 39: "¡Vamos!", 61: "Cherry Spritz", 68: "En el puesto número 3 vamos con Cherry Spritz", 71: "Puesto número 2 White Vetiver", 73: ["puesto número 1", "Blue Lavender"], 75: "Esa frescura de lavanda"}
CAPTIONS[1] += " | y~ por~ eso | yo siempre digo | que~ es~ muy | importante | testear | nuestro *olfato* | haciendo | *catas a ciegas* | oliendo | *sin mirar* | para~ que | lo~ único | que~ mande | ahí sea | nuestro *olfato*"
CAPTIONS.update({12: "las~ tres | fragancias | que~ vamos | a~ probar~ son | *White Vetiver* | *Cherry Spritz* | y~ *Blue~ Lavender* | que~ ya~ las | conozco | bastante bien | así~ que | vamos~ a~ ver | si~ mi~ *olfato* | está bien | *entrenado*",
 67: "miren | ahora~ que~ los~ olí | a~ los~ tres | y~ los~ tengo~ bien | diferenciados | en~ aroma | les~ voy~ a~ decir | mi~ *top 3*",
 69: "es un poco | demasiado | dulce | para~ mi~ gusto", 70: "es estilo | Baccarat | Rouge | que~ a | mucha gente | le~ encanta", 77: "los~ leo | para~ que | me cuenten | cuál~ es | su~ *favorito* | de~ los~ tres"})
CAPTIONS[55] = "este | me~ juego~ que~ es | [Blue Lavender Sí]"; CAPTIONS[51] = "a~ ver~ el~ segundo"
CAP_DY = {6: -375, 7: -375, 9: -375}
def plan():
    anchas()
    zkey(0.0, 1.06, ax=C); zkey(0.5, 1.0, "out", ax=C)
    hook_tag(te(1, "nariz") - 0.1, "Fragancias Finas AXE", "Cata a ciegas", cx=540, top=1010, size=136)
    gesture(ts(1, "ciegas") - 0.05, 1.07, hold=0.8, release=1.4, ax=C)
    kit(te(9, "usar"))
    gesture(ts(12, "olfato") - 0.05, 1.07, hold=0.5, release=0.6, ax=C)
    antifaz(); respuestas(si=72, y3=425)
    cata1()
    titulo(ts(37, "White"), ts(40, "Uno") - 0.25, "White Vetiver", WV)
    gesture(ts(39, "¡Vamos!") - 0.02, 1.07, hold=0.4, release=0.4, ax=C)
    frasco("axe/frasco_wv.png", ts(37, "White"), ts(40, "Uno") - 0.25)
    cata2()
    titulo(ts(55, "Blue"), ts(56, "Es") - 0.2, "Blue Lavender", BL)
    frasco("axe/frasco_bl.png", ts(55, "Blue"), ts(57, "Y") - 0.1)
    gesture(ts(59, "inconfundible") - 0.05, 1.07, hold=0.5, release=0.6, ax=C)
    medal("fragrantica/n183.jpg", "Nota", "Caramelo", ts(61, "caramelo"), te(61, "Spritz"), 0)
    titulo(ts(61, "Cherry"), ts(67, "Miren") - 0.25, "Cherry Spritz", CS)
    frasco("axe/frasco_cs.png", ts(61, "de"), next_cut(ts(62, "Sí.")) - 0.11)
    gesture(ts(67, "top") - 0.05, 1.06, hold=0.4, release=0.4, ax=C)
    titulo(ts(68, "puesto"), ts(69, "Es") - 0.2, "Cherry Spritz", num="3")
    titulo(ts(71, "Puesto"), ts(72, "Me") - 0.12, "White Vetiver", num="2")
    titulo(ts(73, "puesto"), te(73, "1") + 0.12, "Puesto n.º 1", size=120)
    luckra(ts(73, "Blue"), ts(75, "Esa") + 0.1, te(75, "lavanda") - 0.24)
    medalla_der("fragrantica/n1.jpg", "Nota", "Lavanda", ts(75, "lavanda") - 0.1, te(75, "uso") - 0.1)
    cta_card(ts(77, "cuenten"), 2.4, "Comenten", "¿Cuál es su<br><i>favorito</i>?")
    zkey(DUR, 1.0, "inout", ax=C)

# Versión historia (59,5 s): kit, café, antifaz, las tres pruebas con las entregas y respuestas de las asistentes, y la edición Luck Ra.
exec(open(f"{S}/videos/axe-perfumista/comun.py").read())
END_WORD = (75, "locura")
EMPH = {"ojos", "nariz", "axe", "antifaz", "fresco", "aromatico", "amaderado", "elegante", "encanta", "frutal", "inconfundible", "dulce", "caramelo", "espectacular", "locura"}
HIDE = {**VOCES, 47: "No,", 37: "White Vetiver", 39: "¡Vamos!", 61: "Cherry Spritz", 73: ["puesto número 1", "Blue Lavender"], 75: "Esa frescura de lavanda"}
CAPTIONS[55] = "me~ juego~ que~ es | [Blue Lavender Sí]"
CAP_DY = {6: -375, 7: -375, 9: -375}
def plan():
    anchas()
    zkey(0.0, 1.06, ax=C); zkey(0.5, 1.0, "out", ax=C)
    hook_tag(te(1, "nariz") - 0.1, "Fragancias Finas AXE", "Cata a ciegas", cx=540, top=1010, size=136)
    kit(te(9, "necesario")); antifaz(); cata1(); respuestas()
    titulo(ts(37, "White"), ts(42, "A") - 0.25, "White Vetiver", WV)
    gesture(ts(39, "¡Vamos!") - 0.02, 1.07, hold=0.4, release=0.4, ax=C)
    error2(); cata2()
    titulo(ts(55, "Blue"), ts(58, "A") - 0.25, "Blue Lavender", BL)
    gesture(ts(59, "inconfundible") - 0.05, 1.07, hold=0.5, release=0.6, ax=C)
    medal("fragrantica/n183.jpg", "Nota", "Caramelo", ts(61, "caramelo"), te(61, "Spritz"), 0)
    titulo(ts(61, "Cherry"), ts(73, "Pero") - 0.25, "Cherry Spritz", CS)
    titulo(ts(73, "puesto"), te(73, "1") + 0.12, "Puesto n.º 1", size=120)
    luckra(ts(73, "Blue"), ts(75, "Esa") + 0.1, te(75, "lavanda") - 0.24)
    medalla_der("fragrantica/n1.jpg", "Nota", "Lavanda", ts(75, "lavanda") - 0.1, te(75, "uso") - 0.1)
    zkey(DUR, 1.0, "inout", ax=C)

# Hada — historia del evento de lanzamiento. Tomas sueltas con la cámara trasera (sin espejar), sonido ambiente, sin tarjetas:
# solo el título del gancho y los subtítulos de las frases que se entienden. La lista de cortes sale de make_edl.py.
HFLIP = False
END_HOLD = 0.05          # termina con la última toma, sin congelar el cuadro
END_WORD = (6, "Hada")
EMPH = {"santi", "vino", "edita", "darks", "perfumeria"}
HIDE = {1: "boludo", 6: "Hada"}
CAPTIONS = {
 0: "*Santi* | ¿cómo~ lo~ estás | pasando?",
 1: "obvio | siempre | [boludo]",
 2: "tranquilo | con~ el~ *vino* | Pablo",
 3: "esto~ lo~ *edita*",
 4: "¿ustedes son | las~ *darks* | de~ la~ *perfumería?*",
 5: "¡obvio!",
 6: "[Hada]",
}

def plan():
    C = 540
    hook_tag(2.9, "El evento", "Hada", top=1240, size=190)      # abajo: no tapa las caras de la primera toma
    zkey(0.0, 1.06, ax=C); zkey(CUTS[0] - 0.0005, 1.0, "linear", ax=C); zkey(CUTS[0], 1.0, "cut")      # empuje suave de entrada
    gesture(ts(4, "darks") - 0.05, 1.08, until_cut=True, ax=C)
    zkey(CUTS[-1], 1.0, "cut"); zkey(DUR, 1.06, "inout", ax=C)                                           # cierre: se acerca apenas

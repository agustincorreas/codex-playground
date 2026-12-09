# Caganers en Madrid — video de viaje, simple: subtítulos, el nombre en grande y zooms suaves (pedido del dueño: "muy simple").
# Cuatro tomas reordenadas en un solo crudo (assemble.json): sorpresa (la tienda, Messi, Milei, Trump) -> el nombre ->
# la explicación de la chica de la tienda -> cierre con el nombre. Tema: default (neutro).
HFLIP = False                           # cámara trasera/selfie sin espejar: "FIFA WORLD CUP 2026" y "MESSI 10" se leen bien
END_WORD = (13, "caganer")
EMPH = {"curiosas", "sorete", "messi", "milei", "donald", "caganer", "suerte", "alegria", "buenaventura", "fertiliza", "augurio", "honor", "respeto"}
HIDE = {9: "caganer"}                   # el nombre lo muestra el título
CAPTIONS = {
 0: "una~ de~ las cosas | más *curiosas* | que~ me encontré | acá en *Madrid* | es esta | tienda | que vende | todos | muñequitos | así",
 2: "pero todos | [eh] | todos | lo tenés a | a *Messi* | a políticos",
 3: "Javier *Milei*",
 6: "*Donald* | también~ tiene | ~su estatuita",
 5: "bueno~ y este | personaje | tampoco | podía faltar",
 10: "bueno~ acá | la chica | de~ la tienda | me explicó | que~ es~ una | *tradición* | del siglo | XVIII | que~ representa | la buena | *suerte* | *alegría* | *buenaventura* | y~ que~ la | deposición | *fertiliza* | la tierra | para~ el~ año | siguiente",
 11: "todas | se~ hacen | a mano | y bueno | es~ señal | de~ buen *augurio* | y~ se~ suele | regalar",
 12: "no~ es~ que | represente | una falta | de *respeto* | ni~ mucho | menos",
 13: "y~ es~ un *honor* | que~ te~ hagan | un *caganer*",
}

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(1, "sorete") - 0.05, 1.08, hold=0.5, release=1.6, ax=C)
    gesture(ts(8, "nunca") - 0.05, 1.07, until_cut=True, ax=C)
    gesture(ts(10, "fertiliza") - 0.05, 1.07, hold=0.6, release=1.8, ax=C)
    gesture(ts(13, "honor") - 0.05, 1.08, hold=0.6, release=1.4, ax=C)
    # ---- el nombre, en grande, mientras lo dice leyendo el folleto
    t = ts(9, "caganer")
    big_title(t, min(te(9, "caganer") + 0.35, next_cut(t) - 0.19), '<span style="font-size:.62em">Caganer</span>', "Así&nbsp;se&nbsp;llaman", cx=C)

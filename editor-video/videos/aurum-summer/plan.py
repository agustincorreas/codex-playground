# Aurum Summer (Ajmal) — reseña a cámara al aire libre, al lado de una pileta (selfie: él ocupa la mitad izquierda del cuadro).
# Tema "aurum": acento dorado-naranja del frasco (la mitad naranja del degradé), vidrio verde petróleo oscuro.
# Las tarjetas van a la DERECHA (CARD_SIDE): a la izquierda está su cabeza casi todo el tiempo; a la derecha queda cielo libre.
HFLIP = False                       # el logo de los anteojos y el frasco se leen bien: no está espejado
END_WORD = (28, "perfumazo")
CARD_SIDE = "right"
CAP_CHARS = 11                      # subtítulos cortos y a la izquierda: el frasco está casi siempre a su derecha, a la altura del pecho
EMPH = {"intensos", "embotellado", "caracoles", "sorprendio", "proyeccion", "bomba", "metros", "verano", "fresca", "limpia",
        "nicho", "femenino", "desapercibido", "calor", "espectacular", "locura", "argentina", "probar", "comentarios", "perfumazo"}
HIDE = {23: "Miren lo que es ese frasco", 0: "Este es uno de los perfumes para verano más intensos que tengo en mi colección", 3: "las primeras dos horas", 5: "Aurum Summer de la marca Ajmal", 24: "45 grados a la sombra", 27: "este Aurum Summer"}
CAPTIONS = {   # written by hand only where the automatic grouping left a flash card or a card too wide for the free side
    1: "y~ además | que~ es | literalmente | *verano* | *embotellado* | porque | tiene | *caracoles* | adentro | del~ frasco",
    2: "creo~ que~ es~ uno | de~ los~ frascos | que~ más | me~ *sorprendió*",
    14: "creo~ que~ es | una~ de~ las | mejores | marcas~ árabes | que~ estuve | probando | en~ el~ último | tiempo | calidad~ *nicho*",
    15: "y~ uno~ de~ los | mejores | perfumes | tirando~ hacia | lo~ *femenino*",
    21: "pero~ es | un~ perfume | ideal | para~ esta | época | de~ *calor*",
    22: "porque | se~ siente | proyecta | pero~ tampoco | te~ agobia | ni~ te~ va | a~ cansar | ni~ te~ va | a~ hacer | sentir | *calor*",
    24: "este~ perfume | lo~ pude | *probar* | en~ el~ *calor* | de~ Dubái | que~ hace~ más~ de | [45 grados a la sombra] | es~ una~ *locura*",
    26: "ahora~ que | estamos | entrando | en~ el~ *verano* | en~ *Argentina* | creo~ que | lo~ tenés | que~ *probar*",
    28: "y~ me~ gustaría | que~ me~ dejen | en~ los~ *comentarios* | quiénes | ya~ lo~ conocen | o~ lo~ probaron | a~ este | *perfumazo*",
}
# subtítulos que se corren cuando el frasco cruza la línea (calculado midiendo el vidrio naranja/turquesa debajo de cada tarjeta)
# per-card caption place (from the bottle mask); None = card left out because the bottle fills the caption line
CAP_AT = {(1, 0): (-180, 0), (1, 1): (-180, 0), (1, 3): (-120, 0), (1, 4): None, (1, 5): (-180, 0), (1, 6): (-180, 0), (1, 7): (-120, 150), (1, 8): (-120, 150), (1, 9): (-120, 150), (2, 0): None, (2, 1): None, (2, 2): (-180, 0), (2, 3): None, (3, 0): None, (3, 1): None, (3, 2): (-60, 150), (4, 0): (0, 150), (4, 1): (0, 150), (4, 2): (0, 150), (4, 3): (0, 150), (5, 0): (-180, 150), (6, 0): None, (6, 1): (-60, 150), (6, 2): (-60, 150), (6, 3): None, (6, 4): (-60, 150), (6, 5): (-120, 0), (6, 6): (-120, 0), (6, 7): None, (7, 0): None, (7, 1): None, (7, 2): (-180, 150), (7, 3): (-120, 0), (7, 4): (-120, 0), (8, 0): None, (8, 1): (-120, 150), (8, 2): (-120, 150), (8, 3): (-120, 150), (8, 4): (-120, 150), (8, 5): (-120, 150), (8, 6): (-120, 150), (8, 7): (-120, 150), (9, 0): (-120, 150), (9, 1): (-120, 150), (9, 2): (-120, 150), (10, 0): (-120, 150), (10, 1): None, (10, 2): (-60, 0), (10, 3): (-60, 0), (11, 0): (-60, 0), (11, 1): (-60, 0), (11, 2): (-120, 150), (11, 3): (-120, 150), (11, 4): (-60, 150), (14, 0): (-60, 150), (14, 1): (-60, 150), (14, 2): (-60, 150), (14, 3): (-60, 150), (14, 4): (-60, 150), (14, 5): (-60, 150), (14, 6): (-60, 150), (14, 7): (-60, 150), (14, 8): (-60, 150), (15, 0): (-60, 150), (15, 1): (-60, 150), (15, 2): (-60, 150), (15, 3): (-60, 150), (15, 4): (-60, 0), (17, 0): (-60, 0), (17, 1): (-60, 0), (17, 2): (-60, 0), (17, 3): (-60, 0), (17, 4): (-60, 0), (17, 5): (-60, 0), (18, 0): (-60, 0), (18, 1): (-60, 0), (18, 2): (-60, 0), (18, 3): (-180, 0), (18, 4): (-180, 0), (19, 0): (-180, 0), (19, 7): None, (20, 0): (-120, 150), (23, 0): None, (23, 1): (-180, 0), (23, 2): None, (24, 0): (-60, 150), (24, 1): (-120, 0), (24, 2): (-120, 0), (24, 3): (-120, 0), (24, 4): (-120, 0), (24, 5): None, (24, 6): None, (26, 0): (-60, 150), (26, 1): (-60, 150), (26, 2): (-60, 150), (26, 3): (-60, 150), (26, 4): (-60, 150), (26, 5): (-60, 150), (26, 6): (-60, 150), (26, 7): (-60, 150), (27, 0): None, (27, 1): (0, 150), (28, 0): (0, 150), (28, 1): (0, 150), (28, 2): None, (28, 3): (-60, 150), (28, 4): (-60, 150), (28, 5): (-60, 150), (28, 6): (-60, 150), (28, 7): (-60, 150)}

def plan():
    C = 540
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)

    # ---- gancho
    hook_tag(te(0, "colección") + 0.20, "Para el verano", "¿El más<br><i>intenso</i>?", cx=410, top=1010, size=118)
    gesture(ts(0, "intensos") - 0.05, 1.08, hold=0.4, release=1.6, ax=C)

    # ---- verano embotellado: playa detrás de él; caracoles: zoom al frasco
    t = ts(1, "literalmente")
    photo_panel(t, te(1, "embotellado") + 0.15, "stock/beach_parasols.jpg", "Embotellado", kicker="Verano")
    gesture(ts(1, "caracoles") - 0.05, 1.08, hold=0.6, release=1.6, ax=760)

    # ---- proyección de las primeras horas
    t = ts(3, "las primeras")
    big_title(t, ts(4, "que te lo") - 0.30, "2", "Horas de bomba", unit="h", cx=330)
    gesture(ts(4, "bomba") - 0.05, 1.09, hold=0.5, release=1.6, ax=C)

    # ---- nombre y ficha técnica mientras lo describe
    t = ts(5, "Aurum")
    lockup(t, ts(5, "Summer"), ts(5, "marca"), ts(6, "Es un") - 0.10, "AURUM", "Summer", "Ajmal", cx=262, top=1180, scale=0.74)
    t = ts(6, "cremoso") + 0.10          # antes el frasco y la cabeza tapan el costado derecho; los acordes ya dichos se encienden al entrar
    spec_card(t, ts(7, "pera") - 0.25, "Ficha técnica",
              [("Marca", "Ajmal", t + 0.10), ("Hecho en", "Emiratos", t + 0.30), ("Tipo", "Eau de Parfum", t + 0.50), ("Frasco", "75 ml", t + 0.70)],
              chips=[("Frutal", t + 0.30), ("Floral", t + 0.50), ("Cremoso", t + 0.70), ("Dulce", ts(6, "dulce")),
                     ("Limpio", ts(6, "limpio")), ("Almizcle", ts(6, "almizclado"))], chips_title="Acordes")

    # ---- notas: un medallón por cada una que nombra
    t_out = ts(8, "un corazón") - 0.08
    medal("fragrantica/note_pear.jpg", "Salida", "Pera", ts(7, "pera"), t_out, 0)
    medal("fragrantica/note_redberries.jpg", "Salida", "Frutos rojos", ts(7, "frutos"), t_out, 1, sound="pop_high")
    medal("fragrantica/note_rose.jpg", "Corazón", "Rosa", ts(8, "rosas"), te(9, "limpia") + 0.30, 0)
    medal("fragrantica/note_vanilla.jpg", "Fondo", "Vainilla", ts(10, "apenas") - 0.05, ts(11, "Huele") - 0.10, 0)

    # ---- huele a verano: otra playa
    t = ts(11, "Huele")
    photo_panel(t, te(11, "verano", 1) + 0.10, "stock/beach_lagoon.jpg", "Huele a verano")

    # ---- la marca
    t = ts(14, "Creo") + 0.05
    check_list(t, te(15, "femenino") + 0.30, "Ajmal", [("Marca árabe", ts(14, "marcas")), ("Calidad nicho", ts(14, "calidad")), ("Tira a femenino", ts(15, "tirando"))])

    # ---- rendimiento
    t = ts(17, "La proyección") - 0.05
    scoreboard(t, te(19, "sintiendo") + 0.30, "Rendimiento", [("Proyección", "1,5–2 h", ts(17, "una hora") - 0.04, 34, False),
                                                              ("Duración", "5–6 h", ts(19, "5") - 0.04, 50, True)])

    # ---- para el calor
    t = ts(21, "ideal") - 0.05
    check_list(t, te(22, "calor") + 0.30, "Para el calor", [("Proyecta", ts(22, "proyecta")), ("No agobia", ts(22, "agobia")),
                                                              ("No cansa", ts(22, "cansar")), ("No da calor", ts(22, "hacer"))])

    # ---- Dubái: lo probó ahí (viaje) + 45 grados
    t = ts(24, "Dubái") - 0.05
    place_panel(t, te(24, "locura") + 0.10, "stock/dubai.jpg", "Dubái", "flags/ae.png", kicker="Lo probé en")
    t = ts(24, "45")
    big_title(t, ts(24, "es una") - 0.30, "45°", "A la sombra", cx=330)

    # ---- verano en Argentina
    t = ts(26, "verano") - 0.05
    place_panel(t, te(26, "Argentina") + 0.45, "stock/beach_argentina.jpg", "Argentina", "flags/ar.png", kicker="Verano")
    gesture(ts(27, "recomiendo") - 0.05, 1.07, hold=0.5, release=1.6, ax=C)

    # ---- nombre otra vez y comentarios
    t = ts(27, "este")
    lockup(t, ts(27, "Aurum") + 0.12, ts(27, "Summer"), ts(28, "Y me") - 0.30, "AURUM", "Summer", "Ajmal", cx=262, top=1180, scale=0.74)
    cta_card(ts(28, "ya") - 0.05, 3.0, "Comenten", "¿Ya lo<br><i>probaron</i>?")
    zkey(DUR, 1.04, "inout")
    for e in SFX:                       # voz fuerte al aire libre pero con picos: efectos 2,5 dB más abajo (y la ficha, 1,5 más)
        e["k100"] -= 2.5 + (1.5 if ts(6, "cremoso") < e["t"] < ts(6, "dulce") else 0.0)

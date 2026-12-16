# Tres perfumes de Mykonos para el calor: Untamed, Nautilus e Imperium. Edición completa (como Inferno, 15/12/2026): título del gancho,
# nombre de cada perfume con la marca legible, notas como medallones, listas, los otros perfumes que nombra pasando de fondo y música suave original.
HFLIP = False          # el crudo no está espejado: las cajas se leen bien
END_WORD = (27, "confiables")
EMPH = {"extremo", "nicho", "lujo", "espectacular", "unisex", "caro", "sofisticado", "intenso", "azul", "veraniego", "coco", "lima",
        "efervescente", "refrescar", "confiables"}
HIDE = {2: "Tres perfumes de la marca Mykonos que te recomiendo para usar en calor extremo.",
        3: "el más raro y el más nicho de todos, sobre todo por su",
        4: "Se llama Untamed y va por la onda",                      # la caja llena el cuadro: sin texto encima
        6: "cinco estrellas, es una cosa espectacular.",
        14: "El segundo se llama Nautilus.", 15: "Y este es un perfume",
        20: "Y por último, Imperium.", 21: "Esto es una bomba de coco,"}
CAP_DY = {k: 200 for k in range(28)}   # sostiene frascos a la altura del pecho: subtítulos debajo
CAP_DY[4] = -260                        # «…Bal d'Afrique Absolu…»: la caja de Untamed queda abajo a la izquierda
CAPTIONS = {   # escritas a mano: sin palabras sueltas de una fracción de segundo
 4: "[se llama Untamed y va por la onda] | de~ lo~ que~ es~ Bal | d'afrique Absolu | un~ perfume | *nicho* | de~ Byredo | carísimo",
 9: "pero huele | a~ *caro* | huele a~ *sofisticado* | sutil | sin invadir | pero se siente | bastante | *intenso* | aunque | una~ proyección | cercana",
 16: "esto te puede | recordar | a~ lo~ que~ es~ Blue | Talisman",
 24: "déjame | en~ los~ comentarios | cuál de~ los~ tres | es~ el~ que~ más~ va | con~ tu~ onda | o~ el~ que~ probaste | o~ te~ gustaría | probar",
 26: "y~ dónde | conseguirlos | que~ es~ lo~ que~ ustedes | más~ me~ preguntan",
}
AUDIO = {"music": {"file": f"{S}/build/music.wav", "under_db": 18.0, "duck_db": 3.0, "fade_in": 1.0, "fade_out": 1.2}}

def after_cut(t):
    """t, or just after the next cut when it comes within 0.6 s (a card never crosses a cut)."""
    nc = next_cut(t)
    return nc + 0.05 if nc - t < 0.6 else t

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    hook_tag(sent_span(2)[1] + 0.10, "Mykonos", "Para el<br><i>calor extremo</i>", top=760, size=116)   # título del gancho = portada
    def perfume(t, t_out, main, cx=540, top=1040, scale=0.85):
        lockup(t, t + 0.18, t + 0.32, min(t_out, next_cut(t) - 0.2), main, "", "Mykonos", cx=cx, top=top, scale=scale)
        gesture(t - 0.05, 1.05, ax=C)
    # ---- 1. Untamed
    t = ts(3, "el más raro")                       # la caja tapa la izquierda: el número va a la derecha
    big_title(t, min(te(3, "todos") + 0.25, next_cut(t) - 0.2), "1", "El más nicho", cx=830)
    t = te(4, "Untamed") - 0.05; perfume(t, ts(4, "de lo que") - 0.32, "UNTAMED", cx=815, top=1000, scale=0.6)   # a la derecha de la caja
    flyby("fragrantica/bottle_balabsolu.png", ts(4, "Bal") - 0.10)
    t = ts(6, "cinco") - 0.05
    big_title(t, min(sent_span(6)[1] + 0.05, next_cut(t) - 0.2), "5", "Estrellas", cx=660)
    note_seq([("fragrantica/note_musk.jpg", "Almizcle", ts(7, "almizcle")), ("fragrantica/note_floral.jpg", "Floral", ts(7, "floral")),
              ("fragrantica/note_citrus.jpg", "Cítrico", ts(7, "cítrico"))], sent_span(7)[1] + 0.30)
    t = after_cut(ts(9, "caro") - 0.6)           # corte de pausa justo antes de «caro»: la lista entra después
    check_list(t, min(sent_span(9)[1] + 0.30, next_cut(t) - 0.20), "Untamed", [("Unisex", t + 0.04), ("Huele a caro", ts(9, "caro")),
                                                                              ("Sofisticado", ts(9, "sofisticado")), ("Proyección cercana", ts(9, "proyección"))])
    # ---- 2. Nautilus
    t = ts(15, "Y") - 0.10; perfume(t, ts(15, "azul") - 0.32, "NAUTILUS", cx=330, top=1250, scale=0.65)   # entra cuando baja la caja
    t = ts(15, "azul") - 0.30
    check_list(t, min(sent_span(15)[1] + 0.40, next_cut(t) - 0.20), "Nautilus", [("Azul", ts(15, "azul")), ("Frutal", ts(15, "frutal")),
                                                                                ("Veraniego", ts(15, "veraniego"))])
    flyby("fragrantica/bottle_bluetalisman.png", ts(16, "Blue") - 0.10, rtl=True)
    t = after_cut(ts(17, "fresco") - 0.6)
    check_list(t, min(sent_span(17)[1] + 0.30, next_cut(t) - 0.20), "Cómo es", [("Frutal", t + 0.20), ("Dulce", t + 0.40),
                                                                               ("Fresco", ts(17, "fresco")), ("Cítrico", ts(17, "cítrico")), ("Floral", ts(17, "floral"))])
    gesture(ts(18, "Espectacular") - 0.05, 1.08, hold=0.5, release=1.5)
    t = after_cut(ts(19, "uso") - 0.30)
    check_list(t, min(sent_span(19)[1] + 0.40, next_cut(t) - 0.20), "Ideal para", [("Uso diario", ts(19, "uso")), ("Calor", ts(19, "calor"))])
    # ---- 3. Imperium
    t = ts(21, "Esto") + 0.10; perfume(t, ts(21, "playa") - 0.32, "IMPERIUM", cx=800, top=1000, scale=0.6)   # entra cuando baja la caja
    note_seq([("fragrantica/note_coconut.jpg", "Coco", ts(21, "coco")), ("fragrantica/note_beach.jpg", "Playa", ts(21, "playa")),
              ("fragrantica/note_sea.jpg", "Agua", ts(21, "agua")), ("fragrantica/note_citrus.jpg", "Cítricos", ts(21, "cítricos"))], ts(21, "fresco") - 0.15)
    t = ts(21, "fresco") - 0.10
    check_list(t, min(sent_span(21)[1] + 0.30, next_cut(t) - 0.20), "Imperium", [("Fresco", ts(21, "fresco")), ("Limpio", ts(21, "limpio")),
                                                                                ("Lujoso", ts(21, "lujoso")), ("Caro", ts(21, "caro"))])
    flyby("fragrantica/bottle_vir.png", ts(22, "Virgin") - 0.10)
    note_seq([("fragrantica/note_lime.jpg", "Lima", ts(22, "lima"))], te(22, "efervescente") + 0.30)
    t = ts(23, "playa") - 0.30
    check_list(t, min(te(23, "diversión") + 0.6, next_cut(t) - 0.20), "Te remite a", [("Playa", ts(23, "playa")), ("Verano", ts(23, "verano")),
                                                                                      ("Vacaciones", ts(23, "vacaciones")), ("Diversión", ts(23, "diversión"))])
    gesture(ts(23, "extremo") - 0.05, 1.08, hold=0.5, release=1.5)
    cta_card(ts(24, "Déjame") - 0.06, 3.4, "Comenten", "¿Cuál va con<br><i>tu onda</i>?")
    cta_card(ts(27, "que comenten") - 0.06, 3.4, "Comenten", "¿Dónde se<br><i>consigue</i>?")
    zkey(DUR, 1.03, "inout")
    for e in SFX: e["k100"] -= 5.5 if 29.0 < e["t"] < 29.4 else 4.0   # la voz de este crudo es suave: efectos al menos 7 dB debajo (qa_auto)

# Los dos mejores Rayhaan para el verano: Aquatica y Jungle Vibe (se consiguen en Uruguay en Conecta Fragrance Club). Pedido del dueño
# (15/12/2026): lo más simple posible: subtítulos, nombre de cada perfume con la marca legible y una música suave original.
HFLIP = True
END_WORD = (22, "detalles")
EMPH = {"verano", "buenos", "precios", "favorito", "espectacular", "locura", "unisex", "elegante", "magistral", "higo", "sandalo",
        "formales", "joyas", "uruguay"}
HIDE = {0: "Estos son los dos mejores perfumes de Rayhaan que yo te puedo recomendar para usar este verano.", 2: "Rayhaan Aquatica", 12: "Jungle Vibe"}
CAP_DY = {k: 125 for k in range(23)}
CAPTIONS = {
 0: "[estos son los dos mejores perfumes de Rayhaan que yo te puedo recomendar para usar este verano]",
 1: "Rayhaan~ es | una~ de~ las~ marcas | árabes | de~ las~ que~ más | se~ está~ hablando | últimamente | que~ más | la~ está | rompiendo | y~ que~ la~ gente | más~ la~ busca | porque~ de~ verdad | que~ son~ *buenos* | y~ se~ consiguen | a~ *buenos* | *precios*",
 4: "tiene~ una | combinación | de~ lima | fresca | con~ coco | licor | y~ una~ parte | como~ dulce | playera",
 6: "para~ que | entiendas | a~ qué~ huele | este~ perfume | esto~ es~ como | estar~ tomándote | una~ piña~ colada | en~ la~ playa | con~ una~ camisa | blanca | *espectacular* | lujo | hotel~ 5 | estrellas | all~ inclusive | Caribe | a~ todo~ eso | me~ remite | este~ perfume",
 8: "es~ versátil | pero~ yo | lo~ inclino | más~ hacia | lo~ informal | lo~ playero | día~ a~ día | *verano*",
 10: "obviamente | que~ lo~ eligen | más~ los~ hombres | que~ las~ mujeres | pero~ es | totalmente | *unisex*",
}
AUDIO = {"music": {"file": f"{S}/build/music.wav", "under_db": 18.0, "duck_db": 3.0, "fade_in": 1.0, "fade_out": 1.2}}

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    hook_tag(ts(1, "Rayhaan") - 0.22, "Rayhaan", "2 perfumes<br><i>para verano</i>")   # título del gancho = portada
    def perfume(sent, first, last, main, script, brand, cx=712, top=1000, scale=0.85):
        t = ts(sent, first)
        t_out = min(max(te(sent, last) + 0.6, t + 1.8), next_cut(t) - 0.20)
        lockup(t, t + 0.18, t + 0.32, t_out, main, script, brand, cx=cx, top=top, scale=scale)
        gesture(t - 0.05, 1.05, ax=C)
    perfume(2, "Rayhaan", "Aquatica", "AQUATICA", "", "Rayhaan", cx=770, top=1040, scale=0.75)
    perfume(12, "Jungle", "Vibe", "JUNGLE", "Vibe", "Rayhaan", cx=740)
    note_seq([("fragrantica/note_lime.jpg", "Lima", ts(4, "lima")), ("fragrantica/note_coconut.jpg", "Coco", ts(4, "coco")), ("fragrantica/note_cognac.jpg", "Licor", ts(4, "licor"))], sent_span(4)[1] + 0.30)
    note_seq([("fragrantica/note_green.jpg", "Verde", ts(16, "verdoso")), ("fragrantica/note_fig.jpg", "Higo", ts(16, "higo")), ("fragrantica/note_sandalwood.jpg", "Sándalo", ts(16, "sándalo"))], sent_span(16)[1] + 0.30)
    # ---- datos (edición completa)
    t = next_cut(ts(1, "árabes") - 0.30) + 0.05   # entra después del corte que hay en medio de la frase
    check_list(t, min(sent_span(1)[1] + 0.30, next_cut(t) - 0.20), "Rayhaan", [("Marca árabe", max(ts(1, "árabes"), t + 0.20)), ("La está rompiendo", ts(1, "rompiendo")),
                                                                              ("Buenos precios", ts(1, "precios"))])
    gesture(ts(3, "favorito") - 0.05, 1.08, hold=0.5, release=1.5)
    t = next_cut(ts(6, "piña colada")) + 0.05     # entra después del corte que hay en medio de la frase
    check_list(t, min(sent_span(6)[1] + 0.30, next_cut(t) - 0.20), "Me remite a", [("Piña colada", t + 0.20), ("La playa", t + 0.40),
                                                                                  ("Hotel 5 estrellas", ts(6, "hotel")), ("Caribe", ts(6, "Caribe"))])
    gesture(ts(7, "locura") - 0.05, 1.09, hold=0.5, release=1.5)
    t = ts(8, "informal") - 0.30
    check_list(t, min(sent_span(8)[1] + 0.30, next_cut(t) - 0.20), "Para usar", [("Informal", ts(8, "informal")), ("Playero", ts(8, "playero")),
                                                                                ("Día a día", ts(8, "día a día")), ("Verano", ts(8, "verano"))])
    t = ts(10, "hombres") - 0.30
    check_list(t, min(sent_span(11)[1] + 0.30, next_cut(t) - 0.20), "¿Para quién?", [("Más hombres", ts(10, "hombres")), ("Totalmente unisex", ts(10, "unisex"))])
    t = ts(13, "fresco") - 0.30
    check_list(t, min(sent_span(14)[1] + 0.30, next_cut(t) - 0.20), "Jungle Vibe", [("Fresco", ts(13, "fresco")), ("Veraniego", ts(13, "veraniego")),
                                                                                   ("Más elegante", ts(13, "elegante")), ("Noches de verano", ts(14, "noches"))])
    gesture(ts(20, "joyas") - 0.05, 1.09, hold=0.5, release=1.5)
    t = ts(20, "duración") - 0.05
    ring_card(t, min(sent_span(20)[1] + 0.30, next_cut(t) - 0.20), "Duración", "+6", "Los dos", 0.55, t_fill=ts(20, "6"), unit="h")
    t = ts(21, "Uruguay") - 0.20
    check_list(t, min(sent_span(21)[1] + 0.40, next_cut(t) - 0.20), "Dónde", [("Uruguay", ts(21, "Uruguay")), ("Conecta Fragrance Club", ts(21, "Conecta"))])
    zkey(DUR, 1.03, "inout")

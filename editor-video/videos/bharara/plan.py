# Green Phantom (Bharara) + los tres Rey de Reyes que recomienda. Tema "lowleft": los frascos apoyados quedan abajo a la derecha,
# así que subtítulos y títulos van abajo a la izquierda; desde "dónde se consiguen" hay cuatro frascos al frente y los subtítulos suben.
HFLIP = False
END_WORD = (18, "marca")
EMPH = {"mejor", "2026", "floral", "amaderado", "unisex", "masculino", "rosas", "intensa", "tres", "frio", "elegante", "personalidad", "calor", "informal", "jugueton",
        "elegancia", "sofisticacion", "versatiles", "favorito", "originales", "argentina", "internacional", "confianza", "comentarios", "cuatro"}
HIDE = {0: "Green Phantom", 6: "Rey de Reyes naranja", 8: "Rey de Reyes amarillo", 14: "Mercado Libre"}
CAP_DY = {13: -350, 14: -350, 15: -350, 18: -350}
CX_ = 400
RX, RTOP = 770, 800      # títulos sobre la remera, a la derecha: el frasco en mano queda a la izquierda (el verde va al revés: título abajo a la izquierda)

def plan():
    _plan()
    for e in SFX:                                   # pop que cae sobre voz suave: baja para dejar más de 7 dB de margen
        if e["name"].startswith("pop") and abs(e["t"] - 14.382) < 0.06: e["k100"] = e["k100"] - 1.5

def _plan():
    zkey(0.0, 1.06, ax=540); zkey(0.5, 1.0, "out", ax=540)
    t = ts(0, "Green")
    big_title(t, te(0, "Bharara") + 0.35, '<span style="font-size:.29em;white-space:nowrap">Green Phantom</span>', "Bharara", cx=RX, top=RTOP)
    gesture(ts(0, "mejor") - 0.05, 1.07, hold=0.9, release=1.6, ax=540)
    medal("fragrantica/note_rose.jpg", "Nota", "Rosa", ts(2, "rosas") - 0.05, te(2, "intensa") + 0.5, 0)
    # los tres Rey de Reyes
    for sent, color, tag in ((6, "naranja", "Naranja · frío"), (8, "amarillo", "Amarillo · calor")):
        t = ts(sent, "Rey")
        big_title(t, te(sent, color) + 0.45, '<span style="font-size:.30em;white-space:nowrap">Rey de Reyes</span>', tag, cx=RX, top=RTOP, hit=(-27.5, -29.0))
    t = ts(11, "Rey")
    big_title(t, te(11, "verde") + 0.40, '<span style="font-size:.36em;white-space:nowrap">Rey de Reyes</span>', "Verde · el más versátil", cx=CX_, top=1222, hit=(-27.5, -29.0))
    # dónde se consigue
    t = ts(14, "Mercado")
    store_card(t - 0.05, ts(14, "Estados") - 0.20, "Dónde", "Mercado Libre", [("Tienda internacional", t + 0.3)], t_price=t)
    country_badge(ts(14, "Estados") - 0.05, te(14, "marca", 1) + 0.40, "Estados Unidos", "stock/flag_us.png", kicker="Envío desde")
    cta_card(ts(18, "en los comentarios") - 0.06, 3.8, "Comenten", "¿Cuál es tu<br><i>favorito</i>?")
    zkey(ts(18, "Déjenme"), 1.0, "cut"); zkey(DUR, 1.04, "inout")

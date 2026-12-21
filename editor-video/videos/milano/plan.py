# Game of Spades 2026 (Jo Milano Paris): los 8 perfumes del estuche, uno por uno. Tema "low" (el frasco va a la altura del pecho).
# Cada perfume entra con su número y su nombre; las materias primas / familias que nombra entran como recortes PNG sueltos (insert()).
HFLIP = False
END_WORD = (31, "probar")
EMPH = {"floral", "limpio", "calido", "sofisticado", "elegante", "citrico", "frutal", "amaderados", "espectacular", "encanta", "amaderado", "masculino", "clasico",
        "favoritos", "cremoso", "caramelo", "barbaridad", "rosas", "bomba", "intenso", "concentrado", "avainillado", "especiado", "unisex", "duradero",
        "dulce", "acaramelado", "praline", "coco", "postre", "torta", "gourmand", "comentarios", "ocho", "2026", "todos", "duracion"}
# nombres tapados por un título (el del perfume) o que no pude confirmar cómo se escriben (referencias a otros perfumes)
CAP_DY = {1: -390, 31: -360}      # el estuche abierto ocupa la parte de abajo: los subtítulos suben al pecho
HIDE = {1: "Jo Milano", 2: "Terracotta Beige", 3: "Terracotta Rust", 11: "Face Card", 15: "Valero", 18: ["Payout", "White Rush"], 19: "Green Sapphire",
        23: "Full House", 25: "Deuce", 26: "Double Down", 29: "Sugar Blast"}

def perf(n, name, sent, phrase, hold=1.9, top=1222, size=.36):
    t = ts(sent, phrase)
    t_out = min(max(te(sent, phrase) + 0.5, t + hold), next_cut(t + 0.6) - 0.05)
    big_title(t, t_out, f'<span style="font-size:{size}em;white-space:nowrap">{name}</span>', f"{n} de 8", top=top, hit=(-27.5, -29.0))

CAPTIONS = {14: "es | *cítrico* | *amaderado* | *masculino* | *clásico*"}     # hay un corte entre "es" y "cítrico": tarjetas separadas

def plan():
    _plan()
    for e in SFX:                                   # pops que caen sobre voz suave: bajan hasta dejar más de 7 dB de margen
        for t0, cut in ((26.963, 5.0), (113.324, 1.5)):
            if e["name"].startswith("pop") and abs(e["t"] - t0) < 0.06: e["k100"] = e["k100"] - cut

INS = dict(cx=770, cy=1130, w=240)     # recortes PNG sueltos, chicos, en el medio (nunca a pantalla completa)

def _plan():
    C = 540
    zkey(0.0, 1.0); zkey(1.1, 1.06, "cut", ax=C); zkey(1.6, 1.0, "out", ax=C)
    logo_title(ts(1, "Jo") - 0.03, te(1, "Milano") + 0.55, "stock/logo_jomilano.png", top=1150, w=760)
    perf(1, "Terracotta Beige", 2, "Terracotta Beige")
    perf(2, "Terracotta Rust", 3, "Terracotta Rust")
    insert(["png/limon.png", "png/bergamota.png"], ts(5, "cítrico"), te(5, "frutal") + 0.15, **INS)
    perf(3, "Face Card", 11, "Face Card")
    insert(["png/limon.png", "png/bergamota.png"], ts(14, "cítrico"), te(14, "amaderado") + 0.1, **INS)
    gesture(ts(12, "espectacular") - 0.05, 1.07, hold=0.7, release=1.5, ax=C)
    perf(4, "Payout", 18, "Payout")
    insert("png/caramelo.png", ts(18, "caramelo") - 0.05, te(18, "dulce") + 0.15, **INS)
    perf(5, "Green Sapphire", 19, "Green Sapphire")
    insert("png/rosa.png", ts(19, "rosas") - 0.05, te(19, "rosas") + 0.45, **INS)
    perf(6, "Full House", 23, "Full House")
    gesture(ts(24, "más intenso") - 0.05, 1.07, hold=0.9, release=1.8, ax=C)
    perf(7, "Deuce", 25, "Deuce")
    insert("png/vainilla.png", ts(25, "avainillado"), te(25, "especiado") + 0.15, **INS)
    perf(8, "Double Down", 26, "Double Down")
    insert("png/coco.png", ts(27, "con coco"), te(27, "coco") + 0.5, **INS)
    insert("png/torta.png", ts(29, "postre") - 0.1, te(29, "torta") + 0.2, **INS)
    cta_card(ts(31, "en los comentarios") - 0.06, 3.6, "Comenten", "¿Cuáles<br><i>probaste</i>?")
    zkey(ts(31, "Déjenme"), 1.0, "cut"); zkey(DUR, 1.04, "inout")

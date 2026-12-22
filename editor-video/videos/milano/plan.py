# Game of Spades 2026 (Jo Milano Paris): los 8 perfumes del estuche, uno por uno. Tema "low" (el frasco va a la altura del pecho).
# Cada perfume entra con su número y su nombre; las materias primas / familias que nombra van como medallón (medal) y los perfumes de inspiración pasan por detrás (flyby): estilo clásico del editor.
HFLIP = False
END_WORD = (31, "probar")
EMPH = {"floral", "limpio", "calido", "sofisticado", "elegante", "citrico", "frutal", "amaderados", "espectacular", "encanta", "amaderado", "masculino", "clasico",
        "favoritos", "cremoso", "caramelo", "barbaridad", "rosas", "bomba", "intenso", "concentrado", "avainillado", "especiado", "unisex", "duradero",
        "dulce", "acaramelado", "praline", "coco", "postre", "torta", "gourmand", "comentarios", "ocho", "2026", "todos", "duracion"}
# nombres tapados por un título (el del perfume) o que no pude confirmar cómo se escriben (referencias a otros perfumes)
CAP_DY = {1: -390, 31: -360}      # el estuche abierto ocupa la parte de abajo: los subtítulos suben al pecho
HIDE = {1: "Jo Milano", 2: "Terracotta Beige", 3: "Terracotta Rust", 11: "Face Card", 18: "Payout", 19: "Green Sapphire",
        23: "Full House", 25: "Deuce", 26: "Double Down"}

def perf(n, name, sent, phrase, hold=1.9, top=1222, size=.36):
    t = ts(sent, phrase)
    t_out = min(max(te(sent, phrase) + 0.5, t + hold), next_cut(t + 0.6) - 0.05)
    big_title(t, t_out, f'<span style="font-size:{size}em;white-space:nowrap">{name}</span>', f"{n} de 8", top=top, hit=(-27.5, -29.0))

CAPTIONS = {24: "vendría a~ ser | un~ Imagination | o~ un | Full House | 2.0 | más *intenso* | más *concentrado* | más recargado | más cálido | y~ un~ poquito | más *dulce*",   # corte entre "House" y "2.0"
            14: "es | *cítrico* | *amaderado* | *masculino* | *clásico*"}     # hay un corte entre "es" y "cítrico": tarjetas separadas

def plan():
    _plan()
    for e in SFX:                                   # pops que caen sobre voz suave: bajan hasta dejar más de 7 dB de margen
        for t0, cut in ():
            if e["name"].startswith("pop") and abs(e["t"] - t0) < 0.06: e["k100"] = e["k100"] - cut

def note(img, kick, name, sent, phrase, t_out, slot=0, sound="pop_soft", nth=0):
    t = ts(sent, phrase, nth)
    c = next_cut(t + 0.3) - 0.06                       # si hay un corte enseguida, sale con el corte (salvo que quede menos de 0,6 s)
    medal(f"fragrantica/note_{img}.jpg", kick, name, t, min(t_out, c) if c - t >= 0.6 else t_out, slot, sound=sound)

def ref(img, sent, phrase, rtl=False):      # perfume de inspiración: el frasco pasa rápido por detrás
    flyby(f"extra/bottle_{img}.png", ts(sent, phrase) - 0.05, rtl=rtl, dur=1.2)

def _plan():
    C = 540
    zkey(0.0, 1.0); zkey(0.4, 1.06, "cut", ax=C); zkey(0.9, 1.0, "out", ax=C)
    logo_title(ts(1, "Jo") - 0.03, te(1, "Milano") + 0.55, "stock/logo_jomilano.png", top=1150, w=760)
    perf(1, "Terracotta Beige", 2, "Terracotta Beige")
    ref("mojave", 2, "Mojave")
    perf(2, "Terracotta Rust", 3, "Terracotta Rust")
    ref("bal", 5, "Bal", rtl=True)
    note("citrus", "Acorde", "Cítricos", 5, "cítrico", ts(5, "amaderados") - 0.14)
    note("cedar", "Acorde", "Maderas", 5, "amaderados", te(5, "amaderados") + 0.7, sound="pop_high")
    perf(3, "Face Card", 11, "Face Card")
    note("citrus", "Acorde", "Cítricos", 14, "cítrico", te(14, "masculino") + 0.2)
    note("cedar", "Acorde", "Maderas", 14, "amaderado", te(14, "masculino") + 0.2, slot=1, sound="pop_high")
    ref("valero", 15, "Valero")
    gesture(ts(12, "espectacular") - 0.05, 1.07, hold=0.7, release=1.5, ax=C)
    perf(4, "Payout", 18, "Payout")
    ref("wildrush", 18, "Wild", rtl=True)
    note("cedar", "Acorde", "Maderas", 18, "amaderado", ts(18, "caramelo") - 0.14)
    note("caramel", "Nota", "Caramelo", 18, "caramelo", te(18, "dulce") + 0.5, sound="pop_high")
    perf(5, "Green Sapphire", 19, "Green Sapphire")
    ref("vetiver", 19, "Wild")
    note("citrus", "Acorde", "Cítricos", 19, "cítrica", ts(19, "rosas") - 0.14)
    note("rose", "Nota", "Rosa", 19, "rosas", te(19, "rosas") + 0.9, sound="pop_high")
    perf(6, "Full House", 23, "Full House")
    ref("imagination", 24, "Imagination", rtl=True)
    gesture(ts(24, "más intenso") - 0.05, 1.07, hold=0.9, release=1.8, ax=C)
    perf(7, "Deuce", 25, "Deuce")
    ref("eragon", 25, "Eragon")
    note("vanilla", "Nota", "Vainilla", 25, "avainillado", te(25, "especiado") + 0.5)
    perf(8, "Double Down", 26, "Double Down")
    note("praline", "Nota", "Praliné", 27, "praliné", te(27, "coco") + 0.7)
    note("coconut", "Nota", "Coco", 27, "coco", te(27, "coco") + 0.7, slot=1, sound="pop_high")
    ref("sugar", 29, "Sugar", rtl=True)
    ref("nebras", 29, "Nebras")
    cta_card(ts(31, "en los comentarios") - 0.06, 3.6, "Comenten", "¿Cuáles<br><i>probaste</i>?")
    zkey(ts(31, "Déjenme"), 1.0, "cut"); zkey(DUR, 1.04, "inout")

# Momento Liquid Gold (Riiffs) x Conecta Fragrance Club, versión tradicional (reseña). Tema "lowright": el frasco va en la mano izquierda
# del cuadro casi todo el video, así que subtítulos y títulos van a la derecha, sobre la remera.
HFLIP = True
END_WORD = (23, "él")
EMPH = {"perfumazo", "potente", "intenso", "extractos", "original", "adn", "frutal", "citrica", "vibrante", "radiante", "dulce", "acaramelado", "praline",
        "tonka", "ambar", "intensa", "proyecta", "estela", "horas", "comentarios", "rosas", "atractiva", "unisex", "floral", "espectacular", "uruguay", "comenten"}
HIDE = {0: "Este es uno de los perfumes más intensos que probé en todo el 2026.", 1: "Momento Liquid Gold de Riiffs", 7: "30 40% de la vibra del Momento original",
        21: "Conecta Fragrance Club", 22: "Les dejo todos los detalles de cómo conseguirlo en la descripción de este video"}
CX_ = 715
CAPTIONS = {16: "tiene~ una | parte *floral* | de *rosas* | que~ a~ mí~ me | parece | increíblemente | *atractiva*"}
CAP_DY = {(2, c): 130 for c in ("O sea", "o sea", "que viene", "a ser como")}      # debajo del título con la marca
CAP_DX = {(6, "aromáticamente"): 27, (6, "totalmente"): 60, (6, "totalmente para"): 27, (16, "increíblemente"): 25}

def plan():
    B = 380                                       # ancla de los zooms entre el frasco y la cara: no recorta el frasco
    zkey(0.0, 1.06, ax=B); zkey(0.5, 1.0, "out", ax=B)
    hook_tag(te(0, "2026") - 0.10, "que probé en 2026", "Uno de los<br>más intensos", cx=765, top=1235, size=92)
    t = ts(1, "Momento")
    lockup(t, ts(1, "Liquid"), ts(1, "Riiffs"), ts(2, "una nueva") - 0.25, "MOMENTO", "Liquid Gold", None, cx=755, top=1045, scale=0.74, brand="RIIFFS")
    flyby("extra/bottle_momento.png", ts(2, "Momento") - 0.10, dur=1.5)                 # el Momento original pasa por detrás cuando lo nombra
    t = ts(4, "potente")
    check_list(ts(4, "común") - 0.05, te(5, "perfume") + 0.10, "En común", [("Potente", t), ("Intenso", ts(4, "intenso")), ("Extracto", ts(5, "extractos"))])
    gesture(ts(6, "totalmente") - 0.05, 1.07, hold=0.6, release=1.4, ax=B)
    t = ts(7, "30")
    big_title(t, te(7, "original") + 0.02, '<span style="font-size:.42em;white-space:nowrap">30–40%</span>', "de la vibra del original", cx=CX_, top=1275)
    gesture(ts(10, "original") - 0.05, 1.07, hold=0.8, release=1.6, ax=B)
    medal("fragrantica/note_citrus.jpg", "Salida", "Cítricos", ts(11, "frutal"), te(11, "intensa"), 0)
    p, h, a = ts(12, "praliné"), ts(12, "haba"), ts(12, "ámbar")
    medal("fragrantica/n198.jpg", "Nota", "Praliné", p - 0.10, h - 0.22, 0)
    medal("fragrantica/n73.jpg", "Nota", "Haba tonka", h, a - 0.32, 0, sound="pop_high")
    check_list(ts(14, "Proyecta") - 0.02, te(14, "horas") + 0.9, "Rendimiento", [("Proyecta", ts(14, "Proyecta") + 0.2), ("Deja estela", ts(14, "deja")), ("+8 horas", ts(14, "8"))])
    gesture(ts(15, "comentarios") - 0.05, 1.07, hold=0.7, release=1.2, ax=B)
    medal("fragrantica/n105.jpg", "Nota", "Rosa", ts(16, "rosas") - 0.05, te(16, "increíblemente"), 0)
    check_list(ts(18, "tiene"), te(18, "frutal") + 0.05, "Unisex", [("Dulce", ts(18, "dulce")), ("Floral", ts(18, "floral")), ("Cítrico", ts(18, "cítrica"))])
    gesture(ts(19, "espectacular") - 0.05, 1.08, hold=0.7, release=1.4, ax=B)
    t = ts(21, "Uruguay")
    country_badge(t - 0.05, te(22, "conseguirlo"), "Uruguay", "stock/flag_uy.png", kicker="Dónde")
    t = ts(21, "Conecta")
    lockup(t, ts(21, "Fragrance"), ts(22, "detalles"), te(22, "video") - 0.05, "CONECTA", '<span style="font-size:.74em;white-space:nowrap">Fragrance Club</span>', "Detalles en la descripción", cx=755, top=1215, scale=0.74)
    cta_card(ts(23, "Comenten") + 0.05, 3.4, "Comenten", "¿Ya lo<br><i>conocés</i>?")
    zkey(ts(23, "Comenten"), 1.0, "cut", ax=B); zkey(DUR, 1.04, "inout", ax=B)

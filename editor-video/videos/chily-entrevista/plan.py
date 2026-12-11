# Entrevista a Chily en el lanzamiento de Petrograd 1917 (Chily × Solonoi), 10/12/2026 — IMG_7707, dos personas en cuadro.
# Una toma de IMG_7705 (Chily presentando con micrófono) va de fondo mientras responde sobre la proyección (compuesta en el crudo, src 59,40–64,87).
# Tema: entrevista (neutro negro y dorado). Títulos ARRIBA, sobre el techo (las caras y el frasco ocupan el centro); subtítulos bajos, bajo el frasco.
# Los medallones van arriba al centro, entre las dos cabezas y adelante (en el lugar de la izquierda quedaban detrás de la cabeza de Agus).
HFLIP = False
END_WORD = (18, "venir")
AUDIO = {"pause_duck_db": 0.0}        # salón lleno: sin atenuar las pausas (el murmullo bombearía)
EMPH = {"citrica", "amarga", "salada", "polvora", "mineral", "limpia", "versatil", "nicho", "distinto", "original", "impresionante", "humeda", "barco",
        "luminoso", "marino", "oscuro", "fresco", "espectacular", "power", "verano", "pesada", "oficial", "felicito"}
HIDE = {0: "El perfume de mi amigo Chily Petrograd 1917",      # gancho + nombre en grande
        3: "recontra nicho"}                                   # "Nicho" en grande
CAPTIONS = {
 1: "ok | mirá | eso~ está~ inspirado | en~ el~ viaje | que~ hacen | los~ Peaky | Blinders | desde~ Birmingham | a~ Petrograd | que~ es~ la~ antigua | San Petersburgo | es~ una~ fragancia | *cítrica* | *amarga* | *salada* | tiene una parte | de~ *pólvora* | bastante | *mineral* | y~ tiene | una~ parte | clean | *limpia* | que~ es~ bastante | *versátil*",
 2: "bueno~ ahora | te~ voy~ a~ decir | yo~ porque~ ya | lo~ pude~ probar",
 9: "mirá | en~ proyección | una~ fragancia | que~ proyecta | las~ primeras | cuatro horas | bastante~ *power* | después~ decae | un~ poco~ más | a~ ras~ de~ piel",
 10: "yo~ creo~ que | la~ proyección | total | y~ la~ duración | ponele que está | entre las ocho | y~ nueve horas",
 11: "en~ *verano* | amplía | mucho~ más | porque~ tenés | que~ moderar | un~ poco | las~ atomizaciones | porque~ es~ una | fragancia | que~ suele~ ser | *pesada* | en~ lo~ que~ es | la~ salida",
 17: "gracias~ amigo",
}
C = 540

def medal_c(img, kick, name, t, t_out, y=240, pan=0.0):
    """medal() centred at the top, between the two heads, in front of the matte."""
    src = asset(img)
    if not src: return
    x = (W_ - MED) // 2
    item(t - 0.08, t_out + 0.3, f"""<div class="abs medal" style="left:{x}px;top:{y}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}>
        <img src="{src}" style="transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.014")}></div>""", layer="front")
    item(t - 0.08, t_out + 0.3, f"""<div class="abs note-lab" style="left:{x - 44}px;top:{y + MED + 10}px;width:{MED + 88}px" {d(in_=t + 0.06, anim="up", dist=16, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}>
        <div class="note-chip"><div class="kicker gold">{kick}</div><div class="note-name">{name}</div></div></div>""", layer="front")
    snd(t - 0.05, "pop_soft", POP_SND, pan=pan)

def plan():
    zkey(0.0, 1.0, ax=C)
    # ---- gancho y nombre, arriba
    t_p = ts(0, "Petrograd")
    hook_tag(t_p - 0.12, "Entrevista", "El perfume<br>de <i>Chily</i>", top=300, size=104)
    lockup(t_p, ts(0, "1917"), ts(0, "1917") + 0.35, ts(0, "explicame") - 0.30, "PETROGRAD", "1917", "Chily × Solonoi", cx=C, top=292)

    # ---- la inspiración: el viaje de Birmingham a Petrogrado
    t = ts(1, "viaje")
    card(t, te(1, "Petersburgo") + 0.25, f"""<div class="kicker gold pk">El viaje</div>
   <div class="note-name" style="font-size:34px;line-height:1.15">Birmingham</div>
   <div class="note-name" style="font-size:34px;line-height:1.15" {d(in_=ts(1, "a Petrograd") - 0.04, anim="up", dist=12, dur=0.28)}>→ Petrogrado</div>""", 200, w_max=300, name="viaje")
    snd(ts(1, "a Petrograd") - 0.05, "pop_soft", POP_SND, pan=-0.3)

    # ---- cada nota que nombra Chily
    t1, t2, t3, t4 = ts(1, "cítrica"), ts(1, "salada"), ts(1, "pólvora"), ts(1, "mineral")
    medal_c("fragrantica/note_bergamot.jpg", "Salida", "Cítrico amargo", t1, t2 - 0.12)
    medal_c("fragrantica/note_seasalt.jpg", "Salida", "Sal marina", t2, next_cut(t2) - 0.22)
    medal_c("stock/gunpowder.jpg", "Corazón", "Pólvora", t3, t4 - 0.12)
    medal_c("fragrantica/note_mineral.jpg", "Fondo", "Mineral", t4, te(1, "limpia") + 0.1)

    # ---- la opinión de Agus
    t = ts(3, "recontra")
    big_title(t, title_out(3, "en cuanto"), "Nicho", "Huele distinto", cx=C, top=300)
    gesture(t - 0.05, 1.07, ax=C)
    gesture(ts(4, "impresionante") - 0.05, 1.07, ax=C)
    t = ts(4, "madera"); medal_c("fragrantica/note_cedar.jpg", "Corazón", "Madera húmeda", t, next_cut(t) - 0.22)
    t = ts(4, "madera de barco"); medal_c("fragrantica/note_cedar.jpg", "Corazón", "Madera de barco", t, te(4, "ser") + 0.05)
    t = ts(4, "marino"); medal_c("fragrantica/note_sea.jpg", "Salida", "Marino", t, next_cut(t) - 0.22)
    t = ts(5, "oscuro")
    check_list(t - 0.1, te(5, "salado") + 0.35, "Contraste", [("Oscuro, amaderado", t), ("Fresco, marino", ts(5, "fresco"))])
    gesture(ts(6, "espectacular") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- rendimiento (la toma de la presentación va de fondo)
    t = ts(9, "las primeras")
    meter_card(t - 0.1, te(9, "piel") + 0.1, "Proyección", [("Primeras 4 h", 5, ts(9, "power")), ("Después", 2, ts(9, "decae"))])
    t = ts(10, "ocho")
    ring_card(ts(10, "la duración") - 0.05, te(10, "horas") + 0.6, "Duración", "8–9", "Según Chily", 0.75, t_fill=t, unit="h")
    t = ts(11, "verano")
    check_list(t - 0.08, te(11, "salida") + 0.2, "En verano", [("Menos disparos", ts(11, "moderar")), ("Salida pesada", ts(11, "pesada"))])

    # ---- dónde conseguirlo (nombre de la marca en letras, sin logo)
    t = ts(14, "página")
    check_list(t - 0.1, te(14, "Solonoi", 1) + 0.3, "Dónde comprarlo", [("solonoi.ar", ts(14, "página")), ("Local Solonoi", ts(14, "local"))])
    gesture(ts(16, "felicito") - 0.05, 1.06, until_cut=True, ax=C)
    zkey(DUR, 1.0, "cut")
    for e in SFX:                     # salón con murmullo: la voz queda más baja que en casa; tarjetas y clics 3 dB abajo para quedar ≥8 dB bajo la voz
        if e["name"] in ("whoosh_short", "tick"): e["k100"] -= 3.0

# Purple Aura (Huelepectacular) — "el perfume del GTA". Toma de pie, plano abierto, frasco violeta. Tema: purple.
# El orador está al centro-izquierda y la pared libre queda a su DERECHA: las tarjetas van en esa columna (212 px), detrás de él.
HFLIP = False
# reencuadre pedido por el dueño: se recortan 120 px (de 1080) del borde izquierdo para sacar los almohadones; zoom 1,125 sobre el crudo 4K
OPT["src_crop"] = "crop=1920:3414:240:170"
END_WORD = (19, "video")
# pedido del dueño: audio ORIGINAL, sin limpieza de ruido (de fondo suena música y tiene que oírse): sin filtros, sin compuerta,
# sin compresores y sin atenuar las pausas; solo se lleva el nivel a -14 LUFS
VOICE = "pan=mono|c0=0.5*c0+0.5*c1"
AUDIO = {"pause_duck_db": 0.0, "pause_duck_soft_db": 0.0}
EMPH = {"gta", "fanatizado", "historia", "dulce", "nochero", "atencion", "proyecta", "lejos", "comentarios", "cumplidos", "proyecte", "rico",
        "verdad", "gusta", "lavanda", "especiada", "amaderada", "vainilla", "inspiracion", "potente", "tremendo", "fuerte", "miami", "vice", "city",
        "online", "descripcion"}
CAP_DY = {17: -270, 19: 310}
HIDE = {4: "Purple Aura de mi amigo Huelepectacular", 17: "huele.com.ar"}
CAPTIONS = {
 0: "el~ perfume | del~ *GTA* | para~ mí | es~ este",
 1: "si~ yo tuviese | que~ asociar | un~ aroma | un~ perfume | ~con este juego | que~ me~ tiene | totalmente | *fanatizado* | el~ mejor juego | del~ año | seguro | y~ probablemente | el~ mejor juego | de~ la~ *historia* | que~ es~ el~ *GTA* | VI",
 3: "para~ mí | el~ juego | tranquilamente | podría oler | a~ esto",
 5: "es~ un~ perfume | *dulce* | *nochero* | para salir | que~ llama | la~ *atención* | que~ dura | más de~ 8 horas | que~ *proyecta* | que~ te~ lo~ sienten | a~ lo~ *lejos* | y~ justamente | por~ eso | te~ hacen | *comentarios*",
 6: "para~ mí | para que | un~ perfume | genere | *cumplidos* | tiene~ que | cumplir | con~ dos | características | principales | que~ *proyecte* | que~ se~ sienta | en~ el~ aire | y~ además | que~ sea *rico*",
 10: "tiene~ una | *lavanda* | *especiada* | *amaderada* | y~ *dulce*",
 12: "y~ obviamente | que~ estamos | hablando | de~ una~ *inspiración* | o~ un~ perfume | que~ te~ puede | recordar | a~ lo~ que~ es | Valentino | Uomo | Born in Roma | Extradose",
 13: "*potente* | el~ original | ~y *potente* | este",
 16: "si~ yo tuviese | que~ asociar | un~ perfume | para salir | una~ noche | por~ *Miami* | o~ por~ *Vice* | *City* | claramente | iría | con~ algo | que~ huela como | esto",
 17: "para~ todos | los~ que~ lo | quieran | conseguir | está | solamente | disponible | *online* | en~ la~ tienda | ~de Huelepectacular | que~ es | [huele.com.ar]",
}

def plan():
    global LEFT, SAFE, column, AY, POP_SND
    AY = 332; C = 540; AXH = 495            # ojos / centro del cuadro / ancla de zoom
    RIGHT = 1080 - 72 - 212                 # columna libre a la derecha del orador
    column = lambda *a, **k: 212
    LEFT = RIGHT

    zkey(0.0, 1.08, ax=AXH); zkey(0.45, 1.0, "out", ax=AXH)
    gesture(ts(1, "GTA") - 0.05, 1.09, until_cut=True, ax=AXH)
    gesture(ts(3, "esto") - 0.05, 1.08, hold=0.5, release=1.6, ax=AXH)
    gesture(ts(5, "8") - 0.05, 1.08, hold=0.6, release=1.8, ax=AXH)
    gesture(ts(7, "dos") - 0.05, 1.09, hold=0.5, release=1.8, ax=AXH)
    gesture(ts(13, "Potente") - 0.05, 1.08, hold=0.6, release=1.8, ax=AXH)
    gesture(ts(14, "Tremendo") - 0.05, 1.09, until_cut=True, ax=AXH)
    zkey(ts(19, "Y les"), 1.0, "cut"); zkey(DUR, 1.05, "inout")

    # ---- gancho: título centrado desde el cuadro 0
    hook_tag(ts(0, "para") - 0.02, "El perfume del juego", "¿A qué huele<br>el GTA VI?", top=760, size=120)
    # ---- producto y marca (en letras)
    t = ts(4, "Purple")
    lockup(t, ts(4, "Aura,") + 0.12, ts(4, "Huelepectacular?"), next_cut(t) - 0.20, "PURPLE AURA", '<span style="white-space:nowrap;font-size:.5em">Extrait de Parfum</span>', "Huelepectacular", cx=C, top=1235)
    # ---- perfil
    check_list(ts(5, "dulce,") - 0.08, ts(5, "que dura") - 0.10, "Perfil",
               [("Dulce", ts(5, "dulce,")), ("Nochero", ts(5, "nochero,")), ("Para salir", ts(5, "salir,"))])
    t8 = ts(5, "8")
    ring_card(ts(5, "que dura") - 0.02, te(5, "comentarios.") + 0.05, "Duración", "+8", "Y proyecta", 8 / 12, t_fill=t8 - 0.04, unit="h")
    # ---- qué necesita un perfume para generar cumplidos
    check_list(ts(6, "dos") - 0.08, te(7, "cosas.") + 0.10, "Cumplidos",
               [("Que proyecte", ts(6, "proyecte,")), ("Que sea rico", ts(6, "rico."))])
    # ---- notas: un medallón por cada una que nombra
    LEFT = 1080 - 72 - 278                  # el rótulo del medallón mide 278 px: queda contra el margen derecho
    t_out = te(10, "dulce.") + 0.05
    medal("fragrantica/note_lavender.jpg", "Nota", "Lavanda", ts(10, "lavanda"), ts(10, "amaderada") - 0.22, 0)
    medal("fragrantica/note_cedar.jpg", "Acorde", "Madera", ts(10, "amaderada"), t_out, 0, sound="pop_high")
    medal("fragrantica/note_vanilla.jpg", "No declarada", "Vainilla", ts(11, "vainilla,"), te(11, "declaren.") + 0.05, 0)
    LEFT = RIGHT
    # ---- el perfume al que recuerda: pasa por detrás, sin nombre
    flyby("fragrantica/bottle_bir_extradose.png", ts(12, "Valentino") - 0.05)
    # ---- una noche por Miami / Vice City
    LEFT = 72
    broll("stock/broll_miami.jpg", ts(16, "una noche") - 0.05, te(16, "City,") + 0.35, 9, 102, 675, 347, label="Miami · Vice City")
    LEFT = RIGHT
    # ---- dónde se consigue
    t = ts(17, "huele.com.ar")
    big_title(t, next_cut(t) - 0.19, '<span style="font-size:.40em">huele.com.ar</span>', "Solo&nbsp;online", cx=C, top=790, hit=(-27.0, -28.0))
    for e in SFX: e["k100"] -= 1.5

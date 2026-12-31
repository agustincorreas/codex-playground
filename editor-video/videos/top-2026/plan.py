# Top 10 mejores perfumes del 2026 — cierre de año a cámara: 2 menciones especiales (Yasmin Aste) + puestos 10 al 1.
# Título del video en "editorial"; nombres con la ficha de puesto (rank_title), abajo del frasco, y los dos primeros con los close-up filmados aparte (cutaway).
# Ojo: en el audio original llama "puesto número 4" a 9pm Night Out y a Libra no le dice número; por orden y conteo son 3 y 4 (se cortó el número hablado).
HFLIP = False
END_WORD = (72, "viendo")
EMPH = {"mejores", "firma", "bomba", "orgulloso", "polemico", "divisivo", "castanas", "cerezas", "tropical", "increible", "locura", "versatilidad", "tapado",
        "sorprendio", "nicho", "gracias", "2027", "tatuado", "realista", "elegancia", "nacionales", "mejor", "amo", "dulce", "corazon", "juntos"}
HIDE = {1: "los 10 mejores perfumes", 5: "Imperatore Hada", 18: "Prüne Blanc", 19: "Bross London Hawaii", 23: "Miss Dior", 29: "Bharara Green Phantom",
        33: "L'Heure Bleue de Guerlain", 37: "Stronger With You Powerfully", 40: "Libra de Moset Parfums", 45: "9 pm Night Out",
        52: "1 Million Black", 56: "48 horas", 57: "10 horas", 59: "Givenchy Gentleman Society Sport", 69: "puesto número uno"}
CAPTIONS = {
 4: "y~ además | te~ voy~ a | mostrar | dos~ menciones | especiales | de~ algo | que~ está | muy~ cercano | a~ mi~ *corazón*",
 10: "estoy~ más | que~ contento | y~ *orgulloso* | de~ estos~ dos | perfumes | que~ llevan | mi~ *firma* | porque los saqué | en~ colaboración | con~ Yasmin~ Aste | que~ es~ una~ marca | argentina | de~ inspiraciones",
 11: "[este está inspirado en Féerie de Van Cleef y] | [este está inspirado en Tsar] | de~ Van~ Cleef",
 17: "y~ ahora | sí~ vamos | con~ los~ dos | perfumes | económicos | *nacionales* | puesto número | 10 | y~ puesto | número 9",
 21: "y~ a~ medida | que~ iban pasando | los~ días | y~ que~ lo~ iba | usando | me~ iba | pareciendo | cada~ vez~ más | *bomba* | más interesante",
 23: "puesto número 8 | es~ para | [Miss Dior] | el~ nuevo | Eau~ de~ Parfum | que~ relanzaron | en~ 2026",
 33: "puesto | número | 6~ para | [L'Heure Bleue de Guerlain] | o~ La~ Hora | Azul",
 36: "limpio | fresco | pero~ a~ la~ vez | intenso | floral | atalcado | calidad | *nicho* | total",
 38: "esto~ es~ el | Stronger~ With~ You | de~ siempre | con~ esa | vibra~ de | *castañas* | asadas | dulces | con~ un~ agregado | de~ *cerezas*",
 41: "esto~ es | un~ perfume | *tropical* | veraniego | frutal",
 45: "para un árabe | más accesible | más económico | y~ estoy | hablando~ de | [9 pm Night Out]",
 51: "puesto número | 2 | y~ puesto | número uno | se~ los~ voy | a~ mostrar | *juntos* | porque | nunca me terminé | de~ decidir | cuál~ es~ para~ mí | el~ *mejor* | del~ año",
 52: "pero~ les~ voy | a~ mostrar | [1 Million Black]",
 59: "puesto número~ uno | [Givenchy Gentleman Society Sport]",
 65: "es~ fresco | pero~ a~ la~ vez | sabe mantener | la~ *elegancia* | con~ lo~ cual | es~ un~ perfume | que~ te~ podés | poner~ para | un~ casamiento | de~ día",
 71: "ya saben | si~ les gustó | el~ video | denle like | y~ síganme | para | más | contenido | como~ este | durante | todo el *2027*",
 72: "muchas *gracias* | por~ bancar | por~ estar~ ahí | del~ otro lado | y~ nos estamos | viendo",
}

def plan():
    C = 540
    def wipe(t, t_out):
        for c in [c for c in CAPS if c["t0"] < t_out + 0.10 and c["t1"] > t]:      # sin subtítulos debajo del título
            if c["t0"] < t - 0.25:                                              # la tarjeta anterior solo termina antes
                old = f'data-t1="{c["t1"]:.3f}"'
                for n, it in enumerate(ITEMS):
                    if "capitem" in it[:40] and f'data-t0="{c["t0"]:.3f}"' in it[:80]: ITEMS[n] = it.replace(old, f'data-t1="{t - 0.03:.3f}"', 1)
                c["t1"] = t - 0.03; continue
            CAPS.remove(c)
            ITEMS[:] = [it for it in ITEMS if not ("capitem" in it[:40] and f'data-t0="{max(0.0, c["t0"]):.3f}"' in it[:80])]
    def name(t, t_out, pill, main, sub=None, **kw):
        t_out = min(t_out, next_cut(t) - 0.19); wipe(t, t_out); rank_title(t, t_out, pill, main, sub, **kw)
    def perfume(sent, first, last, pill, main, sub, hold=0.9, **kw):
        t = ts(sent, first) - 0.04
        name(t, max(te(sent, last) + hold, t + 1.3), pill, main, sub, **kw); gesture(t, 1.06, until_cut=True, ax=C)
    def note(img, kick, name, t, t_out=None, slot=0, **kw):
        medal(f"fragrantica/{img}.jpg", kick, name, t, min(t_out or t + 1.6, next_cut(t) - 0.19), slot, **kw)

    zkey(0.0, 1.10, ax=C); zkey(0.45, 1.0, "out", ax=C)
    # ---- gancho
    wipe(0.0, 2.7)
    font_title(0.0, 2.75, "editorial", "Top 10", "Los mejores del 2026", y=1200, color="#F4C653", h=330, w=880, glow=True, t_sub=0.0)
    # ---- menciones especiales
    t = ts(5, "Imperatore") - 0.05
    name(t, te(5, "Hada"), "Menciones especiales", "IMPERATORE Y HADA")
    t = ts(10, "Yasmin") - 0.05
    brand_badge(t, ts(10, "argentina") - 0.12, "Yasmin Aste", "stock/ya_mark.png", label="Yasmin Aste")
    country_badge(ts(10, "argentina") + 0.05, next_cut(t) - 3.9, "Argentina", "flags/ar.png", kicker="Marca")
    name(ts(11, "Este") - 0.04, ts(11, "y este") - 0.14, "Yasmin Aste", "HADA", "Inspirado en Féerie")
    flyby("extra/feerie.png", ts(11, "Féerie") - 0.05, dur=1.2, h=500)
    name(ts(11, "este está", 1) - 0.04, te(11, "Tsar") + 0.55, "Yasmin Aste", "IMPERATORE", "Inspirado en Tsar")
    flyby("extra/tsar.png", ts(11, "Tsar") - 0.30, dur=1.1, h=500, rtl=True)
    # ---- 10 al 3
    perfume(18, "Prüne", "Blanc", "Puesto 10", "PRÜNE BLANC", None, hold=0.35)
    perfume(19, "Bross", "Hawaii", "Puesto 9", "HAWAII", "Bross London")
    perfume(23, "Miss", "Dior", "Puesto 8", "MISS DIOR", "Eau de Parfum 2026", hold=0.7)
    note("105", "Corazón", "Rosa", ts(24, "rosa"))
    perfume(29, "Bharara", "Phantom", "Puesto 7", "GREEN PHANTOM", "Bharara", hold=0.7)
    note("313", "Nota", "Cítricos", ts(30, "cítricos"), 99); note("2", "Nota", "Vetiver", ts(30, "vetiver"), ts(30, "rosas") - 0.1, right=True)
    perfume(33, "L'Heure", "Guerlain", "Puesto 6", "L'HEURE BLEUE", "Guerlain", hold=0.1)
    perfume(37, "Stronger", "Powerfully", "Puesto 5", "STRONGER WITH YOU", "Powerfully", hold=0.6)
    note("578", "Nota", "Castañas", ts(38, "castañas"), ts(38, "asadas") + 0.35); note("297", "Nota", "Cerezas", ts(38, "agregado"))
    perfume(40, "Libra", "Parfums", "Puesto 4", "LIBRA", "Moset Parfums", hold=0.05)
    note("170", "Nota", "Piña", ts(42, "una")); note("313", "Nota", "Cítricos", ts(42, "cítricos"), right=True)
    perfume(45, "9", "Out", "Puesto 3", "9PM NIGHT OUT", "Afnan")
    # ---- 2: 1 Million Black, con el close-up (el nombre va arriba, sobre la pared: el frasco queda libre)
    t = ts(52, "1") - 0.06
    cutaway("ins1.mov", 0.0, t, ts(54, "bolichero") - 0.06)
    name(t + 0.03, t + 1.45, "Puesto 2", "1 MILLION BLACK", "Rabanne", top=292, dark=True)
    cutaway("ins1.mov", 2.5, next_cut(ts(54, "juvenil")) + 0.002, ts(56, "La") - 0.05)
    name(ts(56, "48") - 0.04, ts(56, "ropa") + 0.55, "En la ropa", "48 HORAS", top=1400)
    name(ts(57, "10") - 0.04, ts(57, "es una") - 0.12, "En la piel", "10 HORAS", top=1400)
    cutaway("ins1.mov", 20.7, ts(57, "es una") - 0.05, next_cut(ts(57, "perfume")) + 0.002)
    # ---- 1: Givenchy (nombre sobre el pedestal, sin pisar el frasco)
    t = ts(59, "Givenchy") - 0.06; c_ = next_cut(t) + 0.002
    cutaway("ins2.mov", 2.3, t, t + 1.55); cutaway("ins1.mov", 5.8, t + 1.55, c_)
    CUTS[:] = [c for c in CUTS if not t < c < c_ - 0.02]
    name(t + 0.03, c_ - 0.19, "Puesto 1", "GIVENCHY", "Gentleman Society Sport", top=1400)
    note("77", "Salida", "Limón", ts(61, "limón")); note("2", "Nota", "Vetiver", ts(61, "vetiver"), ts(61, "madera") - 0.1, right=True); note("41", "Nota", "Cedro", ts(61, "madera") + 0.1, right=True)
    cutaway("ins1.mov", 8.8, next_cut(ts(62, "increíble")) + 0.002, ts(65, "con lo") - 0.05)
    t = ts(69, "puesto") - 0.05
    cutaway("ins1.mov", 10.9, 159.8, ts(69, "de mejores") - 0.02)
    name(t + 0.03, ts(69, "de mejores") - 0.17, "Puesto 1", "SOCIETY SPORT", top=1440)
    for sn, w in ((10, "orgulloso"), (21, "bomba"), (34, "polémico"), (35, "amo"), (36, "nicho"), (46, "bomba"), (48, "increíble"), (51, "juntos"), (62, "realista"), (66, "versatilidad")):
        gesture(ts(sn, w) - 0.05, 1.06, until_cut=True, ax=C)
    gesture(ts(71, "2027") - 0.05, 1.05, until_cut=True, ax=C)
    zkey(DUR, 1.03, "inout")
    for e in SFX:                                                           # estos caían en pausas o sílabas bajas: quedan por debajo de la voz
        for t_, db in ((103.34, 4.5), (134.484, 4.0), (160.771, 5.0)):
            if abs(e["t"] - t_) < 0.03: e["k100"] -= db

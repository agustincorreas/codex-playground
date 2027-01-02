# Gucci Guilty Elixir de Parfum (2023) y Absolu de Parfum (2025): unboxing y comparación, galería con luz de atrás. Primera reseña de 2027.
# El título va en "firma" (las dos A de perfumes anteriores fueron "editorial"). Los close-up de los frascos y la caja abriéndose salen del mismo crudo (cutaway).
HFLIP = False
END_WORD = (43, "parece")
AUDIO = {"post_gain": [[175.50, 176.95, 8.0]]}          # "Wow, mirá lo que es esto" lo dice muy bajito
EMPH = {"fresca", "atalcado", "elegante", "atractiva", "acercarte", "cerca", "dulce", "oscuro", "ambarado", "boliche", "sutil", "sofisticado", "infravalorados",
        "caros", "elixir", "impresionantes", "encanta", "anteano", "ron", "almendras"}
CAPTIONS = {
 0: "[Se habla muy poco de estos dos perfumes y van a ser] | mis primeros | dos *unboxings* | del *2027*",
 1: "estoy~ hablando | de~ Gucci~ Guilty | [Elixir de Parfum] | [y Absolu de Parfum]",
 2: "este~ es~ del | año *2023* | hecho~ por | Quentin~ Bisch | y~ este | es~ del~ año | *2025*",
 13: "tiene~ una | combinación | *fresca* | con~ mucha | carga de | flores | blancas | iris | que~ le~ da~ un | toque floral | *atalcado* | elegante | limpio | y~ una base | dulcecita | avainillada | ambarada",
 17: "porque | declara | una elegancia | masculina | y *atractiva* | pero~ que~ te | invita a | *acercarte*",
 19: "yo | tengo~ ganas | de~ olerlo | más~ de *cerca*",
 24: "wow | mirá~ lo~ que | es esto",
 27: "este | el Absolu | es~ el *Elixir* | pero~ con~ un | agregado | de *ron* | y~ un | puntito de | *almendras*",
 29: "ninguno | de~ los~ dos | son perfumes | que proyectan | mucho | sino~ que~ son | más~ de | *cercanía* | más~ tipo | segunda *piel*",
 34: "podés~ usar | un~ One~ Million | un~ Most~ Wanted | o~ un~ Stronger | With~ You | para~ el *boliche* | o~ para | llamar | la *atención* | y~ esto | es~ lo~ que | usaría | como~ alternativas | a~ esos | perfumes | si querés | proyectar | un~ aroma | *elegante* | pero~ a~ la~ vez | *sutil* | y *sofisticado*",
 37: "este~ me | recuerda | un~ poco más | a~ lo~ que~ es | Reflection | de~ Amouage | que~ es~ un | perfume | masculino | que~ me | *vuela* | la~ cabeza",
 41: "creo~ que | son perfumes | que~ están | bastante | *infravalorados*",
 42: "también | son~ bastante | *caros*",
 43: "pruébenlos | antes | y díganme | en~ los | comentarios | qué les | parece",
 16: "este es | para mí | [el perfume de Gucci para citas]",
 18: "a~ decir | che | cómo~ huele | este *pibe?*",
 23: "ahora~ vamos | con~ el~ que~ salió | bueno | el *anteaño* | pasado | [el Absolu de Parfum]",
 28: "[Más oscuro más dulce más ambarado]",
 36: "honestamente | me~ quedo~ más | [con el Elixir que con el Absolu] | pero están | *impresionantes* | ambos",
}
def plan():
    C = 540
    def nm(t, t_out, pill, main, sub=None, **kw): rank_title(t, min(t_out, next_cut(t) - 0.19), pill, main, sub, **kw)
    def note(img, kick, name, t, t_out, slot=0, **kw): medal(f"fragrantica/{img}.jpg", kick, name, t, min(t_out, next_cut(t + 0.3) - 0.19), slot, **kw)
    def tag(t, t_out, txt):                  # dato corto arriba de la cabeza, lejos de las cajas que muestra
        item(t, t_out + 0.2, f'<div class="center" style="top:288px"><div class="pill" {d(in_=t, anim="pop", dur=0.28, out=t_out, outanim="fade", outdur=0.15)}>{txt}</div></div>', cls="kw"); snd(t, "pop_soft", POP_SND)
    def ref(img, t, x=740, h=285, dur=1.2): behind("extra/" + img + ".png", t, t + dur, x=x, y=288, h=h)   # en el cielo, a la derecha: una pasada de lado a lado taparía el Absolu que tiene en la mano
    # ---- gancho
    zkey(0.0, 1.10, ax=C); zkey(0.45, 1.0, "out", ax=C)
    font_title(0.0, ts(0, "mis") - 0.22, "firma", "Gucci Guilty", "Elixir o Absolu?", y=1000, sub_css="font:800 92px/1 'Inter Tight',sans-serif;letter-spacing:-.02em", color="#E9E02E", t_sub=0.0, glow=True)
    gesture(ts(0, "unboxings") - 0.05, 1.07, until_cut=True, ax=C)
    nm(ts(1, "Elixir") - 0.05, ts(1, "y Absolu") - 0.16, "Gucci Guilty", "ELIXIR DE PARFUM", top=1330, size=96)
    nm(ts(1, "Absolu") - 0.05, next_cut(ts(1, "Absolu")) - 0.19, "Gucci Guilty", "ABSOLU DE PARFUM", top=1330, size=96)
    tag(ts(2, "2023") - 0.05, ts(2, "y este") - 0.10, "<b>Elixir</b> · 2023 · Quentin Bisch"); tag(ts(2, "2025") - 0.45, next_cut(ts(2, "2025")) - 0.19, "<b>Absolu</b> · 2025")
    # ---- el Elixir
    cutaway("raw.mov", 57.1, min(CUTS, key=lambda c: abs(c - ts(4, "Voy"))) + 0.002, next_cut(ts(4, "dos")) + 0.002)
    t = next_cut(ts(7, "Elixir")) + 0.002
    cutaway("raw.mov", 64.95, t, next_cut(ts(12, "encanta")) + 0.002)
    nm(t + 0.05, te(12, "encanta") + 0.1, "Gucci Guilty", "ELIXIR", top=1095, size=150)
    note("17", "Acorde", "Flores blancas", ts(13, "flores") - 0.05, 99); note("11", "Nota", "Iris", ts(13, "iris"), ts(13, "atalcado") + 1.0)
    note("74", "Nota", "Vainilla", ts(13, "avainillada"), 99); note("54", "Acorde", "Ámbar", ts(13, "ambarada"), 99)
    t = ts(16, "el perfume") - 0.03
    nm(t, 99, "El perfume de Gucci", "PARA CITAS", top=1330, size=130)
    gesture(ts(17, "atractiva") - 0.05, 1.06, ax=C); gesture(ts(18, "cómo") - 0.02, 1.10, until_cut=True, ax=C)
    # ---- el Absolu
    t = ts(23, "el Absolu") - 0.04
    cutaway("raw.mov", 172.60, t, next_cut(ts(24, "esto")) + 0.002)
    nm(t + 0.03, te(23, "Parfum") + 0.12, "Gucci Guilty", "ABSOLU", top=1350, size=150)
    note("210", "Nota", "Ron", ts(27, "ron") - 0.25, ts(27, "almendras") - 0.25); note("130", "Nota", "Almendras", ts(27, "almendras"), ts(28, "Más") - 0.28)
    check_list(ts(28, "Más") - 0.02, next_cut(ts(28, "ambarado")) - 0.05, "Absolu", [("Más oscuro", ts(28, "oscuro")), ("Más dulce", ts(28, "dulce")), ("Más ambarado", ts(28, "ambarado"))])
    gesture(ts(29, "segunda") - 0.05, 1.07, until_cut=True, ax=C)
    # ---- alternativas
    ref("1million", ts(34, "One") - 0.42, dur=0.82); ref("mostwanted", ts(34, "Most") - 0.10, dur=ts(34, "Stronger") - ts(34, "Most") - 0.25); ref("swy", ts(34, "Stronger") - 0.05)
    gesture(ts(34, "sutil") - 0.05, 1.07, until_cut=True, ax=C)
    # ---- veredicto
    nm(ts(36, "con el Elixir") - 0.02, te(36, "Absolu") + 0.05, "Me quedo con", "ELIXIR", "de Parfum", top=1340, size=150)
    gesture(ts(36, "impresionantes") - 0.05, 1.06, until_cut=True, ax=C)
    tag(ts(37, "Este") - 0.04, ts(37, "a lo") - 0.1, "El <b>Elixir</b>")
    ref("reflection", ts(37, "Reflection") - 0.08, x=780, h=330, dur=1.25)
    gesture(ts(37, "vuela") - 0.05, 1.08, until_cut=True, ax=C); gesture(ts(41, "infravalorados") - 0.05, 1.06, until_cut=True, ax=C)
    cta_card(ts(43, "díganme") - 0.06, DUR - ts(43, "díganme") - 0.1, "Comenten", "Con cuál<br><i>se quedan</i>?")
    zkey(ts(43, "Pruébenlos"), 1.0, "cut"); zkey(DUR, 1.04, "inout")
    for e in SFX:                                                        # dos efectos caen sobre palabras dichas más bajo
        if any(abs(e["t"] - t) < 0.06 for t in (ts(1, "Elixir") - 0.10, ts(28, "Más") - 0.02)): e["k100"] -= 2.5

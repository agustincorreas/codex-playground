# Burberry Hero Elixir + Goddess Amber Vanilla — dúo para regalar en pareja. Tema: amber (dorado), toma espejada.
HFLIP = True
END_WORD = (29, "este", 1)
EMPH = {"vainilla", "tonka", "cuero", "cedro", "lavanda", "ambar", "magistral", "perfumon", "noche", "marzo", "complementan", "historias", "comentarios", "verano"}
HIDE = {2: "vainilla es el ingrediente clave", 3: "Burberry Hero Elixir para él", 4: "Burberry Goddess Amber Vanilla para ella"}
CAPTIONS = {
 0: "la mayoría | de~ las parejas | suelen usar | perfumes | que~ no tienen | nada~ que~ ver | entre sí",
 2: "mirá | [vainilla es el ingrediente clave] | en~ estos dos | perfumes",
 3: "uno~ es~ el | [Burberry Hero Elixir para él]",
 4: "y~ el~ otro | es~ el | [Burberry Goddess Amber Vanilla para ella]",
 18: "ahora~ la pregunta | que~ tengo es",
 20: "porque~ te~ lo digo | con total | *sinceridad*",
 24: "como regalo | de pareja | creo~ que | funcionan | muy bien | porque juntos | no chocan | sino que | se *complementan*",
}

def plan():
    global SIDE, POP_SND, CARD_SND
    POP_SND, CARD_SND = -24.5, -25.5    # pops y tarjetas caen sobre palabras dichas bajito
    SIDE = "auto"                       # toma cerrada: cada tarjeta va al lado con más lugar
    C = 540
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "vainilla") - 0.05, 1.10, hold=0.8, release=2.0, ax=C)
    gesture(ts(14, "magistral") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(17, "perfumón") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(19, "regalarías") - 0.05, 1.08, hold=0.6, release=1.8, ax=C)
    gesture(ts(24, "se complementan") - 0.05, 1.09, until_cut=True, ax=C)
    zkey(ts(29, "cuál"), 1.0, "cut"); zkey(DUR, 1.05, "inout")
    # gancho
    hook_tag(ts(2, "vainilla") - 0.24, "Él y ella", "¿Qué<br>los une?")
    big_title(ts(2, "vainilla"), title_out(2, "en estos"), '<span style="font-size:.6em">Vainilla</span>', "El ingrediente clave", cx=C)
    # los dos perfumes
    SIDE = "right"
    brand_badge(ts(3, "Burberry") - 0.05, sent_span(4)[1] + 0.20, '<span style="font-size:.74em">Burberry</span>')
    SIDE = "auto"
    lockup(ts(3, "Hero"), ts(3, "Elixir"), ts(3, "Elixir") + 0.20, title_out(4, "y"), "HERO", "Elixir", "Elixir de Parfum&nbsp;·&nbsp;<b>Para él</b>", cx=C - 80)
    lockup(ts(4, "Goddess"), ts(4, "Amber"), ts(4, "Vanilla"), min(sent_span(4)[1] + 0.12, next_cut(ts(4, "Goddess")) - 0.20), "GODDESS", '<span style="font-size:.62em;white-space:nowrap">Amber Vanilla</span>', "EDP Intense&nbsp;·&nbsp;<b>Para ella</b>", cx=C - 80)
    # notas del Hero
    SIDE = "right"
    t_to, t_va, t_cu, t_ce = ts(9, "tonka"), ts(10, "vainilla"), ts(10, "cuero"), ts(12, "cedro")
    medal("notes/note_tonka.jpg", "Salida", "Haba tonka", t_to, t_va - 0.14, 0)
    medal("notes/note_vanilla.jpg", "Corazón", "Vainilla", t_va, t_ce - 0.14, 0, sound="pop_high")
    medal("notes/note_leather.jpg", "Corazón", "Cuero", t_cu, sent_span(11)[1] + 0.10, 1)
    medal("notes/note_cedar.jpg", "Fondo", "Cedro", t_ce, sent_span(12)[1] + 0.25, 0, sound="pop_high")
    # notas del Goddess
    SIDE = "left"
    t_la, t_v2, t_v3, t_am = ts(13, "lavanda"), ts(13, "vainilla"), ts(16, "vainillas"), ts(16, "ámbar")
    medal("notes/note_lavender.jpg", "Salida", "Lavanda", t_la, sent_span(14)[1] + 0.20, 0)
    medal("notes/note_vanilla.jpg", "Corazón", "Vainilla", t_v2, sent_span(14)[1] + 0.20, 1, sound="pop_high")
    SIDE = "right"
    medal("notes/note_vanilla.jpg", "Corazón", "Vainillas", t_v3, sent_span(16)[1] + 0.25, 0)
    medal("notes/note_amber.jpg", "Fondo", "Ámbar", t_am, sent_span(16)[1] + 0.25, 1, sound="pop_high")
    # cuándo usarlos
    check_list(ts(22, "noche") - 0.05, sent_span(23)[1] + 0.30, "¿Cuándo?",
               [("De noche", ts(22, "noche")), ("Fin de año", ts(22, "fin de año")), ("Desde marzo", ts(23, "marzo"))])
    SIDE = "auto"
    # duración
    scoreboard(ts(25, "el Hero") - 0.05, sent_span(25)[1] + 0.40, "En mi piel",
               [("Hero", "+7 h", ts(25, "7 horas") - 0.04, 100, False), ("Goddess", "6 h", ts(25, "6 horas") - 0.04, 86, False)])
    medal("notes/note_maple.jpg", "Declarada", "Arce", ts(26, "arce"), sent_span(26)[1] + 0.25, 0)
    cta_card(ts(29, "en comentarios") - 0.06, 3.4, "Comenten", "¿Cuál<br><i>regalarías</i>?")

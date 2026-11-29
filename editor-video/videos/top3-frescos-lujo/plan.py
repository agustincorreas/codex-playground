# Top 3 perfumes frescos que huelen a lujo — top a cámara (Summer Hammer, Bitter Peach, Aurum Summer). Tema: lima.
HFLIP = False                           # la toma no está espejada (las etiquetas se leen bien)
END_WORD = (37, "verano")
EMPH = {"lujo", "mango", "pina", "coco", "durazno", "amargo", "bomba", "nicho", "caracoles", "dubai", "origen", "tropical",
        "pera", "rosas", "jazmines", "almizcle", "vainilla", "colada", "oud", "rosa", "pesados", "femenino"}
HIDE = {0: "Tres perfumes frescos y veraniegos que huelen a lujo", 11: "Puesto número 2 para Bitter Peach de Tom Ford"}
CAPTIONS = {
 4: "[Puesto número 3] | es~ para | un perfume | del~ que | ya hablé | [y es el Summer Hammer de Lorenzo Pazzaglia]",
 12: "este~ es~ un perfume | que~ tengo~ hace | bastante poco",
 26: "y~ miren | lo~ que~ es | la presentación | de~ este frasco | con *caracoles* | reales | adentro | de~ la botella",
 37: "déjenme | en~ los comentarios | cuáles son | sus elegidos | frutales | para~ el *verano*",
 18: "[Y en el puesto número uno] | para~ un *árabe* | que está | a~ otro *nivel*",
 20: "y~ estoy | hablando | [de Aurum Summer de Ajmal]",
 36: "este~ es | un perfume *árabe* | solo~ por | el *origen* | no~ por | el *aroma* | que tiene | ni~ la calidad | muchísimo | menos",
}

def rank(sent, phrase, n, t_out):
    big_title(ts(sent, phrase), t_out, n, "Puesto", cx=540, hit=(-26.5, -28.0))

def plan():
    global POP_SND, CARD_SND
    C = 540
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "Nada") - 0.05, 1.10, until_cut=True, ax=C)
    gesture(ts(10, "piña colada") - 0.05, 1.08, hold=0.6, release=1.8, ax=C)
    gesture(ts(17, "bomba") - 0.05, 1.10, until_cut=True, ax=C)
    gesture(ts(19, "de lujo") - 0.05, 1.08, hold=0.5, release=1.6, ax=C)
    gesture(ts(26, "caracoles") - 0.05, 1.12, hold=1.2, release=2.2, ax=C)
    gesture(ts(36, "origen") - 0.05, 1.09, until_cut=True, ax=C)
    zkey(ts(37, "cuáles"), 1.0, "cut"); zkey(DUR, 1.05, "inout")

    # ---- gancho
    t_va, t_ou, t_ro = ts(1, "vainilla"), ts(1, "oud"), ts(1, "rosa")
    big_title(0.06, title_out(1, "y hay", 0.10), "Top 3", "Frescos que huelen a lujo", cx=C)
    medal("fragrantica/note_vanilla.jpg", "El mito", "Vainilla", t_va, t_ro - 0.12, 0)
    medal("fragrantica/note_oud.jpg", "El mito", "Oud", t_ou, sent_span(1)[1] + 0.25, 1, sound="pop_high")
    medal("fragrantica/note_rose.jpg", "El mito", "Rosa", t_ro, sent_span(1)[1] + 0.25, 0)

    # ---- puesto 3: Summer Hammer
    rank(4, "Puesto", "3", title_out(4, "es para"))
    lockup(ts(4, "Summer"), ts(4, "Hammer"), ts(4, "de Lorenzo"), title_out(5, "frutal", 0.10), "SUMMER", "Hammer", "N.º&nbsp;3&nbsp;·&nbsp;<b>Extrait de Parfum</b>", cx=C)
    brand_badge(ts(4, "Lorenzo") - 0.05, sent_span(5)[1] + 0.20, '<span style="font-size:25px;line-height:1.25;display:block">Lorenzo<br>Pazzaglia</span>')
    t_ma, t_pi, t_co = ts(7, "mango"), ts(7, "piña"), ts(9, "coco")
    medal("fragrantica/note_mango.jpg", "Salida", "Mango", t_ma, t_co - 0.14, 0)
    medal("fragrantica/note_pineapple.jpg", "Salida", "Piña", t_pi, t_co - 0.14, 1, sound="pop_high")
    POP_SND -= 3.0                      # "coco" lo dice bajito
    medal("fragrantica/note_coconut.jpg", "Salida", "Coco", t_co, ts(10, "riquísimo") - 0.05, 0)

    POP_SND += 3.0
    # ---- puesto 2: Bitter Peach
    rank(11, "Puesto", "2", title_out(11, "Bitter", 0.12))
    lockup(ts(11, "Bitter"), ts(11, "Peach"), ts(11, "de Tom"), title_out(12, "Este", 0.10), "BITTER", "Peach", "N.º&nbsp;2&nbsp;·&nbsp;<b>Eau de Parfum</b>", cx=C)
    brand_badge(ts(11, "Tom") - 0.05, sent_span(12)[1] + 0.20, '<span style="font-size:29px">Tom Ford</span>')
    medal("fragrantica/note_peach.jpg", "Salida", "Durazno", ts(13, "durazno"), ts(14, "amargo") - 0.10, 0)

    # ---- puesto 1: Aurum Summer
    rank(18, "puesto", "1", title_out(18, "para"))
    lockup(ts(20, "Aurum"), ts(20, "Summer"), ts(20, "de Ajmal"), sent_span(20)[1] + 0.12, "AURUM", "Summer", "N.º&nbsp;1&nbsp;·&nbsp;<b>Eau de Parfum</b>", cx=C)
    brand_badge(ts(20, "Ajmal") - 0.05, ts(21, "frutos") - 0.30, "Ajmal")
    t_fr, t_pe, t_rs, t_jz, t_al, t_vn = ts(21, "frutos"), ts(21, "pera"), ts(22, "rosas"), ts(22, "jazmines"), ts(23, "almizcle"), ts(23, "vainilla")
    medal("fragrantica/note_red-berries.jpg", "Salida", "Frutos rojos", t_fr, t_rs - 0.14, 0)
    medal("fragrantica/note_pear.jpg", "Salida", "Pera", t_pe, t_rs - 0.14, 1, sound="pop_high")
    medal("fragrantica/note_rose.jpg", "Corazón", "Rosa", t_rs, t_al - 0.14, 0)
    medal("fragrantica/note_jasmine.jpg", "Corazón", "Jazmín", t_jz, t_al - 0.14, 1, sound="pop_high")
    medal("fragrantica/note_musk.jpg", "Fondo", "Almizcle", t_al, sent_span(23)[1] + 0.20, 0)
    medal("fragrantica/note_vanilla.jpg", "Fondo", "Vainilla", t_vn, sent_span(23)[1] + 0.20, 1, sound="pop_high")
    check_list(ts(24, "dulce") - 0.30, sent_span(25)[1] + 0.25, "Cómo es",
               [("Dulce", ts(24, "dulce")), ("Intenso", ts(24, "intenso")), ("Atractivo", ts(24, "atractivo")), ("Veraniego", ts(24, "veraniego")), ("Fresco", ts(24, "fresco")), ("Unisex", ts(24, "unisex"))])

    # ---- cierre
    CARD_SND -= 2.5
    cta_card(ts(37, "comentarios") - 0.06, 3.4, "Comenten", "¿Tu frutal<br>del<br><i>verano</i>?")

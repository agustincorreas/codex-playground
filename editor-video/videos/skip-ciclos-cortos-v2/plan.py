# Skip Ciclos Cortos (colaboración), versión 2 aprobada por la marca — reseña de los tres jabones a cámara (remera blanca), crudo IMG_7160. Tema: skip.
HFLIP = False
END_WORD = (38, "mío")
PINK, BLUE = "#ff62ab", "#62adff"            # el verde azulado es el acento del tema; rosa y azul para lo que dice de esas botellas
EMPH = {"perfumes", "fragancias", "fragancia", "obvio", "perfume", "perfumistas", "rosa", "frutal", "floral", "sutil", "limpia", "rico",
        "verde", "complejo", "dulce", "libre", "tremendo", "perfumada", "popular", "ultimo", "colapinto", "azul", "lavanda", "aromatico",
        "clasicos", "supermercado", "unico", "comentarios", "favorito", "mio"}
EMPH_COLOR = {"rosa": PINK, "frutal": PINK, "sutil": PINK, "limpia": PINK, "rico": PINK,
              "ultimo": BLUE, "azul": BLUE, "lavanda": BLUE, "aromatico": BLUE, "clasicos": BLUE, "colapinto": BLUE}
HIDE = {4: "tienen perfume"}
CAP_DY = {38: -300}          # al final tiene el azul abajo, con el logo justo donde van los subtítulos: suben a la remera
CAPTIONS = {
 0: "la~ gente | de~ Skip | vio~ que~ me | gustaban | los~ *perfumes* | y~ me~ dijeron",
 1: "agus | queremos | que~ reseñes | las~ *fragancias* | [de los Skip Ciclos Cortos]",
 2: "y~ yo~ le~ dije | *obvio* | todo | lo~ que~ tenga | *perfume* | se~ puede reseñar",
 3: "ustedes | me~ preguntarán | pero~ que~ los | jabones | de~ lavar | la~ ropa tienen | *perfume*",
 5: "de~ hecho | trabajan | con~ *perfumistas* | para agregarle | *fragancia* | a~ cada~ uno | de~ estos | productos",
 8: "este~ es~ un | *perfume* | *frutal* | *floral* | bastante | *sutil* | *aromático*",
 9: "ahí | tiene~ una~ vibra | *limpia* | valga | la~ redundancia | pero muy *rico*",
 27: "y~ este~ sí | les~ voy | a~ decir | que~ huele | a~ *lavanda* | bien *aromático*",
 33: "si~ vieron | mi~ reseña | yo~ sé | que~ muchos | de~ ustedes | fueron~ al | *supermercado* | en~ su~ momento | a~ comprarlos",
 34: "y~ ahora | más~ que | nunca | porque sabemos | que~ son | las~ *fragancias* | que~ usa | *Colapinto*",
 37: "y~ además | que~ es~ el~ *único* | jabón para lavar | la~ ropa | especialmente | diseñado | [para ciclos cortos de 15 minutos en tu lavarropas]",
 38: "dejame~ en~ los | *comentarios* | cuál | es~ tu~ *favorito* | de~ la~ línea | porque~ yo | ya~ tengo | el~ *mío*",
}

def _tint(txt, c): return f'<span style="background:none;color:{c};-webkit-text-fill-color:{c}">{txt}</span>'

def plan():
    global POP_SND
    POP_SND = -24.0
    C = 540; TT = 1236
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "obvio") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(15, "Tremendo") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(23, "Colapinto") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- gancho y nombre del producto
    hook_tag(te(0, "dijeron") + 0.05, "Skip", '<span style="display:block;font-size:.6em;line-height:1.1;white-space:nowrap">¿A qué huele el jabón?</span>', top=940)
    lockup(ts(1, "Skip"), ts(1, "Ciclos"), ts(1, "Cortos"), next_cut(ts(1, "Skip")) - 0.20, "SKIP", '<span style="font-size:.8em;white-space:nowrap">Ciclos Cortos</span>', "Jabón&nbsp;<b>líquido</b>", cx=C, top=1010)
    # ---- sí, tienen perfume
    t = ts(4, "tienen")
    big_title(t, title_out(5, "De"), '<span style="font-size:.62em">Perfume</span>', "adentro del jabón", cx=C, top=TT)
    check_list(ts(5, "trabajan") - 0.05, te(5, "productos") + 0.05, "Skip", [("Perfumistas", ts(5, "perfumistas")), ("Fragancia", ts(5, "fragancia"))])
    # ---- rosa
    t = ts(7, "rosa")
    check_list(next_cut(ts(8, "frutal")) + 0.03, te(9, "rico") + 0.05, "El rosa", [("Frutal", ts(8, "frutal")), ("Floral", ts(8, "floral")), ("Sutil", ts(8, "sutil")), ("Limpio", ts(9, "limpia"))])
    # ---- verde
    t = ts(12, "verde")
    brand_badge(t - 0.05, ts(13, "complejo") - 0.30, "Fragancia Extraordinaria", kicker="El verde")
    check_list(ts(13, "complejo") - 0.10, te(17, "todos") + 0.05, "El verde", [("Complejo", ts(13, "complejo")), ("Dulce, floral", ts(13, "dulce")), ("Perfuma más", ts(16, "perfumada")), ("El más popular", ts(17, "popular"))])
    # ---- azul
    t = ts(25, "azul")
    brand_badge(t - 0.05, next_cut(t) - 0.20, "Frescura Activa", kicker="El azul")
    medal("fragrantica/note_lavender.jpg", "Huele a", "Lavanda", ts(27, "lavanda") - 0.04, te(28, "gustan") + 0.05, 0)
    # ---- Colapinto: la foto a pantalla completa cuando lo nombra, termina en el corte
    insert_clip("owner/insert_colapinto.mp4", next_cut(ts(34, "Colapinto")) + 0.002 - 1.40, 1.40)
    # ---- lavarropas: carga el jabón (tres planos cortos) y la perilla en 15 minutos, con el sobreimpreso que pidió la marca
    t_ins = next_cut(ts(37, "lavarropas")) + 0.002 - (87 + 78) / 30
    insert_clip("owner/insert_carga.mp4", t_ins, 87 / 30, cuts=(22 / 30, 64 / 30))
    insert_clip("owner/insert_perilla.mp4", t_ins + 87 / 30, 78 / 30, sound="tick")
    t = t_ins + 87 / 30 + 0.02
    big_title(t, next_cut(t) - 0.20, '<span style="font-size:1px">&nbsp;</span>', '<span style="display:inline-block;padding:10px 14px;font-size:50px;line-height:1.1;letter-spacing:0;text-transform:none;white-space:nowrap">Incluso en <b>15 minutos</b></span>', cx=C, top=TT)   # sobreimpreso pedido por la marca, sobre vidrio oscuro (la máquina es blanca)
    # ---- cierre: comentarios
    cta_card(ts(38, "comentarios") - 0.06, 3.0, "Comenten", "¿Cuál es<br>tu <i>favorito</i>?")
    for e in SFX: e["k100"] -= 2.5

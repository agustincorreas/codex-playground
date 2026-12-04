# VERSIÓN EN INGLÉS (subtítulos y gráficos traducidos; mismo montaje que plan.py). build_project.py ... --set plan=plan_en.py
# Amber Wood (Ajmal, 2014) — reseña a cámara, frasco negro con placa dorada. Tema: default (negro y dorado).
# Usa dos inserts del dueño (dl/src/ins_6986.mov: frasco, tapa, atomizador; ins_6988.mov: frasco en mano) y dos fotos de la madera de agar.
HFLIP = False                           # la toma no está espejada (la placa del frasco se lee bien)
END_WORD = (33, "opiniones")
SRC_DUPS = [1988, 6172]                 # cuadros repetidos al pasar el crudo (4K) a 1080p / 30 fps constantes
EMPH = {"bestia", "joya", "lujo", "aromatica", "frutal", "terroso", "oscuridad", "elegancia", "sofisticacion", "elegante", "sofisticado",
        "masculino", "dulce", "agresivo", "duracion", "calidad", "nicho", "perfumazo", "comentarios", "locura"}
HIDE = {0: "modo bestia", 5: "Amber Wood de Ajmal", 28: "Más de 8 horas"}
CAPTIONS = {
 0: "este~ es | un perfume | árabe | [modo bestia] | y~ estoy seguro | de~ que~ no~ lo conocés",
 5: "y~ estoy hablando | [de Amber Wood de Ajmal]",
 7: "esto~ es~ una *joya* | total | *lujo*",
 17: "bueno acá | se va | hacia algo | *terroso* | que~ le~ da *oscuridad* | que~ le~ da *elegancia* | que~ le~ da | *sofisticación*",
 21: "yo~ lo recomendaría | para ocasiones | de oficina | elegantes",
 25: "y después | en~ la base | es~ un perfume | que~ está sostenido | por notas | amaderadas | y ambaradas | que~ le~ dan | un~ tono *dulce* | y hacen | la madera | mucho más | llevable | mucho más | agradable | y~ para nada | *agresivo*",
 27: "eso sí | lo~ que~ es | *agresivo* | en~ este perfume | es~ la *duración* | es~ un perfume | como dije | en~ la intro | modo *bestia*",
 33: "me gustaría | que~ en~ los | *comentarios* | de~ este video | me dejen | sus opiniones",
}

CAP_SCALE = 0.84
CAP_TR = {
 0: [("este", "this is an"), ("perfume", "Arabian perfume"), ("modo", None), ("y estoy", "and I'm sure"), ("de que", "you don't know it")],
 5: [("Y", "I'm talking about"), ("de Amber", None)],
 6: [("Esto", "this is one of"), ("los mejores", "the best perfumes"), ("que tiene", "Ajmal has"), ("en el", "on the market"), ("y de", "and one of the best"), ("que existen", "perfumes out there"), ("árabes", "Arabian"), ("y no", "or not")],
 7: [("Esto", "this is a total *gem*"), ("lujo", "*luxury*")],
 8: [("Esto", "this is on"), ("a otro", "another level"), ("no es dupe", "not a dupe"), ("no es inspiración", "not an inspiration"), ("no huele", "not synthetic"), ("tiene", "natural raw materials"), ("de altísima", "of the highest *quality*")],
 10: [("Ajmal", "Ajmal is a brand"), ("que tiene", "that owns its"), ("propias", "own plantations"), ("de Aquilaria", "of Aquilaria"), ("de agarwood", "of agarwood"), ("en la", "in India")],
 11: [("Es", "it's *insane*"), ("el nivel", "the level of *quality*"), ("y de", "and raw materials"), ("que tiene", "this brand has")],
 13: [("Y", "so what does"), ("Amber", "Amber Wood smell like?")],
 15: [("Esto", "it opens"), ("aromática", "*aromatic*"), ("frutal", "*fruity*"), ("con lavanda", "with lavender"), ("con manzana", "apple"), ("con cardamomo", "and cardamom")],
 16: [("Después", "then the heart"), ("que se", "turns a bit"), ("terroso", "more *earthy*"), ("con raíz", "with orris root"), ("o el", "the famous *iris*"), ("que es", "the note that smells"), ("floral", "floral"), ("apenitas", "slightly powdery")],
 17: [("Bueno", "here it turns"), ("terroso", "*earthy*"), ("que le da oscuridad", "adding *darkness*"), ("que le da elegancia", "*elegance*"), ("que le da sofisticación", "and *sophistication*")],
 20: [("Es", "an ultra *elegant*"), ("y sofisticado", "and *sophisticated*")],
 21: [("Yo", "I'd recommend it"), ("para", "for the smart office")],
 22: [("ocasiones", "special occasions"), ("donde", "where you want"), ("destacar", "to stand out"), ("más", "leaning *masculine*")],
 25: [("Y", "then, in the base"), ("que está", "it's held up by"), ("amaderadas", "*woody*"), ("y ambaradas", "and *amber* notes"), ("que le dan", "adding a *sweet* tone"), ("y hacen", "that makes the wood"), ("mucho más llevable", "far more wearable"), ("mucho más agradable", "more pleasant"), ("y para", "never *harsh*")],
 27: [("Eso", "mind you"), ("lo que", "what IS *harsh*"), ("en este", "about this perfume"), ("es la", "is how long it *lasts*"), ("es un perfume", "like I said"), ("en la intro", "in the intro"), ("modo", "*beast* mode")],
 28: [("Más", None), ("se siente", "you feel it"), ("proyecta", "it projects"), ("dura", "it lasts"), ("es rico", "smells great"), ("genera", "gets *compliments*"), ("te dan", "makes you want"), ("de ponértelo", "to wear it")],
 29: [("No", "not heavy at all"), ("ni complejo", "not complicated"), ("ni difícil", "not difficult"), ("a pesar", "though it does have"), ("complejidad", "complexity"), ("en cómo lo", "in how it smells"), ("en cómo va", "and evolves"), ("a lo largo", "over the hours")],
 30: [("De", "honestly, it's"), ("calidad", "*quality*"), ("nicho", "*niche*"), ("lujo", "*luxury*"), ("lo que", "you name it"), ("este", "this Amber Wood"), ("de Ajmal", "by Ajmal")],
 31: [("Es", "a *stunning* perfume")],
 33: [("Me", "I'd love to read"), ("en los", "your opinions"), ("de este", "in the *comments*")],
}

def plan():
    global POP_SND
    POP_SND = -24.5
    C = 540
    # ---- zooms
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(0, "modo bestia") - 0.05, 1.10, hold=0.8, release=1.6, ax=C)
    gesture(ts(8, "otro nivel") - 0.05, 1.08, hold=0.5, release=1.8, ax=C)
    gesture(ts(11, "locura") - 0.05, 1.07, hold=0.5, release=1.8, ax=C)
    gesture(ts(20, "ultra") - 0.05, 1.08, hold=0.5, release=1.6, ax=C)
    gesture(ts(27, "modo bestia") - 0.05, 1.10, until_cut=False, hold=0.5, release=1.2, ax=C)
    gesture(ts(31, "perfumazo") - 0.05, 1.10, until_cut=True, ax=C)
    zkey(ts(33, "me dejen"), 1.0, "cut"); zkey(DUR, 1.05, "inout")

    # ---- gancho
    t = ts(0, "modo bestia")
    big_title(t, title_out(0, "y estoy"), '<span style="display:inline-block;font-size:.60em;line-height:.9">Beast<br>mode</span>', "Arabian perfume", cx=C, top=1070)

    # ---- producto
    lockup(ts(5, "Amber"), ts(5, "Wood"), ts(5, "de Ajmal"), title_out(6, "Esto", 0.10), "AMBER", "Wood", "Ajmal&nbsp;·&nbsp;<b>2014</b>", cx=720)      # a la derecha: no tapa la placa del frasco
    insert_clip(ts(6, "Esto") - 0.06, ts(6, "y de los") - 0.04, "ins_6988.mov", 2.3)              # el frasco en la mano, placa al frente
    insert_clip(sent_span(7)[0] - 0.06, sent_span(7)[1] + 0.12, "ins_6986.mov", 5.35, crop=1.15)  # "una joya total, lujo": la tapa dorada (recortado abajo: no se ven los shorts)

    # ---- por qué va a otro nivel
    check_list(ts(8, "no es dupe") - 0.05, sent_span(8)[1] + 0.20, "Next level",
               [("Not a dupe", ts(8, "dupe")), ("Not an inspiration", ts(8, "inspiración")), ("Not synthetic", ts(8, "sintético")), ("Natural raw materials", ts(8, "naturales"))])

    # ---- las plantaciones propias: el árbol, la madera, la marca
    t_tree, t_wood = ts(10, "sus propias") - 0.05, ts(10, "agarwood") - 0.22
    cutaway("stock/aquilaria_assam.jpg", t_tree, t_wood, "Assam, India", "Aquilaria", "Photo: BhuyanBhaskar · CC BY 4.0 · Wikimedia Commons", focus="50% 40%")
    cutaway("stock/agarwood_kyara.jpg", t_wood, sent_span(10)[1] + 0.22, "The wood behind oud", "Agarwood", "Photo: Wikimedia Commons · CC0", focus="40% 50%")
    brand_badge(ts(11, "el nivel") - 0.05, sent_span(11)[1] + 0.20, "Ajmal", logo="extra/logo_ajmal_2x.png", kicker="Since 1951")

    # ---- a qué huele
    insert_clip(sent_span(13)[0] - 0.10, ts(15, "aromática") - 0.06, "ins_6986.mov", 1.9, crop=1.15)   # el frasco de cerca (el tramo de la aplicación no va: se ven los shorts)
    t_la, t_ma, t_ca = ts(15, "lavanda"), ts(15, "manzana"), ts(15, "cardamomo")
    t_end15 = ts(16, "tiene un corazón") - 0.10
    medal("fragrantica/note_lavender.jpg", "Top", "Lavender", t_la, t_ca - 0.14, 0)
    medal("fragrantica/note_apple.jpg", "Top", "Apple", t_ma, t_end15, 1, sound="pop_high")
    medal("fragrantica/note_cardamom.jpg", "Top", "Cardamom", t_ca, t_end15, 0)
    medal("fragrantica/note_iris.jpg", "Heart", "Iris", ts(16, "raíz") - 0.05, sent_span(16)[1] + 0.05, 0, sound="pop_high")

    # ---- cuándo usarlo (+ dato que no dice: todo el año)
    t = ts(21, "para ocasiones") - 0.05; t_year = ts(22, "donde") - 0.02
    items = [("Smart office", ts(21, "oficina")), ("Special occasions", ts(22, "ocasiones"))]
    card(t, sent_span(22)[1] + 0.30, '<div class="kicker gold pk">Occasions</div>' + "".join(_li("check", x, ti, t) for x, ti in items) +
         f'<div class="sec"><div class="kslot"><div class="kicker kick-dim" {d(in_=t + 0.18, anim="fade", dur=0.3, out=t_year, outanim="fade", outdur=0.12)}>Season</div><div class="kicker gold" {d(in_=t_year, anim="fade", dur=0.2)}>Season</div></div>'
         f'<div class="allyear" {d(in_=t_year, anim="up", dist=12, dur=0.3)}>All year round</div></div>', 330, name="ocasiones")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for _, ti in items: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)
    snd(t_year, "pop_soft", POP_SND, pan=-0.3)

    # ---- fondo
    t_wo, t_am = ts(25, "amaderadas") - 0.03, ts(25, "ambaradas") - 0.03
    medal("fragrantica/note_wood.jpg", "Base", "Woods", t_wo, ts(25, "mucho más llevable") - 0.10, 0)
    medal("fragrantica/note_amber.jpg", "Base", "Amber", t_am, ts(25, "mucho más llevable") - 0.10, 1, sound="pop_high")

    # ---- duración
    t = ts(28, "Más")
    big_title(t, title_out(28, "se siente"), "+8", "Hours on skin", unit="h", cx=C, hit=(-26.5, -27.5))
    check_list(ts(28, "se siente") - 0.05, sent_span(28)[1] + 0.25, "On skin",
               [("You feel it", ts(28, "se siente")), ("Projects", ts(28, "proyecta")), ("Lasts", ts(28, "dura")), ("Smells great", ts(28, "es rico")), ("Gets compliments", ts(28, "genera"))])

    # ---- comentarios
    cta_card(ts(33, "en los comentarios") - 0.06, 2.9, "Comment", "Did you<br><i>know it</i>?")

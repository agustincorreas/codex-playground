# 3 perfumes nacionales de L'Oval para regalar en Navidad (menos de $60 mil): Kevingston Nómade Ocean, Giesso Nº 01, Burgues Balzac 8.
# Pedido del dueño (15/12/2026): lo más simple posible. Solo subtítulos, el nombre de cada perfume con la marca legible debajo,
# el otro perfume que nombra (Acqua di Giò Profondo) pasando de fondo y una música suave original de prueba.
HFLIP = True                     # crudo espejado (la etiqueta de Kevingston se lee al revés)
END_WORD = (23, "probar")
EMPH = {"fresco", "oficina", "mar", "mujeres", "barato", "personalidad", "oscuro", "maduro", "locura", "traje",
        "revelacion", "raro", "calido", "original", "accesibles", "navidad"}
HIDE = {0: "Te voy a decir cuáles son para mí los tres mejores perfumes económicos nacionales", 2: "Nómade Ocean y es de Kevingston", 8: "Giesso 01", 15: "Balzac 8 Balzac Huit de Burgues"}
CAP_DY = {k: 125 for k in range(24)}   # sostiene el frasco a la izquierda a la altura del pecho: subtítulos debajo de la etiqueta (dentro de la zona segura)
CAPTIONS = {
 0: "[te voy a decir cuáles son para mí los tres mejores perfumes económicos nacionales] | que~ te~ podés | comprar | o~ regalar | para~ esta | *Navidad* | y~ que~ salen | menos~ de | 60~ mil~ pesos",
 3: "y~ esto~ sería | como | ir~ a~ la~ *oficina* | frente~ al~ *mar* | porque~ es | elegante | serio | pero~ a~ la~ vez | tiene~ una~ parte | cítrica | y~ marina | que~ lo~ hacen | increíblemente | rico~ y~ atractivo",
 5: "para~ todos | los~ hombres | que~ sean | fanáticos | del~ famoso | Acqua~ di~ Giò | Profondo | el~ azul | vayan~ por~ este | sin~ dudarlo | a~ ciegas | total",
 7: "el~ segundo | que~ te~ recomiendo | pero~ este~ ya | tiene~ un~ poco~ más | de~ *personalidad* | es~ un~ poco | más~ *oscuro* | amaderado | e~ intenso",
 8: "[es el Giesso 01] | un~ perfume | más~ *maduro* | que~ a~ mí | personalmente | me~ encanta",
 10: "este~ está | en~ mi~ top~ 3 | de~ mejores | perfumes | low~ cost | que~ se~ consiguen | en~ Argentina",
 12: "este~ es~ un~ perfume | para~ ponerte | con~ *traje* | bien~ vestido | para~ una~ ocasión | especial | una~ reunión | importante | una~ cita | nada | una~ *locura* | lo~ que~ es | el~ Giesso~ 01",
 13: "este~ por~ ahí | no~ es~ tan | compra~ a~ ciegas | vayan | y~ pruébenlo | porque~ está | en~ todas | las~ perfumerías | y~ farmacias | del~ país",
 15: "y~ por~ último | uno~ de~ los | perfumes | que~ para~ mí | fue~ una | *revelación* | de~ este~ año | es~ el | [Balzac 8 Balzac Huit de Burgues]",
 16: "este~ es~ un~ perfume | *raro* | distinto | único | también | es~ atractivo",
 17: "es~ un~ perfume | por~ sobre | todas~ las~ cosas | *cálido* | envolvente | tiene~ tonka | ámbar | vainilla",
 20: "lo~ bueno~ es~ que | los~ tres | son~ de~ L'Oval | los~ tres | se~ consiguen | fácil | son~ *accesibles* | y~ como~ dije | en~ cualquier | perfumería | o~ farmacia | del~ país | los~ podés | encontrar",
 23: "me~ gustaría | que~ me~ dejen | en~ los~ comentarios | cuál~ de~ los~ tres | que~ les~ mostré | es~ su~ favorito | o~ el~ que~ más | les~ llama | la~ atención | probar",
}
AUDIO = {"music": {"file": f"{S}/build/music_loval.wav", "under_db": 18.0, "duck_db": 3.0, "fade_in": 1.0, "fade_out": 1.2}}

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    hook_tag(ts(0, "que te podés") - 0.22, "Para regalar en Navidad", "3 perfumes<br><i>nacionales</i>")   # título del gancho = portada

    def perfume(sent, first, last, main, script, brand, cx=712, top=1000, scale=0.85):
        t = ts(sent, first)
        t_out = min(max(te(sent, last) + 0.35, t + 1.6), next_cut(t) - 0.20)
        lockup(t, t + 0.18, t + 0.32, t_out, main, script, brand, cx=cx, top=top, scale=scale)   # sobre el pecho, a la derecha: el frasco queda libre
        gesture(t - 0.05, 1.05, ax=C)

    perfume(2, "Nómade", "Kevingston", "NÓMADE", "Ocean", "Kevingston")
    flyby("fragrantica/bottle_profondo.png", ts(5, "Acqua") - 0.10, dur=1.5)
    perfume(8, "Giesso", "01", "Nº 01", "Men", "Giesso")
    perfume(15, "Balzac", "Burgues", "BALZAC", "8", "Burgues")
    note_seq([("fragrantica/note_lemon.jpg", "Cítricos", ts(3, "cítrica")), ("fragrantica/note_sea.jpg", "Marino", ts(3, "marina"))], sent_span(3)[1] + 0.30)
    note_seq([("fragrantica/note_leather.jpg", "Cuero", ts(11, "cuero")), ("fragrantica/note_whisky.jpg", "Whisky", ts(11, "whisky")), ("fragrantica/note_cardamom.jpg", "Cardamomo", ts(11, "cardamomo")),
              ("fragrantica/note_spices.jpg", "Especias", ts(11, "especias")), ("fragrantica/note_cedar.jpg", "Maderas", ts(11, "maderas"))], sent_span(11)[1] + 0.30)
    note_seq([("fragrantica/note_tonka.jpg", "Tonka", ts(17, "tonka")), ("fragrantica/note_amber.jpg", "Ámbar", ts(17, "ámbar")), ("fragrantica/note_vanilla.jpg", "Vainilla", ts(17, "vainilla")),
              ("fragrantica/note_cognac.jpg", "Licor", ts(19, "alicorada"))], sent_span(19)[1] + 0.30)
    zkey(DUR, 1.03, "inout")

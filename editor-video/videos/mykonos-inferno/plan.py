# Mykonos Inferno. Pedido del dueño (15/12/2026): lo más simple posible: subtítulos, nombre del perfume con la marca legible y una música
# suave original. No nombra otros perfumes.
HFLIP = True
END_WORD = (26, "perfumazo")
EMPH = {"hombre", "elegante", "seguro", "niño", "cumplidos", "serio", "maduro", "atractiva", "calidad", "intensos", "ananá", "piña", "ahumada",
        "amaderada", "masculino", "versatilidad", "colaboracion"}
HIDE = {0: "Si querés oler a hombre elegante y seguro, quedate viendo este video.", 8: "Inferno de Mykonos"}
CAP_DY = {k: 125 for k in range(27)}
CAPTIONS = {
 2: "este~ es | un~ perfume | que~ huele | a~ *hombre*",
 5: "pero~ además | de~ generar | *cumplidos* | te~ va~ a~ gustar | a~ vos | ponértelo",
 6: "vas~ a~ decir | qué~ rico | que~ estoy | oliendo | y~ el~ resto | de~ la~ gente | va~ a~ pensar | exactamente | lo~ mismo | porque~ de~ verdad~ que | es~ un~ buen~ perfume",
 7: "es~ *serio* | es~ *maduro* | pero~ a~ la~ vez | tiene | una~ elegancia | *atractiva* | que~ tienen | pocos~ perfumes | y~ este~ es | uno~ de~ ellos | y~ de~ verdad | que~ es~ muy~ bueno | y~ recomiendo | que~ lo~ prueben",
 9: "esta~ es | una~ marca | de~ Indonesia | no~ es~ un~ perfume | árabe",
 11: "son~ extracto | de~ perfume | que~ quiere~ decir | que~ tienen~ más | concentración | de~ aceite | esencial | del~ perfume | hace~ que | se~ sientan~ más | hace~ que | duren~ más",
 13: "bueno~ no~ sé | si~ se~ llega~ a~ ver | pero~ es | impresionante | lo~ *intensos* | que~ son",
 15: "bueno | más~ de~ 7 | 8~ horas | este~ perfume | en~ mi~ piel | y~ las~ primeras | dos~ horas | que~ te~ lo~ ponés | se~ siente | a~ muchos~ metros | a~ la~ distancia | proyecta | en~ el~ aire",
 16: "y~ eso~ es | lo~ que~ hace | que~ la~ gente | te~ diga | que~ está~ bueno | el~ perfume | porque | primero | te~ lo~ tienen | que~ sentir | para~ darte | un~ cumplido | y~ obviamente | que~ tiene | que~ ser~ rico | el~ aroma",
 18: "esto~ tiene | una~ combinación | de~ fruta~ jugosa | *ananá* | *piña* | *ahumada* | con~ un~ puntito | de~ musgo | que~ le~ da~ como | algo~ medio~ verde | atractivo | y~ *masculino* | y~ un~ fondo | amaderado | con~ algún~ punto | dulce | sin~ ser | empalagoso | para~ nada",
 21: "obvio~ que | además~ de~ para | ir~ a~ la~ oficina | *elegante* | con~ camisa | y~ saco | te~ lo~ podés | poner | para~ una~ fiesta | para~ un~ casamiento",
 24: "déjenme | en~ los~ comentarios | los~ que~ ya | lo~ hayan~ probado | los~ que~ lo~ conozcan | o~ los~ que~ lo~ tengan | qué~ opinan | y~ si~ coinciden | con~ mi~ reseña",
 25: "y~ lo~ más | importante | es~ que~ no~ tengo | ni~ idea | porque~ esto | no~ es~ una | *colaboración* | de~ dónde | se~ puede | conseguir | en~ Argentina",
}
AUDIO = {"music": {"file": f"{S}/build/music.wav", "under_db": 18.0, "duck_db": 3.0, "fade_in": 1.0, "fade_out": 1.2}}

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    hook_tag(ts(1, "Si") - 0.22, "Elegante y seguro", "Oler a<br><i>hombre</i>", top=1110, size=116)   # título del gancho = portada; más abajo porque el frasco va a la altura del pecho
    t = ts(8, "Inferno")
    lockup(t, t + 0.18, t + 0.32, min(max(te(8, "Mykonos") + 0.6, t + 1.8), next_cut(t) - 0.2), "INFERNO", "", "Mykonos", cx=745, top=1040, scale=0.85)
    gesture(t - 0.05, 1.05, ax=C)
    note_seq([("fragrantica/note_pineapple.jpg", "Ananá", ts(18, "ananá")), ("fragrantica/note_smoke.jpg", "Ahumado", ts(18, "ahumada")),
              ("fragrantica/note_oakmoss.jpg", "Musgo", ts(18, "musgo")), ("fragrantica/note_cedar.jpg", "Maderas", ts(18, "amaderado"))], sent_span(18)[1] + 0.30)
    zkey(DUR, 1.03, "inout")

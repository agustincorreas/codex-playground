# Anfar Midnight Frost Arctic y Eclipse. Pedido del dueño (15/12/2026): lo más simple posible: subtítulos, nombre de cada perfume con la
# marca legible, los otros perfumes que nombra pasando de fondo (Invictus Elixir, Invictus, Black Sea) y una música suave original.
HFLIP = True
END_WORD = (19, "perfumazos")
EMPH = {"recomiendo", "oscuro", "intenso", "profundo", "espectacular", "fresco", "diurno", "marino", "salado", "impresionante", "tremendos"}
HIDE = {0: "Estos que tengo acá son dos de los mejores lanzamientos de perfumes que probé este año", 2: "Anfar Midnight Frost Arctic y Anfar Midnight Frost Eclipse"}
CAP_DY = {k: 125 for k in range(20)}
CAPTIONS = {
 0: "[estos que tengo acá son dos de los mejores lanzamientos de perfumes que probé este año] | y~ te~ los~ *recomiendo* | totalmente | cada~ uno | en~ su~ estilo",
 3: "este~ va | por~ el~ lado | de~ lo~ que~ es | el~ Invictus | Elixir | un~ perfume | del~ que~ está | hablando | todo~ el~ mundo | por~ lo~ bueno | que~ es",
 4: "un~ aroma | dulce | frutal | mineral | con~ la~ vibra | de~ Invictus | pero~ con~ un~ giro | más~ *oscuro* | más~ *intenso* | más~ *profundo*",
 8: "no~ sé~ si | lo~ usaría | tanto | para~ salir | de~ noche | sí~ en~ verano | de~ día",
 10: "esto~ tiene | una~ vibra | entre~ Black~ Sea | e~ Invictus",
 15: "de~ hecho | creo~ que | de~ los~ dos | personalmente | es~ el~ que | a~ mí~ más | me~ gusta",
 16: "recomendadísimos | en~ cuanto | a~ calidad | duración | más~ de~ 8~ horas | ambos | perfumes | aroma | *impresionante* | y~ lo~ que | proyectan | lo~ que~ se~ sienten",
 17: "estos~ nuevos | lanzamientos | de~ Midnight | Frost~ de~ Anfar | los~ tienen | que~ probar | y~ todos | los~ que~ los~ hayan | probado | por~ favor | déjenme | sus~ opiniones | en~ los~ comentarios",
}
AUDIO = {"music": {"file": f"{S}/build/music.wav", "under_db": 18.0, "duck_db": 3.0, "fade_in": 1.0, "fade_out": 1.2}}
MF = '<span style="font-size:.62em;letter-spacing:-.01em">MIDNIGHT FROST</span>'

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    hook_tag(ts(0, "y te los") - 0.22, "Dos lanzamientos", "Lo mejor<br><i>del año</i>")   # título del gancho = portada
    def perfume(t, t_out, main, script, brand, cx=712, top=1000, scale=0.85):
        lockup(t, t + 0.18, t + 0.32, t_out, main, script, brand, cx=cx, top=top, scale=scale)
        gesture(t - 0.05, 1.05, ax=C)
    t1 = ts(2, "Anfar"); t2 = ts(2, "Anfar", 1)
    perfume(t1, t2 - 0.30, MF, "Arctic", "Anfar", cx=540, top=1270, scale=0.8)   # sostiene los dos frascos a los costados: el nombre va abajo, bajo las etiquetas
    perfume(t2, min(te(2, "Eclipse") + 1.2, next_cut(t2) - 0.2, ts(3, "Este") - 0.35), MF, "Eclipse", "Anfar", cx=540, top=1270, scale=0.8)
    flyby("fragrantica/bottle_invictus_elixir.png", ts(3, "Invictus") - 0.10, dur=1.5)
    flyby("fragrantica/bottle_invictus.png", ts(9, "Invictus") - 0.10, dur=1.5, rtl=True)
    flyby("fragrantica/bottle_black_sea.png", ts(10, "Black") - 0.10, dur=1.5)
    note_seq([("fragrantica/note_bergamot.jpg", "Bergamota", ts(12, "bergamota")), ("fragrantica/note_lavender.jpg", "Lavanda", ts(12, "lavanda")),
              ("fragrantica/note_sea.jpg", "Marino", ts(13, "marina")), ("fragrantica/note_salt.jpg", "Sal", ts(13, "salada")), ("fragrantica/note_cedar.jpg", "Maderas", ts(13, "amaderada"))], sent_span(13)[1] + 0.30)
    # ---- datos (edición completa)
    t = ts(4, "dulce") - 0.30
    check_list(t, min(sent_span(4)[1] + 0.30, next_cut(t) - 0.20), "Eclipse", [("Dulce", ts(4, "dulce")), ("Frutal", ts(4, "frutal")), ("Mineral", ts(4, "mineral"))])
    t = ts(6, "Para salir") - 0.05
    check_list(t, min(sent_span(6)[1] + 0.30, next_cut(t) - 0.20), "Ideal para", [("Salir de noche", ts(6, "noche")), ("Cumplidos", ts(6, "cumplidos"))])
    gesture(ts(6, "espectacular") - 0.05, 1.08, hold=0.5, release=1.5)
    t = next_cut(ts(7, "fresco")) + 0.05          # corte justo después de "fresco": la lista entra después y no lo cruza
    check_list(t, min(sent_span(8)[1] + 0.30, next_cut(t) - 0.20), "Arctic", [("Más fresco", t + 0.20), ("Diurno", ts(7, "diurno")), ("Día a día", ts(7, "día a día")),
                                                                            ("Verano de día", ts(8, "verano"))])
    gesture(ts(14, "Espectacular") - 0.05, 1.08, hold=0.5, release=1.5)
    gesture(ts(15, "más me gusta") - 0.05, 1.09, hold=0.6, release=1.6)
    t = ts(16, "calidad") - 0.30
    check_list(t, min(sent_span(16)[1] + 0.30, next_cut(t) - 0.20), "Los dos", [("Calidad", ts(16, "calidad")), ("+8 horas", ts(16, "8 horas")),
                                                                              ("Aroma impresionante", ts(16, "aroma")), ("Proyección", ts(16, "proyectan"))])
    cta_card(ts(17, "déjenme") - 0.06, 3.4, "Comenten", "¿Ya los<br><i>probaste</i>?")
    zkey(DUR, 1.03, "inout")

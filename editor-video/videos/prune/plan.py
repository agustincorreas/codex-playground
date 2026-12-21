# Prüne Blanc (EDP femenino, Argentina) — reseña a cámara. Tema "low": el frasco va a la altura del pecho casi todo el video,
# así que los subtítulos bajan a la mesa. Las materias primas entran como recortes PNG sueltos (insert()).
HFLIP = False
END_WORD = (10, "reseña")
EMPH = {"argentina", "caro", "citrica", "fresca", "limpia", "elegante", "femenino", "sofisticado", "rico", "proyecta", "comentarios", "cumplidos", "encanta",
        "equilibrio", "citrico", "dulce", "postre", "prune", "blanc", "mejores", "2026", "excusas", "farmacias", "perfumerias", "comentarios", "resena"}
HIDE = {0: "44.000 pesos"}
CAPTIONS = {
 0: "este perfume | de~ mujer | se~ hace en | *Argentina* | vale | [44.000 pesos] | pero para~ mí | huele | mucho más | *caro* | de~ lo~ que~ cuesta",
 2: "creo que~ es | un~ perfume | *elegante* | *femenino* | algo de sutileza | bastante | *sofisticado* | muy~ *rico* | se~ siente | en~ el~ aire | *proyecta*",
 5: "no~ lo recomendaría | para~ las~ que | les gusta | lo~ absolutamente | fresco | y~ *cítrico*",
 8: "[Prune Blanc] | creo que~ es | uno de~ los | *mejores* | lanzamientos | de~ perfumes | femeninos | intensos | versátiles | elegantes | y~ sofisticados | del~ *2026*",
 9: "creo que | con~ el~ precio | que~ tiene | lo~ *rico* | lo~ intenso | y~ lo~ bueno | que~ es | no~ hay *excusas* | para no probarlo | porque aparte | se~ consigue | en~ absolutamente | todas | las~ *farmacias* | y~ *perfumerías* | del~ país",
}

def plan():
    _plan()
    for e in SFX:                                   # efectos que caen sobre voz suave: bajan hasta dejar más de 7 dB de margen
        for t0, cut in ((14.229, 2.5), (17.381, 7.5), (72.43, 3.5)):
            if abs(e["t"] - t0) < 0.06: e["k100"] = e.get("k100", -21.0) - cut

INS = dict(cx=775, cy=1180, w=200)     # recortes PNG sueltos, chicos, en el medio (pedido del dueño: nunca a pantalla completa)

def _plan():
    C = 540
    zkey(0.0, 1.07, ax=C); zkey(0.45, 1.0, "out", ax=C)
    # ---- gancho: de dónde es y cuánto sale
    t = ts(0, "Argentina")
    country_badge(t, ts(0, "pero") - 0.20, "Argentina", "stock/flag_ar.png", kicker="Hecho en")
    t = ts(0, "44.000")
    big_title(t, min(te(0, "pesos") + 0.25, ts(0, "pero") - 0.24), '<span style="font-size:.40em">$44.000</span>', "70&nbsp;ml", cx=C, top=1436)
    gesture(ts(0, "mucho") - 0.05, 1.08, hold=0.7, release=1.6, ax=C)
    # ---- el perfil: cítrico (pantalla completa, materia prima real)
    t = ts(1, "cítrica")
    insert(["png/limon.png", "png/bergamota.png"], ts(1, "cítrica"), te(1, "limpia") + 0.15, **INS)
    # ---- cómo es
    t = ts(2, "elegante")
    check_list(t - 0.10, te(2, "sofisticado") + 0.7, "Cómo es", [("Elegante", t), ("Femenino", ts(2, "femenino")), ("Sofisticado", ts(2, "sofisticado"))])
    gesture(ts(3, "comentarios") - 0.05, 1.07, hold=0.8, release=1.6, ax=C)
    # ---- equilibrio
    t = ts(4, "equilibrio")
    meter_card(t - 0.08, ts(5, "No") - 0.25, "Equilibrio", [("Cítrico", 3, ts(4, "cítrico")), ("Dulce", 3, ts(4, "dulce") - 0.1)])
    # ---- para quién no: sin tarjeta (se mueve hacia la izquierda y la taparía); queda el postre a pantalla completa
    t = ts(7, "comestible")
    insert("png/torta.png", ts(7, "comestible"), te(7, "postre") + 0.15, **INS)
    # ---- veredicto y dónde
    gesture(ts(8, "Prune") - 0.05, 1.08, hold=0.9, release=1.8, ax=C)
    logo_title(ts(8, "Prune") - 0.03, ts(8, "creo") - 0.06, "stock/logo_prune.png", pill_html="Blanc", top=1420, w=520)     # logo oficial (prune.com.ar) cuando nombra la marca
    t = ts(9, "se consigue")
    store_card(t - 0.05, te(9, "país") + 0.5, "Dónde", "$44.000", [("Farmacias", ts(9, "farmacias")), ("Perfumerías", ts(9, "perfumerías"))], t_price=ts(9, "consigue"))
    cta_card(ts(10, "en los comentarios") - 0.06, 3.4, "Comenten", "¿Ya lo<br><i>probaste</i>?")
    zkey(ts(10, "Dejame"), 1.0, "cut"); zkey(DUR, 1.04, "inout")

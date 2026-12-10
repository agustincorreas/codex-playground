# Skip Ciclos Cortos (colaboración), versión 3 — la corta: gancho en el supermercado y recomendación de cada jabón en casa.
# Crudo armado con IMG_7148 (0–9,8 s), IMG_7150 (0–3,93 s) e IMG_7162 (46,6–51,2 y 88–153,9 s). Tema: skip.
HFLIP = False
END_WORD = (11, "favorito")
PINK, BLUE = "#ff62ab", "#62adff"            # el verde azulado es el acento del tema; rosa y azul para lo que dice de esas botellas
EMPH = {"colapinto", "nicho", "caro", "lujo", "equivocados", "esto", "huele", "tres", "flores", "limpias", "frescas", "rosa", "perfume",
        "dulce", "floral", "intenso", "verde", "limpia", "aromatica", "lavanda", "azul", "fragancias", "comentarios", "favorito"}
EMPH_COLOR = {"flores": PINK, "limpias": PINK, "frescas": PINK, "rosa": PINK,
              "limpia": BLUE, "aromatica": BLUE, "lavanda": BLUE, "azul": BLUE}
CAPTIONS = {
 0: "[a qué huele Franco Colapinto]",
 1: "creían | que~ un~ perfume | *nicho* | *caro* | de~ ultra | *lujo*",
 2: "bueno~ no | están | *equivocados*",
 3: "Franco | *Colapinto* | [huele a esto]",          # ahí levanta la botella: sin subtítulo encima de la etiqueta
 4: "me~ lo~ voy | a~ llevar | para testearlo | y~ contarles | a~ qué | *huele*",
 5: "y~ en~ este | video | te~ voy~ a~ contar | a~ qué~ huelen | cada~ uno | de~ estos | *tres*",
 6: "si~ querés | que~ tu~ ropa | huela~ a | *flores* | *limpias* | y~ *frescas* | yo~ te~ recomiendo | usar~ este | [el rosa el de Cuidado Activo]",
 7: "ahora~ si~ te | gusta~ que~ tu | ropa~ desprenda | mucho | *perfume* | y~ se~ sienta | *dulce* | *floral* | e~ *intenso* | te~ recomiendo | [el verde el de Limpieza Activa]",
 9: "ahora~ si | lo~ que | te~ gusta | es~ que~ tu | ropa | tenga~ una | vibra | *limpia* | *aromática* | con~ tonos | de~ *lavanda* | te~ recomiendo | [el azul de Frescura Activa]",
 11: "y~ ahora | que~ ya~ sabés | que~ estas | son~ las | *fragancias* | que~ usa | *Colapinto* | dejame~ en~ los | *comentarios* | cuál~ es~ tu | *favorito*",
}

def plan():
    global POP_SND
    POP_SND = -24.0
    C = 540
    def name(t, colour, line, c):
        # el nombre de cada jabón va a la derecha, sobre la remera: en ese momento levanta la botella a la izquierda y no hay que taparla
        tint = f"background:none;color:{c};-webkit-text-fill-color:{c};" if c else ""
        big_title(t - 0.05, next_cut(t) - 0.20, f'<span style="font-size:.42em;white-space:nowrap;{tint}">{colour}</span>', f'<span style="white-space:nowrap">{line}</span>', cx=785, top=1420)
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "equivocados") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- gancho: la pregunta como título desde el primer cuadro
    hook_tag(te(1, "lujo") + 0.05, "Franco Colapinto", '¿A qué huele?', top=1060)
    # ---- los tres jabones, cada uno con su nombre y lo que promete
    t = ts(6, "rosa")
    check_list(ts(6, "huela") - 0.10, t - 0.25, "El rosa", [("Flores limpias", ts(6, "flores")), ("Frescas", ts(6, "frescas"))])
    name(t, "El rosa", "Cuidado Activo", PINK)
    t = ts(7, "verde")
    check_list(ts(7, "mucho") - 0.10, t - 0.25, "El verde", [("Mucho perfume", ts(7, "mucho")), ("Dulce", ts(7, "dulce")), ("Floral", ts(7, "floral")), ("Intenso", ts(7, "intenso"))])
    name(t, "El verde", "Limpieza Activa", None)
    t = ts(9, "azul")
    check_list(ts(9, "vibra") - 0.10, ts(9, "lavanda") - 0.30, "El azul", [("Limpio", ts(9, "limpia")), ("Aromático", ts(9, "aromática"))])
    medal("fragrantica/note_lavender.jpg", "Tonos de", "Lavanda", ts(9, "lavanda") - 0.04, t - 0.25, 0)
    name(t, "El azul", "Frescura Activa", BLUE)
    # ---- Colapinto: la foto a pantalla completa cuando lo nombra
    insert_clip("owner/insert_colapinto.mp4", te(11, "Colapinto") + 0.02 - 1.40, 1.40)
    # ---- cierre: comentarios
    cta_card(ts(11, "comentarios") - 0.06, 3.0, "Comenten", "¿Cuál es<br>tu <i>favorito</i>?")
    for e in SFX: e["k100"] -= 2.5

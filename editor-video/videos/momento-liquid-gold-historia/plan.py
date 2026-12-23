# Momento Liquid Gold (Riiffs) x Conecta Fragrance Club, versión historia ("Había una vez…"). Tema "story": la caja va a la derecha, los
# subtítulos abajo a la izquierda; cuando el frasco pasa al otro lado del cuadro, CAP_DX los corre. El perfume no se nombra hasta que él lo dice.
HFLIP = True
END_WORD = (16, "pareció")
EMPH = {"encantaba", "correcto", "seguro", "nadie", "nunca", "distinto", "huella", "elegir", "ocasion", "tremendo", "dulce", "acaramelado", "floral",
        "intenso", "espectacular", "elegante", "llamativo", "locura", "comentarios", "desapercibido", "finalmente"}
HIDE = {0: "Había una vez una persona común y corriente como vos y como yo", 8: "dos personas distintas",
        15: "Conecta Fragrance Club en todo Uruguay"}
R_ = 390
CAP_DY = {16: 60}
CAPTIONS = {12: "hasta~ que | *finalmente* | esa persona | dejó de | repetir | siempre | las mismas | fragancias | y~ se~ quedó con | [este Momento Liquid Gold de Riiffs,] | un perfume | *tremendo*"}
L_ = -20                                          # en la frase 12 y en "dulce" el frasco pasea por el medio: cada subtítulo va al lado libre
CAP_DX = {11: R_, 12: L_, 13: R_, 14: R_, 15: R_, 16: R_, (12, "esa persona"): 440, (12, "dejó de"): 510, (12, "repetir"): 510, (12, "siempre"): 510,
          (12, "las mismas"): 500, (12, "fragancias"): 500, (13, "dulce"): L_, (10, "una fortuna"): -80, (10, "falta gastar"): -85, (10, "con el perfume"): 470}

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.5, 1.0, "out", ax=C)
    hook_tag(te(0, "yo") + 0.05, "una persona común", "Había<br>una vez…", cx=295, top=1230, size=112)
    t = ts(2, "correcto")
    pros_cons(ts(2, "Un"), ts(3, "le") - 0.15, ts(3, "nadie") - 0.1, [("Correcto", t), ("Seguro", ts(2, "seguro")), ("Huele bien", ts(3, "olía"))], [("Nadie pregunta", ts(3, "nadie"))],
              head_pro="El de siempre", head_con="Pero…")
    gesture(ts(6, "algo") - 0.05, 1.08, hold=0.7, release=1.0, ax=C)
    t = ts(8, "dos")
    big_title(t, ts(8, "le") - 0.06, '<span style="font-size:.75em">2</span>', "personas distintas", cx=300, top=1180)
    gesture(ts(10, "huella") - 0.05, 1.07, hold=0.6, release=1.0, ax=C)
    gesture(ts(12, "dejó") - 0.05, 1.06, hold=0.8, release=1.6, ax=C)
    t = ts(12, "Momento")
    lockup(t, ts(12, "Liquid"), ts(12, "Riiffs"), ts(12, "un perfume") - 0.12, "MOMENTO", "Liquid Gold", "Riiffs", cx=282, top=1300, scale=0.65)
    medal("fragrantica/n183.jpg", "Acorde", "Caramelo", ts(13, "acaramelado") - 0.05, ts(13, "floral") - 0.22, 0)
    medal("fragrantica/n105.jpg", "Acorde", "Floral", ts(13, "floral"), ts(13, "intenso") - 0.1, 0, sound="pop_high")
    gesture(ts(13, "espectacular") - 0.05, 1.07, hold=0.8, release=1.6, ax=380)
    t = ts(15, "Conecta")
    lockup(t, ts(15, "Fragrance"), ts(15, "todo"), te(15, "Uruguay") + 0.18, "CONECTA", '<span style="font-size:.74em">Fragrance Club</span>', "En todo Uruguay", cx=745, top=1215, scale=0.74)
    SFX[-1]["k100"] -= 2.5                        # ahí habla más bajo
    country_badge(ts(15, "Uruguay") - 0.05, ts(16, "escribas") - 0.1, "Uruguay", "stock/flag_uy.png", kicker="Dónde")
    cta_card(ts(16, "comentarios"), 1.9, "Comenten", "¿Ya lo<br><i>probaste</i>?")
    zkey(ts(16, "Y"), 1.0, "cut", ax=380); zkey(DUR, 1.04, "inout", ax=380)

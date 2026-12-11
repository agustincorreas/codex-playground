# Petrograd 1917 (Chily × Solonoi) con Lindor (Lindor Perfumes), lanzamiento 10/12/2026 — IMG_7708, primer plano de los dos.
# Tema: evento_pecho (neutro negro y dorado). Las caras llenan la mitad de arriba y el frasco va bajo: subtítulos y títulos a la
# altura del pecho, centrados; los medallones a la izquierda, sobre la camisa de Agus y adelante (arriba taparían las caras).
HFLIP = False
END_WORD = (13, "vida")
AUDIO = {"pause_duck_db": 0.0}        # salón lleno: sin atenuar las pausas (el murmullo bombearía)
EMPH = {"nicho", "sal", "jabon", "lujo", "herbales", "jabonoso", "limpieza", "hotel", "evolucionar", "tiempo", "primera", "impresion",
        "magia", "adquirido", "totalmente", "serio", "verdad"}
HIDE = {0: "Petrograd 1917 y lo probamos acá con mi amigo Lindor",   # nombre del perfume en grande y con quién
        1: "nicho de verdad",                                         # "Nicho" en grande
        12: "gusto adquirido",
        13: "sí exactamente"}                                        # remate en grande
CAPTIONS = {
 2: "y~ yo~ siempre | que~ hablo | de~ que | hoy~ lo~ *nicho* | está~ un~ poquito | bastardeado | muy~ comercializado | acá | me~ parece | que~ hay *nicho* | en~ *serio*",
 4: "tiraste | la~ del~ *jabón* | que~ no~ le | había dicho | a~ nadie | y~ es~ *verdad* | y~ tiene~ algo | *jabonoso*",
 13: "[sí~ exactamente] | como~ todas~ las | cosas~ buenas | en~ la~ vida",
 7: "yo~ creo | que~ este~ perfume | va~ a~ *evolucionar*",
 8: "hay~ que~ darle | *tiempo* | así~ que~ esto~ es | *primera*~ *impresión* | recién",
 9: "después~ vamos | a~ contar | cómo~ va | performando | con~ los~ días",
 10: "y~ aparte | para~ mí | es~ de~ esos | perfumes | que~ a~ medida | que~ lo~ usás | te~ va~ gustando | un~ poco~ más",
}
C = 540
TT = 880                                # títulos sobre el pecho, entre las caras y el frasco

def medal_l(img, kick, name, t, t_out, x=96, y=1090, pan=-0.3):
    """medal() on the LEFT at chest height, in front of the matte (over Agus's black shirt; at the top it would cover the faces)."""
    src = asset(img)
    if not src: return
    t_out = out_on_cut(t_out, 0.18)
    item(t - 0.08, t_out + 0.3, f"""<div class="abs medal" style="left:{x + 44}px;top:{y}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}>
        <img src="{src}" style="transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.014")}></div>""", layer="front")
    item(t - 0.08, t_out + 0.3, f"""<div class="abs note-lab" style="left:{x}px;top:{y + MED + 10}px;width:{MED + 88}px" {d(in_=t + 0.06, anim="up", dist=16, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}>
        <div class="note-chip"><div class="kicker gold">{kick}</div><div class="note-name">{name}</div></div></div>""", layer="front")
    snd(t - 0.05, "pop_soft", POP_SND - 3, pan=pan)

def plan():
    zkey(0.0, 1.0, ax=C)
    # ---- gancho: el nombre del perfume en grande desde el cuadro 0, y con quién lo prueba (Lindor, nombre en letras)
    lockup(0.0, ts(0, "1917"), ts(0, "Lindor") - 0.05, title_out(1, "Me gustaría"), "PETROGRAD", "1917", "con <b>Lindor</b>", cx=C, top=TT)

    # ---- la opinión de Agus
    t = ts(1, "nicho")
    big_title(t, title_out(2, "Y yo"), "Nicho", "De verdad", cx=C, top=TT)
    gesture(ts(2, "en serio") - 0.05, 1.07, ax=C)

    # ---- lo que siente Lindor: la sal que se vuelve jabón de lujo, con notas herbales
    t1, t2, t3 = ts(3, "sal"), ts(3, "jabón"), ts(3, "notas")
    medal_l("fragrantica/note_seasalt.jpg", "Salida", "Sal marina", t1, t2 - 0.12)
    medal_l("stock/soap.jpg", "Se siente", "Jabón de lujo", t2, t3 - 0.12)
    medal_l("stock/herbs.jpg", "Se siente", "Notas herbales", t3, next_cut(t3) - 0.2)
    gesture(ts(4, "jabonoso") - 0.05, 1.07, ax=C)
    gesture(ts(5, "hotel") - 0.05, 1.07, until_cut=True, ax=C)

    # ---- primera impresión: va a evolucionar
    gesture(ts(8, "primera") - 0.05, 1.07, ax=C)
    gesture(ts(10, "gustando") - 0.05, 1.06, until_cut=True, ax=C)

    # ---- remate: gusto adquirido
    t = ts(12, "gusto")
    big_title(t, title_out(13, "como"), "Gusto", "Adquirido", cx=470, top=850)
    zkey(DUR, 1.0, "cut")

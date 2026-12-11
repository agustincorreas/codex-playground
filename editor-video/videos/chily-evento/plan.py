# Lanzamiento de Petrograd 1917 (Chily × Solonoi), 10/12/2026 — video del evento armado con tres tomas:
# IMG_7704 (Agus lo prueba: "no es bomba marina, es el monstruo marino"), IMG_7705 (Chily lo presenta con micrófono) e IMG_7706 (aplauso).
# Tema: evento_bajo (neutro negro y dorado; subtítulos centrados y bajos, sobre la mesa y el piso, para no tapar el frasco).
HFLIP = False
END_WORD = (8, "Chily")
AUDIO = {"pause_duck_db": 0.0}        # sonido de un salón lleno: sin atenuar las pausas (el murmullo y el aplauso bombearían)
EMPH = {"monstruo", "amargo", "salina", "limpia", "mineral", "pesada", "robusta", "emblematica", "complejo", "sentimiento", "bravo"}
HIDE = {0: "Este no es bomba marina este es el monstruo marino este perfume",      # lo dice el título del gancho
        1: "Petrograd 1917 de mi amigo Chily",                                       # lo dice el nombre del perfume
        7: "un año exactamente"}                                                     # "1 año" en grande
CAPTIONS = {
 4: "comienza~ desde~ un | *cítrico* | *amargo* | se~ desarrolla | en~ esa~ parte | *salina* | queda | un~ tanto | *limpia* | y~ después~ cae | en~ toda | esa~ parte | *mineral* | *pesada* | *robusta* | que~ está~ ya | *emblemática* | en~ lo~ que~ es | mi~ persona",
 7: "y~ lograr~ eso | tardó | [un año exactamente]",
 6: "yo~ soy~ de~ dar | capacitaciones | de~ perfumería | pero~ hablar | sobre~ mi | propio perfume | es~ bastante | *complejo* | porque~ hay | mucho | *sentimiento* | detrás~ de~ lo | que~ es~ esa | botella",
}

def medal_r(img, kick, name, t, t_out, y=240, pan=0.3):
    """medal() on the RIGHT and IN FRONT, over the curtain: Chily stands left of centre (the left slot sits behind his cap) and the matte also keeps the crowd in front of the back layer."""
    src = asset(img)
    if not src: return
    x = W_ - SAFE - 44 - MED                                    # the label is 44 px wider on each side and stays inside the margin
    t_out = out_on_cut(t_out, 0.18)
    item(t - 0.08, t_out + 0.3, f"""<div class="abs medal" style="left:{x}px;top:{y}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}>
        <img src="{src}" style="transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.014")}></div>""", layer="front")
    item(t - 0.08, t_out + 0.3, f"""<div class="abs note-lab" style="left:{x - 44}px;top:{y + MED + 10}px;width:{MED + 88}px" {d(in_=t + 0.06, anim="up", dist=16, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}>
        <div class="note-chip"><div class="kicker gold">{kick}</div><div class="note-name">{name}</div></div></div>""", layer="front")
    snd(t - 0.05, "pop_soft", POP_SND - 4, pan=pan)

def plan():
    # ---- gancho: "Bomba marina" se tacha y lo reemplaza "Monstruo marino" (es lo que él mismo dice)
    t_out = next_cut(0.5) - 0.20
    hook_swap([("Bomba marina", 0.0, te(0, "marina") - 0.08), ("Monstruo marino", ts(0, "monstruo") - 0.04, None)], t_out, "Petrograd 1917", top=860, size=104)
    gesture(ts(0, "monstruo") - 0.05, 1.08)

    # ---- el nombre cuando lo dice, abajo: el frasco ocupa el centro del cuadro
    t = ts(1, "Petrograd")
    lockup(t, ts(1, "1917"), ts(1, "1917") + 0.45, next_cut(ts(1, "Chily")) - 0.24, "PETROGRAD", "1917", "Chily × Solonoi", cx=540, top=1330)

    # ---- Chily lo presenta: cada nota que nombra
    t1 = ts(4, "cítrico"); t2 = ts(4, "salina"); t3 = ts(4, "mineral")
    medal_r("fragrantica/note_bergamot.jpg", "Salida", "Cítrico amargo", t1, t2 - 0.12)
    medal_r("fragrantica/note_seasalt.jpg", "Salida", "Sal marina", t2, ts(4, "y después") - 0.10)
    medal_r("fragrantica/note_mineral.jpg", "Fondo", "Mineral", t3, next_cut(t3) - 0.25)

    # ---- "tardó un año"
    t = ts(7, "un")
    big_title(t, te(7, "exactamente") + 0.25, "1", "De trabajo", unit=" año", cx=540, top=1290)
    zkey(DUR, 1.0, "cut")

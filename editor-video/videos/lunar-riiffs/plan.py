# Lunar Pulse y Lunar Blush (Riiffs) — reseña en el evento de lanzamiento en Madrid. Tema lunar (blanco + un acento rosa de la marca), pocas tarjetas.
HFLIP = False
END_WORD = (21, "estilo")
EMPH = {"madrid", "franceses", "originales", "nicho", "fresca", "bergamota", "versatil", "tremendo", "hit", "vainilla", "cafe",
        "encantar", "fascinar", "divisivo", "unico", "comentarios", "estilo"}
HIDE = {0: "Lunar Blush y Lunar Pulse los nuevos lanzamientos de la marca", 9: "Lunar Pulse a mí me huele", 15: "Y Lunar Blush es un perfume"}
CAPTIONS = {
 0: "me~ vine hasta | *Madrid* | España | solamente | para~ el~ lanzamiento | de~ estos | dos perfumes | de~ Riiffs | [Lunar Blush y Lunar Pulse los nuevos lanzamientos de la marca]",
 2: "yo~ ya | le~ había hecho | primeras | impresiones | a~ estos perfumes | y~ ahora son | segundas | impresiones | porque los estoy | pudiendo probar | un~ poco | más | y~ hasta hablé | con~ la~ perfumista",
 3: "y~ ese es | un~ punto | importantísimo | que~ les quiero | decir",
 4: "es~ decir | estos~ dos | perfumes | se~ hicieron | con~ perfumistas | *franceses* | son creaciones | totalmente | *originales*",
 5: "incluso | son perfumistas | que~ hacen | perfumes | *nicho*",
 12: "es~ un~ perfume | *versátil* | fácil de gustar | verano | para~ todo | el~ año",
 13: "pero~ es | *tremendo* | lo~ rico | que~ es",
 14: "y~ creo | que~ este | va~ a~ ser | un~ *hit* | porque | le~ va~ a~ gustar | absolutamente | a~ todo | el~ mundo | un~ poquito | más | al~ público | masculino",
 17: "y~ yo creo | que~ va~ a~ ser | un~ perfume | que~ a~ la~ mitad | de~ las~ mujeres | les~ va | a~ *encantar* | les~ va | a~ *fascinar*",
 18: "y~ a~ la~ otra | mitad | van~ a~ decir | tiene | demasiado | intensa | la~ parte | del~ *café*",
 20: "por~ eso | me~ gustan | muchísimo | estos dos | lanzamientos | que~ hizo Riiffs | acá en *Madrid*",
 21: "déjenme | en~ los | *comentarios* | cuál | de~ los~ dos | va~ más | con~ su~ *estilo*",
}

def flash(t, a=0.5):
    """Transición: destello blanco corto + whoosh al cambiar de tema."""
    item(t - 0.03, t + 0.45, f'''<div class="abs" style="left:0;top:0;width:1080px;height:1920px;background:rgba(255,255,255,{a})" {d(in_=t - 0.02, anim="fade", dur=0.05, out=t + 0.05, outanim="fade", outdur=0.30)}></div>''')
    snd(t - 0.02, "whoosh_short", -23.0, pre=0.14)

def photo_panel(t, t_out, photo, name, kicker, y=292, h=440):
    """Foto ancha arriba al medio, detrás de él, con nombre (para una persona que nombra)."""
    src = asset(photo); t_out = out_on_cut(t_out); w = W_ - 2 * SAFE
    item(t - 0.05, t_out + 0.3, f"""<div class="abs broll" style="left:{SAFE}px;top:{y}px;width:{w}px;height:{h}px" {d(in_=t, anim="scale", dur=0.40, out=t_out, outanim="fade", outdur=0.22)}>
      <img src="{src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1 !important;transform:scale(1.06)" {d(in_=t - 0.05, anim="none", drift="0,0,0.012")}>
      <div class="broll-shade"></div>
      <div class="broll-chip" {d(in_=t + 0.18, anim="up", dist=14, dur=0.3)}><span style="color:var(--gold)">{kicker}</span> · {name}</div></div>""", layer="back")
    snd(t, "whoosh_soft", CARD_SND - 1.0, pre=0.22)

def plan():
    C = 540; TT = 1150; BH = 600
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    # ---- gancho + viaje: él caminando por Gran Vía en vez de una foto
    hook_tag(ts(0, "solamente") - 0.12, "Lanzamiento · Riiffs", "Hasta Madrid", top=1010, size=120)
    flag = f'<img src="{asset("flags/es.png")}" style="height:30px;width:auto;border-radius:5px;vertical-align:-5px;margin-right:10px;opacity:1 !important">'
    broll("broll/madrid_walk.jpg", ts(0, "Madrid") - 0.05, ts(0, "Lunar") - 0.28, 9, 114, 676, 434, h=BH, label=flag + "Madrid · España")
    t = ts(0, "Lunar")
    broll("broll/both.jpg", t, te(0, "marca") + 0.05, 9, 93, 676, 434, h=BH, snd_db=-60)
    snd(t - 0.85, "riser", -27.0)
    lockup(t, t + 0.12, t + 0.24, ts(0, "y Lunar") - 0.05, "LUNAR", "Blush", "Riiffs", cx=C, top=TT)
    snd(t - 0.03, "sub_hit", -26.0, hp=38, max_peak_db=-12.0)
    t = ts(0, "Lunar", 1)
    lockup(t, t + 0.12, t + 0.24, te(0, "marca") + 0.05, "LUNAR", "Pulse", "Los nuevos de Riiffs", cx=C, top=TT)
    # ---- la perfumista
    photo_panel(ts(2, "y hasta") - 0.05, te(3, "decir") + 0.1, "stock/elodie_entrevista.jpg", "Elodie Bernard", "La perfumista")
    gesture(ts(3, "importantísimo") - 0.05, 1.08, hold=0.5, release=1.4, ax=C)
    t = ts(4, "estos") - 0.05
    check_list(t, te(5, "nicho") + 0.25, "Perfumistas", [("Franceses", ts(4, "franceses")), ("Originales", ts(4, "originales")), ("Hacen nicho", ts(5, "nicho"))])
    gesture(ts(4, "originales") - 0.05, 1.08, hold=0.5, release=1.4, ax=C)
    # ---- Lunar Pulse
    t = ts(9, "Lunar")
    flash(t - 0.02)
    broll("broll/pulse.jpg", t, te(9, "fresca") + 0.1, 9, 108, 676, 434, h=BH, label="Lunar Pulse", snd_db=-60)
    lockup(t, t + 0.12, t + 0.24, te(9, "huele") + 0.02, "LUNAR", "Pulse", "El azul", cx=C, top=TT)
    snd(t - 0.03, "sub_hit", -26.0, hp=38, max_peak_db=-12.0)
    t_out = te(10, "tropical") + 0.05
    medal("fragrantica/note_bergamot.jpg", "Salida", "Bergamota", ts(10, "bergamota"), t_out, 0)
    medal("fragrantica/note_pomelo.jpg", "Salida", "Pomelo", ts(10, "cítrica"), t_out, 1, sound="pop_high")
    t_out = te(11, "especiado") + 0.30
    medal("fragrantica/note_cardamom.jpg", "Corazón", "Cardamomo", ts(11, "aromático"), t_out, 0)
    medal("fragrantica/note_pepper.jpg", "Corazón", "Pimienta<br>de Timur", ts(11, "especiado"), t_out, 1, sound="pop_high")
    check_list(ts(12, "Es") - 0.05, te(12, "año") + 0.15, "Lunar Pulse", [("Versátil", ts(12, "versátil")), ("Fácil de gustar", ts(12, "fácil")), ("Todo el año", ts(12, "todo"))])
    gesture(ts(13, "tremendo") - 0.05, 1.09, hold=0.5, release=1.4, ax=C)
    gesture(ts(14, "hit") - 0.05, 1.10, hold=0.6, release=1.6, ax=C)
    snd(ts(14, "hit") - 0.03, "stamp", -25.0)
    # ---- Lunar Blush
    t = ts(15, "Lunar")
    flash(t - 0.02)
    broll("broll/blush.jpg", t, ts(15, "vainilla") - 0.18, 9, 108, 676, 434, h=BH, label="Lunar Blush", snd_db=-60)
    lockup(t, t + 0.12, t + 0.24, te(15, "perfume") + 0.02, "LUNAR", "Blush", "El rosa", cx=C, top=TT)
    snd(t - 0.03, "sub_hit", -26.0, hp=38, max_peak_db=-12.0)
    t_out = te(15, "salida") + 0.10
    medal("fragrantica/note_vanilla.jpg", "Fondo", "Vainilla", ts(15, "vainilla"), t_out, 0)
    medal("fragrantica/note_coffee.jpg", "Para mí", "Café", ts(15, "café"), t_out, 1, sound="pop_high")
    pros_cons(ts(17, "a la mitad") - 0.05, te(18, "café") + 0.2, ts(18, "a la otra") - 0.04,
              [("Les encanta", ts(17, "encantar"))], [("Mucho café", ts(18, "café"))], head_pro="Una mitad", head_con="La otra")
    gesture(ts(17, "fascinar") - 0.05, 1.08, hold=0.4, release=1.2, ax=C)
    gesture(ts(19, "divisivo") - 0.05, 1.08, hold=0.5, release=1.8, ax=C)
    flash(ts(20, "Por") - 0.02, a=0.35)
    gesture(ts(20, "muchísimo") - 0.05, 1.08, hold=0.5, release=1.4, ax=C)
    cta_card(ts(21, "en los comentarios") - 0.06, 2.6, "Comenten", "¿Pulse<br>o <i>Blush</i>?")
    for x in SFX: x["k100"] -= 2.0          # el ruido del evento deja menos margen bajo la voz

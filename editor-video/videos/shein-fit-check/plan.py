# SHEIN — unboxing y prueba de ropa (campaña "Menswear Store Promotion: Anti-Gravity Fit Check"). Cuatro clips unidos en raw.mov
# (IMG_7793..7796, en ese orden). Tema: shein (blanco + acento camel de la chaqueta). Plano entero: los títulos y los subtítulos van
# sobre el short, nunca sobre la prenda que está mostrando. Campaña: SHEIN + tema en la portada, tiendas a buscar y seguir, cupón.
HFLIP = False            # la cámara no espeja: el logo de su remera queda del lado correcto y el anillo en la mano izquierda
END_WORD = (50, "especial")
# habitación vacía, paredes duras: la voz sonaba "adentro de una campana" (T60 0,65 s graves / 0,75-1 s en 630 Hz-1 kHz y 2,5-3 kHz).
# python3 -I work/dereverb.py audio/src_48k.wav audio/src_dry.wav --words analysis/src_words.json   (mix 0.85, piso -10 dB)
#   ganancia suavizada: la primera versión (sin suavizar) sonaba robótica; esta tiembla 3 veces menos (0,58 -> 0,18 dB)
# y en la cadena: sin el realce de 1,3 kHz y -1,5 dB en 900 Hz, la zona que más resuena en la sala
AUDIO = {"voice_src": "audio/src_dry.wav",
         "voice_chain": VOICE.replace("equalizer=f=1300:t=q:w=0.8:g=1.5", "equalizer=f=900:t=q:w=1.0:g=-1.5")}
EMPH = {"china", "semana", "vale", "pena", "bomber", "abrigado", "espectacular", "higienico", "cierre", "gamuza", "blanca",
        "bolsillos", "mentira", "tela", "suavecita", "franela", "calce", "elastizada", "recomiendo", "calidad", "cupon", "descuento"}
HIDE = {0: "una semana.", 10: "el L, me queda pero espectacular.", 24: "Está espectacular esta camperita.", 38: "Esta es la remera blanca.", 50: "cupón de descuento por si quieren hacer un pedido y van a tener un precio especial."}
CAPTIONS = {
 6: "una~ campera | [Ah, una bomber. Mirá qué bueno.]",
 9: "ah~ es súper | *abrigado*",
 18: "¡uh!~ esta | campera | está *buena* | ¿eh?",
 35: "[Bueno, una remera básica gris, está buena.]",
 22: "esperen | me~ voy~ a~ poner | una~ remera~ *blanca* | y~ vengo",
 43: "y~ esta~ es | la~ negra",
 47: "la~ *bomber* | no~ la~ *recomiendo* | porque~ no~ me | terminó~ de | convencer | la~ calidad | ni~ el~ *calce*",
 26: "ah~ mirá | es~ de | *mentira*",
 30: "esta~ creo~ que | valió | la~ *pena*",
 39: "[está bien ¿eh?] | parece~ que | el~ tamaño | está bien",
 50: "déjenme~ en~ los | comentarios | sus experiencias | con~ SHEIN | y~ les dejo | [un *cupón* de *descuento* por si quieren hacer un pedido y van a tener un precio especial]",
}
# plano entero: la prenda ocupa del cuello a la cintura (y ~400-1250); los subtítulos bajan al short
CAP_DY = {s: 110 for s in range(0, 51)}
CAP_DY.update({18: 300, 19: 300, 23: 260})     # la chaqueta en la mano llega hasta el short: subtítulos sobre las piernas
TT = 1270                # títulos y nombres de prenda: también abajo, sobre el short

def con_card(t, t_out, head, items):
    """Small card with only the against side (crosses light up as he says them)."""
    card(t, t_out, f'<div class="kicker pk">{head}</div>' + "".join(_li("cross", x, ti, t) for x, ti in items), 120 + 62 * len(items), name="con")
    snd(t, "whoosh_short", CARD_SND, pre=0.16)
    for _, ti in items: snd(ti - 0.04, "tick", TICK_SND, pan=-0.3)


def stores_card(t, t_out, stores):
    """Campaign card: the SHEIN stores to search and follow; they light up one by one."""
    check_list(t, t_out, "Buscá y seguí", stores)

def coupon_title(t, t_out, code, kicker="Cupón SHEIN", cx=540, top=1210):
    """The coupon code as a centred title over the shorts, big enough to read and screenshot; replaces the captions while it is up."""
    item(t - 0.05, t_out + 0.25, f"""
 <div class="center" style="left:{_dx(cx)}px;top:{top}px"><div class="titlebox">
   <div class="glow" style="width:900px;margin-left:-450px" {d(in_=t - 0.03, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="kw-lab pill" style="margin-top:0" {d(in_=t - 0.03, anim="up", dist=16, dur=0.30, out=t_out, outanim="fade", outdur=0.16)}><b>{kicker}</b></div><br>
   <div class="glass" style="display:inline-block;margin-top:16px;padding:20px 34px 22px;font:800 60px/1 var(--sans);letter-spacing:.01em;color:var(--white);white-space:nowrap" {d(in_=t + 0.08, anim="pop", dur=0.36, out=t_out, outanim="fade", outdur=0.18)}>{code}</div>
 </div></div>""", cls="kw")
    snd(t - 0.03, "sub_hit", -26.0, hp=38, max_peak_db=-12.0); snd(t - 0.01, "shimmer_short", -27.0)

def plan():
    C = 540
    # ---- zooms: un golpe suave en cada remate; vuelven solos en los cortes
    zkey(0.0, 1.10, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "vale la pena") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(6, "bomber") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(10, "espectacular") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(11, "papel") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(23, "Ahora") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(24, "espectacular") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(26, "mentira") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(31, "Miren") - 0.05, 1.10, until_cut=True, ax=C)
    gesture(ts(41, "suavecita") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(47, "no la recomiendo") - 0.05, 1.08, until_cut=True, ax=C)
    gesture(ts(50, "cupón") - 0.05, 1.07, until_cut=True, ax=C)

    # ---- portada / gancho: SHEIN + el tema, centrado desde el cuadro 0
    hook_tag(ts(0, "tardó") - 0.25, "Fit check · SHEIN", "¿Vale la<br>pena?", top=760)
    t = ts(0, "una semana")
    big_title(t, title_out(1, "Gasté"), "1", "Semana · desde China", cx=C, top=TT)

    # ---- look 1: la bomber
    t = ts(6, "Ah")
    lockup(t, ts(6, "bomber"), ts(6, "Mirá"), title_out(9, "Ah"), "BOMBER", "Negra", "Look&nbsp;1", cx=C, top=TT, scale=0.9)
    big_title(ts(10, "el L"), title_out(11, "Venía"), "L", "Talle perfecto", cx=C, top=TT)
    # a favor mientras está centrado; después se corre a la izquierda (cabeza detrás de la tarjeta): el contra va aparte
    check_list(ts(9, "abrigado") - 0.05, ts(10, "perfecto") + 0.75, "Bomber",
               [("Abrigada", ts(9, "abrigado")), ("Talle L", ts(10, "perfecto"))])
    con_card(ts(12, "el cierre") - 0.05, te(12, "menos") + 0.25, "En contra", [("El cierre", ts(12, "cierre"))])

    # ---- look 2: la chaqueta símil gamuza
    t = ts(24, "Está")      # el nombre entra cuando ya la tiene puesta (en la mano la chaqueta llena el cuadro)
    lockup(t, ts(24, "espectacular"), ts(24, "camperita"), title_out(25, "No"), "CHAQUETA", "Gamuza", "Símil&nbsp;·&nbsp;Look&nbsp;2", cx=C, top=TT, scale=0.9)
    snd(ts(23, "Ahora") - 0.05, "whoosh_soft", -25.0, pre=0.22)                         # cambio de remera: el corte con aire
    # sale antes de «ah, mirá»: después se acerca y la chaqueta llena el cuadro
    pros_cons(ts(24, "espectacular") - 0.05, ts(26, "Ah") - 0.10, ts(25, "bolsillos") - 0.05,
              [("Calce", ts(24, "espectacular"))], [("Sin bolsillos", ts(25, "bolsillos"))])
    for e in SFX:   # la entrada cae sobre «Está espectacular»: más bajo, ≥8 dB bajo la voz
        if ts(24, "Está") - 0.3 < e["t"] < ts(24, "espectacular") + 0.4: e["k100"] -= 4.5

    # ---- look 3: las remeras básicas
    t = ts(38, "Esta")      # la remera gris a cámara llena el cuadro: sin texto encima; el nombre entra con la blanca puesta
    lockup(t, ts(38, "remera"), ts(38, "blanca"), title_out(39, "Parece"), "REMERAS", "Básicas", "Look&nbsp;3&nbsp;·&nbsp;Gris, blanca y negra", cx=C, top=TT, scale=0.9)
    check_list(ts(40, "de franela") - 0.30, te(42, "calce") + 0.25, "Remera blanca",
               [("Buen talle", ts(40, "de franela") - 0.15), ("Tipo franela", ts(40, "franela")), ("Muy suave", ts(41, "suavecita")), ("Buen calce", ts(42, "calce"))])

    # ---- veredicto
    # la tarjeta sale cuando levanta la bomber (la taparía); el «no la recomiendo» queda en los subtítulos sobre la prenda
    check_list(ts(46, "me quedo") - 0.05, ts(47, "La bomber") - 0.45, "Me quedo con",
               [("Chaqueta", ts(46, "con")), ("Remeras", ts(46, "estas"))])

    # ---- campaña: tiendas a buscar y seguir + cupón (va hasta el final, para la captura)
    t = ts(50, "déjenme") - 0.05
    stores_card(t, DUR, [("AKNOTIC", t + 0.35), ("VeloEdit", t + 0.70)])
    coupon_title(ts(50, "cupón") - 0.05, DUR, "M123aguscorreas5301")
    # con la voz sin eco hay menos voz alrededor de los efectos: todos 1 dB más bajos, y más los que caen sobre
    # «el cierre» y «de franela / suavecita» (≥8 dB bajo la voz)
    for e in SFX:
        e["k100"] -= 1.0
        if e["name"] == "whoosh_short" and (abs(e["t"] - (ts(12, "el cierre") - 0.05)) < 0.06 or abs(e["t"] - (ts(40, "de franela") - 0.30)) < 0.06):
            e["k100"] -= 5.0
        elif e["name"] == "tick" and (abs(e["t"] - (ts(12, "cierre") - 0.04)) < 0.06 or ts(40, "de franela") - 0.5 < e["t"] < te(41, "suavecita") + 0.2):
            e["k100"] -= 2.0

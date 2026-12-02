# Shein, versión B — mismo crudo reordenado: arranca con el chiste, suma el aparte del pantalón, el segundo pantalón y la lavadora; cierra con el precio y el código.
HFLIP = False
END_WORD = (46, "descuento")
EMPH = set("inundado cague loteria seguro clasico estilo zafar calidad fresco xl grandes lavadora secadora talle perfecto descuento".split())
HIDE = {2: "tres consejos", 8: "pero el primer consejo que te voy a dar es que", 13: "Lo que me lleva al segundo tip",
        28: "El último consejo que tengo para darte creo que es el más importante de todos", 42: "150 dólares"}
CAPTIONS = {
 1: "me~ pedí | todo esto | en Shein | y~ creo que | la *cagué*",
 2: "así~ que | te~ voy a~ dar | [tres consejos] | para~ que | no~ te pase | lo mismo | que~ a~ mí",
 12: "obviamente | la camisa | adentro | también suma",
 41: "ah~ y~ no~ les | di~ el dato | más importante",
 44: "así~ que bastante | bastante~ bien | el precio",
 46: "ustedes también | se~ lo pueden | pedir | y~ con mi código | que~ les dejo | acá~ en~ la | descripción | de~ este video | van~ a tener | *descuento*",
}

def tip(t, t_out, kicker, head, sub=None, top=860, enter="pop", across=False):
    """Título de consejo: placa blanca centrada, texto negro."""
    t_out = t_out if across else out_on_cut(t_out)
    s = f'<div class="tip-s" {d(in_=t + 0.28, anim="up", dist=14, dur=0.30)}>{sub}</div>' if sub and enter != "none" else (f'<div class="tip-s">{sub}</div>' if sub else "")
    h = f'<div class="tip-h" {d(in_=t + 0.10, anim="up", dist=22, dur=0.32)}>{head}</div>' if enter != "none" else f'<div class="tip-h">{head}</div>'
    item(t - 0.05 if enter != "none" else t, t_out + 0.25, f"""<div class="center" style="top:{top}px"><div class="tip" {d(in_=t - 0.03 if enter != "none" else t, anim=enter, dur=0.34, out=t_out, outanim="down", outdur=0.18)}>
      <div class="tip-k">{kicker}</div>{h}{s}</div></div>""", cls="kw")
    if enter != "none": snd(t - 0.05, "whoosh_short", CARD_SND - 3.5, pre=0.16); snd(t + 0.06, "pop_high", POP_SND - 5.0)

def page(t, t_out, left=64, top=560, w=340):
    t_out = out_on_cut(t_out)
    item(t - 0.05, t_out + 0.25, f"""<div class="abs phone" style="left:{left}px;top:{top}px;width:{w}px" {d(in_=t - 0.03, anim="up", dist=60, dur=0.40, out=t_out, outanim="down", outdur=0.20)}>
      <img src="{asset('shein/page.png')}" {d(in_=t, anim="none", drift="0,-6,0.010")}></div>""")
    snd(t - 0.05, "whoosh_soft", -24.0, pre=0.22)

def plan():
    global AY, AX
    AX, AY = 540, 430
    zkey(0.0, 1.10); zkey(0.45, 1.0, "out")
    gesture(ts(0, "inundado") - 0.05, 1.10, until_cut=True)
    gesture(ts(1, "cagué") - 0.05, 1.08, hold=0.5, release=1.4)
    gesture(ts(8, "pero") - 0.05, 1.09, hold=1.6, release=1.6)
    gesture(ts(11, "que no es para nada") - 0.05, 1.08, hold=0.8, release=1.6)
    gesture(ts(18, "no esperes") - 0.05, 1.09, until_cut=True)
    gesture(ts(25, "zafa") - 0.05, 1.08, until_cut=True)
    gesture(ts(28, "El último") - 0.05, 1.09, hold=2.0, release=1.6)
    gesture(ts(36, "lavadora") - 0.05, 1.08, hold=0.8, release=1.6)
    gesture(ts(38, "pedite") - 0.05, 1.10, until_cut=True)
    gesture(ts(42, "150") - 0.05, 1.10, hold=0.9, release=1.8)
    gesture(ts(46, "descuento") - 0.05, 1.07, hold=0.3, release=1.0)

    page(ts(1, "Shein") - 0.10, te(1, "cagué") + 0.25)
    tip(ts(2, "tres consejos"), te(2, "mí") + 0.2, "Antes de pedir en Shein", "3 consejos")
    tip(ts(8, "pero"), ts(8, "si vas") + 1.1, "Consejo 01", "Lo clásico,<br>lo seguro")
    tip(ts(13, "Lo que"), te(13, "tip") + 0.5, "Consejo 02", "Es barato:<br>se nota")
    tip(ts(28, "El último"), ts(29, "es que") + 0.9, "Consejo 03", "Tu talle,<br>no uno más")
    # ---- cierre: precio total y código en pantalla hasta el final
    code = ("Código de descuento Shein", "NB5Q8", "Buscalo en la app y obtené tu cupón")
    tip(ts(41, "y no les"), DUR + 1.0, *code, top=1420, across=True)   # el código queda fijo hasta el final, también a través del último corte
    tip(ts(42, "150"), te(43, "recién") + 0.1, "Todo el pedido", "150 USD")

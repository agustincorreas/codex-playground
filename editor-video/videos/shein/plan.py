# Shein — 3 consejos para pedir ropa (crudo unido: IMG_7041 + IMG_7045 + IMG_7046). Estilo limpio: subtítulos, títulos de consejo al centro, página de Shein sobreimpresa.
HFLIP = False
END_WORD = (49, "precio")
EMPH = set("cague loteria seguro clasico inundado calidad barata xl grandes talle perfecto descuento semana".split())
HIDE = {1: "tres consejos", 7: "pero el primer consejo que te voy a dar es que", 13: "Lo que me lleva al segundo tip",
        28: "El último consejo que tengo para darte creo que es el más importante de todos", 47: "150 dólares"}

CAPTIONS = {
 0: "me~ pedí | todo esto | en Shein | y~ creo que | la *cagué*",
 1: "así~ que | te~ voy a~ dar | [tres consejos] | para~ que | no~ te pase | lo mismo | que~ a~ mí",
 23: "y~ no tiene | la misma | *calidad* | que~ una camisa | buena | en~ los botones | y~ en~ las | terminaciones | se nota | que~ es *barata*",
 42: "ustedes también | se~ lo pueden | pedir | y~ con mi código | que~ les dejo | acá~ en~ la | descripción | de~ este video | van~ a tener | *descuento*",
 46: "ah~ y~ no~ les | di~ el dato | más importante",
 49: "así~ que bastante | bastante~ bien | el precio",
}

def tip(t, t_out, kicker, head, sub=None, top=830):
    """Título de consejo: placa negra centrada en pantalla, número arriba y la idea en grande."""
    t_out = out_on_cut(t_out)
    s = f'<div class="tip-s" {d(in_=t + 0.28, anim="up", dist=14, dur=0.30)}>{sub}</div>' if sub else ""
    item(t - 0.05, t_out + 0.25, f"""<div class="center" style="top:{top}px"><div class="tip" {d(in_=t - 0.03, anim="pop", dur=0.34, out=t_out, outanim="down", outdur=0.18)}>
      <div class="tip-k">{kicker}</div><div class="tip-h" {d(in_=t + 0.10, anim="up", dist=22, dur=0.32)}>{head}</div>{s}</div></div>""", cls="kw")
    snd(t - 0.05, "whoosh_short", CARD_SND - 3.5, pre=0.16); snd(t + 0.06, "pop_soft", POP_SND - 5.0)

def page(t, t_out, left=656, top=470, w=360):
    """Captura de la página de Shein, como un teléfono flotando al costado."""
    t_out = out_on_cut(t_out)
    item(t - 0.05, t_out + 0.25, f"""<div class="abs phone" style="left:{left}px;top:{top}px;width:{w}px" {d(in_=t - 0.03, anim="up", dist=60, dur=0.40, out=t_out, outanim="down", outdur=0.20)}>
      <img src="{asset('shein/page.png')}" {d(in_=t, anim="none", drift="0,-6,0.010")}></div>""")
    snd(t - 0.05, "whoosh_soft", -24.0, pre=0.22)

def plan():
    global AY, AX
    AX, AY = 540, 430
    # ---- zooms: entrada, y un empujón suave en cada consejo y en los remates
    zkey(0.0, 1.08); zkey(0.40, 1.0, "out")
    gesture(ts(4, "lotería") - 0.05, 1.08, until_cut=True)
    gesture(ts(7, "pero") - 0.05, 1.09, hold=1.6, release=1.6)
    gesture(ts(12, "inundado") - 0.05, 1.10, until_cut=True)
    gesture(ts(18, "no esperes") - 0.05, 1.08, hold=1.2, release=1.6)
    gesture(ts(23, "barata") - 0.05, 1.08, until_cut=True)
    gesture(ts(28, "El último") - 0.05, 1.09, hold=2.0, release=1.6)
    gesture(ts(34, "XL") - 0.05, 1.08, hold=0.6, release=1.6)
    gesture(ts(38, "pedite") - 0.05, 1.10, until_cut=True)
    gesture(ts(42, "descuento") - 0.05, 1.07, hold=0.4, release=1.4)
    gesture(ts(47, "150") - 0.05, 1.10, hold=0.9, release=1.8)

    # ---- gancho: Shein en pantalla y el "3 consejos"
    page(ts(0, "Shein") - 0.10, te(0, "cagué") + 0.25)
    tip(ts(1, "tres consejos"), te(1, "mí") + 0.2, "Para pedir ropa en Shein", "3 consejos")
    # ---- los tres consejos, como título al centro
    tip(ts(7, "pero"), ts(7, "si vas") + 1.1, "Consejo 1", "Andá a<br>lo seguro")
    tip(ts(13, "Lo que"), te(13, "tip") + 0.5, "Consejo 2", "No esperes<br>la mejor calidad")
    tip(ts(28, "El último"), ts(29, "es que") + 0.9, "Consejo 3", "Pedí<br>tu talle", "No pidas talles de más")
    # ---- cierre: código y precio total
    tip(ts(42, "y con mi código"), te(44, "casa") + 0.15, "Código de descuento Shein", "NB5Q8", "Buscalo en la app y obtené tu cupón", top=1420)
    tip(ts(47, "150"), te(48, "recién") + 0.1, "Todo el pedido", "150 USD")

# Piezas compartidas por las versiones A y B de Pazzaglia (se ejecuta desde plan.py / planB.py)
HFLIP = False
END_WORD = (55, "favorito")
EMPH = {"sexy", "nocturno", "limon", "mentita", "frutal", "gourmand", "vainilla", "favorito", "hypeadas", "hypeado", "cannabis", "impresionante", "loco", "verde", "mejor"}
HIDE = {4: "Lorenzo Pazzaglia", 20: "Sex Sea", 22: "Ginfusion", 24: "Tropikalys Karma", 35: "Van Py Rhum", 38: "Black Sea", 40: "Speachless", 46: "Eh"}
END_HOLD = 0.6
CAP_DY = {5: -330, 6: -330, 55: -330, 100: -330, 101: -330}      # planos enteros: sobre las camisas, no sobre la mesada iluminada
FACU, AGUS, JERE = 230, 540, 870            # x de cada cabeza en el cuadro entero

def who(t, x, s=1.5, push=0.03, t_end=None, top=207):
    """Reencuadre sobre el que habla: su cabeza queda a ~y 860 y arriba queda lugar para el perfume."""
    w = 1080 / s; x0 = min(max(0, x - w / 2), 1080 - w); y0 = 780 - 860 / s
    frame_on(t, x0, y0, s, push=push, t_end=t_end)
def wide(t, t_end=None, push=0.02):
    ZOOM.append({"t": round(t, 4), "s": 1.0, "ax": 540, "ay": 900, "ease": "cut"})
    if t_end: ZOOM.append({"t": round(t_end - 0.0005, 4), "s": 1 + push, "ax": 540, "ay": 900, "ease": "linear"})

def pick(t, t_out, img, name, kick, notes=(), y=318, h=400, size=92, x=None):
    """Un perfume nombrado: frasco y nombre en la franja de arriba, DETRÁS de las cabezas. notes = [(imagen, texto, tiempo)]"""
    t_out = out_on_cut(t_out); src = asset(img)
    chips = "".join(f"""<div style="display:flex;align-items:center;gap:12px;background:rgba(11,14,19,.9);border-radius:50px;padding:7px 24px 7px 7px" {d(in_=tn - 0.04, anim="pop", dur=0.32)}>
        <img src="{asset(i)}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;opacity:1 !important"><span style="font:800 30px/1 var(--sans);color:#fff">{n}</span></div>""" for i, n, tn in notes)
    pos = f"left:{x}px" if x is not None else "left:72px;width:936px;justify-content:center"
    item(t - 0.05, t_out + 0.3, f"""<div class="abs" style="{pos};top:{y}px;height:{h}px;display:flex;align-items:center;gap:34px">
      <img src="{src}" style="height:{h}px;width:auto;flex:none;filter:drop-shadow(0 16px 24px rgba(0,0,0,.42))" {d(in_=t - 0.04, anim="up", dist=130, dur=0.40, out=t_out, outanim="down", outdur=0.20)}>
      <div {d(in_=t + 0.04, anim="up", dist=60, dur=0.36, out=t_out, outanim="down", outdur=0.20)}>
        <div class="pill" style="background:rgba(11,14,19,.9);color:var(--gold)">{kick}</div>
        <div style="margin-top:16px;font:900 {size}px/.95 var(--sans);letter-spacing:-.03em;color:#fff;white-space:nowrap;text-shadow:0 0 7px rgba(0,0,0,.45),0 3px 4px rgba(0,0,0,.6),0 8px 30px rgba(0,0,0,.55)">{name}</div>
        {f'<div style="display:flex;gap:14px;margin-top:20px;height:86px">{chips}</div>' if chips else ''}</div></div>""", layer="back")
    LAYOUT.append(("pick", round(t, 2), round(t_out, 2), name))
    snd(t - 0.04, "whoosh_short", CARD_SND - 1.0, pre=0.14); snd(t + 0.12, "pop_soft", POP_SND)
    for _, _, tn in notes: snd(tn - 0.04, "pop_high", POP_SND - 1.0)

def lineup(t, rows, y=330, h=300):
    """Cierre: el elegido de cada uno sale de atrás de su cabeza. rows = [(imagen, nombre, x, tiempo)]"""
    for img, name, x, tn in rows:
        item(tn - 0.05, DUR, f"""<div class="abs" style="left:{x - 180}px;top:{y}px;width:360px;text-align:center" {d(in_=tn, anim="rise", dur=0.44, dist=230.0)}>
          <img src="{asset(img)}" style="height:{h}px;width:auto;opacity:1 !important;filter:drop-shadow(0 12px 20px rgba(0,0,0,.4))"></div>""", layer="back")
        snd(tn, "pop_soft", POP_SND)

def intro(t0):
    who(t0, AGUS, t_end=ts(4, "Lorenzo") - 0.05)
    card_of("agus", ts(4, "Tenemos") + 0.02, ts(4, "Lorenzo") - 0.32)
    t = ts(4, "Lorenzo") - 0.05; wide(t, ts(5, "y de"))
    logo_title(t + 0.05, ts(5, "y de") - 0.25, "stock/logo_pazzaglia.png", w=330, top=330)
    who(ts(5, "y de"), AGUS, t_end=ts(6, "y") - 0.04)
    c = next_cut(ts(6, "marca")); wide(ts(6, "y") - 0.04, c)
    return c

def facu(t):
    k = next_cut(t); who(t, FACU, t_end=k)
    card_of("facu", ts(19, "Bueno") - 0.05, k - 0.30)
    k2 = next_cut(k + 0.1); who(k + 0.0005, FACU, s=1.62, t_end=k2)
    pick(ts(20, "Sex") - 0.03, k2 - 0.23, "extra/sex-sea.png", "Sex-Sea", "N.º 3")
    k3 = ts(24, "Y") - 0.04; who(k2 + 0.0005, FACU, t_end=k3)
    pick(ts(22, "Ginfusion"), k3 - 0.24, "extra/gin-fusion.png", "Ginfusion", "N.º 2", [("fragrantica/limon.jpg", "Limón", ts(23, "limón")), ("fragrantica/menta.jpg", "Menta", ts(23, "mentita"))])
    end = next_cut(ts(26, "vida")); t = ts(24, "Tropikalys")
    who(k3, FACU, s=1.62, t_end=t - 0.05); who(t - 0.05, FACU, t_end=end)
    pick(t, end - 0.23, "extra/tropikalys-karma.png", "Tropikalys<br>Karma", "El favorito de Facu")
    for e in SFX:
        if ts(24, "Tropikalys") - 0.2 < e["t"] < end: e["k100"] -= 1.5      # acá la voz de Facu está más baja
    return end

def jere(t):
    k = next_cut(t); a = ts(36, "Si") - 0.05; b = ts(37, "Bastante") - 0.05
    who(t, JERE, t_end=a); who(a, JERE, s=1.62, t_end=b); who(b, JERE, t_end=k)
    card_of("jere", t + 0.05, ts(35, "Rhum") - 0.10)
    pick(ts(35, "Rhum") + 0.10, b - 0.1, "extra/van-py-rhum.png", "Van Py<br>Rhum", "El favorito de Jere", [("fragrantica/vainilla.jpg", "Vainilla", ts(35, "vainilla"))])
    return k

def agus(t):
    k = next_cut(t); k2 = next_cut(k + .1); k3 = next_cut(k2 + .1)
    who(t, AGUS, t_end=k); who(k + 0.0005, AGUS, s=1.62, t_end=k2)
    pick(ts(38, "Black"), ts(39, "bajó") - 0.1, "extra/black-sea.png", "Black Sea", "Su top 1 hasta ahora")
    f0 = ts(44, "Tiene") - 0.04; f1 = ts(46, "Eh") - 0.04; m = ts(42, "es") - 0.04
    who(k2 + 0.0005, AGUS, t_end=k3); who(k3 + 0.0005, AGUS, t_end=m); who(m, AGUS, s=1.62, t_end=f0)
    pick(ts(40, "Speachless"), ts(43, "Bueno") - 0.1, "extra/speachless.png", "Speachless", "El favorito de Agus")
    who(f0, FACU, t_end=f1)
    k = next_cut(f1); k2 = next_cut(k + .1)
    who(f1, AGUS, t_end=k); who(k + 0.0005, AGUS, s=1.62, t_end=k2)
    return k2

def cierre(t):
    wide(t + 0.0005, DUR, 0.03)
    lineup(t, [("extra/tropikalys-karma.png", "", FACU, ts(55, "díganos")), ("extra/speachless.png", "", AGUS, ts(55, "ustedes")), ("extra/van-py-rhum.png", "", JERE, ts(55, "conocen"))], y=380)

CARDS = {"agus": ("ig/agus.png", "agus.correas", "351 mil", 540, 640), "facu": ("ig/facu.png", "facusierra._", "241 mil", 345, 652), "jere": ("ig/jere.png", "jeremiasperfumado", "184 mil", 740, 652)}
def card_of(k, t, t_out):
    ig_card(t, t_out, *CARDS[k], dist=230)

def body():
    """La versión A. Las de prueba (B, C) usan las mismas secciones en otro orden y con sus propios who / pick / lineup / card_of."""
    c = intro(next_cut(ts(4, "Tenemos") - 0.6) + 0.0005 if ts(4, "Tenemos") > 1 else 0.0)
    c = facu(c + 0.0005); c = jere(c + 0.0005); c = agus(c + 0.0005); cierre(c)

CAP_BODY = {
 4: "tenemos enfrente | nuestro | toda~ la~ colección | de~ perfumes | [de Lorenzo Pazzaglia]",
 5: "es~ una~ de~ las | marcas nicho | más *hypeadas* | y~ de~ las~ que~ todos | los~ reseñadores | están hablando",
 19: "bueno esto | cambia todos | los~ días | pero~ mi | top 3 | te~ voy a~ poner",
 21: "este~ es | justamente | para~ mí~ el~ perfume | más *sexy* | y~ *nocturno* | de~ todos",
 22: "para~ mí | uno~ de~ los | mejores perfumes | con~ *limón* | que~ he probado | en~ mi~ vida | [Ginfusion]",
 24: "y~ por | lo~ que~ tiene | que~ ser | sí~ o~ sí | el~ *mejor* perfume | de~ la~ marca | el~ más *hypeado* | el~ más conocido | [Tropikalys Karma]",
 25: "72 | horas en~ piel",
 26: "el~ *mejor* | perfume *frutal* | que~ probé también | en~ mi~ vida",
 37: "bastante | duración | 100% | *nocturno* | y~ por~ diferencia | mi~ *favorito*",
 38: "y~ en~ mi~ caso | como saben | yo había elegido | como | top 1 | de~ la~ marca | [a Black Sea]",
 39: "un~ perfume | que~ me~ sigue | encantando | pero bajó | al | top 2",
 41: "un~ perfume | *frutal* | pero~ no~ es | el~ típico *frutal*",
 43: "bueno | Facu me dice | que~ tiene | una~ nota | de~ *cannabis*",
 44: "tiene~ una | nota de~ *cannabis* | muy~ rica",
}

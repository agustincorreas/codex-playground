# AXE Fragancias Finas x Catch, kit perfumista (cata a ciegas). Bloques comunes a la versión historia y a la versión reel.
# Notas de cada fragancia: placa "Fragancias finas" del brief. Logo de AXE: archivo del brief de la agencia.
HFLIP = False
C = 540
def anchas(): globals()['column'] = lambda *a, **k: 280      # la cabeza empieza en x~400: hay lugar; lo que levanta con la mano pasa por delante
def titulo(t, t_out, nombre, pill=None, top=1452, size=112, num=None, snd_=True):
    """Nombre de la fragancia (o puesto) sobre el frente liso de la caja, en lugar del subtítulo."""
    t_out = out_on_cut(t_out)
    n = f'<span style="font:900 .74em/1 var(--sans);color:var(--white);margin-right:.28em">{num}</span>' if num else ""
    p = f'<br><div class="kw-lab pill" style="margin-top:14px;text-transform:none;letter-spacing:.03em;font-size:31px" {d(in_=t + 0.14, anim="up", dist=14, dur=0.28, out=t_out, outanim="fade", outdur=0.16)}>{pill}</div>' if pill else ""
    item(t - 0.05, t_out + 0.25, f"""<div class="center" style="left:0;top:{top}px"><div class="titlebox">
   <div class="kw-num goldtext" style="font-size:{size}px;line-height:1.02;letter-spacing:-.01em;white-space:nowrap" {d(in_=t - 0.03, anim="up", dist=34, dur=0.32, out=t_out, outanim="down", outdur=0.16)}>{n}{nombre}</div>{p}</div></div>""", cls="kw")
    if snd_: snd(t - 0.05, "whoosh_soft", -24.0, pre=0.22)
def luckra(t, t2, t_out, top=1440):
    """Revelación: AXE ft. Luck Ra; la bajada cambia de 'Blue Lavender · Edición limitada' al mensaje del brief."""
    t_out = out_on_cut(t_out)
    pill = lambda a, b, tx, last: f'<div class="kw-lab pill" style="position:absolute;left:0;right:0;margin:0 auto;width:max-content;text-transform:none;letter-spacing:.02em;font-size:35px" {d(in_=a, anim="up", dist=14, dur=0.26, out=b, outanim="fade", outdur=0.14)}>{tx}</div>'
    item(t - 0.05, t_out + 0.25, f"""<div class="center" style="left:0;top:{top}px">
   <div style="display:flex;align-items:center;justify-content:center;gap:26px" {d(in_=t - 0.03, anim="up", dist=40, dur=0.34, out=t_out, outanim="down", outdur=0.18)}>
     <img src="{asset('axe/axe_logo.png')}" style="height:86px;width:auto;opacity:1 !important;filter:drop-shadow(0 5px 14px rgba(0,0,0,.55))">
     <span class="goldtext" style="font:italic 400 98px/1.05 var(--serif);white-space:nowrap;padding-right:.06em">ft. Luck Ra</span></div>
   <div style="position:relative;height:70px;margin-top:12px">{pill(t + 0.16, t2 - 0.16, '<b>Blue Lavender</b> · Edición limitada', 0)}{pill(t2, t_out, 'Huele de lujo <b>como un perfume</b>', 1)}</div></div>""", cls="lk")
    snd(t - 0.03, "sub_hit", -25.5, hp=38, max_peak_db=-12.0); snd(t - 0.01, "shimmer_short", -27.0)
def medalla_der(img, kick, name, t, t_out, x=812, y=300):
    """Medallón a la derecha de la cabeza: a la izquierda está el envase en la mano."""
    t_out = out_on_cut(t_out)
    item(t - 0.08, t_out + 0.3, f'<div class="abs medal" style="left:{x}px;top:{y}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}><img src="{asset(img)}"></div>'
         f'<div class="abs note-lab" style="left:{x - 30}px;top:{y + 200}px;width:250px" {d(in_=t + 0.06, anim="up", dist=16, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}><div class="note-chip"><div class="kicker gold">{kick}</div><div class="note-name">{name}</div></div></div>', layer="back")
    snd(t - 0.05, "pop_soft", POP_SND, pan=0.3)
def kit(fin):
    brand_badge(ts(5, "Axe") - 0.05, ts(5, "kit") - 0.1, "AXE", "axe/axe_logo.png", kicker="Kit de")
    check_list(ts(5, "kit") + 0.12, fin, "Kit perfumista", [("Fragancias", ts(5, "fragancias")), ("Antifaz", ts(6, "antifaz")), ("Tiras olfativas", ts(7, "tiras")), ("Café", ts(9, "café"))])
def ellas(sent, texto, x=None, dur=0.75, top=290):
    """Lo que dicen las asistentes (fuera de cámara): globo blanco arriba, distinto de los subtítulos de Agus."""
    ws = [w for w in E["words"] if w["sent"] == sent] if sent != 55 else [w for w in E["words"] if w["sent"] == 55][-1:]
    t, t_out = ws[0]["s"], max(ws[-1]["e"] + 0.25, ws[0]["s"] + dur)
    if sent == 62: t, t_out = t - 0.06, next_cut(t) - 0.11       # se va antes del corte al plano del top
    pos = f"left:{x}px" if x else "left:0;right:0;margin:0 auto"
    item(t - 0.08, t_out + 0.12, f'<div class="abs globo" style="{pos};top:{top}px;width:max-content" {d(in_=t - 0.06, anim="pop", dur=0.24, out=t_out, outanim="fade", outdur=0.1)}>{texto}</div>', cls="lk")
def respuestas(si=830, y3=290):
    ellas(34, "¡Ahí va<br>el primero!", 72); ellas(38, "¡Sí!", si); ellas(41, "Ahí va<br>el segundo", 72); ellas(55, "¡Sí!", si); ellas(57, "Y el<br>tercero…", 770, top=y3); ellas(62, "¡Sí!", si)
def frasco(img, t, t_out, left=34, top=290, h=800):
    """Frasco oficial recortado, sin nada alrededor, grande en la columna libre a la izquierda de la cabeza (a la derecha van los botones de Instagram)."""
    item(t - 0.08, t_out + 0.25, f'<div class="abs" style="left:{left}px;top:{top}px" {d(in_=t - 0.05, anim="up", dist=70, dur=0.32, out=t_out, outanim="fade", outdur=0.14)}><img src="{asset(img)}" style="display:block;height:{h}px;width:auto;filter:drop-shadow(0 16px 26px rgba(0,0,0,.5))"></div>', cls="lk")
def hay(s_, p_): return any(w["sent"] == s_ and w["w"].lower().strip(".,") == p_ for w in E["words"])
def notas(s_, ps): return [(p.capitalize(), ts(s_, p)) for p in ps if hay(s_, p)]
WV, BL, CS = "Cedro · Pachulí", "Lavanda · Manzana · Vainilla", "Manzana · Ámbar"
def cata1():
    check_list(ts(36, "huele"), ts(37, "White") - 0.2, "Primera", notas(36, ["fresco", "aromático", "amaderado", "elegante"]))
def error2(): check_list(ts(44, "Esto"), te(45, "Spritz") + 0.1, "Segunda", notas(44, ["frutal", "fresco", "dulce"]))
def cata2():
    check_list(ts(54, "siente"), ts(55, "Blue") - 0.2, "Segunda", notas(54, ["aromático", "fresco", "frutal"]))
def antifaz():
    if E["mask_at"]: snd(E["mask_at"], "whoosh_soft", -24.0, pre=0.1)
CAPTIONS = {1: "los~ perfumes | muchas veces | nos entran | por~ los~ *ojos* | en~ vez~ de | por~ la~ *nariz*",
 5: "por~ eso~ *Axe* | me mandó | este kit | con~ su~ colección | de~ *fragancias~ finas*", 7: "*tiras olfativas*", 9: "y *café* | que~ en~ este~ caso | no~ lo | vamos~ a~ *usar*",
 14: "bueno~ y~ acá | tengo | mi *asistente* | que~ me | pasa | el *antifaz*", 58: "a~ ver | el~ tercero",
 42: "a~ ver | vamos~ con | el~ segundo", 59: "bueno~ el~ tercero | sí | es *inconfundible*", 73: "pero~ el | [puesto número 1] | es | sin~ lugar~ a~ dudas | [Blue Lavender]"}
VOCES = {34: "Ahí va el primero", 38: "Sí", 41: "Ahí va el segundo", 46: "No", 57: "Y el tercero", 62: "Sí"}

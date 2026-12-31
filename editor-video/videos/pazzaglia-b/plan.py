# Pazzaglia, versión B (reel de prueba de JERE): otra edición, no solo otro arranque. Orden: traba de Jere (blanco y negro) -> presentación corta ->
# Jere -> Facu -> Agus -> cierre. Tema "boxes", planos más cerrados, frasco gigante detrás. EDL: edl/edlB2.json (reorder_edl.py).
exec(open(f"{VIDEO}/../pazzaglia/common.py").read())
CAPTIONS = {**CAP_BODY, 101: "bueno yo | me~ quedo | con~ diferencia | con~ Van | cómo? | van? | ay se me | *trabó*"}
CAP_DY = {55: -160}
BW = [0.0, ts(6, "y") - 0.09]
END_HOLD = 0.6
Z = {1.5: 1.72, 1.62: 1.95}; HY = 1010                       # más cerca que en la A y con la cabeza más abajo
def geo(x, s):
    w = 1080 / s; return min(max(0, x - w / 2), 1080 - w), 780 - HY / s
def who(t, x, s=1.5, push=0.055, t_end=None, top=None):
    s = Z.get(s, s); x0, y0 = geo(x, s); frame_on(t, x0, y0, s, push=push, t_end=t_end)
CARDS = {}
for k_, u_, f_, x_, hd_ in (("agus", "agus.correas", "351 mil", AGUS, 712), ("facu", "facusierra._", "241 mil", FACU, 712), ("jere", "jeremiasperfumado", "184 mil", JERE, 712)):
    x0_, y0_ = geo(x_, 1.72); CARDS[k_] = (f"ig/{k_}.png", u_, f_, max(270, min(800, (x_ - x0_) * 1.72)), (hd_ - y0_) * 1.72 - 136)
def card_of(k, t, t_out): ig_card(t, t_out, *CARDS[k], dist=230, scale=1.12)

def pick(t, t_out, img, name, kick, notes=(), **_):
    """Frasco gigante que sube desde atrás de las cabezas + nombre en etiqueta inclinada, por delante."""
    t_out = out_on_cut(t_out); one = name.replace("<br>", " ")
    item(t - 0.05, t_out + 0.3, f"""<div class="abs" style="left:0;top:150px;width:1080px;text-align:center"><img src="{asset(img)}" style="height:720px;width:auto;filter:drop-shadow(0 24px 40px rgba(0,0,0,.5))" {d(in_=t - 0.04, anim="up", dist=420, dur=0.46, out=t_out, outanim="down", outdur=0.18)}></div>""", layer="back")
    for j, (i, n, tn) in enumerate(notes):
        item(tn - 0.05, t_out + 0.3, f"""<div class="abs" style="left:{(60, 800)[j]}px;top:330px;width:220px;text-align:center" {d(in_=tn - 0.04, anim="pop", dur=0.32, out=t_out, outanim="fade", outdur=0.16)}>
          <img src="{asset(i)}" style="width:200px;height:200px;border-radius:50%;object-fit:cover;border:7px solid #fff;box-sizing:border-box;opacity:1 !important;box-shadow:0 14px 30px rgba(0,0,0,.4)"><div style="display:inline-block;margin-top:-26px;position:relative;background:#101114;color:#fff;border-radius:10px;padding:10px 18px;font:800 30px/1 var(--sans)">{n}</div></div>""", layer="back")
        snd(tn - 0.04, "tick", TICK_SND)
    item(t - 0.05, t_out + 0.3, f"""<div class="center" style="top:722px"><div style="display:inline-block;transform:rotate(-3deg)"><div {d(in_=t + 0.06, anim="pop", dur=0.30, out=t_out, outanim="shrink", outdur=0.16)}>
      <div style="display:inline-block;background:#ff6a2b;color:#fff;border-radius:10px 10px 0 0;padding:11px 22px 9px;font:800 28px/1 var(--sans);text-transform:uppercase;letter-spacing:.04em">{kick}</div><br>
      <div style="display:inline-block;background:#101114;color:#fff;border-radius:14px;padding:16px 32px 20px;font:900 {82 if len(one) < 13 else 70}px/1 var(--sans);letter-spacing:-.03em;white-space:nowrap;box-shadow:0 16px 40px rgba(0,0,0,.4)">{one}</div></div></div></div>""")
    LAYOUT.append(("pick B", round(t, 2), round(t_out, 2), one)); snd(t - 0.04, "whoosh_soft", CARD_SND, pre=0.2); snd(t + 0.1, "stamp", POP_SND - 4.0)

def lineup(t, rows, **_):
    names = ["Tropikalys<br>Karma", "Speachless", "Van Py<br>Rhum"]; who_ = ["Facu", "Agus", "Jere"]
    for (img, _n0, x, tn), nm, wh in zip(rows, names, who_):
        cx = {FACU: 200, AGUS: 540, JERE: 880}[x]
        item(tn - 0.05, DUR, f"""<div class="abs" style="left:{cx - 165}px;top:215px;width:330px;text-align:center" {d(in_=tn, anim="pop", dur=0.34)}><div style="background:#fff;border-radius:26px;padding:20px 0 18px;box-shadow:0 18px 44px rgba(0,0,0,.35)">
          <img src="{asset(img)}" style="height:290px;width:auto;opacity:1 !important"><div style="margin-top:10px;font:800 30px/1.05 var(--sans);color:#101114;letter-spacing:-.02em;height:64px;display:flex;align-items:center;justify-content:center">{nm}</div><div style="display:inline-block;margin-top:8px;background:#ff6a2b;color:#fff;border-radius:9px;padding:8px 18px;font:800 26px/1 var(--sans)">{wh}</div></div></div>""", layer="back")
        snd(tn, "tick", TICK_SND + 1)

def plan():
    global POP_SND
    POP_SND = -24.5
    c = max(x for x in CUTS if x < ts(6, "y")); p, q = CUTS[0] + 0.0005, CUTS[1] + 0.0005
    who(0.0, JERE, t_end=p); frame_on(p, *geo(JERE, 2.2), 2.2, push=0.05, t_end=q); wide(q, c)
    hook_tag(p - 0.02, "Lorenzo Pazzaglia", "El favorito<br>de cada uno", top=330, size=118)
    # presentación corta
    e = next_cut(ts(6, "marca")); m = ts(6, "nuestro") - 0.05
    who(c + 0.0005, AGUS, t_end=m); card_of("agus", c + 0.05, m - 0.25); wide(m, e)
    logo_title(m + 0.05, e - 0.2, "stock/logo_pazzaglia.png", w=400, top=230)
    k = jere(e + 0.0005); k = facu(k + 0.0005); k = agus(k + 0.0005); cierre(k)

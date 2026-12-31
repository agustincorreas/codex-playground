# Pazzaglia, versión C (reel de prueba de AGUS): otra edición. Error de Facu + risa de los tres (blanco y negro) -> directo al top 3 de Facu ->
# Agus -> Jere -> cierre; sin presentación. Tema "panel", planos más abiertos, panel de color por perfume. EDL: edl/edlC2.json (reorder_edl.py).
exec(open(f"{VIDEO}/../pazzaglia/common.py").read())
CAPTIONS = {**CAP_BODY, 100: "yo~ pensé | que~ íbamos a~ hacer | un~ *top 3* | todos | e~ hice | un~ *top 3*"}
CAP_DY = {55: -300, 100: -300}
BW = [0.0, CUTS[1] + 0.002]
Z = {1.5: 1.28, 1.62: 1.42}; HY = 985                        # más abierto que en la A: se ve a quien habla y la reacción del de al lado
def geo(x, s):
    w = 1080 / s; return min(max(0, x - w / 2), 1080 - w), max(0, 780 - HY / s)
def who(t, x, s=1.5, push=-0.03, t_end=None, top=None):
    """Al revés que en la A: arranca un poco más cerca y se va abriendo."""
    s = Z.get(s, s) * 1.03; x0, y0 = geo(x, s); frame_on(t, x0, y0, s, push=push, t_end=t_end)
CARDS = {}
for k_, u_, f_, x_, hd_ in (("agus", "agus.correas", "351 mil", AGUS, 712), ("facu", "facusierra._", "241 mil", FACU, 712), ("jere", "jeremiasperfumado", "184 mil", JERE, 712)):
    x0_, y0_ = geo(x_, 1.32); CARDS[k_] = (f"ig/{k_}.png", u_, f_, max(250, min(820, (x_ - x0_) * 1.32)), (hd_ - y0_) * 1.32 - 132)
def card_of(k, t, t_out): ig_card(t, t_out, *CARDS[k], dist=230, scale=1.05)
COL = {"sex-sea": "#ef6fe0", "gin-fusion": "#9bd63f", "tropikalys-karma": "#ffc933", "van-py-rhum": "#f0574a", "black-sea": "#27bdf0", "speachless": "#ff9440"}

def pick(t, t_out, img, name, kick, notes=(), **_):
    """Panel de color a todo el ancho que baja desde arriba, detrás de las cabezas: nombre a la izquierda, frasco a la derecha."""
    t_out = out_on_cut(t_out); c = COL[img.split("/")[1][:-4]]
    li = "".join(f"""<div style="display:flex;align-items:center;gap:14px" {d(in_=tn - 0.04, anim="right", dist=40, dur=0.3)}><img src="{asset(i)}" style="width:78px;height:78px;border-radius:20px;object-fit:cover;opacity:1 !important"><span style="font:800 38px/1 var(--sans);color:#0d0f14">{n}</span></div>""" for i, n, tn in notes)
    item(t - 0.12, t_out + 0.3, f"""<div class="abs" style="left:0;top:-60px;width:1080px;height:860px;border-radius:0 0 70px 70px;background:{c};box-shadow:0 20px 50px rgba(0,0,0,.3)" {d(in_=t - 0.10, anim="down", dist=520, dur=0.38, out=t_out, outanim="up", outdur=0.18)}>
      <div class="abs" style="left:64px;top:300px;width:620px"><div style="font:800 34px/1 var(--sans);color:#0d0f14;opacity:.78">{kick}</div>
        <div style="margin-top:14px;font:900 {116 if len(name) < 10 or '<br>' in name else 104}px/.92 var(--sans);letter-spacing:-.03em;color:#0d0f14;white-space:nowrap">{name}</div>
        <div style="display:flex;gap:28px;margin-top:30px">{li}</div></div>
      <img class="abs" src="{asset(img)}" style="right:62px;top:226px;height:540px;width:auto;filter:drop-shadow(0 22px 30px rgba(0,0,0,.4))" {d(in_=t + 0.06, anim="scale", dur=0.36)}></div>""", layer="back")
    LAYOUT.append(("pick C", round(t, 2), round(t_out, 2), name)); snd(t - 0.10, "whoosh_soft", CARD_SND, pre=0.2); snd(t + 0.12, "pop_high", POP_SND - 1.0)
    for _, _, tn in notes: snd(tn - 0.04, "tick", TICK_SND)

def lineup(t, rows, **_):
    """Tres columnas de color, una por persona, detrás de las cabezas."""
    for (img, _n0, x, tn), nm, j in zip(rows, ["Facu", "Agus", "Jere"], range(3)):
        item(tn - 0.12, DUR, f"""<div class="abs" style="left:{j * 360}px;top:-60px;width:361px;height:700px;background:{COL[img.split("/")[1][:-4]]}" {d(in_=tn - 0.08, anim="down", dist=520, dur=0.36)}>
          <div class="abs" style="left:0;width:361px;top:250px;text-align:center"><div style="font:900 52px/1 var(--sans);color:#0d0f14">{nm}</div><img src="{asset(img)}" style="margin-top:22px;height:330px;width:auto;opacity:1 !important;filter:drop-shadow(0 14px 20px rgba(0,0,0,.35))"></div></div>""", layer="back")
        snd(tn, "pop_high", POP_SND - 1)

def plan():
    global POP_SND
    POP_SND = -24.5
    p, q = CUTS[0] + 0.0005, CUTS[1] + 0.0005
    wide(0.0, p, 0.03); frame_on(p, 125, 118, 1.3, push=0.05, t_end=q)
    hook_tag(p - 0.02, "Lorenzo Pazzaglia", "Hacemos<br>un top 3?", top=300, size=150)
    k = facu(q); card_of("agus", k + 0.06, ts(38, "Black") - 0.40); k = agus(k + 0.0005); k = jere(k + 0.0005); cierre(k)

# Top 10 del 2026, versión B (reel de prueba): estilo "senda". Otro arranque (dos frases fuertes + glitch), sin la lista de "árabe, diseñador...",
# y las menciones de Yasmin Aste pasan a ir entre el puesto 3 y los dos primeros. EDL: edl/edlB.json (reorder_edl.py sobre el de la A;
# las dos frases del gancho llevan sent + 100 para no confundirse con las mismas más adelante).
HFLIP = False
END_WORD = None; END_HOLD = 0.0
CAP_CARD = True; EMPH = set()
GLITCH = [CUTS[1] + 0.002]
HIDE = {5: "Imperatore Hada", 18: "Prüne Blanc", 19: "Bross London Hawaii", 23: "Miss Dior", 29: "Bharara Green Phantom", 33: "L'Heure Bleue de Guerlain",
        37: "Stronger With You Powerfully", 40: "Libra de Moset Parfums", 45: "9 pm Night Out", 52: "1 Million Black", 59: "Givenchy Gentleman Society Sport"}
CAPTIONS = {
 11: "este está | [inspirado en Féerie de Van Cleef] | y este está | [inspirado en Tsar de Van Cleef]",
 4: "y además | te voy a mostrar | dos menciones | especiales | de algo | que está | muy cercano | a mi corazón",
 17: "y ahora sí | vamos | con los dos | perfumes | económicos | nacionales | puesto número 10 | y puesto | número 9",
 29: "puesto número | 7 para | [Bharara Green Phantom] | un perfume | árabe",
 37: "puesto número | 5 para | [Stronger With You Powerfully]",
 38: "esto es | el Stronger | With You | de siempre | con esa | vibra de | castañas | asadas | dulces | con un agregado | de cerezas",
 41: "esto es | un perfume | tropical | veraniego | frutal",
 45: "para un árabe | más accesible | más económico | y estoy | hablando de | [9 pm Night Out]",
 46: "esto es | una bomba | nocturna | llamativa | dura | horas",
 59: "puesto | número uno | [Givenchy Gentleman Society Sport]",
 36: "limpio | fresco | pero a la vez | intenso | floral | atalcado | calidad | nicho | total",
 56: "la marca dice | que dura | 48 horas | pero eso es | en la ropa",
 57: "en la piel | te dura | 10 horas | fácil | es una locura | este perfume",
 72: "muchas gracias | por bancar | por estar ahí | del otro lado | y nos estamos | viendo",
}
CAP_DY = {}
TAG_Y = 1590
def fr(x, s, eyes=520, at=570):
    """Encuadre quieto: x del cuadro entero en el centro y los ojos (y = eyes) a la altura `at`."""
    w = 1080 / s; return (min(max(0, x - w / 2), 1080 - w), min(max(0, eyes - at / s), 1920 - 1920 / s), s)
def bars_name(t, t_out, name, y, fs, w, dark=False):
    """La ficha de senda sin foto (cuando el frasco ya se ve grande): nombre centrado entre las dos barras. dark: sobre pared clara."""
    t_out = out_on_cut(t_out, 0.2); col = "#15130f" if dark else "#fff"; sh = "none" if dark else "3px 4px 0 rgba(0,0,0,.75),0 0 14px rgba(0,0,0,.55),0 0 34px rgba(0,0,0,.45)"
    bar = f'<div style="width:10px;height:{int(fs * 1.9)}px;background:{col}" {d(in_=t + 0.42, anim="vwipe", dur=0.22, out=t_out, outanim="blur", outdur=0.2)}></div>'
    item(t - 0.02, t_out + 0.25, f"""<div class="abs" style="left:{540 - w // 2}px;top:{y - fs}px;height:{fs * 2}px;width:{w}px;display:flex;align-items:center;justify-content:space-between">{bar}
      <div style="font:400 {fs}px/1.0 var(--sans);text-transform:uppercase;text-align:center;color:{col};text-shadow:{sh};white-space:nowrap" {d(in_=t + 0.06, anim="cwipe", dur=0.45, out=t_out, outanim="blur", outdur=0.2)}>{name}</div>{bar}</div>""")
    LAYOUT.append(("senda name", round(t, 2), round(t_out, 2), name)); snd(t, "whoosh_soft", CARD_SND - 1.0, pre=0.12)
def plan():
    c0, c1 = CUTS[0] + 0.0005, CUTS[1] + 0.0005
    wide, mid, close = fr(540, 1.04), fr(520, 1.17), fr(540, 1.32)
    frame_on(0.0, *close); frame_on(c0, *mid)
    near = fr(492, 1.2)                                   # con un frasco en la mano (queda a la izquierda): cerrado pero sin cortarlo
    free, held = [mid, wide, close, wide], [wide, near, fr(505, 1.12), near]
    a, b, e = ts(17, "puesto") - 0.04, ts(4, "Y") - 0.002, ts(5, "Imperatore") - 0.04
    for t0, t1, f in ((c1, a, free), (a, b, held), (b, e, free), (e, ts(51, "Puesto") - 0.002, held), (ts(51, "Puesto") - 0.002, ts(52, "1") - 0.04, free), (ts(52, "1") - 0.04, ts(69, "Así") - 0.002, held), (ts(69, "Así") - 0.002, DUR, free)):
        t0, t1 = (min([c + 0.0005 for c in CUTS if abs(c - x) < 0.2] or [x], key=lambda c: abs(c - x)) for x in (t0, t1))   # en el corte, no un cuadro después
        jump_cuts(round(t0, 4), round(t1, 4), f)
    TAGS = []
    def tag(sent, first, last, img, name, hold=1.5, t_out=None, y=TAG_Y):
        t = ts(sent, first) - 0.04; t_out = t_out or max(te(sent, last) + hold, t + 2.2); senda_tag(t, t_out, img, name, y=y); TAGS.append((t, t_out, -150 if "prune" in img else 150)); return t
    tag(18, "Prüne", "Blanc", "bot/prune.png", "Prüne<br>Blanc", y=1660)
    tag(19, "Bross", "Hawaii", "bot/hawaii.png", "Bross London<br>Hawaii")
    tag(23, "Miss", "Dior", "bot/dior.png", "Miss Dior<br>EDP 2026")
    tag(29, "Bharara", "Phantom", "bot/phantom.png", "Bharara<br>Green Phantom")
    tag(33, "L'Heure", "Guerlain", "bot/heure.png", "L'Heure<br>Bleue", 1.0)
    tag(37, "Stronger", "Powerfully", "bot/swy.png", "Stronger With<br>You Powerfully")
    tag(40, "Libra", "Parfums", "bot/libra.png", "Libra<br>Moset")
    tag(45, "9", "Out", "bot/9pm.png", "9pm<br>Night Out")
    a = ts(5, "Imperatore") - 0.04
    bars_name(a, next_cut(a) - 0.02, "Imperatore<br>y Hada", 1640, 84, 560)
    t = ts(11, "inspirado") - 0.04; TAGS.append((t, ts(11, "y este") - 0.1, 0)); senda_tag(t, ts(11, "y este") - 0.1, "extra/feerie.png", "Inspirado en<br>Féerie", y=1640)
    t = ts(11, "inspirado", 1) - 0.04; TAGS.append((t, te(11, "Tsar") + 1.2, 0)); bars_name(t, te(11, "Tsar") + 1.2, "Inspirado en<br>Tsar", 1640, 84, 560)      # sin foto: taparía el frasco de Hada
    # los dos primeros, con los close-up filmados aparte
    cs = []
    def close_up(f, src, t0, t1): cutaway(f, src, t0, t1, push=0.0); cs.append((t0, t1))
    t = ts(52, "1") - 0.04; close_up("ins1.mov", 0.0, t, round(ts(54, "es") - LEAD + 0.034, 3)); bars_name(t, te(52, "Black") + 0.3, "1 Million<br>Black", 400, 112, 620, dark=True)
    close_up("ins1.mov", 20.7, ts(57, "es una") - 0.05, next_cut(ts(57, "perfume")) + 0.002)
    t = ts(59, "Givenchy") - 0.04; c_ = next_cut(t) + 0.002
    close_up("ins2.mov", 2.3, t, t + 1.55); close_up("ins1.mov", 5.8, t + 1.55, c_)
    CUTS[:] = [c for c in CUTS if not t < c < c_ - 0.02]
    bars_name(t, c_ - 0.25, "Givenchy Gentleman<br>Society Sport", 1715, 84, 760)
    close_up("ins1.mov", 10.4, next_cut(ts(62, "increíble")) + 0.002, ts(65, "con lo") - 0.05)
    # subtítulos: abajo, sin pisar el frasco que tiene en la mano; con la ficha puesta suben y se corren al lado libre
    for n, it in enumerate(ITEMS):
        m = re.match(r'<div class="item capitem" data-t0="([\d.]+)" data-t1="([\d.]+)"', it)
        if not m: continue
        c_a, c_b = float(m[1]), float(m[2]); tg = [x for x in TAGS if c_a < x[1] + 0.1 and c_b > x[0] + 0.05]
        mid_ = (c_a + c_b) / 2; sent = next(c["sent"] for c in CAPS if abs(max(0.0, c["t0"]) - c_a) < 0.002); css = ""
        if any(x < mid_ < y_ for x, y_ in cs): dy, dx, css = (480, 0, "") if sent > 57 else (-875, 0, ";--white:#15130f;--cap-shadow:none")   # Givenchy: sobre el pedestal; 1 Million: sobre la pared clara
        elif tg: dy, dx = 95, tg[0][2]
        elif sent in (10, 11): dy, dx = 455, 0                                                                    # un frasco en cada mano
        else: dy, dx = 275, {18: -150, 61: -100, 62: -100}.get(sent, 130 if 19 <= sent <= 57 and sent not in (51, 52) else 0)
        ITEMS[n] = it.replace('<div class="cap"', f'<div class="cap" style="margin-top:{dy}px;margin-left:{dx}px{css}"', 1)

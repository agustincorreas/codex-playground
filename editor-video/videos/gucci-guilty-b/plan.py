# Gucci Guilty Elixir y Absolu, versión B (reel de prueba): estilo "senda". Abre con "el perfume de Gucci para citas" + "cómo huele este pibe?" y glitch;
# Reflection va pegado a las notas del Elixir y cierra en seco con el veredicto. Sin años, sin "infravalorados / caros" ni pedido de comentarios.
# EDL: edl/edl_B.json (reorder_edl.py sobre el de la A).
HFLIP = False
END_WORD = None; END_HOLD = 0.0
CAP_CARD = True; EMPH = set(); HIDE = {}
AUDIO = {"post_gain": [[175.50, 176.95, 8.0]]}
GLITCH = [CUTS[4] + 0.002]
CAPTIONS = {
 16: "este es | para mí | el perfume | de Gucci | para citas",
 17: "porque | declara | una elegancia | masculina | y atractiva | pero que te | invita a | acercarte",
 18: "a decir | che | cómo huele | este pibe?",
 19: "yo | tengo ganas | de olerlo | más de cerca",
 1: "estoy hablando | de Gucci Guilty | [Elixir de Parfum] | [y Absolu de Parfum]",
 7: "vamos primero | con este | con el Elixir",
 12: "y la verdad | es un perfume | que me encanta",
 13: "tiene una | combinación | fresca | con mucha | carga de | flores blancas | iris | que le da un | toque floral | atalcado | elegante | limpio | y una base | dulcecita | avainillada | ambarada",
 37: "este me | recuerda | un poco más | a lo que es | [Reflection de Amouage] | que es un | perfume | masculino | que me vuela | la cabeza",
 23: "ahora vamos | con el que salió | bueno | el anteaño | pasado | [el Absolu de Parfum]",
 24: "wow | mirá lo que | es esto",
 27: "este | el Absolu | es el Elixir | pero con un | agregado | de ron | y un | puntito de | almendras",
 28: "más oscuro | más dulce | más ambarado",
 29: "ninguno | de los dos | son perfumes | que proyectan | mucho | sino que son | más de | cercanía | más tipo | segunda piel",
 34: "podés usar | un One Million | un Most Wanted | o un Stronger | With You | para el boliche | o para llamar | la atención | y esto | es lo que usaría | como alternativas | a esos perfumes | si querés | proyectar | un aroma | elegante | pero a la vez | sutil | y sofisticado",
 36: "honestamente | me quedo más | con el Elixir | que con | el Absolu | pero están | impresionantes | ambos",
}
CAP_DY = {}
TAG_Y = 1645
def fr(x, s, eyes=610, at=590):
    """Encuadre quieto: x del cuadro entero en el centro y los ojos (y = eyes) a la altura `at`."""
    w = 1080 / s; return (min(max(0, x - w / 2), 1080 - w), min(max(0, eyes - at / s), 1920 - 1920 / s), s)
def bars_name(t, t_out, name, y, fs, w):
    """La ficha de senda sin foto (el frasco o la caja ya se ven grandes): nombre centrado entre las dos barras."""
    t_out = out_on_cut(t_out, 0.2); sh = "3px 4px 0 rgba(0,0,0,.75),0 0 14px rgba(0,0,0,.55),0 0 34px rgba(0,0,0,.45)"
    bar = f'<div style="width:10px;height:{int(fs * 1.5)}px;background:#fff;box-shadow:3px 4px 0 rgba(0,0,0,.7)" {d(in_=t + 0.32, anim="vwipe", dur=0.2, out=t_out, outanim="blur", outdur=0.2)}></div>'
    item(t - 0.02, t_out + 0.25, f"""<div class="abs" style="left:{540 - w // 2}px;top:{y - fs}px;height:{fs * 2}px;width:{w}px;display:flex;align-items:center;justify-content:space-between">{bar}
      <div style="font:400 {fs}px/1.0 var(--sans);text-transform:uppercase;text-align:center;color:#fff;text-shadow:{sh};white-space:nowrap" {d(in_=t + 0.02, anim="cwipe", dur=0.34, out=t_out, outanim="blur", outdur=0.2)}>{name}</div>{bar}</div>""")
    LAYOUT.append(("senda name", round(t, 2), round(t_out, 2), name)); snd(t, "whoosh_soft", CARD_SND - 2.5, pre=0.12)
def plan():
    cut = lambda t: min([c for c in CUTS], key=lambda c: abs(c - t)) + 0.0005
    one = [fr(620, 1.17), fr(560, 1.05), fr(640, 1.25), fr(560, 1.10)]          # un frasco en la mano derecha del cuadro
    two = [fr(540, 1.0), fr(540, 1.12), fr(540, 1.05)]                          # los dos en las manos: más abierto
    box = [fr(540, 1.0), fr(540, 1.08)]
    a, b, c, e, f = cut(ts(1, "Estoy")), cut(ts(7, "vamos")), cut(ts(13, "Tiene")), cut(ts(23, "Ahora")), cut(ts(27, "Este"))
    jump_cuts(0.0, a, one); jump_cuts(a, c, box); jump_cuts(c, e, one); jump_cuts(e, f, box); jump_cuts(f, DUR, two)
    TAGS = []
    def tag(t, t_out, img, name): senda_tag(t, t_out, "extra/" + img + ".png", name, y=TAG_Y); TAGS.append((t, t_out))
    # planos de cerca, del mismo crudo
    t = ts(16, "el perfume") - 0.04; cutaway("raw.mov", 65.3, 0.0, t, push=0.04, snd_db=-60.0)
    t = cut(ts(12, "Y")); cutaway("raw.mov", 65.3, t, c, push=0.04, snd_db=-28.0)
    t = ts(23, "el Absolu") - 0.04; cutaway("raw.mov", 172.60, t, f, push=0.0)
    bars_name(t, te(23, "Parfum") + 0.12, "Absolu de Parfum", 1560, 104, 780)
    bars_name(ts(1, "Elixir") - 0.05, ts(1, "y Absolu") - 0.06, "Elixir de Parfum", 1560, 104, 780)
    bars_name(ts(1, "Absolu") - 0.04, te(1, "Absolu") + 0.9, "Absolu de Parfum", 1560, 104, 780)
    tag(ts(37, "Reflection") - 0.04, te(37, "Amouage") + 1.5, "reflection", "Reflection<br>Amouage")
    m, w, y = ts(34, "One"), ts(34, "Most"), ts(34, "Stronger")
    tag(ts(34, "podés") + 0.10, w - 0.30, "1million", "1 Million"); tag(w - 0.10, y - 0.35, "mostwanted", "The Most<br>Wanted"); tag(y - 0.14, y + 1.9, "swy", "Stronger<br>With You")
    # subtítulos: abajo, sin pisar los frascos; con la ficha puesta suben
    for n, it in enumerate(ITEMS):
        q = re.match(r'<div class="item capitem" data-t0="([\d.]+)" data-t1="([\d.]+)"', it)
        if not q: continue
        c_a, c_b = float(q[1]), float(q[2]); dy = 165 if any(c_a < o + 0.1 and c_b > i + 0.05 for i, o in TAGS) else 290
        ITEMS[n] = it.replace('<div class="cap"', f'<div class="cap" style="margin-top:{dy}px"', 1)

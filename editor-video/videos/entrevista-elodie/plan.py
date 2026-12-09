# Entrevista a Elodie Bernard, perfumista de Lunar Pulse (Riiffs), en el lanzamiento en Madrid. Está en inglés: subtítulos traducidos al español por frase.
import json as _json
HFLIP = False
END_WORD = (34, "you", 1)
EMPH = {"elodie", "bernard", "pulse"}
_E = _json.load(open(f"{S}/build/edl/edl.json"))["words"]
CAPTIONS = {0: "estamos | con~ *Elodie* | *Bernard* | perfumista | de~ Riiffs | la~ que hizo | Lunar *Pulse* | el~ nuevo | lanzamiento | de~ la~ marca"}
for _s in sorted({w["sent"] for w in _E} - {0}):
    CAPTIONS[_s] = "[" + " ".join(w["w"] for w in _E if w["sent"] == _s) + "]"

# (oración, frase inglesa donde arranca, traducción, es pregunta mía)
SUBS = [
 (1, "Hello", "Hola Elodie,<br>te quería preguntar…", 1),
 (2, "for people", "para la gente que no sabe<br>cómo se hace un perfume:", 1),
 (2, "how do you", "¿cómo te inspirás?", 1),
 (3, "The company", "¿La marca te dice<br>“queremos esto”?", 1),
 (3, "or do you", "¿O ves el frasco?<br>¿No lo ves?", 1),
 (4, "In fact", "En realidad, solo nos dieron<br>la información del color", 0),
 (4, "so he", "me pasaron<br>estos tres colores", 0),
 (5, "So then", "y yo tuve que imaginar<br>la fragancia a partir de eso", 0),
 (7, "For example", "Por ejemplo, para el <span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>azul</span>", 0),
 (7, "I wanted", "quería algo muy chispeante,<br>muy jugoso", 0),
 (8, "that what", "es lo que tiene en la salida,<br>con <span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>bergamota</span>,", 0),
 (9, "with pomelo", "con <span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>pomelo</span>", 0),
 (9, "a touch", "y un toque especiado:<br><span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>pimienta de Timur</span>", 0),
 (14, "And then", "¿Y tiene alguna<br>molécula cautiva?", 1),
 (15, "I have", "Tiene <span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>Akigalawood</span><br>en las notas de fondo", 0),
 (15, "to give", "que le da un efecto sensual<br>y duradero a las maderas", 0),
 (23, "Would you", "¿Es un perfume de verano,<br>de invierno o de todo el año?", 1),
 (24, "I think", "Creo que se puede usar<br><span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>todo el año</span>", 0),
 (25, "because you can", "en verano o de día,", 0),
 (25, "because you have", "por ese efecto<br>chispeante y burbujeante", 0),
 (26, "but also", "pero también en invierno,<br>porque puede ser más sensual", 0),
 (26, "and you can", "y también se puede<br>usar de noche", 0),
 (28, "How about", "¿Y el rendimiento?<br>¿Dura mucho?", 1),
 (29, "Yeah", "Sí, de verdad,<br>es <span style='color:var(--gold-cap);text-shadow:var(--em-shadow)'>increíble</span>", 0),
 (30, "I use", "Usé mucho almizcle,", 0),
 (30, "so you", "así que vas a ver<br>que dura un montón", 0),
 (31, "Okay", "Buenísimo.<br>¡Felicitaciones!", 1),
 (34, "So I", "Me gustó mucho.", 1),
 (34, "Thank you very", "¡Muchas gracias!", 1),
]

def sub_cards():
    n = len(SUBS)
    for k, (s, ph, txt, q) in enumerate(SUBS):
        t0 = ts(s, ph); send = sent_span(s)[1] + 0.30
        t1 = send
        if k + 1 < n:
            s2, ph2 = SUBS[k + 1][0], SUBS[k + 1][1]
            t1 = min(t1, ts(s2, ph2)) if s2 == s else t1
        cut = next_cut(t0 + 0.05)
        if cut < t1 and cut > t0 + 0.5 and (k + 1 >= n or SUBS[k + 1][0] != s): pass     # a pause cut inside the phrase: the card stays (same speaker, same idea)
        col = "#ffd3f3" if q else "#fff"; st = "italic" if q else "normal"
        item(t0, t1, f'''<div style="position:absolute;left:60px;width:960px;top:1180px;height:190px;display:flex;align-items:center;justify-content:center;text-align:center;
            font:800 54px/1.16 var(--sans);font-style:{st};letter-spacing:-0.01em;color:{col};text-shadow:var(--cap-shadow)" {d(in_=t0, anim="fade", dur=0.12)}><div class="subtxt">{txt}</div></div>''', cls="subitem")

def note_row(notes, t_out, top=985, size=132, gap=64):
    """Notas que nombra, en fila al medio (sobre la ropa negra): acá no hay pared libre al costado porque son dos personas en cuadro."""
    n = len(notes); cell = size + gap; x0 = 540 - (n * cell - gap) // 2
    for k, (img, name, t) in enumerate(notes):
        src = asset(img); x = x0 + k * cell
        item(t - 0.08, t_out + 0.3, f'''<div class="abs medal" style="left:{x}px;top:{top}px;width:{size}px;height:{size}px" {d(in_=t - 0.05, anim="pop", dur=0.36, out=t_out, outanim="shrink", outdur=0.18)}><img src="{src}" style="transform:scale(1.06)"></div>
          <div class="abs note-lab" style="left:{x - 50}px;top:{top + size + 8}px;width:{size + 100}px" {d(in_=t + 0.06, anim="up", dist=12, dur=0.3, out=t_out, outanim="fade", outdur=0.14)}><div class="note-chip" style="padding:5px 14px 8px"><div class="note-name" style="font-size:34px">{name}</div></div></div>''')
        snd(t - 0.05, "pop_soft" if k % 2 == 0 else "pop_high", POP_SND, pan=-0.3 + 0.3 * k)

def plan():
    zkey(0.0, 1.0, ax=540)
    hook_tag(te(0, "marca") + 0.15, "Perfumista de Lunar Pulse · Riiffs", "Elodie Bernard", top=1000, size=112)
    sub_cards()
    note_row([("fragrantica/note_bergamot.jpg", "Bergamota", ts(8, "bergamot")), ("fragrantica/note_pomelo.jpg", "Pomelo", ts(9, "pomelo")),
              ("fragrantica/note_pepper.jpg", "Pimienta<br>de Timur", ts(9, "a touch") + 0.15)], te(9, "pepper") + 0.25)
    t = ts(15, "Akigalawood") - 0.05; t_out = te(15, "notes", 1) + 0.2
    item(t - 0.05, t_out + 0.3, f'''<div class="abs note-lab" style="left:190px;top:1020px;width:700px" {d(in_=t, anim="up", dist=14, dur=0.3, out=t_out, outanim="fade", outdur=0.16)}><div class="note-chip"><div class="kicker gold">Molécula cautiva · exclusiva</div><div class="note-name" style="font-size:58px">Akigalawood</div></div></div>''')
    snd(t, "pop_soft", POP_SND)
    gesture(ts(29, "amazing") - 0.05, 1.07, hold=0.5, release=1.6, ax=540)

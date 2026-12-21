# Historia: Laila White Moon (Al Arabi / Anna Stein). SIN subtítulos (--set captions=off): solo palabras clave, abajo, sobre la mesa,
# porque el frasco ocupa el centro del cuadro casi todo el tiempo.
HFLIP = False
END_WORD = (8, "tienda")
# Correcciones del cliente: fuera "menos de 60.000 pesos" y "antes de Navidad" (ver build/edl/cfg.json).

def plan():
    C = 540
    KW = []
    def kw(sent, phrase, text=None, em=False, hold=0.55, nth=0, sound=None, img=None):
        """Palabra clave en la línea de subtítulos: entra con la palabra y queda un momento."""
        KW.append([ts(sent, phrase, nth) - 0.045, te(sent, phrase, nth) + hold, text or phrase, em, sound, img])
    kw(1, "mi favorito", "mi favorito", em=True)
    kw(3, "flores blancas", "flores blancas", hold=0.5)
    # cada materia prima que nombra: su recorte PNG en el medio, con un pop
    kw(3, "jazmín", "jazmín", em=True, hold=0.4, sound="pop_soft", img="png/jazmin.png")
    kw(3, "nardo", "nardo", em=True, hold=0.5, sound="pop_high", img="png/nardo.png")
    kw(3, "flor de azahar", "flor de azahar", em=True, hold=0.5, sound="pop_soft", img="png/azahar.png")
    kw(3, "vetiver", "vetiver", em=True, hold=0.3, sound="pop_soft", img="png/vetiver.png")
    kw(3, "y pachulí", "pachulí", em=True, hold=0.45, sound="pop_high", img="png/pachuli.png")
    kw(3, "muy femenino", "muy femenino", em=True, hold=0.6)
    kw(5, "10% off", "10% OFF", em=True, hold=0.7, sound="pop_high")
    kw(5, "en la tienda online", "$63.000", hold=0.25)     # precio real con el 10% (la tienda: $70.000 -> $63.000)
    kw(5, "envío gratis", "envío gratis", em=True, hold=0.3, sound="tick")
    kw(5, "3 cuotas sin interés", "3 cuotas sin interés", hold=0.45, sound="tick")
    KW.sort()
    for a, b in zip(KW, KW[1:]): a[1] = min(a[1], b[0])
    for t0, t1, text, em, sound, img in KW:
        t1 = min(t1, next_cut(t0 + 0.06) - 0.02, DUR)
        fs = ' style="font-size:66px"' if len(text) > 17 else ""
        if img: insert(img, t0 + 0.045, t1, cx=700, cy=1270, w=270, sound=None)     # recorte PNG suelto, chico, en el medio (como el ejemplo del dueño)
        item(t0, t1, f'<div class="cap"{fs}><span class="w{" em" if em else ""}" {d(in_=max(0.0, t0), anim="word", dur=0.10)}>{esc(text)}</span></div>', cls="capitem")
        if sound: snd(t0, sound, TICK_SND if sound == "tick" else POP_SND)

    # nombre del perfume cuando lo dice: una línea debajo del frasco, sobre la mesa (el frasco llena el cuadro: nada encima)
    t = ts(0, "Laila") - 0.045; t2 = ts(0, "de Al") - 0.045
    item(t, t2, f'<div class="cap"><span class="w" {d(in_=t, anim="word", dur=0.10)}>LAILA</span>'
                f'<span class="w em" style="font:italic 400 1.2em/0.9 var(--serif);letter-spacing:0" {d(in_=ts(0, "White") - 0.045, anim="word", dur=0.10)}>White Moon</span></div>', cls="capitem")
    snd(t, "whoosh_soft", -24.0, pre=0.22)
    item(t2, te(0, "Arabi") + 0.40, f'<div class="cap"><span class="w" {d(in_=t2, anim="word", dur=0.10)}>de Al Arabi</span></div>', cls="capitem")

    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    gesture(ts(3, "jazmín") - 0.05, 1.06, hold=1.6, release=1.6, ax=C)
    gesture(ts(5, "10%") - 0.05, 1.07, hold=0.8, release=1.8, ax=C)
    zkey(ts(7, "No"), 1.0, "cut"); zkey(DUR, 1.04, "inout")

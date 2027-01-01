# Cata: La Alazana 10 años (whisky de la Patagonia). Estilo "cata": --theme cata --set captions=off --set src_scale=2 --set silhouette=silhouette_none.json
# Todo lo que suena es del crudo (corcho, chorro, vaso): sin efectos sintetizados y sin música.
HFLIP = False
END_WORD = (26, "Patagonia"); END_HOLD = 0.35; CAP_CARD = True
ST = {}; _a = 0.0                      # 2 ms antes del corte: el encuadre cambia en el mismo cuadro que la imagen
for _s in E["segments"]: ST[_s["name"]] = (round(_a - .002, 4), round(_a + _s["out"] - _s["in"] - .002, 4)); _a += _s["out"] - _s["in"]
REAL = ["hook", "m1", "m2", "m4", "pop", "servir", "nariz", "boca", "apoya"]
AUDIO = {"keep": [list(ST[n]) for n in REAL] + [[ST["miren"][0] + 0.9, ST["miren"][1]]], "post_gain": [[92.8, 96.1, 8], [32.1, 33.9, 12], [124.4, 125.9, 12], [143.8, 146.0, 12], [66.9, 72.7, 10]]}
CAPTIONS = {
 1: "La Alazana, | Patagonia Single Malt, | *10~ años.*", 2: "Nunca lo probé, | me costó muchísimo | obtenerlo | porque se hacen | *muy pocas botellas* de esto.",
 4: "lo voy a abrir | por primera vez, | lo voy a probar gracias a | mi amigo Pablo, | que hizo malabares para | conseguirme una botella de estas,",
 5: "Miren lo que es esto.", 9: "Cómo carajo se abre esto?", 11: "Qué lindo cuando el whisky trae | *tapón de corcho.*", 12: "Vamos a probar así, | un poquito.",
 14: "Yo no soy catador de whisky | ni mucho menos, | solo soy un entusiasta | que lo disfruto,",
 15: "[Pero tiene un color] | bastante | oscurito, | *ambarado,* | bueno, no tan oscuro, | *ambarado tirando a amarillo,* | no sé si se llega a ver ahí.",
 16: "El aroma es *bien dulzón,* | como amielado.", 17: "Algo *especiado,* | algo *amaderado,*", 18: "Esto es *espectacular.*",
 19: "O sea, de verdad que | si no me dicen | que se hizo en la Patagonia, | pasa como un *scotch,* | como un single malt *scotch,*",
 20: "*suave* en boca, | no se siente tanto el alcohol, | se confirma la parte | dulce de *miel,* | *especias,* | *maderas,* | una parte fresquita, | como de *manzana,* | está ahí al principio | y después se va a lo dulce, | amielado | y madera.",
 22: "Felicitaciones | a la gente de La Alazana | por este 10 años single malt | *espectacular,*",
 26: "Déjenme ustedes, | si ya conocían esta marca, | si sabían que se hacía | un whisky de tan alta calidad | en Argentina, | específicamente | en nuestra *Patagonia.*"}

def cinta(c, bottom=1352):
    ws = "".join((f'<i>{esc(w["text"])}</i>' if w["em"] else esc(w["text"])) + " " for w in c["words"]).strip().replace("</i> <i>", " ")
    item(c["t0"], c["t1"], f'<div class="cinta" style="bottom:{1920 - bottom}px"><span>{ws}</span></div>', cls="capitem")
def capitulo(t, t_out, n, word, top=1210):
    item(t, t_out, f"""<div class="abs" style="left:0;top:900px;width:1080px;height:1020px;background:linear-gradient(rgba(16,9,4,0) 0%,rgba(16,9,4,.66) 42%,rgba(16,9,4,.80) 100%)"></div><div class="cap-t" style="top:{top}px"><div class="n" {d(in_=t + .05, anim="fade", dur=.25)}>{n}</div>
      <div class="t" {d(in_=t, anim="wipe", dur=.45)}><span style="display:inline-block;padding:0 .08em .12em 0">{word}</span></div><div class="r" {d(in_=t + .10, anim="grow", dur=.6)}></div></div>""")
    LAYOUT.append(("capítulo", round(t, 2), round(t_out, 2), word))
def tinta(t, t_out, rows, x=766, y=300, w=242):
    """Anotaciones impresas en la pared, detrás de él. rows = [(rótulo o None, texto, tiempo, tamaño)]"""
    h = ""
    for k, v, ti, sz in rows:
        kk = f'<div class="k" {d(in_=ti, anim="fade", dur=.25)}>{k}</div>' if k else ""
        h += f'<div style="margin-bottom:20px">{kk}<div class="v" style="font-size:{sz}px" {d(in_=ti, anim="wipe", dur=.4)}><span style="display:block;padding:.04em 0 .16em">{v}</span></div><div class="h" {d(in_=ti + .08, anim="grow", dur=.5)}></div></div>'
    item(t, t_out, f'<div class="ink" style="left:{x}px;top:{y}px;width:{w}px">{h}</div>', layer="back"); LAYOUT.append(("tinta", round(t, 2), round(t_out, 2), w))

NOTA = (141, 60, 1.15)
CUADRO = {"hook": (230, 1047, 2.2), "nombre": (0, 0, 1.0), "nunca": (141, 0, 1.15), "pocas": (141, 0, 1.15), "abrir": (0, 0, 1.0), "pablo": (180, 90, 1.2), "como": (216, 120, 1.25),
 "m1": (589, 360, 2.2), "m2": (545, 330, 2.2), "m4": (511, 400, 1.9), "pop": (280, 60, 1.35), "lindo": (0, 200, 1.5), "corcho": (0, 90, 1.25), "servir": (0, 498, 1.35), "probar": (0, 0, 1.0),
 "catador": (188, 80, 1.45), "color1": (0, 130, 1.5), "color2": (60, 100, 1.35), "color3": (0, 0, 1.0), "color4": (0, 300, 1.35), "nariz": (190, 320, 1.5), "aroma": NOTA, "algo": NOTA,
 "boca": (140, 100, 1.5), "apoya": (60, 960, 2.0), "espect": (210, 190, 1.6), "verdad": (0, 0, 1.0), "pata": (130, 110, 1.3), "scotch": (0, 0, 1.0), "malt": (190, 130, 1.5), "suave": (200, 90, 1.4), "alcohol": (0, 0, 1.0),
 "miel": NOTA, "esp": NOTA, "mad": NOTA, "fresca": NOTA, "despues": NOTA, "madera": NOTA, "felic": (150, 90, 1.35), "cierre": (0, 0, 1.0)}

def plan():
    fijo = {"nunca", "pocas", "aroma", "algo", "miel", "esp", "mad", "fresca", "despues", "madera"}
    for n, (a, b) in ST.items():
        if n not in CUADRO: continue
        frame_on(a, *CUADRO[n], push=0 if n in fijo else .03, t_end=min(b, DUR))
    m = ST["miren"][0] + 1.0; ZOOM[:] = [z for z in ZOOM if not (ST["miren"][0] <= z["t"] < ST["miren"][1])]
    frame_on(ST["miren"][0], 0, 0, 1.0); frame_on(m, 280, 230, 1.35, push=.04, t_end=ST["miren"][1])
    k = ts(26, "si sabían") - .04; z0 = ST["cierre"][0]; ZOOM[:] = [z for z in ZOOM if z["t"] < z0 - .01]
    frame_on(z0, 130, 90, 1.3, push=.02, t_end=k); frame_on(k, 0, 0, 1.0, push=.05, t_end=DUR)
    ZOOM.sort(key=lambda z: z["t"])
    for c in CAPS:
        if c["sent"] == 5: c["t1"] = m                                                   # la etiqueta se ve entera, sin texto encima
        cinta(c, 1560 if c["sent"] == 5 else 1520 if c["sent"] == 15 else 1352)
    h = ST["hook"][1]
    item(0, h, f"""<div class="abs" style="left:0;top:0;width:1080px;height:1100px;background:linear-gradient(rgba(16,9,4,.80) 0%,rgba(16,9,4,.66) 55%,rgba(16,9,4,0) 100%)"></div>
      <div class="cap-t" style="top:292px;width:936px"><div class="n" style="color:var(--cream)" {d(in_=0.0, anim="none")}>Cata</div>
      <div class="t" style="font-size:138px;letter-spacing:-.03em" {d(in_=0.0, anim="none")}>Un whisky<br>hecho en la<br><i style="color:var(--cobre)">Patagonia</i></div><div class="r" {d(in_=0.0, anim="grow", dur=1.2)}></div></div>""")
    t = ST["nunca"][0] + .35
    tinta(t, ST["pocas"][1], [("Destilería", "Lago Puelo,<br>Chubut", t, 56), ("Primer", "single malt<br>argentino", t + 1.5, 56)], x=716, w=292)
    capitulo(ST["color1"][0], ST["color1"][1], "Uno", "Color"); capitulo(*ST["nariz"], "Dos", "Nariz"); capitulo(*ST["boca"], "Tres", "Boca")
    tinta(ST["aroma"][0], ST["algo"][1], [(None, "Dulce", ts(16, "bien"), 56), (None, "Miel", ts(16, "amielado"), 56), (None, "Especias", ts(17, "especiado"), 56), (None, "Madera", ts(17, "amaderado"), 56)])
    tinta(ST["miel"][0], ST["mad"][1], [(None, "Miel", ts(20, "miel"), 56), (None, "Especias", ts(20, "especias"), 56), (None, "Maderas", ts(20, "maderas"), 56)])
    tinta(ST["fresca"][0], ST["despues"][1], [("Al principio", "Manzana<br>fresca", ts(20, "manzana"), 54), ("Después", "Miel y<br>madera", ts(20, "después"), 54)])
    SFX.clear()

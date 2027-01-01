# La Alazana 10 años, versión B (reel de prueba): estilo senda. Abre con el veredicto, después el nombre y la cata. --theme senda
HFLIP = False; END_WORD = None; END_HOLD = 0.0; CAP_CARD = True; EMPH = set(); HIDE = {1: "La Alazana, Patagonia Single Malt, 10 años"}     # lo lee de la caja, que está en primer plano: el subtítulo la taparía
CAPTIONS = {18: "Esto~ es~ espectacular",
            19: "O sea | de~ verdad | que~ si~ no | me~ dicen | que~ se~ hizo | en~ la~ Patagonia | pasa como | un~ scotch | como~ un~ single | malt scotch"}
CAP_DY = {2: 75, 16: 320, 17: 320, "especias": 320, "maderas": 320, "y madera": 320}      # debajo del vaso que tiene en la mano
ST = {}; _a = 0.0                      # 2 ms antes del corte: el encuadre cambia en el mismo cuadro que la imagen
for _s in E["segments"]: ST[_s["name"]] = (round(_a - .002, 4), round(_a + _s["out"] - _s["in"] - .002, 4)); _a += _s["out"] - _s["in"]
GLITCH = [ST["nombre"][0] + .002]                         # del gancho al video
BW = [[ST["como"][0], ST["m2"][1]]]                       # «cómo carajo se abre esto?»: aparte gracioso
AUDIO = {"keep": [list(ST[n]) for n in ("m1", "m2", "m4", "pop", "servir", "boca")], "post_gain": [[93.4, 95.6, 8], [144.3, 146.0, 12], [66.9, 72.7, 10]]}
def fr(x, eye, s, head=600):
    """Encuadre quieto: cara (x, ojos en y del cuadro entero) centrada, ojos a la altura `head` de la pantalla."""
    w, h = 1080 / s, 1920 / s; return (min(max(0, x - w / 2), 1080 - w), min(max(0, eye - head / s), 1920 - h), s)
def plan():
    def grupo(a, b, F): jump_cuts(ST[a][0], ST[b][1], F)
    at = lambda n, *f: frame_on(ST[n][0], *f)
    at("espect", 250, 250, 1.6); grupo("verdad", "verdad", [fr(560, 530, 1.9, 540)]); frame_on(ts(19, "me") - .05, 190, 230, 1.42); at("pata", 180, 300, 1.55); at("scotch", *fr(560, 540, 1.9)); at("malt", *fr(530, 500, 1.5))
    at("nombre", 0, 0, 1.0); frame_on(ts(1, "10") - .04, 200, 400, 1.25)
    grupo("nunca", "pocas", [fr(560, 400, 2.2, 550), fr(540, 400, 2.0, 550)])
    at("como", *fr(480, 480, 1.5)); at("m1", 589, 360, 2.2); at("m2", 400, 250, 1.5); at("m4", 511, 400, 1.9); at("pop", 280, 60, 1.35); at("servir", 230, 1047, 2.2)
    grupo("catador", "catador", [fr(540, 480, 1.75, 560), fr(540, 480, 1.45), fr(540, 480, 1.9, 560)])
    grupo("aroma", "aroma", [fr(510, 500, 1.5, 520), fr(540, 510, 1.3, 480)]); at("algo", *fr(510, 500, 1.5, 520))
    at("boca", 140, 100, 1.5); at("suave", *fr(500, 490, 1.55)); at("alcohol", *fr(510, 490, 1.75, 500)); at("miel", *fr(520, 490, 1.3))
    at("esp", *fr(510, 490, 1.5, 500)); at("mad", *fr(540, 500, 1.75, 560)); at("fresca", *fr(520, 490, 1.3)); grupo("despues", "despues", [fr(500, 490, 1.55), fr(510, 490, 1.8, 510)])
    at("madera", *fr(520, 490, 1.3, 450))
    grupo("cierre", "cierre", [(190, 195, 1.6), fr(550, 480, 1.4), (240, 230, 1.6), (290, 215, 1.75)])
    ZOOM.sort(key=lambda z: z["t"])
    senda_tag(ST["nunca"][0] + .1, ST["pocas"][1] - .05, "ala/botella.png", "La Alazana<br>10 años", y=1580)
    snd(ST["nombre"][0] - 0.12, "whoosh_short", CARD_SND)

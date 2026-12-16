# Sesión olfativa en Cher (15/12/2026) — historia de Instagram con tomas sueltas del evento, sin voz a cámara: probamos los próximos
# lanzamientos de la marca. Seis tomas (mesa → mano → mano → mesa → mano → mesa): Dieciocho Glossmer, Iris y Onyx Delight.
# Las dos tomas de mesa estaban a 25 cps: se pasaron a 30 cps acelerando 1,2x (sin cuadros repetidos).
# No hay palabras: no hay subtítulos; el gancho es un título centrado y cada perfume lleva su nombre en letras (sin logos).
# Sonido: el ambiente del evento, nivelado entre tomas, y efectos de sfx.py bajos. Sin música.
HFLIP = False
END_HOLD = 0.0
OPT["chroma_defect_period"] = 0          # fuente armada con varias tomas del teléfono: sin el arreglo de croma del exportador
OPT["pause_duck_db"] = 0
AUDIO = {
    "voice_chain": "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=70:poles=2,equalizer=f=250:t=q:w=1.0:g=-2",
    "target_lufs": -14.0,                 # mismo nivel que el resto de la cuenta
    "fade_out_ms": 140, "fade_in_ms": 90, "end_fade_ms": 400,
    # ambiente parejo entre tomas (medido: 7881 -34.6, 7874 -35.1, 7873 -31.7, 7882 -31.0, 7877 -22.6, 7878 -23.0 LUFS)
    "post_gain": [[0.0, 10.4, 3.5], [24.6, 40.8, -8.5]],       # tiempos de la fuente armada (ver la EDL)
}
LK_TOP, LK_SCALE = 1500, 0.56           # debajo del frasco, sobre la mano: el frasco llena el cuadro y la franja de abajo de la historia queda libre

def name(t, t_out, main, script):
    """Nombre del perfume en letras, sin la píldora (a esta escala no entra): sans + serif dorada, centrado bajo el frasco."""
    item(t - 0.05, t_out + 0.25, f"""
 <div class="center lockup" style="left:{540 / LK_SCALE - 540:.0f}px;top:{LK_TOP / LK_SCALE:.0f}px;zoom:{LK_SCALE}">
   <div class="glow" style="width:880px;margin-left:-440px" {d(in_=t - 0.03, anim="fade", dur=0.3, out=t_out, outanim="fade", outdur=0.18)}></div>
   <div class="lk-main" style="word-spacing:0.16em" {d(in_=t - 0.03, anim="up", dist=44, dur=0.36, out=t_out, outanim="down", outdur=0.18)}>{main}</div>
   <div class="lk-script goldtext" {d(in_=t + 0.15, anim="up", dist=30, dur=0.36, out=t_out, outanim="down", outdur=0.18)}>{script}</div>
 </div>""", cls="lk")
    snd(t - 0.05, "whoosh_soft", -26.0, pre=0.22)

def plan():
    c = [0.0] + CUTS                                      # comienzo de cada toma en la edición
    end = [*CUTS, DUR]
    # ---- 1. mesa rosa: gancho centrado, abajo (el frasco ocupa el medio del cuadro)
    hook_tag(end[0] - 0.22, "Sesión olfativa", "Lo nuevo de Cher", top=1330, size=104)
    snd(0.02, "shimmer_short", -26.0)
    # ---- 2. Dieciocho Glossmer en la mano
    t = c[1] + 0.25
    name(t, end[1] - 0.25, "DIECIOCHO", "Glossmer")
    # ---- 3. Iris en la mano
    t = c[2] + 0.25
    name(t, end[2] - 0.25, "CHER", "Iris")
    # ---- 5. Onyx Delight en la mano
    t = c[4] + 0.25
    name(t, end[4] - 0.25, "ONYX", "Delight")
    # sin zoom: el frasco ya llena el cuadro y un empuje lo metería debajo del nombre
    # ---- cortes: un soplido corto y bajo en la entrada de cada mesa
    for k in (3, 5):
        snd(c[k], "whoosh_short", -28.0, pre=0.10)

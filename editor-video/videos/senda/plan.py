# Muestra del estilo "senda" con un tramo de Pazzaglia (26 s). Plantilla para la versión B de los próximos videos: --theme senda.
exec(open(f"{VIDEO}/../pazzaglia/common.py").read())
END_WORD = None; END_HOLD = 0.0                 # termina en seco con la última palabra, sin placa
CAP_DY = {}; CAP_CARD = True; EMPH = set(); HIDE = {}
CAPTIONS = {101: "bueno yo me | quedo con | diferencia con | Van | cómo? | van? | ay se me trabó",
 6: "y vamos a elegir | con Facu | y con Jere | nuestro favorito | de la marca",
 35: "yo me quedo | 100% | con Van Py Rhum | un perfume | de vainilla | bien gourmand | sexy",
 36: "si querés | que te coman | este perfume | lo tenés | que tener", 37: "bastante duración | 100% | nocturno | y por diferencia | mi favorito",
 19: "bueno esto cambia | todos los días | pero mi top 3 | te voy a poner", 20: "número 3 | Sex Sea", 21: "este es | justamente para mí | el perfume más | sexy y nocturno | de todos"}
BW = [CUTS[1] + 0.002, CUTS[2] + 0.002]         # aparte gracioso en blanco y negro
GLITCH = [CUTS[2] + 0.002]                      # del gancho al video
def fr(x, s, head=430):
    """Encuadre quieto: cabeza del que habla (x del cuadro entero) en el centro, ojos a la altura `head` de la pantalla."""
    w = 1080 / s; return (min(max(0, x - w / 2), 1080 - w), 780 - head / s, s)
def plan():
    c = [x + 0.0005 for x in CUTS]
    J = [fr(JERE, 1.95), fr(JERE, 2.45, 480), fr(JERE, 2.15)]; A = [fr(AGUS, 1.95), fr(AGUS, 2.4, 480)]; Fa = [fr(FACU, 1.95), fr(FACU, 2.4, 480), fr(FACU, 2.15)]
    frame_on(0.0, *J[0]); frame_on(c[0], *J[1]); frame_on(c[1], *fr(JERE, 1.6))
    jump_cuts(c[2], c[3], A); jump_cuts(c[3], c[4], J); jump_cuts(c[4], DUR, Fa)
    senda_tag(ts(35, "Van"), ts(35, "Van") + 3.4, "extra/van-py-rhum.png", "Van Py<br>Rhum")
    senda_tag(ts(20, "Sex"), DUR - 0.05, "extra/sex-sea.png", "Sex Sea")
    snd(c[2] - 0.12, "whoosh_short", CARD_SND)

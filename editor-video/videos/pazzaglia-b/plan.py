# Pazzaglia, versión B (reel de prueba): mismo cuerpo, otro arranque. Hook en blanco y negro: a Jere se le traba el nombre del perfume.
exec(open(f"{VIDEO}/../pazzaglia/common.py").read())
CAPTIONS = {**CAP_BODY, 101: "bueno yo | me~ quedo | con~ diferencia | con~ Van | cómo? | van? | ay se me | *trabó*"}
BW = [0.0, ts(4, "Tenemos") - 0.09]
def plan():
    global POP_SND
    POP_SND = -24.5
    c = max(x for x in CUTS if x < ts(4, "Tenemos")); p, q = CUTS[0] + 0.0005, CUTS[1] + 0.0005
    who(0.0, JERE, t_end=p); who(p, JERE, s=1.9, t_end=q); wide(q, c)
    hook_tag(p - 0.02, "Lorenzo Pazzaglia", "El favorito<br>de cada uno", top=300, size=132)
    body()

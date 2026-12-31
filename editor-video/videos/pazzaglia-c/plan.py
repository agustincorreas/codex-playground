# Pazzaglia, versión C (reel de prueba de Agus): el error de Facu más corto + la risa de los tres, en blanco y negro.
# El tramo de la risa no tiene palabras: se agrega al EDL con insert_seg.py (ver README de la carpeta edl).
exec(open(f"{VIDEO}/../pazzaglia/common.py").read())
CAPTIONS = {**CAP_BODY, 100: "yo~ pensé | que~ íbamos a~ hacer | un~ *top 3* | todos | e~ hice | un~ *top 3*"}
BW = [0.0, CUTS[1] + 0.002]
def plan():
    global POP_SND
    POP_SND = -24.5
    wide(0.0, CUTS[0], 0.03)
    frame_on(CUTS[0] + 0.0005, 125, 118, 1.3, push=0.05, t_end=CUTS[1])
    hook_tag(CUTS[0] - 0.02, "Lorenzo Pazzaglia", "Cuál es<br><span style='display:inline-block;padding-bottom:.14em'>el mejor?</span>", top=310, size=146)
    body()

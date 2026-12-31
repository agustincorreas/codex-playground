# Pazzaglia, versión A (feed): cada uno elige su favorito de la marca. Arranca normal, sin blooper (pedido del dueño).
exec(open(f"{VIDEO}/common.py").read())
CAPTIONS = {**CAP_BODY}
def plan():
    global POP_SND
    POP_SND = -24.5
    hook_tag(ts(4, "Lorenzo") - 0.35, "Lorenzo Pazzaglia", "Cuál es<br><span style='display:inline-block;padding-bottom:.14em'>el mejor?</span>", top=300, size=112)
    body()

# Amal Store — "3 perfumes para las fiestas": Hawas Fire (Rasasi), Tropical Vibe (Rayhaan) y Jouri (Lattafa), grabado en el local.
# Tema default (negro y dorado, como la marca del local). Cada perfume: lockup cuando lo nombra + ficha técnica arriba a la izquierda.
# Datos de las fichas: Fragrantica (Hawas Fire 101665, Tropical Vibe 118507, Jouri 132097).
HFLIP = False
END_WORD = (14, "fiestas")
CAPTIONS = {
 0: "[Tres perfumes que te recomiendo para usar en las fiestas]",
 1: "y lo bueno | y que ustedes | siempre | me *preguntan* | es~ que~ se | consiguen | *originales* | y~ de manera | *confiable* | [en Amal Store]",
 2: "[El primero es este Hawas Fire que es una cosa] | *tremenda* | *aromático* | *amaderado* | *potente* | gusta | se siente | es~ *realmente* | una *bomba*",
 4: "el segundo | que te recomiendo | es~ uno~ de~ los | más *hypeados* | más *virales* | y~ más *vendidos* | de esta marca | [Tropical Vibe de Rayhaan]",
 9: "y el *tercero* | es un perfume | de Lattafa | que~ se llama | [Jouri y va por la onda de] | La *Bomba*",
 10: "*masculino* | *unisex* | *femenino* | hay para | todos~ los *gustos*",
 14: "dejame | en~ los~ *comentarios* | cuáles~ son | los perfumes | que~ vos | vas a *elegir* | para usar | en~ estas *fiestas*",
}
import json as _json
_MAP = _json.load(open(f"{VIDEO}/caba_path.json"))       # contorno de CABA (OpenStreetMap) y las dos sucursales

def plan():
    C = 540; TT = 1236          # títulos a la altura del pecho: arriba queda el frasco que levanta
    # ---- zooms
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(2, "bomba") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(4, "vendidos") - 0.05, 1.07, hold=0.4, release=1.2, ax=C)
    gesture(ts(14, "elegir") - 0.05, 1.06, hold=0.4, release=1.4, ax=C)

    # ---- gancho
    hook_tag(next_cut(0.5) - 0.25, "Para las fiestas", "3 perfumes", size=150, top=1040)
    # ---- la perfumería: dónde están + Instagram
    t = ts(1, "consiguen") - 0.05
    pins_map_card(t, next_cut(t) - 0.22, "2 locales", "CABA", _MAP["path"],
                  [(*_MAP["flores"], "FLORES", t + 0.55, -2, 15, "middle"), (*_MAP["almagro"], "ALMAGRO", t + 0.75, 2, -9, "middle")], box=f"-6 -4 {_MAP['w'] + 12} {_MAP['h'] + 8}")
    t = ts(1, "en Amal")
    lockup(t - 0.05, ts(1, "Store"), ts(1, "Store"), next_cut(t) - 0.20, "AMAL", "Store",
           'Instagram&nbsp;·&nbsp;<b style="text-transform:none;letter-spacing:.04em">@amalstore.arg</b>', cx=C, top=1060)

    # ---- 1. Hawas Fire (Rasasi)
    t = ts(2, "Hawas")
    lockup(t - 0.05, ts(2, "Fire"), ts(2, "Fire") + 0.12, ts(2, "tremenda") - 0.25, "HAWAS", "Fire", "", cx=C, top=1200)
    t = ts(2, "aromático") - 0.02
    spec_card(t, next_cut(t) - 0.22, "1/3 · Ficha",
              [("Casa", "Rasasi", t + 0.15), ("Año", "2025", t + 0.45)],
              ["Salvia", "Marinas", "Jazmín", "Ámbar gris"], t_notes=t + 0.9)
    # ---- 2. Tropical Vibe (Rayhaan)
    t = ts(4, "es uno") - 0.05
    spec_card(t, next_cut(t) - 0.22, "2/3 · Ficha",
              [("Casa", "Rayhaan", t + 0.15), ("Año", "2025", t + 0.45)],
              ["Mango", "Ananá", "Coco", "Vetiver"], t_notes=t + 0.9)
    t = ts(4, "Tropical")
    lockup(t - 0.05, ts(4, "Vibe"), ts(4, "Rayhaan"), next_cut(t) - 0.20, "TROPICAL", "Vibe", "", cx=C, top=1200)
    # ---- 3. Jouri (Lattafa)
    t = ts(9, "es un") - 0.05
    spec_card(t, ts(9, "La Bomba") - 0.45, "3/3 · Ficha",
              [("Casa", "Lattafa", t + 0.15), ("Año", "2026", t + 0.45)],
              ["Pitaya", "Cereza", "Peonía", "Vainilla"], t_notes=t + 0.9)
    t = ts(9, "Jouri")
    lockup(t - 0.05, t, t + 0.12, ts(9, "La Bomba") - 0.25, "JOURI", "", "", cx=C, top=1200)
    flyby("fragrantica/bottle_la-bomba.png", ts(9, "La Bomba") - 0.08, y=300, h=440, dur=0.75)     # la referencia que nombra: pasa por detrás, sin nombre
    # ---- para todos
    t = ts(10, "Masculino") - 0.05
    check_list(t, next_cut(t) - 0.22, "Hay para todos", [("Masculino", ts(10, "Masculino")), ("Unisex", ts(10, "unisex")), ("Femenino", ts(10, "femenino"))])
    # ---- comentarios
    cta_card(ts(14, "en los comentarios") - 0.06, 3.0, "Comenten", "¿Cuál vas<br>a <i>elegir</i>?")
    # ---- efectos que quedaban a menos de 7 dB de la voz (qa_auto)
    for s in SFX:
        if abs(s["t"] - 8.149) < 0.35: s["k100"] -= 2.5
        if abs(s["t"] - 32.536) < 0.2: s["k100"] -= 6.0

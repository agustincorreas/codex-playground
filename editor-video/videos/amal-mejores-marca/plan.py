# Amal Store — "Los mejores de cada marca": 7 marcas, el mejor masculino y femenino de cada una, grabado en el local.
# Crudo = intro (7,4 s, "Los mejores de cada marca desde Amal Store") + toma principal, unidos en dl/src/raw.mov.
# Tema default (negro y dorado, como la marca del local). La marca va en grande cuando la dice; el perfume, en lockup.
HFLIP = False                      # el texto de los frascos se lee bien: el crudo no está espejado
END_WORD = (20, "marca")
CAPTIONS = {
 0: "[los mejores de cada marca] | [desde Amal Store]",
 3: "[De Rasasi no puede haber otro que el] | [Hawas Black]",
 4: "y para | las *mujeres* | vamos | [con el Diva]",
 6: "[Maison Alhambra como se pronuncia] | tengo *dos* | difícil | quedarme~ con~ uno | [Salvo Intense] | pero no~ puedo | dejar *afuera* | [al Immortal]",
 8: "[Lattafa ya saben] | de~ los *masculinos* | [Asad Elixir]",
 9: "y~ para *ellas* | [Angham]",
 11: "[Afnan voy con mi querido] | [Turathi Blue]",
 12: "y de~ los | *femeninos* | [9am Pour Femme]",
 14: "[Armaf voy con esta bestia] | [Club de Nuit Urban Man Elixir]",
 15: "y~ para *ellas* | no puede~ haber | [otro que el Maleka]",
 17: "[Rayhaan Obsidian saben que] | es mi *top 1* | de~ la marca",
 19: "[Y Al Wataniah] | [Oud Mystery Intense] | que va por~ el lado | del Oud~ for~ Glory | *perfumazo*",
 20: "déjenme | ustedes~ ahora | en~ los~ *comentarios* | cuál es~ su | *favorito* | de cada *marca*",
}
import json as _json
_MAP = _json.load(open(f"{VIDEO}/caba_path.json"))       # contorno de CABA (OpenStreetMap) y las dos sucursales

def plan():
    C = 540; NB = 7; TT = 1236          # títulos a la altura del pecho: arriba queda el frasco que levanta
    def marca(n, t, t_out, name, size=170):
        big_title(t, t_out, name, f"Marca&nbsp;<b>{n}</b>/{NB}", cx=C, top=TT, size=size, hit=(-27.0, -28.5))
    def perfume(t, t_script, t_out, main, script, pill, scale=1.0):
        t_script = max(t, min(t_script, t_out - 0.75))          # con los cortes más cortos: la segunda línea entra a tiempo de leerse
        lockup(t, t_script, min(t + 0.10, t_out - 0.75), t_out, main, script, pill, cx=C, top=TT, scale=scale)

    # ---- zooms
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(14, "bestia") - 0.05, 1.08, hold=0.5, release=1.2, ax=C)
    gesture(ts(17, "top 1") - 0.05, 1.09, until_cut=True, ax=C)
    gesture(ts(19, "Perfumazo") - 0.05, 1.08, until_cut=True, ax=C)

    # ---- gancho y la perfumería
    hook_tag(ts(0, "desde") - 0.10, "7 marcas", "Los mejores perfumes<br>de cada marca", size=90, top=1040)
    t = ts(0, "desde") + 0.02      # el tramo es corto (1,2 s): el nombre y la cuenta entran juntos con "desde"
    shot("owner/ig_amalstore.jpg", t, next_cut(t) - 0.12, x=100, y=1080, w=880, layer="front")     # captura del Instagram que mandó el dueño
    t = ts(0, "desde") + 0.02
    pins_map_card(t, next_cut(t) - 0.12, "2 locales", "CABA", _MAP["path"],
                  [(*_MAP["flores"], "FLORES", t + 0.30, -2, 15, "middle"), (*_MAP["almagro"], "ALMAGRO", t + 0.45, 2, -9, "middle")], box=f"-6 -4 {_MAP['w'] + 12} {_MAP['h'] + 8}")

    # ---- 1 Rasasi
    marca(1, ts(3, "Rasasi") - 0.05, ts(3, "Hawas") - 0.25, "Rasasi")
    t = ts(3, "Hawas"); perfume(t - 0.05, t + 0.15, next_cut(t) - 0.20, "HAWAS", "Black", "Rasasi")
    t = ts(4, "con"); perfume(t, ts(4, "Diva"), next_cut(t) - 0.20, "HAWAS", "Diva", "Rasasi&nbsp;·&nbsp;<b>Para ellas</b>")
    # ---- 2 Maison Alhambra
    marca(2, ts(6, "Maison") - 0.05, ts(6, "tengo") - 0.25, "Maison<br>Alhambra", size=140)
    t = ts(6, "Salvo"); perfume(t - 0.05, ts(6, "Intense"), next_cut(t) - 0.20, "SALVO", "Intense", "Maison&nbsp;Alhambra")
    t = ts(6, "al"); perfume(t, ts(6, "Immortal"), next_cut(t) - 0.20, "JEAN LOWE", "Immortal", "Maison&nbsp;Alhambra")
    # ---- 3 Lattafa
    marca(3, ts(8, "Lattafa") - 0.05, ts(8, "de los") - 0.25, "Lattafa")
    t = ts(8, "Asad"); perfume(t - 0.05, ts(8, "Elixir"), next_cut(t) - 0.20, "ASAD", "Elixir", "Lattafa&nbsp;·&nbsp;<b>Para ellos</b>")
    t = ts(9, "Angham"); perfume(t - 0.08, t, next_cut(t) - 0.20, "ANGHAM", "", "Lattafa&nbsp;·&nbsp;<b>Para ellas</b>")
    # ---- 4 Afnan
    marca(4, ts(11, "Afnan") - 0.05, ts(11, "Turathi") - 0.25, "Afnan")
    t = ts(11, "Turathi"); perfume(t - 0.05, ts(11, "Blue"), next_cut(t) - 0.20, "TURATHI", "Blue", "Afnan&nbsp;·&nbsp;<b>Para ellos</b>")
    t = ts(12, "9am"); perfume(t - 0.05, ts(12, "Pour"), next_cut(t) - 0.20, "9AM", "Pour&nbsp;Femme", "Afnan&nbsp;·&nbsp;<b>Para ellas</b>")
    # ---- 5 Armaf
    marca(5, ts(14, "Armaf") - 0.05, ts(14, "Club") - 0.25, "Armaf")
    t = ts(14, "Club"); perfume(t - 0.05, ts(14, "Elixir"), next_cut(t) - 0.20, "URBAN MAN", "Elixir", "Club&nbsp;de&nbsp;Nuit&nbsp;·&nbsp;Armaf")
    t = ts(15, "otro"); perfume(t - 0.05, ts(15, "Maleka"), next_cut(t) - 0.20, "CLUB DE NUIT", "Maleka", "Armaf&nbsp;·&nbsp;<b>Para ellas</b>")
    # ---- 6 Rayhaan: la marca y el perfume van juntos (los dice seguidos)
    t = ts(17, "Rayhaan")
    lockup(t - 0.05, ts(17, "Obsidian"), ts(17, "Obsidian") + 0.20, ts(17, "es mi") - 0.25, "RAYHAAN", "Obsidian", f"Marca&nbsp;<b>6</b>/{NB}&nbsp;·&nbsp;Su&nbsp;<b>top&nbsp;1</b>", cx=C)
    # ---- 7 Al Wataniah
    marca(7, ts(19, "Al") - 0.08, ts(19, "Oud") - 0.20, "Al Wataniah", size=130)
    t = ts(19, "Oud"); perfume(t - 0.03, ts(19, "Intense"), ts(19, "que") - 0.22, "OUD MYSTERY", "Intense", "Al&nbsp;Wataniah")
    flyby("fragrantica/bottle_oud-for-glory.png", ts(19, "Oud", 1) - 0.10, y=300, h=460)     # el que nombra de referencia: pasa por detrás, sin nombre
    # ---- comentarios
    cta_card(ts(20, "en los comentarios") - 0.06, 3.0, "Comenten", "¿Su favorito<br>de cada<br><i>marca</i>?")
    # ---- efectos que quedaban a menos de 7 dB de la voz (qa_auto): 2,5 dB más abajo
    for s in SFX:
        if any(abs(s["t"] - x) < 0.1 for x in (7.324, 16.604, 16.624, 34.747)): s["k100"] -= 2.5

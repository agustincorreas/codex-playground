# Todos los Aventus de mi colección — top a cámara, 14 frascos + el Creed Aventus, ordenados del que menos al que más le gusta.
# Tema neutro (default): pocos datos, el nombre de cada perfume en grande con su puesto.
HFLIP = False
END_WORD = (61, "ustedes")
EMPH = {"mitico", "tendencia", "clones", "musgoso", "perfumazo", "pobre", "bomba", "lucas", "nacional", "favoritos", "primer", "locura", "alimonada",
        "favorito", "parecido", "inconfundible", "dulce", "nocturno", "riquisimo", "nicho", "musgo", "comentarios", "discontinue", "argentina", "chile"}
HIDE = {0: "Te muestro todos mis perfumes que se parecen a este Creed Aventus",
        15: "Kayaan Intense", 18: "Supremacy Not Only Intense", 20: "Montblanc Explorer", 23: "Vibrant Leather Oud Elixir", 27: "Milton Lloyd White",
        31: "Vibrant 99 de Blossom", 35: "Royal Imperial de Anfar", 38: "Club de Nuit Intense Man de Armaf", 41: "Vibrant Leather Oud",
        43: "Vibrant Leather original", 45: "la versión Cologne", 46: "top 3", 47: "Club de Nuit Précieux", 52: "Spiritus de Borouj", 56: "Hacivat de Nishane gente"}
CAPTIONS = {
 0: "[te muestro todos mis perfumes que se parecen a este Creed Aventus] | un~ perfume~ tan | *mítico* | que~ marcó | una~ era | en~ la~ perfumería | y~ generó | una~ *tendencia* | impresionante | de~ inspiraciones | dupes | copias | *clones* | como~ le~ quieran | llamar",
 3: "son~ como~ 15 | perfumes | que~ les~ tengo | que~ mostrar | así~ que vamos | bien | rápido",
 17: "va~ por~ ese~ estilo | pero~ no~ se~ parece | tanto",
 19: "por~ qué~ lo~ pongo | acá | no~ porque | sea~ malo | o~ no~ me~ guste | sino porque | se~ corre | un~ poco | del~ ADN | Creed Aventus | y~ se~ va | más hacia | lo~ *musgoso* | que~ podría~ ser | Hacivat | de~ Nishane | pero~ *perfumazo* | este",
 21: "este | se~ parece | bastante | pero~ tiene | una~ duración | bastante | *pobre*",
 24: "este~ lo~ conseguí | en~ *Chile* | antes~ de~ que | se~ *discontinúe*",
 27: "[es el Milton Lloyd White]",
 30: "y~ se~ consigue~ por | 40 | *lucas* | más~ o~ menos",
 31: "[este es el Vibrant 99 de Blossom]",
 33: "*perfumazo* | este~ gente",
 34: "también perfume | *nacional* | 50 | 60~ mil~ pesos | muy~ buen~ precio",
 35: "este~ me~ encanta | y~ está~ entre | mis *favoritos* | de~ la~ perfumería | árabe~ es~ el | [Royal Imperial de Anfar]",
 38: "el~ *primer*~ dupe | que~ yo~ conocí | de~ Aventus | y~ creo | que~ es~ el~ primero | que~ existió | si~ no~ me~ equivoco | [Club de Nuit Intense Man de Armaf] | el~ que~ arrancó | toda~ esta | *locura*",
 39: "un~ perfume | tremendo | que~ mucha~ gente | lo~ criticó | por~ esa~ salida | tan~ *alimonada*",
 41: "este~ es | mi~ *favorito* | de~ todos | los~ Vibrant | Leather~ de~ Zara | [es el Vibrant Leather Oud]",
 42: "de~ vuelta | lo~ pongo | en~ este~ puesto | porque | si~ bien | va~ por~ el~ estilo | no~ se~ parece | tanto",
 43: "[este es el Vibrant Leather original]",
 49: "de~ vuelta | este | es~ Absolu | Aventus | pero | es~ *inconfundible* | el~ sello | de~ Creed | Aventus~ Absolu | que~ es~ ese | cítrico | frutal | ahumado | con~ *musgo* | madera | grosellas",
 51: "y~ este~ se~ va | un~ poquito | más~ hacia | lo~ *dulce* | más *nocturno*",
 52: "de~ los~ árabes | creo~ que~ es | el~ más~ *parecido* | de~ todos | y~ uno~ de~ los | primeros | que~ reseñé | [es el Spiritus de Borouj]",
 53: "lo~ conocí | por~ mi amigo | [Fragaby]",       # nombre propio sin grafía confirmada: no se escribe
 54: "*perfumazo* | bastante | difícil | de~ conseguir | pero~ es~ *riquísimo*",
 55: "y~ en~ el~ puesto | número uno | no~ es~ un~ dupe | de~ Aventus | pero~ de~ los | que~ se~ parecen | al~ Aventus | es~ el~ que~ más | me~ gusta",
 56: "y~ estoy hablando | [de Hacivat de Nishane gente]",
 57: "un~ perfume | *nicho* | que~ se~ copió | de~ Aventus | porque~ si~ bien | no~ es~ igual | si~ no~ hubiese | existido | este perfume | este jamás | lo~ hubiesen | podido sacar | porque | se~ inspiró | bastante | en~ este~ perfume | pero~ le~ dio | un~ giro | con~ más *musgo*",
}

def plan():
    _plan()
    for e in SFX:
        if any(abs(e["t"] - b) < 0.02 for b in (57.918, 65.599, 114.695, 126.512, 126.962, 127.382, 164.204)): e["k100"] = e.get("k100", -21.0) - 2.5

def _plan():
    C = 540
    zkey(0.0, 1.08, ax=C); zkey(0.40, 1.0, "out", ax=C)

    def perfume(sent, first, script_word, main, script, puesto, brand=None, hold=1.0, last=None):
        """Nombre en grande cuando lo dice + puesto en la lista."""
        t = ts(sent, first)
        t_out = min(max(te(sent, last or script_word) + 0.30, t + 1.30), next_cut(t) - 0.20)
        for c in [c for c in CAPS if c["t0"] < t_out + 0.12 and c["t1"] > t]:      # sin subtítulos debajo del título
            CAPS.remove(c)
            ITEMS[:] = [it for it in ITEMS if not ('capitem' in it[:40] and f'data-t0="{max(0.0, c["t0"]):.3f}"' in it[:80])]
        pill = f"Puesto {puesto}" + (f" · {brand}" if brand else "")
        t_s = min(ts(sent, script_word), t + 0.30, t_out - 0.75); t_p = min(t_s + 0.14, t_out - 0.60)
        lockup(t, max(t + 0.05, t_s), max(t + 0.10, t_p), t_out, main, script, pill, cx=C, top=1056)
        gesture(t - 0.05, 1.07, until_cut=True, ax=C)
        return t

    # ---- gancho
    hook_tag(te(0, "Aventus") + 0.25, "Del que menos al que más me gusta", "Todos mis<br><i>Aventus</i>")

    # ---- 14 al 4
    perfume(15, "Kayaan", "Intense", "KAYAAN", "Intense", 14)
    perfume(18, "Supremacy", "Not", "SUPREMACY", "Not Only Intense", 13, "Afnan", last="Intense")
    t = ts(19, "musgoso")
    medal("fragrantica/note_oakmoss.jpg", "Se va a", "Musgo", t, next_cut(t) - 0.25, 0)
    flyby("fragrantica/bottle_hacivat.png", ts(19, "Hacivat") - 0.05)
    perfume(20, "Montblanc", "Explorer", "MONTBLANC", "Explorer", 12)
    perfume(23, "Vibrant", "Oud", "VIBRANT LEATHER", "Oud Elixir", 11, "Zara", last="Elixir", hold=0.5)
    t = ts(24, "Chile") - 0.05
    country_badge(t, next_cut(t) - 0.22, "Chile", "flags/cl.png", kicker="Lo conseguí en")
    t = ts(26, "Argentina") - 0.05
    country_badge(t, next_cut(t) - 0.22, "Argentina", "flags/ar.png", kicker="Se consigue en")
    perfume(27, "Milton", "White", "MILTON LLOYD", "White", 10)
    t = ts(30, "por") - 0.05
    store_card(t, te(30, "menos") + 0.10, "Low cost", "$40 mil", [("Más o menos", ts(30, "más"))], t_price=ts(30, "40") - 0.04)
    perfume(31, "Vibrant", "de", "VIBRANT 99", "Blossom", 9, last="Blossom", hold=0.6)
    t = ts(34, "50") - 0.05
    store_card(t, te(34, "precio") + 0.10, "Perfume nacional", "$50–60 mil", [("Muy buen precio", ts(34, "muy"))], t_price=ts(34, "50") - 0.02)
    perfume(35, "Royal", "de", "ROYAL IMPERIAL", "Anfar", 8, last="Anfar", hold=0.6)
    perfume(38, "Club", "Intense", "CLUB DE NUIT", "Intense Man", 7, "Armaf", last="Armaf", hold=0.3)
    t = ts(39, "alimonada")
    medal("fragrantica/note_lemon.jpg", "Salida", "Limón", t, next_cut(t) - 0.25, 0)
    perfume(41, "Vibrant Leather Oud", "Oud", "VIBRANT LEATHER", "Oud", 6, "Zara", hold=0.7)
    perfume(43, "Vibrant", "original", "VIBRANT LEATHER", "El original", 5, "Zara", hold=0.7)
    perfume(45, "la versión", "Cologne", "AVENTUS", "Cologne", 4, "Creed", hold=0.5)

    # ---- top 3
    t = ts(46, "top")
    big_title(t, min(te(46, "lista") + 0.05, next_cut(t) - 0.20), "Top 3", "Los que más me gustan", cx=C)
    perfume(47, "Club", "Précieux", "CLUB DE NUIT", "Précieux", 3, "Armaf", hold=0.9)
    flyby("fragrantica/bottle_absolu.png", ts(49, "Absolu") - 0.05)
    t_mu, t_ma, t_gr = ts(49, "musgo"), ts(49, "madera"), ts(49, "grosellas")
    t_o = min(te(49, "grosellas") + 1.3, next_cut(t_gr) - 0.25)      # tres notas seguidas: van juntas en una pila, cada una entra con su palabra
    photo_tiles(t_mu - 0.05, t_o, [("fragrantica/note_oakmoss.jpg", "Musgo", "Absolu", t_mu - 0.05), ("fragrantica/note_cedar.jpg", "Maderas", "Absolu", t_ma - 0.03),
                                   ("fragrantica/note_blackcurrant.jpg", "Grosellas", "Absolu", t_gr - 0.03)])
    snd(t_ma - 0.04, "pop_high", POP_SND, pan=-0.3); snd(t_gr - 0.04, "pop_soft", POP_SND, pan=-0.3)
    perfume(52, "Spiritus", "de", "SPIRITUS", "Borouj", 2, last="Borouj", hold=0.4)
    perfume(56, "Hacivat", "de", "HACIVAT", "Nishane", 1, last="gente", hold=0.5)
    t = ts(57, "con más musgo")
    medal("fragrantica/note_oakmoss.jpg", "El giro", "Más musgo", t, next_cut(t) - 0.25, 0)
    cta_card(ts(61, "en los comentarios") - 0.06, 3.6, "Comenten", "¿Cuál es<br>su<br><i>favorito</i>?")
    zkey(DUR, 1.04, "inout")

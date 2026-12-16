# Dos perfumes de Mykonos para seducir: Marbella (femenino) e Inferno (masculino). Edición completa (como Inferno, 15/12/2026).
# El gancho arranca con algo que él mismo rechaza («baja tanga»): se tacha y lo reemplaza «Seductores» (hook_swap).
# La mención de Elite Perfumes (Chile) era un clip aparte: va al final.
HFLIP = False          # el crudo no está espejado: las cajas se leen bien
END_WORD = (23, "Perfumes")
EMPH = {"seductores", "atractivos", "noche", "maracuyá", "espectacular", "intenso", "duradero", "ananá", "ahumado", "musgo", "maduro",
        "elegante", "regalar"}
HIDE = {0: "Yo la verdad que no la voy con esos términos de baja panty, baja tanga, no son términos que a mí me resulten agradables ni que los utilice."}
HIDE.update({3: "El primero es el femenino y se llama Marbella.", 4: "Es un perfume frutal,",   # la caja llena el cuadro: sin texto encima
             14: "Y el masculino se llama Inferno.", 15: "Y este es un perfume que si te gusta"})
CAP_DY = {k: 200 for k in range(24)}   # sostiene frascos a la altura del pecho: subtítulos debajo
CAPTIONS = {   # escritas a mano para que ninguna tarjeta cruce un corte
 6: "*espectacular* | el~ Marbella | y~ obviamente | que~ te~ puede | recordar | al~ Power of You | pero~ esto | está~ bien | logrado",
 19: "proyecta | se~ siente | la~ gente | te~ lo~ nota | y~ gusta | aunque~ sí~ es | un~ poquito más | tirando | a~ lo~ *maduro*",
}
AUDIO = {"music": {"file": f"{S}/build/music.wav", "under_db": 18.0, "duck_db": 3.0, "fade_in": 1.0, "fade_out": 1.2}}

def after_cut(t):
    """t, or just after the next cut when it comes within 0.6 s (a card never crosses a cut)."""
    nc = next_cut(t)
    return nc + 0.05 if nc - t < 0.6 else t

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    t_no = ts(0, "no son")
    hook_swap([("Baja tanga", 0.0, t_no), ("Seductores", t_no + 0.75, None)], sent_span(0)[1] + 0.10, "Para la noche", top=760, size=112)
    def perfume(t, t_out, main, cx=540, top=1040, scale=0.85):
        lockup(t, t + 0.18, t + 0.32, min(t_out, next_cut(t) - 0.2), main, "", "Mykonos", cx=cx, top=top, scale=scale)
        gesture(t - 0.05, 1.05, ax=C)
    # ---- Marbella
    t = ts(4, "Es") + 0.15; perfume(t, ts(4, "dulce") - 0.32, "MARBELLA", top=1000, scale=0.8)   # entra cuando baja la caja
    t = after_cut(ts(4, "frutal") - 0.30)
    check_list(t, min(sent_span(4)[1] + 0.30, next_cut(t) - 0.20), "Marbella", [("Femenino", t + 0.15), ("Frutal", ts(4, "frutal")), ("Dulce", ts(4, "dulce"))])
    note_seq([("fragrantica/note_passionfruit.jpg", "Maracuyá", ts(5, "maracuyá")), ("fragrantica/note_vanilla.jpg", "Vainilla", ts(5, "avainillado"))],
             sent_span(5)[1] + 0.30)
    flyby("fragrantica/bottle_powerofyou.png", ts(6, "Power") - 0.10)
    t = ts(7, "dulce") - 0.30
    check_list(t, min(sent_span(7)[1] + 0.30, next_cut(t) - 0.20), "Maracuyá", [("Dulce", ts(7, "dulce")), ("Ácida", ts(7, "ácida")),
                                                                               ("Frutal", ts(7, "frutal")), ("Vibrante", ts(7, "vibrante"))])
    t = ts(11, "Intenso") - 0.30
    check_list(t, min(sent_span(11)[1] + 0.30, next_cut(t) - 0.20), "Marbella", [("Intenso", ts(11, "Intenso")), ("Duradero", ts(11, "duradero")),
                                                                                ("Proyecta", ts(11, "proyecta")), ("Llama la atención", ts(11, "llama"))])
    gesture(ts(12, "espectacular") - 0.05, 1.08, hold=0.5, release=1.5)
    # ---- Inferno
    t = ts(15, "Y") + 0.20; perfume(t, ts(15, "Absolu") - 0.32, "INFERNO", cx=700, top=1180, scale=0.75)   # entra cuando baja la caja
    flyby("fragrantica/bottle_absolu.png", ts(15, "Absolu") - 0.10, rtl=True)
    note_seq([("fragrantica/note_fruits.jpg", "Fruta", ts(16, "fruta")), ("fragrantica/note_pineapple.jpg", "Ananá", ts(16, "ananá")),
              ("fragrantica/note_citrus.jpg", "Cítrico", ts(16, "cítrico")), ("fragrantica/note_smoke.jpg", "Ahumado", ts(16, "ahumado")),
              ("fragrantica/note_blackcurrant.jpg", "Grosellas", ts(16, "grosellas")), ("fragrantica/note_cedar.jpg", "Maderas", ts(16, "amaderado")),
              ("fragrantica/note_oakmoss.jpg", "Musgo", ts(16, "musgo"))], te(16, "musgo") + 0.6)
    t = ts(19, "Proyecta") - 0.30
    check_list(t, min(sent_span(19)[1] + 0.30, next_cut(t) - 0.20), "Inferno", [("Proyecta", ts(19, "Proyecta")), ("Se siente", ts(19, "se siente")),
                                                                               ("La gente lo nota", ts(19, "nota")), ("Gusta", ts(19, "gusta"))])
    gesture(ts(20, "elegante") - 0.05, 1.08, hold=0.5, release=1.5)
    t = after_cut(ts(21, "Ideal") - 0.20)
    check_list(t, min(sent_span(21)[1] + 0.50, next_cut(t) - 0.20, ts(22, "Déjenme") - 0.35), "Ideal para", [("Regalar", ts(21, "regalar"))])
    cta_card(ts(22, "Déjenme") - 0.06, 3.4, "Comenten", "¿Cuál va con<br><i>tu estilo</i>?")
    t = ts(23, "Chile") - 0.10
    country_badge(t, min(ts(23, "Elite") - 0.25, next_cut(t) - 0.20), "Chile", "flags/cl.png", kicker="Dónde comprar")
    t = ts(23, "Elite") - 0.15
    check_list(t, min(sent_span(23)[1] + 0.45, next_cut(t) - 0.20), "En Chile", [("Elite Perfumes", ts(23, "Elite"))])
    zkey(DUR, 1.03, "inout")
    for e in SFX: e["k100"] -= 5.0       # la voz de este crudo es suave: efectos al menos 7 dB debajo (qa_auto)

# Freeze vs Freeze in Flames (Riiffs) — comparativa a cámara, dos frascos sobre la mesa. Tema: freeze (celeste hielo; rojo para Flames).
# Datos de las fichas: Fragrantica (Freeze 118093, Freeze in Flames 140063): acordes, pirámide, año, puntaje. Duración y estela: lo que él cuenta en el video.
HFLIP = False                           # la etiqueta del frasco se lee bien: la toma no está espejada
END_WORD = (19, "estilo")
EMPH = {"citrico", "fresco", "mentolado", "hielo", "dura", "proyecta", "veredicto", "frutal", "dulce", "noche", "dia", "unisex", "vainilla"}
HIDE = {0: "Freeze versus Freeze in Flames", 8: "Freeze in Flames es el último lanzamiento"}
ICE, FIRE = "#7fdcff", "#ff6a4d"
# Voz: la toma tiene sala y un zumbido grave constante (celular lejos). Antes de la cadena:
#   work/dereverb.py audio/src_48k.wav audio/src_48k_dry.wav 18 3 0.5      (reverberación, a media fuerza)
#   work/denoise.py  audio/src_48k_dry.wav audio/src_48k_clean.wav -16 1.6 (ruido de fondo, parejo bajo la voz y en las pausas)
# y una cadena suave SIN expansor: la cadena por defecto levantaba la cola de la sala, y el expansor hacía que el ruido entrara y saliera con la voz.
AUDIO = {"voice_src": f"{S}/audio/src_48k_clean.wav"}
OPT.setdefault("voice_chain", "pan=mono|c0=c0,highpass=f=85:poles=2,equalizer=f=140:t=q:w=1.0:g=-2.5,equalizer=f=1300:t=q:w=0.8:g=1.5,"
               "acompressor=threshold=-22dB:ratio=2.2:attack=12:release=350:knee=8dB:makeup=4dB")
OPT.setdefault("pause_duck_db", "5")
B_FZ, B_FL = "fragrantica/bottle_freeze.png", "fragrantica/bottle_flames.png"

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.45, 1.0, "out", ax=C)
    gesture(ts(7, "6") - 0.05, 1.07, hold=0.8, release=2.0, ax=C)
    gesture(ts(16, "Veredicto") - 0.05, 1.09, until_cut=True, ax=C)
    zkey(DUR, 1.04, "inout")
    # gancho: el versus desde el primer cuadro
    lockup(ts(0, "Freeze"), ts(0, "versus"), ts(0, "Flames"), title_out(1, "Los"), "FREEZE", "vs In Flames", "Riiffs&nbsp;·&nbsp;<b>¿Cuál es mejor?</b>", cx=470)
    brand_badge(ts(1, "Riiffs") - 0.05, next_cut(ts(1, "Riiffs")) - 0.05, "Riiffs")
    check_list(ts(2, "Te") - 0.05, sent_span(2)[1] + 0.25, "En este video",
               [("A qué huelen", ts(2, "huele")), ("Cuánto duran", ts(2, "cuánto")), ("Cuál gana", ts(2, "cuál"))])
    # FREEZE — ficha olfativa (acordes y notas de Fragrantica)
    ficha_olfativa(ts(3, "es un perfume") - 0.10, ts(4, "que huele") - 0.25, B_FZ, "Freeze", "Riiffs&nbsp;·&nbsp;2025&nbsp;·&nbsp;<b>Unisex</b>",
                   ["Fresco", "Cítrico", "Verde", "Especiado fresco", "Aromático"],
                   [("Salida", "Menta · Limón · Bergamota · Pomelo", "fragrantica/note_mint.jpg", None),
                    ("Corazón", "Hielo · Té · Jengibre · Salvia", "fragrantica/note_ice.jpg", None),
                    ("Fondo", "Ambermax · Peonía · Cedro", "fragrantica/note_cedar.jpg", None)], ICE, rating=("4,0", "+1.800 votos"))
    medal("fragrantica/note_herbs.jpg", "Huele a", "Hierbas", ts(4, "hierbas"), next_cut(ts(4, "cítricos")) - 0.22, 0)
    medal("fragrantica/note_bergamot.jpg", "Con", "Cítricos", ts(4, "cítricos"), next_cut(ts(4, "cítricos")) - 0.22, 0, right=True)
    medal("fragrantica/note_mint.jpg", "Salida", "Menta", ts(5, "mentolado"), ts(5, "sensación") - 0.15, 0)
    medal("fragrantica/note_ice.jpg", "Corazón", "Hielo", ts(5, "hielo") - 0.10, sent_span(5)[1] + 0.10, 0)
    # FREEZE — ficha de rendimiento: cada casilla se enciende cuando lo dice
    ficha_rendimiento(ts(6, "para más") - 0.15, sent_span(7)[1] - 0.55, B_FZ, "Freeze", "Rendimiento&nbsp;·&nbsp;<b>probado en piel</b>", [
        ("Clima", "+35°", '<div class="fx-foot">calor fuerte</div>', ts(6, "35")),
        ("Género", '<span style="font-size:52px;line-height:66px">Unisex</span>', '<div class="fx-foot">para todos</div>', ts(6, "unisex")),
        ("Estela", "Alta", _meter(4) + '<div class="fx-foot">se hace notar</div>', ts(6, "proyecta")),
        ("Duración", "6–7<small>h</small>", _meter(4) + '<div class="fx-foot">o más</div>', ts(7, "6")),
    ], ICE)
    # FREEZE IN FLAMES — presentación + ficha olfativa
    lockup(ts(8, "Freeze"), ts(8, "in"), ts(8, "es el"), title_out(8, "de esta"), "FREEZE", "In Flames", "Riiffs&nbsp;·&nbsp;<b>El último lanzamiento</b>", cx=470)
    t_un = ts(11, "un fondo")
    ficha_olfativa(ts(10, "ADN") - 0.10, t_un + 0.55, B_FL, "Freeze in Flames", "Riiffs&nbsp;·&nbsp;2025&nbsp;·&nbsp;<b>Unisex</b>",
                   ["Frutal", "Verde", "Dulce", "Fresco", "Especiado fresco"],
                   [("Salida", "Frambuesa · Manzana roja · Maracuyá · Menta", "fragrantica/note_raspberry.jpg", None),
                    ("Corazón", "Lavanda · Té · Salvia", "fragrantica/note_lavender.jpg", None),
                    ("Fondo", "Almizcle · Cedro", "fragrantica/note_musk.jpg", None)], FIRE, rating=("4,2", "+170 votos"))
    t_ma = ts(11, "maracuyá")
    medal("fragrantica/note_raspberry.jpg", "Salida", "Frutos rojos", ts(11, "Frutos"), t_ma - 0.12, 0)
    medal("fragrantica/note_apple.jpg", "Salida", "Manzana", ts(11, "manzana"), t_un + 0.30, 0, right=True)
    medal("fragrantica/note_passionfruit.jpg", "Salida", "Maracuyá", t_ma, t_un + 0.30, 0)
    medal("fragrantica/note_vanilla.jpg", "Sensación", "Vainilla", ts(11, "vainilla") - 0.05, sent_span(11)[1] + 0.10, 0)
    # cara a cara
    ficha_versus(ts(12, "increíblemente") - 0.10, sent_span(15)[1] + 0.05, (B_FZ, "Freeze"), (B_FL, "In Flames"), [
        ("Duración", "6–7<small>h</small>", "6–7<small>h</small>", ts(12, "dura"), None),
        ("Fragrantica", "4,0<small>/5</small>", "4,2<small>/5</small>", ts(13, "No") + 0.1, None),
        ("Proyección", '<span style="font-size:35px">Un poco más</span>', '<span style="font-size:35px">Casi igual</span>', ts(15, "proyecta"), "l"),
    ], ICE, FIRE)
    # veredicto
    ficha_pick(ts(17, "me quedo") - 0.05, sent_span(17)[1] + 0.05, B_FZ, "Me quedo con", "Freeze", "Fresco&nbsp;·&nbsp;cítrico&nbsp;·&nbsp;<b>mentolado</b>", ICE)
    ficha_duo(ts(18, "este") - 0.05, sent_span(18)[1] + 0.30, [
        (B_FZ, "Para el día", "Freeze", ICE, ts(18, "día") - 0.1),
        (B_FL, "Para la noche", "Freeze in Flames", FIRE, ts(18, "noche") - 0.1)])
    cta_card(ts(19, "en los") - 0.06, 3.3, "Comenten", "¿Cuál es<br>más tu<br><i>estilo</i>?")

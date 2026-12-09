# Colonia Spider-Man (farmacia en Chile, por Matías Ross) — reseña en tono de humor. Tema "spider": rojo sobre vidrio azul noche, telarañas y onomatopeyas dibujadas (sin imágenes ni música del personaje).
HFLIP = False
END_WORD = (14, "pedir")
EMPH = {"matias", "chile", "spiderman", "inigualable", "madrid", "hype", "cumple", "bueno", "citrico", "lavanda", "dulce", "amaderado", "frescos", "rico", "cinco", "minutos", "dolares"}
CAP_DY = {1: 300, 2: 300, 14: 200}
CAPTIONS = {
 3: "lo~ llevamos | para~ hacer | la~ reseña | como | corresponde",
 5: "tengo | mucho *hype* | mucha | expectativa | por~ este perfume | aunque no | lo~ crean",
 6: "vamos a~ ver | si | *cumple* | o~ no",
 9: "voy a~ ir | al~ evento | perfumado | con~ esto",
 14: "me~ da~ la~ sensación | de~ que~ dura | *cinco* | *minutos* | pero | qué más | se~ le~ puede | pedir",
}

def s2e(t):
    """Tiempo del crudo -> tiempo del editado."""
    acc = 0.0
    for sg in E["segments"]:
        if t < sg["in"]: return acc
        if t <= sg["out"]: return acc + t - sg["in"]
        acc += sg["out"] - sg["in"]
    return acc

def web_svg(n=9, rings=6, R=100):
    import math
    L = []
    for i in range(n):
        a = (math.pi / 2) * i / (n - 1); L.append(f'<line x1="0" y1="0" x2="{R * 1.5 * math.cos(a):.1f}" y2="{R * 1.5 * math.sin(a):.1f}"/>')
    for r in range(1, rings + 1):
        rr = R * 1.45 * r / rings; pts = []
        for i in range(n):
            a = (math.pi / 2) * i / (n - 1); pts.append((rr * math.cos(a), rr * math.sin(a)))
        p = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
        for i in range(1, n):
            am = (math.pi / 2) * (i - 0.5) / (n - 1); c = (rr * 0.90 * math.cos(am), rr * 0.90 * math.sin(am))
            p += f" Q{c[0]:.1f},{c[1]:.1f} {pts[i][0]:.1f},{pts[i][1]:.1f}"
        L.append(f'<path d="{p}"/>')
    return "".join(L)

def web_corner(t, t_out, corner="tl", size=430, layer="back", op=0.80, cut=True):
    """Telaraña dibujada (propia) en una esquina."""
    if cut: t_out = out_on_cut(t_out)
    fx = {"tl": "", "tr": "scale(-1,1)", "bl": "scale(1,-1)", "br": "scale(-1,-1)"}[corner]
    pos = {"tl": "left:0;top:0", "tr": "right:0;top:0", "bl": "left:0;bottom:0", "br": "right:0;bottom:0"}[corner]
    org = {"tl": "0 0", "tr": "100% 0", "bl": "0 100%", "br": "100% 100%"}[corner]
    item(t - 0.05, t_out + 0.3, f"""<div class="abs" style="{pos};width:{size}px;height:{size}px;transform-origin:{org}" {d(in_=t, anim="scale", dur=0.30, out=t_out, outanim="fade", outdur=0.2)}>
      <svg viewBox="0 0 150 150" width="{size}" height="{size}" style="transform:{fx or 'none'};opacity:{op};filter:drop-shadow(0 2px 4px rgba(0,0,0,.55))"><g fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round">{web_svg()}</g></svg></div>""", layer=layer)

def web_wipe(t, db=-22.0):
    """Transición: destello rojo con telaraña a pantalla completa + 'thwip'."""
    item(t - 0.04, t + 0.55, f"""<div class="abs" style="left:0;top:0;width:1080px;height:1920px;background:radial-gradient(circle at 50% 45%, rgba(226,30,30,.72), rgba(10,20,90,.78))" {d(in_=t - 0.03, anim="fade", dur=0.05, out=t + 0.08, outanim="fade", outdur=0.36)}>
      <svg viewBox="-150 -150 300 300" width="1920" height="1920" style="position:absolute;left:-420px;top:0;opacity:.9"><g fill="none" stroke="#fff" stroke-width="1.1">{"".join(f'<g transform="rotate({90 * k})">{web_svg(7, 6)}</g>' for k in range(4))}</g></svg></div>""")
    snd(t - 0.03, "thwip", db)

def burst(t, t_out, text, x, y, w=330, rot=-8, fill="#ffd21f", ink="#0a0a12", size=78, layer="front", sound="thwip", db=-23.0, cut=True):
    """Onomatopeya de historieta: estrella con texto (dibujada, no es arte del personaje)."""
    import math
    if cut: t_out = out_on_cut(t_out)
    pts = " ".join(f"{100 + (96 if i % 2 == 0 else 70) * math.cos(math.pi * i / 12):.1f},{100 + (96 if i % 2 == 0 else 70) * math.sin(math.pi * i / 12):.1f}" for i in range(24))
    h = int(w * 0.80)
    item(t - 0.05, t_out + 0.25, f"""<div class="abs" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px" {d(in_=t, anim="pop", dur=0.22, out=t_out, outanim="shrink", outdur=0.14)}>
      <div style="position:absolute;inset:0;transform:rotate({rot}deg)">
        <svg viewBox="0 0 200 200" preserveAspectRatio="none" width="{w}" height="{h}" style="position:absolute;inset:0;filter:drop-shadow(0 8px 0 rgba(0,0,0,.55))"><polygon points="{pts}" fill="{fill}" stroke="{ink}" stroke-width="5" stroke-linejoin="round"/></svg>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font:italic 900 {size}px/0.92 var(--sans);letter-spacing:-0.02em;color:{ink};text-transform:uppercase">{text}</div></div></div>""", layer=layer)
    if sound: snd(t - 0.02, sound, db)

def sticker(t, t_out, photo, x, y, w, label, rot=5, layer="front"):
    """Captura pegada como figurita (borde blanco, inclinada) con el crédito de la cuenta."""
    src = asset(photo); t_out = out_on_cut(t_out)
    item(t - 0.05, t_out + 0.3, f"""<div class="abs" style="left:{x}px;top:{y}px;width:{w}px" {d(in_=t, anim="pop", dur=0.30, out=t_out, outanim="shrink", outdur=0.16)}>
      <div style="transform:rotate({rot}deg);background:#fff;padding:10px 10px 0;border-radius:16px;box-shadow:0 18px 40px rgba(0,0,0,.50)">
        <img src="{src}" style="display:block;width:100%;height:auto;border-radius:9px;opacity:1 !important">
        <div style="font:800 24px/1 var(--sans);letter-spacing:.02em;color:#0a0a12;text-align:center;padding:11px 0 13px;white-space:nowrap">{label}</div></div></div>""", layer=layer)
    snd(t, "thwip", -23.0)

def chip(t, t_out, html, x, y, layer="front"):
    t_out = out_on_cut(t_out)
    item(t - 0.05, t_out + 0.3, f"""<div class="abs broll-chip" style="left:{x}px;top:{y}px" {d(in_=t, anim="up", dist=16, dur=0.28, out=t_out, outanim="fade", outdur=0.16)}>{html}</div>""", layer=layer)

def sense(t, t_out, cx=540, cy=330):
    """'Sentido arácnido': rayitas onduladas sobre la cabeza + rótulo."""
    import math
    t_out = out_on_cut(t_out); L = ""
    for i in range(7):
        a = math.radians(-160 + i * 23.3); r0, r1 = 150, 215
        x0, y0, x1, y1 = r0 * math.cos(a), r0 * math.sin(a), r1 * math.cos(a), r1 * math.sin(a)
        nx, ny = -math.sin(a) * 14, math.cos(a) * 14
        L += f'<path d="M{x0:.0f},{y0:.0f} Q{(x0 * 3 + x1) / 4 + nx:.0f},{(y0 * 3 + y1) / 4 + ny:.0f} {(x0 + x1) / 2:.0f},{(y0 + y1) / 2:.0f} T{x1:.0f},{y1:.0f}"/>'
    for k in range(3):
        tk = t + 0.32 * k
        item(tk - 0.03, min(tk + 0.5, t_out) + 0.1, f"""<div class="abs" style="left:{cx - 240}px;top:{cy - 240}px;width:480px;height:480px" {d(in_=tk, anim="pop", dur=0.18, drift="0,0,0.25", out=min(tk + 0.34, t_out), outanim="fade", outdur=0.14)}>
          <svg viewBox="-240 -240 480 480" width="480" height="480"><g fill="none" stroke="#ffd21f" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 3px 0 rgba(0,0,0,.6))">{L}</g></svg></div>""")
    snd(t - 0.02, "tingle", -25.0)

def plan():
    C = 540
    zkey(0.0, 1.0, ax=C)
    cl = f'<img src="{asset("flags/cl.png")}" style="height:30px;width:auto;border-radius:5px;vertical-align:-5px;margin-right:10px;opacity:1 !important">'
    es = f'<img src="{asset("flags/es.png")}" style="height:30px;width:auto;border-radius:5px;vertical-align:-5px;margin-right:10px;opacity:1 !important">'
    # ---- farmacia en Chile
    cut1 = te(0, "buscarlo") + 0.1
    hook_tag(cut1, "Lo fui a buscar a Chile", "El perfume <i>meme</i>", top=1010, size=120)
    sticker(ts(0, "Matías") - 0.05, cut1, "stock/ross_spiderman.jpg", 640, 300, 360, "@rossperfumes", rot=5)
    chip(ts(0, "farmacia") - 0.05, cut1, cl + "Chile", 72, 300)
    web_wipe(s2e(6.3), db=-24.0)
    burst(ts(1, "Seis") - 0.05, ts(1, "o sea") - 0.05, "$6.000", 80, 320, w=400, rot=-7, sound="pop_high", db=-23.0)
    burst(ts(1, "seis", 1) - 0.05, te(1, "dólares") + 0.5, "6<br>USD", 778, 620, w=230, rot=8, fill="#ff3b30", ink="#fff", size=50, sound="stamp", db=-25.0)
    t = ts(2, "Spider-Man")
    web_corner(t - 0.05, te(2, "inigualable") + 0.6, "tl", layer="front"); web_corner(t + 0.10, te(2, "inigualable") + 0.6, "br", layer="front")
    snd(t - 0.04, "sub_hit", -26.0, hp=38, max_peak_db=-12.0); snd(t - 0.02, "thwip", -24.0)
    # ---- hotel en Madrid
    t = ts(4, "Y") - 0.10
    web_wipe(t)
    broll("broll/madrid_walk.jpg", ts(4, "Madrid") - 0.05, te(4, "esperada") + 0.02, 9, 114, 676, 434, h=600, label=es + "Madrid · España")
    t = ts(4, "del")
    web_corner(t, te(4, "Spider-Man") + 0.5, "tr"); web_corner(t + 0.08, te(4, "Spider-Man") + 0.5, "tl")
    snd(t - 0.03, "riser", -27.0); snd(ts(4, "Spider-Man") - 0.03, "sub_hit", -26.0, hp=38, max_peak_db=-12.0)
    ring_card(ts(5, "Tengo") - 0.05, te(5, "crean") + 0.15, "Hype", "100", "Expectativa", 1.0, t_fill=ts(5, "hype") - 0.05, unit="%")
    gesture(ts(6, "cumple") - 0.05, 1.10, hold=0.5, release=1.2, ax=C)
    # ---- la prueba: dos disparos y sentido arácnido
    t0 = te(6, "no")
    burst(t0 + 0.75, t0 + 1.45, "¡Thwip!", 640, 560, w=360, rot=9, size=56)
    burst(t0 + 1.75, t0 + 2.50, "¡Thwip!", 90, 700, w=360, rot=-10, size=56)
    tj = s2e(49.4)
    sense(tj + 0.25, ts(7, "Muy") - 0.15, cx=665, cy=430)
    chip(tj + 0.30, ts(7, "Muy") - 0.10, "Sentido arácnido · <span style='color:var(--gold)'>activado</span>", 250, 1180)
    t = ts(7, "bueno")
    burst(t - 0.05, te(8, "bueno", 1) + 0.25, "¡Cumple!", 72, 300, w=420, rot=-7, size=58, layer="back", sound="stamp", db=-24.0, cut=False)
    gesture(t - 0.05, 1.10, hold=0.6, release=1.4, ax=C)
    gesture(ts(9, "perfumado") - 0.05, 1.08, hold=0.5, release=1.3, ax=C)
    # ---- a qué huele
    web_wipe(ts(10, "Miren") - 0.12, db=-25.0)
    medal("fragrantica/note_lemon.jpg", "Salida", "Cítricos", ts(10, "cítrico"), te(10, "cítrico") + 0.3, 0)
    shot("stock/ross_spiderman.jpg", ts(11, "que hizo") - 0.1, te(11, "pero") + 0.1, x=72, y=300, w=300)
    snd(ts(11, "que hizo") - 0.1, "thwip", -24.0)
    medal("fragrantica/note_lemon.jpg", "Salida", "Cítricos", ts(11, "cítrico"), ts(11, "lavanda") - 0.12, 0)
    medal("fragrantica/note_lavender.jpg", "Corazón", "Lavanda", ts(11, "lavanda"), te(11, "lavanda") + 0.25, 0, sound="pop_high")
    medal("fragrantica/note_cedar.jpg", "Fondo", "Maderas", ts(11, "amaderado"), te(11, "amaderado") + 0.25, 0)
    flyby("extra/bottle_invictus.png", ts(11, "Invictus") - 0.05)
    flyby("extra/bottle_tommy.png", ts(11, "Tommy") - 0.05, rtl=True)
    check_list(ts(11, "ese") - 0.05, te(11, "masculinos") + 0.2, "Estilo", [("Fresco", ts(11, "frescos")), ("Clásico", ts(11, "clásicos")), ("Masculino", ts(11, "masculinos"))])
    # ---- veredicto
    web_wipe(ts(13, "Para") - 0.10, db=-25.0)
    store_card(ts(13, "Para") - 0.02, te(13, "vale") + 0.5, "Farmacia · Chile", "6 USD", [("$6.000 CLP", ts(13, "vale"))])
    country_badge(ts(13, "Santiago") - 0.05, te(13, "conocer") + 0.2, "Santiago", "flags/cl.png", kicker="Dónde")
    gesture(ts(13, "rico") - 0.25, 1.10, hold=0.5, release=1.2, ax=C)
    ring_card(ts(14, "dura") - 0.15, te(14, "minutos") + 0.6, "Duración", "5", "Y chau", 0.08, t_fill=ts(14, "cinco") - 0.05, unit="min")
    for k in range(4): snd(ts(14, "cinco") + 0.16 * k, "tick", -27.0)
    t = te(14, "pedir")
    web_corner(t + 0.05, t + 5, "tl", layer="front", cut=False); web_corner(t + 0.15, t + 5, "br", layer="front", cut=False)
    snd(t + 0.03, "thwip", -22.0)
    for x in SFX: x["k100"] -= 3.5          # voz grabada lejos del micrófono: los efectos bajan para quedar ≥7 dB por debajo

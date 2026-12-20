# Hada (Agus Correas x Yasmin Aste) — charla corta con Facu Sierra en el evento de lanzamiento. Dos personas de pie, ruido de evento:
# sin cortes internos, pocos gráficos (título, nombre, dos listas arriba a la izquierda sobre la cortina, detrás de ellos).
HFLIP = False
END_WORD = (6, "Argentina")
OPT["end_hold"] = 0.9     # el dueño pidió cortar el final (se quedaban mirando a cámara); el título de envíos queda sobre el último cuadro
EMPH = {"hada", "citrico", "floral", "limpio", "sutil", "elegante", "espectacular", "riquisimo", "corazon", "online", "argentina"}
HIDE = {1: "Hada"}
CAPTIONS = {
 2: "[es un perfume de mujer] | porque~ me~ lo | estaban | pidiendo | y~ tiene | mi~ perfil | olfativo | *cítrico* | *floral* | *limpio* | esa onda | *sutil* | y~ *elegante*",
 5: "y~ es~ el~ momento | de~ dónde | lo~ pueden~ conseguir",
 6: "en~ todos | los~ locales | de~ Yasmin~ Aste | en~ Capital | en~ Provincia | pero | en~ su~ tienda | *online* | [con envío a toda la Argentina]",
}

def plan():
    C = 540
    zkey(0.0, 1.06, ax=C); zkey(0.40, 1.0, "out", ax=C)
    gesture(ts(1, "Hada") - 0.05, 1.08, hold=0.8, release=1.6, ax=C)
    gesture(ts(3, "Espectacular") - 0.05, 1.08, hold=0.6, release=1.6, ax=C)
    zkey(ts(6, "con envío"), 1.0, "cut", ax=C); zkey(DUR, 1.05, "inout", ax=C)

    # ---- gancho: Facu lo huele por primera vez
    hook_tag(ts(1, "se llama") - 0.25, "Mi nuevo perfume&nbsp;·&nbsp;<b>con Facu Sierra</b>", "¿A qué huele?", top=985, size=112)
    # ---- el nombre
    t = ts(1, "Hada")
    big_title(t, title_out(2, "porque"), '<span style="font-size:.62em">Hada</span>', "Perfume de mujer", cx=C, top=1040)
    # ---- perfil olfativo
    check_list(ts(2, "mi perfil") - 0.05, sent_span(2)[1] + 0.30, "Perfil", [("Cítrico", ts(2, "cítrico")), ("Floral", ts(2, "floral")), ("Limpio", ts(2, "limpio"))])
    # ---- dónde se consigue
    # Dónde conseguirlo: mapa de los 4 locales, la tienda online y el envío (pedido del dueño)
    shot("owner/ya_map.png", ts(6, "En todos") + 0.05, ts(6, "pero") + 0.12, x=72, y=292, w=936)
    shot("owner/ya_site.png", ts(6, "en su tienda") - 0.08, DUR - 0.05, x=72, y=292, w=936)
    big_title(ts(6, "con envío") - 0.05, DUR + 0.5, '<span style="font-size:.40em;line-height:1.02;display:inline-block">Envíos a toda<br>la Argentina</span>', "yasminaste.com.ar", cx=C, top=1085)

# Hada — agradecimiento después del evento de lanzamiento. Selfie muy cerca con el frasco en la mano todo el tiempo: los subtítulos van
# más arriba (entre la barba y la etiqueta del frasco) y casi no hay gráficos, para no tapar el producto.
END_WORD = (19, "todos")
EMPH = {"gracias", "raras", "atipicas", "limpio", "floral", "encanta", "feliz", "versatil", "genero", "increible", "increibles", "2027"}
HIDE = {0: "Les quiero decir gracias a todos y cada uno de ustedes"}
CAP_DY = {s: -150 for s in range(20)}
CAPTIONS = {
 0: "[les quiero decir gracias a todos y cada uno de ustedes] | que~ están | ahí al~ otro lado | seguidores | comunidad | amigos | colegas | organizadores | del~ evento | a~ mi~ familia | a~ Yasmin | y~ a~ Germán | que~ siguen | confiando | en~ mí | para~ que~ sigamos | lanzando | proyectos | de~ fragancias | increíblemente | *raras* | *atípicas* | que~ no~ van | para nada | por~ el~ lado | comercial | ni~ lo~ masivo",
 1: "como~ fue | Imperatore | inspirado | en~ un~ perfume | ochentoso | vintage | como~ es *Hada* | inspirado | en~ un~ perfume | que~ por~ ahí | no~ es~ tan | vintage | pero~ que | ya~ no | se~ habla | más | del~ Féerie | de~ Van~ Cleef | y~ tiene | sí~ una~ legión | de~ fanáticas | pero realmente | no~ es~ algo | masivo | no~ es~ algo | que~ esté | en~ la~ tendencia | de~ la~ perfumería | actual",
 2: "de~ hecho | la~ tendencia | va | hacia lo *dulce* | hacia | lo~ *gourmand* | hacia lo frutal | intenso | y~ esto | es~ nada | que~ ver | es~ *fresco* | es~ *limpio* | es~ *floral* | y | a~ mí~ me~ *encanta*",
 5: "toda~ la | comunidad | mis colegas | que~ son~ unos | genios | que | sacaron | tiempo | de~ sus agendas | para~ ir~ a | un~ evento",
 6: "yo~ sé | lo~ que~ es | a~ veces | sobre~ todo | en~ esta época | en~ diciembre | que~ es~ una~ locura | estamos todos | llegando | a~ fin~ de~ año | con~ ojeras | cansados | a~ veces | sin dormir",
 3: "y~ estoy | súper *feliz* | súper contento | por~ el~ apoyo | de~ todos",
 4: "cada~ vez~ que | avanzo | con~ algún | proyecto | que~ promociono | algo | ustedes | que~ están | ahí del~ otro lado | siempre | están | para tirarme | la~ buena | siempre están | para apoyarme",
 8: "*Hada* | ya está | disponible | en~ la tienda | online~ de | *yasminaste.com.ar* | está | disponible | para~ que | lo prueben | en todos | sus locales | físicos",
 13: "estoy | muy~ contento | con~ *Hada* | acá hay | muchos meses | de~ trabajo | muy~ rico | el~ perfume | un~ perfume | súper *versátil* | que~ yo~ digo | que~ es~ un | perfume | de~ mujer",
 14: "y~ obviamente | que~ apunté | el~ evento | hacia | el~ público | femenino | porque | entiendo | que~ va~ a~ ser | quien más | lo~ va~ a | comprar | pero | no~ se~ crean | que~ eso | quiere decir | que~ ningún | hombre | lo~ puede usar | para nada",
 17: "cierro | un~ 2026 | más que *feliz* | de~ una~ manera | *increíble* | con~ un~ nuevo | perfume | en~ colaboración | con~ Yasmin~ Aste",
 18: "~y vamos | por todo | el~ *2027* | porque | también | creo | que~ se~ van | a~ venir | cosas | *increíbles*",
 19: "así~ que | de~ vuelta | *gracias* | a~ todos",
}

def plan():
    zkey(0.0, 1.06); zkey(0.40, 1.0, "out")
    gesture(ts(2, "me encanta") - 0.05, 1.07, until_cut=False, hold=0.5, release=1.6)
    gesture(ts(15, "no tienen") - 0.05, 1.08, until_cut=True)
    gesture(ts(18, "2027") - 0.05, 1.07, hold=0.6, release=1.8)
    zkey(ts(19, "Así que"), 1.0, "cut"); zkey(DUR, 1.06, "inout")

    hook_tag(te(0, "ustedes") + 0.05, "A todos y cada uno de ustedes", "Gracias", cx=410, top=985, size=150)
    brand_badge(ts(8, "en la tienda") - 0.05, sent_span(8)[1] + 0.25, "Yasmin Aste", kicker="Disponible en")

# grabación muy baja (picos de -23 dBFS): se sube antes de la cadena de voz para que el expansor no muerda inicios y finales suaves
OPT["voice_chain"] = "volume=12dB," + VOICE

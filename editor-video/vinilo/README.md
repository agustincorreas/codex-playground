# Estilo «vinilo»: videos de discos y canciones

Estilo aparte del de perfumes: papel crema, tipografía Caprasimo, franjas de los 70 y colores tomados de cada disco.
Mientras suena el tema, los planos alternan entre cuadro entero y marco de tapa, y cambian sobre los golpes de la música.
Los planos (general, bandeja, medio) salen de recortar el mismo crudo 4K. No se agregan efectos de sonido.

- `plans.py`: tramos, planos, rótulos y paletas de cada video (tiempos en segundos del crudo). Es lo único propio de cada video.
- `prep.py`: recorta y transcribe las frases; después se alinean con `work/falign.py`.
- `sep.py`: separa voz y música (htdemucs) donde el dueño habla sobre el tema.
- `mkhtml.py` + `style.css`: textos y marcos. `chip.js` mide las etiquetas y `ovr.sh` los renderiza.
- `audio.py`: voz y temas parejos a −14 LUFS; la guitarra sola se acerca a la banda y el tema baja 11 dB bajo la voz.
- `bars.py`: ecualizador en pantalla. `comp.py` / `ren.sh`: composición. `fin.sh`: unión y control.
- `chk.py`: ningún cuadro puede quedar sin su marco. Correrlo siempre antes de `ren.sh`.

Los scripts esperan estar en `<trabajo>/vin/`, con `dlA/` y `dlB/` (crudo y wav), `al/`, `dem/`, `code/` y `ve/` (la carpeta de `setup.sh`) al lado.
`prep.py` y `sep.py` van en `<trabajo>/code/`. Los recortes, largos y tramos de estos scripts son los de los dos primeros videos.

## Criterio del dueño (aprobado el 28/12/2026)
- **Hook:** un gesto visual de 1 s al principio, sin texto (en 3 temas, bajar el cierre de la tapa de Sticky Fingers), y
  enseguida la frase que dice de qué va el video. Sin «Hoy te traigo», «ahora te los voy a mostrar» ni frases así.
- **Mientras suena un tema:** manda el disco (bandeja y tapa en primer plano). Se intercala como mucho un plano de su cara por
  tema, del pecho para arriba, mejor en el marco doble (cara arriba, disco abajo); no hace falta en todos. Nunca la panza.
- **El año se dice una sola vez, en el primer tema.** En los demás alcanza con verlo en pantalla (si lo dice dentro de la
  misma frase de presentación, queda). Al cortar, que la última palabra termine entera: suele bajar la voz al final.
- **Nombre del tema en pantalla desde la primera nota y durante todo el tramo.** Por eso se cortan las aclaraciones
  posteriores («Ese era…»). Las presentaciones en las que muestra la tapa a cámara se dejan.
- **Pocos cortes durante la música:** 2 a 4 planos por tema, de unos 3 a 8 s, sobre un golpe. Muchos cortes marean.
- **Acercamientos suaves:** 3 % por plano, como mucho.
- **Largo de cada tema:** unos 15 s con la púa incluida; menos si después sigue sonando bajo la voz. Si la voz del cantante
  entra poco después, dejarlo hasta que termina la primera frase cantada (Sucio y Desprolijo quedó en 26 s).
- No se corta una palabra ni se tapa un disco. Máximo 3:00; estos dos quedaron en 1:15 y 1:28.

`join.py` busca el salto menos notorio cuando el tema sigue debajo de la voz.

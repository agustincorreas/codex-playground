# Estilo «vinilo»: videos de discos y canciones

Estilo aparte del de perfumes: papel crema, tipografía Caprasimo, franjas de los 70 y colores tomados de cada disco.
Mientras suena el tema, la imagen va enmarcada como una tapa y se cambia de plano sobre los golpes de la música.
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

Criterio: se conservan la púa y unos 20 s de cada intro; no se corta una palabra ni se tapa un disco. Máximo 3:00, ideal 1:30 a 2:00.

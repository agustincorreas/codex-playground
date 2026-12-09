# Madrid en 24 horas (montaje de viaje, 97 clips, con música)

Distinto de un crudo único: la imagen se arma antes del pipeline.

1. `montaje/cut.py`: lista de tramos en orden (frases de cada clip, b-roll, rótulos de lugar, tablao en vivo).
2. `montaje/assemble.py cut.py <dir absoluto>`: arma `src.mov` (1080×1920, 30 fps), los stems (voz / ambiente /
   en vivo) y un `edl.json` compatible con `build_project.py`. Los clips HLG se pasan a SDR con tonemap.
3. `montaje/realign.py <dir>`: alineación forzada (MMS) de las palabras sobre el stem de voz.
4. `build_project.py` con `--video videos/madrid-24h --theme madrid` (`theme_madrid.css` = default con subtítulos
   centrados) y `--set timeline=<dir>/timeline.json`.
5. `montaje/mix_music.py` reemplaza a `audio_build.py`: voz −15, ambiente −27, tablao en vivo, música
   (Mixkit "Spanish Heart", licencia libre) en loop por compases, bajada −13 dB bajo la voz, fuera en el tablao;
   mezcla final −14 LUFS.
6. `montaje/make_madrid.sh`: mezcla + overlays + render.

Las rutas de los scripts apuntan a la carpeta de trabajo de la sesión (scratchpad); ajustarlas si se reusa.

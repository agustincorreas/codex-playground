#!/usr/bin/env bash
# Variante de un video ya publicado para volver a subirlo como reel de prueba (Trial Reel) de Instagram.
#
# Uso: trial_variant.sh <entrada.mp4> <salida.mp4> [escala] [velocidad] [tono]
#   escala     tamaño del cuadro sobre el fondo desenfocado (0.90–0.96; por defecto 0.93)
#   velocidad  1.03–1.06 (por defecto 1.04); la voz conserva el tono (atempo)
#   tono       warm | cool | neutral (por defecto warm)
#
# Qué cambia y por qué así:
#   - el cuadro entero se achica un poco sobre una copia desenfocada y oscurecida de sí mismo: se mueven todos los
#     píxeles (huella visual distinta) y los subtítulos/tarjetas quemados quedan adentro y más lejos de los bordes;
#   - NO se espeja (los textos quemados quedarían al revés) y NO se acerca (cortaría las tarjetas de los costados);
#   - un poco más rápido, con la voz en su tono: cambia la huella de audio y el ritmo;
#   - corrección de color leve y ecualización suave de la voz;
#   - codificación nueva de alta calidad (CRF 16, slow), sin metadatos del original.
set -euo pipefail
in="$1"; out="$2"; scale="${3:-0.93}"; speed="${4:-1.04}"; tone="${5:-warm}"

case "$tone" in
  warm)    grade="eq=contrast=1.04:saturation=1.07:gamma=0.99,colorbalance=rs=0.02:bs=-0.02:rm=0.015:bm=-0.015" ;;
  cool)    grade="eq=contrast=1.05:saturation=1.04:gamma=0.99,colorbalance=rs=-0.015:bs=0.02:rm=-0.01:bm=0.015" ;;
  neutral) grade="eq=contrast=1.05:saturation=1.05:gamma=0.985" ;;
  *) echo "tono desconocido: $tone" >&2; exit 2 ;;
esac

read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$in" | tr x ' ')
fw=$(python3 -c "print(int(round($W*$scale/2))*2)")
fh=$(python3 -c "print(int(round($H*$scale/2))*2)")

vf="[0:v]setpts=PTS/${speed},${grade},split=2[a][b];\
[a]scale=$((W/4)):$((H/4)),gblur=sigma=18,eq=brightness=-0.10:saturation=0.85,scale=${W}:${H}[bg];\
[b]scale=${fw}:${fh}:flags=lanczos[fg];\
[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p[v]"
af="[0:a]atempo=${speed},highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=1.5,equalizer=f=250:t=q:w=1:g=-1[a]"

ffmpeg -v error -stats -y -i "$in" -filter_complex "${vf};${af}" -map '[v]' -map '[a]' \
  -map_metadata -1 -c:v libx264 -preset slow -crf 16 -profile:v high -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$out"

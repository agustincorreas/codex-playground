#!/bin/bash
# uso: make.sh <crudo.mov> <carpeta-trabajo> <carpeta-tipografías>   → <carpeta-trabajo>/editado.mov
# tipografías (Google Fonts, OFL/Apache): Creepster-Regular.ttf, SpecialElite-Regular.ttf, VT323-Regular.ttf
set -e
HERE=$(cd "$(dirname "$0")" && pwd); RAW=$1; D=$2; F=$3; mkdir -p "$D"
python3 -I "$HERE/score.py" "$D/score.wav"
python3 -I "$HERE/fx.py" "$RAW" "$D/video.mp4" "$F"
# sonido original con eco de fondo (se corta en el fundido a negro) + música; nivel final cercano a −14 LUFS
ffmpeg -v error -y -i "$D/video.mp4" -i "$RAW" -i "$D/score.wav" -filter_complex \
 "[1:a]aresample=48000,atrim=0:58.6,highpass=f=110,aecho=0.8:0.7:180|420:0.28|0.18,volume=2dB,afade=t=out:st=58.5:d=0.1,apad=whole_dur=63[o];[2:a]volume=0dB[m];[o][m]amix=inputs=2:normalize=0,volume=2.3dB,alimiter=limit=0.84:level=false[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t 63 "$D/editado.mov"

#!/bin/bash
# usage: make_par.sh <projdir> [crf] [preset]   -> same as make.sh, with audio and the two overlay layers at the same time
set -e
S=${VIDEO_EDIT_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}
P=$(realpath $1); CRF=${2:-16}; PRESET=${3:-slow}
N=$(python3 -I -c "import json;p=json.load(open('$P/project.json'));print(int(round(p['duration']*p['fps'])))")
rm -rf $P/ov_front $P/ov_back; cd $S/work
python3 -I $S/work/audio_build.py $P/project.json $P/audio & a=$!
node overlay_render.js "$P/overlay/index.html?layer=front" $P/ov_front $N 30 0 $N 2 > $P/front.log 2>&1 & b=$!
node overlay_render.js "$P/overlay/index.html?layer=back" $P/ov_back $N 30 0 $N 2 > $P/back.log 2>&1 & c=$!
wait $a; wait $b; wait $c; tail -n 2 $P/front.log $P/back.log; date
python3 -I $S/work/render.py $P/project.json $P/out.mp4 --crf $CRF --preset $PRESET | tail -2
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,nb_frames -of default=nw=1 $P/out.mp4; date

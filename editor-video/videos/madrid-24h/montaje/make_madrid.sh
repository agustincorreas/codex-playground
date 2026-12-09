#!/bin/bash
set -e
export VIDEO_EDIT_ROOT=/tmp/claude-0/s/370074138533/scratchpad/ve
P=/tmp/claude-0/s/370074138533/scratchpad/ve/build/madrid
N=$(python3 -I -c "import json;p=json.load(open('$P/project.json'));print(int(round(p['duration']*p['fps'])))")
echo "== mix"; mkdir -p $P/audio; python3 -I /tmp/claude-0/s/370074138533/scratchpad/scripts/mix_music.py /tmp/claude-0/s/370074138533/scratchpad/work/edit $P/project.json $P/audio/mix.wav
echo "== overlays ($N)"; rm -rf $P/ov_front $P/ov_back
cd /tmp/claude-0/s/370074138533/scratchpad/ve/work
node overlay_render.js "$P/overlay/index.html?layer=front" $P/ov_front $N 30 0 $N 3 | tail -2
node overlay_render.js "$P/overlay/index.html?layer=back" $P/ov_back $N 30 0 $N 2 | tail -1
echo "== render"; python3 -I /tmp/claude-0/s/370074138533/scratchpad/ve/work/render.py $P/project.json $P/out.mp4 --crf 20 --preset slow | tail -2
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,nb_frames -of default=nw=1 $P/out.mp4
echo DONE

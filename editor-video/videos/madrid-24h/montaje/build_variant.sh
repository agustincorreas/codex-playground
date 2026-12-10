#!/bin/bash
# usage: build_variant.sh <quorum|raton|palacio>
set -e -o pipefail
V=$1; S=/tmp/claude-0/s/370074138533/scratchpad; ED=$S/work/edit_$V; P=$S/ve/build/madrid_$V
mkdir -p $ED; [ -e $ED/pieces ] || ln -s $S/work/edit/pieces $ED/pieces
cd $S; export HOOK=$V
python3 -I scripts/assemble.py scripts/cut.py $ED 2>&1 | tail -2
python3 -I scripts/realign.py $ED 2>&1 | tail -1
export VIDEO_EDIT_ROOT=$S/ve; cd $S/ve
ln -sfn $ED/src.mov $S/ve/dl/src/raw.mov
python3 -I work/build_project.py $ED/edl.json build/madrid_$V --video videos/madrid-24h --theme madrid --set silhouette=silhouette_none.json --set timeline=$ED/timeline.json 2>&1 | tail -1
N=$(python3 -I -c "import json;p=json.load(open('$P/project.json'));print(int(round(p['duration']*p['fps'])))")
mkdir -p $P/audio; python3 -I $S/scripts/mix_music.py $ED $P/project.json $P/audio/mix.wav
rm -rf $P/ov_front $P/ov_back; cd $S/ve/work
node overlay_render.js "$P/overlay/index.html?layer=front" $P/ov_front $N 30 0 $N 3 | tail -1
node overlay_render.js "$P/overlay/index.html?layer=back" $P/ov_back $N 30 0 $N 2 | tail -1
python3 -I $S/ve/work/render.py $P/project.json $P/out.mp4 --crf 20 --preset slow | tail -1
cp $P/out.mp4 $S/out/$V.mp4
echo "DONE $V"

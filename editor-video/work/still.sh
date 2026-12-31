# still.sh <proyecto> t1,t2,...: hoja de cuadros de muestra sin renderizar el video (necesita build/p<proyecto>/project.json)
: "${VIDEO_EDIT_ROOT:?}"; S=$VIDEO_EDIT_ROOT; P=$S/build/p$1; cd $S/work; rm -rf $P/st $P/st_front $P/st_back
read N K <<< $(python3 -I -c "
import json;p=json.load(open('$P/project.json'));p.update(overlay_dir='$P/st_front',overlay_back_dir='$P/st_back',matte_cache='$S/build/mc_test');p.pop('audio');json.dump(p,open('$P/st.json','w'))
print(int(round(p['duration']*30)),','.join(str(round(float(t)*30)) for t in '$2'.split(',')))")
node overlay_pick.js $P/overlay/index.html $P $N $K
python3 -I render.py $P/st.json x.mp4 --stills $P/st $2 | tail -1
cd $P/st; ffmpeg -v error -y -pattern_type glob -i '*.jpg' -vf "scale=250:-1,tile=8x3" -frames:v 1 $S/frames/st$1.jpg

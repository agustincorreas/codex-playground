# overlay completo en paralelo
v=$1; N=$2; cd $(dirname $0); rm -rf out$v/ov; cp ../ve/work/overlay_render.js ovr.js; node ovr.js $PWD/$v.html $PWD/out$v/ov $N 30 0 $N 2 | tail -1

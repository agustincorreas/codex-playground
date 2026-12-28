cd $(dirname $0); rm -f out?/p*.mp4 ren.log; export OPENBLAS_NUM_THREADS=1
printf '%s\n' "A 0 0 732" "A 1 732 1465" "A 2 1465 2198" "A 3 2198 2930" "B 0 0 692" "B 1 692 1384" "B 2 1384 2077" "B 3 2077 2769" | xargs -P4 -L1 bash -c 'python3 comp.py $0 out$0/p$1.mp4 $2 $3 >> ren.log 2>&1'

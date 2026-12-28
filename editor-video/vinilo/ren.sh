cd $(dirname $0); rm -f out?/p*.mp4 ren.log; export OPENBLAS_NUM_THREADS=1
printf '%s\n' "A 0 0 654" "A 1 654 1309" "A 2 1309 1964" "A 3 1964 2618" "B 0 0 565" "B 1 565 1130" "B 2 1130 1695" "B 3 1695 2260" | xargs -P4 -L1 bash -c 'python3 comp.py $0 out$0/p$1.mp4 $2 $3 >> ren.log 2>&1'

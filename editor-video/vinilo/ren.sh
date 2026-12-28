cd $(dirname $0); rm -f out?/p*.mp4 ren.log; export OPENBLAS_NUM_THREADS=1
printf '%s\n' "A 0 0 587" "A 1 587 1174" "A 2 1174 1762" "A 3 1762 2349" "B 0 0 565" "B 1 565 1130" "B 2 1130 1695" "B 3 1695 2260" | xargs -P4 -L1 bash -c 'python3 comp.py $0 out$0/p$1.mp4 $2 $3 >> ren.log 2>&1'

cd $(dirname $0); rm -f out?/p*.mp4 ren.log; export OPENBLAS_NUM_THREADS=1
printf '%s\n' "A 0 0 724" "A 1 724 1448" "A 2 1448 2172" "A 3 2172 2894" "B 0 0 811" "B 1 811 1622" "B 2 1622 2433" "B 3 2433 3229" | xargs -P4 -L1 bash -c 'python3 comp.py $0 out$0/p$1.mp4 $2 $3 >> ren.log 2>&1'

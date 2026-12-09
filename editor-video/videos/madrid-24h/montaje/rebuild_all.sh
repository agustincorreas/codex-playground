#!/bin/bash
set -e
cd /tmp/claude-0/s/370074138533/scratchpad
python3 -I scripts/assemble.py scripts/cut.py /tmp/claude-0/s/370074138533/scratchpad/work/edit 2>&1 | tail -2
python3 -I scripts/realign.py /tmp/claude-0/s/370074138533/scratchpad/work/edit 2>&1 | tail -2
export VIDEO_EDIT_ROOT=/tmp/claude-0/s/370074138533/scratchpad/ve; cd /tmp/claude-0/s/370074138533/scratchpad/ve
python3 -I work/build_project.py /tmp/claude-0/s/370074138533/scratchpad/work/edit/edl.json build/madrid --video videos/madrid-24h --theme madrid --set silhouette=silhouette_none.json --set timeline=/tmp/claude-0/s/370074138533/scratchpad/work/edit/timeline.json 2>&1 | tail -1
/tmp/claude-0/s/370074138533/scratchpad/scripts/make_madrid.sh

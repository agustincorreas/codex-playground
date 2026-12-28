v=$1; cd $(dirname $0); printf "file 'p%d.mp4'\n" 0 1 2 3 > out$v/l.txt
ffmpeg -v error -y -f concat -safe 0 -i out$v/l.txt -i out$v/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out$v/editado.mov
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,r_frame_rate:format=duration,size -of compact out$v/editado.mov
ffmpeg -hide_banner -nostats -i out$v/editado.mov -vf blackdetect=d=0.03,freezedetect=n=-65dB:d=0.4 -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_|I:|Peak:" | grep -vE "TARGET"
ffmpeg -v error -y -i out$v/editado.mov -vf "fps=1,scale=150:-1:flags=area,drawtext=text='%{pts\:flt}':fontsize=16:fontcolor=yellow:box=1:boxcolor=black,tile=14x8" -frames:v 1 -q:v 3 cs$v.jpg

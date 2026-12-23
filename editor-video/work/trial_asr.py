import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[3] if len(sys.argv)>3 else 'large-v3',device='cpu',compute_type='int8',cpu_threads=4)
f=wave.open(sys.argv[1]);A=np.frombuffer(f.readframes(f.getnframes()),np.int16).astype(np.float32)/32768
s,_=m.transcribe(A,language='es',beam_size=2,word_timestamps=True,condition_on_previous_text=False)
W=[]
for g in s:
    print(f'[{g.start:.2f}-{g.end:.2f}]{g.text}',flush=True)
    W+=[{'w':w.word.strip(),'s':round(w.start,3),'e':round(w.end,3)} for w in g.words]
json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False)

# Sube solo el volumen de las respuestas de las asistentes (fuera de cámara, ~30 dB más bajas); nada más se toca.
import wave,numpy as np,json,subprocess
G=[(190.12,191.60,23),(217.93,219.03,22),(236.55,237.0,30),(244.38,245.13,27),(258.67,259.10,23),(287.02,287.32,32),(294.27,295.05,26),(309.31,309.62,26)]
f=wave.open('orig/src_48k.wav');P=f.getparams();x=np.frombuffer(f.readframes(P.nframes),np.int16).astype(np.float32).reshape(-1,2).copy();R=720
for a,b,g in G:
    i,j=int(a*48000),int(b*48000);e=np.ones(j-i,np.float32);r=np.linspace(0,1,R);e[:R]=r;e[-R:]=r[::-1];x[i:j]*=(10**(g*e/20))[:,None]
    print(a,'pico',round(float(20*np.log10(abs(x[i:j]).max()/32768)),1))
o=wave.open('audio/src_48k.wav','wb');o.setparams(P);o.writeframes(np.clip(x,-32768,32767).astype(np.int16).tobytes());o.close()
V=json.load(open('orig/src_vad.json'))
for a,b,g in G:
    for k in range(int(a/V['hop']),int(b/V['hop'])): V['db'][k]+=g
json.dump(V,open('analysis/src_vad.json','w'))

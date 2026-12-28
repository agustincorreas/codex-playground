# Sube solo el volumen de las respuestas de las asistentes (fuera de cámara, ~30 dB más bajas); nada más se toca.
import wave,numpy as np,json,subprocess
G=[(190.12,191.60,23),(217.46,217.80,23),(218.12,219.05,22),(236.55,237.0,30),(243.18,243.62,22),(244.25,245.22,27),(258.67,259.10,23),(287.02,287.32,32),(293.3,293.9,22),(294.36,295.27,28),(308.36,308.66,14)]
f=wave.open('orig/src_48k.wav');P=f.getparams();x=np.frombuffer(f.readframes(P.nframes),np.int16).astype(np.float32).reshape(-1,2).copy();R=720
for a,b,g in G:
    i,j=int(a*48000),int(b*48000);e=np.ones(j-i,np.float32);r=np.linspace(0,1,R);e[:R]=r;e[-R:]=r[::-1];x[i:j]*=(10**(g*e/20))[:,None]
    print(a,'pico',round(float(20*np.log10(abs(x[i:j]).max()/32768)),1))
o=wave.open('audio/src_48k.wav','wb');o.setparams(P);o.writeframes(np.clip(x,-32768,32767).astype(np.int16).tobytes());o.close()
V=json.load(open('orig/src_vad.json'))
for a,b,g in G:
    for k in range(int(a/V['hop']),int(b/V['hop'])): V['db'][k]+=g
json.dump(V,open('analysis/src_vad.json','w'))

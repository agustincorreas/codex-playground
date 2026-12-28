import sys,numpy as np,soundfile as sf; from lib import *
v=sys.argv[1];P,S,N=plan(v);SR=48000;O=f"{R}/vin/out{v}";y,_=sf.read(f"{O}/mix.wav")
# espectro para las barras
m=y.mean(1);B=[];ed=np.geomspace(50,6000,15)
for k in range(N):
    c=int(k/FPS*SR);z=np.pad(m[max(0,c-1024):c+1024],(0,2048))[:2048]*np.hanning(2048);f=np.abs(np.fft.rfft(z));fr=np.fft.rfftfreq(2048,1/SR);B.append([np.sqrt((f[(fr>=a)&(fr<b)]**2).mean()) if ((fr>=a)&(fr<b)).any() else 0 for a,b in zip(ed,ed[1:])])
B=np.log10(np.array(B)+1e-3);sel=np.concatenate([np.arange(s["k0"]+int(((s["drop"] or s["a"])-s["a"])*FPS),s["k0"]+s["n"]) for s in S if s["kind"]=="song"]);lo,hi=np.percentile(B[sel],6,0),np.percentile(B[sel],98,0);B=np.clip((B-lo)/(hi-lo+1e-6),0,1)
for k in range(1,N): B[k]=np.maximum(B[k],B[k-1]*.80)
np.save(f"{O}/bars.npy",B)

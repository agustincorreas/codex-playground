# cuadro por cuadro sobre el archivo final: marco presente donde va, y nada negro
import subprocess,numpy as np,sys; from lib import *
v=sys.argv[1];P,S,N=plan(v);W,H=54,96
d=subprocess.run(["ffmpeg","-v","error","-i",f"out{v}/editado.mov","-vf",f"scale={W}:{H}:flags=area,format=rgb24","-f","rawvideo","-"],capture_output=True).stdout
a=np.frombuffer(d,np.uint8).reshape(-1,H,W,3);lay=[None]*N
for s in S:
    for h in s["shots"]:
        for k in range(h["k0"],h["k1"]): lay[k]=h["lay"]
wip=[s["k0"] for s in S]
bad=[k for k in range(N) if lay[k] in("SL","S2") and all(abs(k-w)>8 for w in wip) and abs(a[k,50,1].astype(int)-[243,231,208]).max()>14]
print(v,"cuadros",len(a),"de",N,"| sin marco:",bad,"| oscuros:",[k for k in range(len(a)) if a[k].mean()<45])

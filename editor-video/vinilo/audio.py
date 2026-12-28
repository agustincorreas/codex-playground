import sys,subprocess,re,numpy as np,soundfile as sf; from lib import *
from scipy.signal import fftconvolve
v=sys.argv[1];P,S,N=plan(v);SR=48000;T=int(N/FPS*SR);O=f"{R}/vin/out{v}";os.makedirs(O,exist_ok=True)
SP="highpass=f=85,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-30dB:ratio=3:attack=6:release=160:knee=6dB:makeup=6dB,acompressor=threshold=-16dB:ratio=4:attack=2:release=80:knee=4dB"
def ff(i,o,af): subprocess.run(["ffmpeg","-v","error","-y","-i",i,"-af",af,"-ar","48000","-ac","2","-c:a","pcm_f32le",o],check=True)
def lufs(x):
    sf.write(f"{O}/t.wav",x.astype(np.float32),SR,subtype="FLOAT");r=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",f"{O}/t.wav","-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr;r=r[r.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+)",r).group(1)),float(re.search(r"Peak:\s+(-?[\d.]+)",r).group(1))
raw,_=sf.read(f"{R}/dl{v}/src_48k.wav");ff(f"{R}/dl{v}/src_48k.wav",f"{O}/sp.wav","pan=mono|c0=.5*c0+.5*c1,"+SP);sp,_=sf.read(f"{O}/sp.wav")
D=228 if v=="A" else 160;ff(f"{R}/dem/{v}_voc.wav",f"{O}/voc.wav","pan=mono|c0=.5*c0+.5*c1,"+SP);voc,_=sf.read(f"{O}/voc.wav");ff(f"{R}/dem/{v}_mus.wav",f"{O}/mus.wav","anull");mus,_=sf.read(f"{O}/mus.wav")
mix=np.zeros((T+SR*3,2));db=lambda d:10**(d/20)
def put(x,at,fi,fo):
    n=len(x);a=int(fi*SR);b=int(fo*SR);x=x.copy();x[:a]*=np.sin(np.linspace(0,np.pi/2,a))[:,None]**2;x[n-b:]*=np.cos(np.linspace(0,np.pi/2,b))[:,None]**2;p=int(at*SR);q=max(0,-p);x=x[q:];p=max(p,0);mix[p:p+len(x)]+=x[:len(mix)-p]
def cut(x,a,b,off=0): return x[int((a-off)*SR):int((b-off)*SR)]
rep=[];ZIP=2
for i,s in enumerate(S):
    at=s["k0"]/FPS;a,b=s["a"],s["b"];nx=S[i+1]["kind"] if i+1<len(S) else None
    if s["kind"]=="talk":
        x=cut(sp,a-.03,b+.10);g=-15-lufs(cut(sp,a,b) if b-a>1.2 else cut(sp,S[i+1]['a'],S[i+1]['b']))[0]   # el gesto mudo del hook usa la ganancia de la frase que sigue
        if v=="A" and i==0: tt=a-.03+np.arange(len(x))/SR;x=x*db(np.interp(tt,[2.1,2.2,2.6,2.75],[0,ZIP,ZIP,0]))[:,None]
        if v=="A" and a==224.55: tt=a-.03+np.arange(len(x))/SR;x=x*db(np.interp(tt,[228.85,229.0,229.9],[0,4,4]))[:,None]   # «setenta y dos» lo dice bajando la voz
        put(x*db(g),at-.03,.03,.10)
    elif s["kind"]=="needle": put(cut(raw,a-.03,b+.05)*db(-7),at-.03,.03,.08)
    elif s["kind"]=="song":
        tail=(.6 if v=="A" and s["song"]==2 else 1.3) if nx=="talk" else .8 if nx=="needle" else .04
        x=cut(raw,a-.03,b+tail).copy();d=s["drop"];g=-14.5-lufs(cut(raw,d,b))[0]
        t=a-.03+np.arange(len(x))/SR;q=20*np.log10(np.sqrt((cut(raw,d-3,d-.4)**2).mean())+1e-9)-20*np.log10(np.sqrt((cut(raw,d,b)**2).mean())+1e-9)
        # la intro de guitarra sola llega mucho más baja que la banda: se acerca hasta quedar 6 dB abajo
        lift=min(10,max(0,-q-6));e=np.interp(t,[d-.12,d-.01],[lift,0])
        nd=S[i]["song"]==3 and v=="A"
        if nd: e=np.where(t<237.95,-9.0,0.0)
        if d==52.40: e=np.where(t<46.95,-6.0,e)
        k=int(.02*SR);e=fftconvolve(np.pad(e,k,"edge"),np.ones(k)/k,"same")[k:-k]
        rep.append((s["song"],round(q,1),round(lift,1),round(g,1)))
        env=np.ones(len(x));f=int(tail*SR)
        put(x*db(g+e)[:,None]*env[:,None],at-.03,.03,tail+.02 if nx in("talk","needle") else .06);gsong=g
    else:   # habla sobre la música: voz separada adelante, tema 11 dB abajo mientras habla
        end=(N/FPS-at);m=cut(mus,a-.03,b,D);w=cut(voc,a-.03,b,D).copy()
        ws=[]
        for c in plans.CAPS[v]:
            of=float(open(f"{R}/al/{c}.off").read())
            ws+=[(q["s"]+of,q["e"]+of) for q in json.load(open(f"{R}/al/{c}.json"))["words"] if a<=q["s"]+of<=b]
        t=a-.03+np.arange(len(m))/SR;act=np.zeros(len(m))
        for x0,x1 in ws: act[(t>x0-.18)&(t<x1+.35)]=1
        for (p0,p1),(q0,q1) in zip(ws,ws[1:]):
            if q0-p1<1.2: act[(t>p0)&(t<q1)]=1
        k=int(.25*SR);h=np.hanning(k);h/=h.sum();act=fftconvolve(np.pad(act,k,"edge"),h,"same")[k:-k]
        gv=-14.5-lufs(w)[0];w*=db(gv)*np.clip(act*1.3,0,1)[:,None]
        put(m*db(gsong-11*act)[:,None]+w,at-.03,.06,.55);rep.append(("over voz",round(gv,1)))
mix=mix[:T];sf.write(f"{O}/pre.wav",mix.astype(np.float32),SR,subtype="FLOAT");I,_=lufs(mix);g=-14-I
for _ in range(3):
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"{O}/pre.wav","-af",f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=80:level=disabled:latency=1,aresample=48000","-c:a","pcm_s24le",f"{O}/mix.wav"],check=True)
    y,_=sf.read(f"{O}/mix.wav");L=lufs(y);g+=-14-L[0]
print(v,rep,"final",L,len(y)/SR,N/FPS)
for s in S: a=int(s["k0"]/FPS*SR);print("  ",s["kind"],s["song"],round(s["k0"]/FPS,2),round(s["n"]/FPS,2),"LUFS",lufs(np.pad(y[a:a+int(s["n"]/FPS*SR)],((0,SR//2),(0,0))))[0])
# espectro para las barras
m=y.mean(1);B=[];ed=np.geomspace(50,6000,15)
for k in range(N):
    c=int(k/FPS*SR);z=np.pad(m[max(0,c-1024):c+1024],(0,2048))[:2048]*np.hanning(2048);f=np.abs(np.fft.rfft(z));fr=np.fft.rfftfreq(2048,1/SR);B.append([np.sqrt((f[(fr>=a)&(fr<b)]**2).mean()) if ((fr>=a)&(fr<b)).any() else 0 for a,b in zip(ed,ed[1:])])
B=np.log10(np.array(B)+1e-3);sel=np.concatenate([np.arange(s["k0"]+int(((s["drop"] or s["a"])-s["a"])*FPS),s["k0"]+s["n"]) for s in S if s["kind"]=="song"]);lo,hi=np.percentile(B[sel],6,0),np.percentile(B[sel],98,0);B=np.clip((B-lo)/(hi-lo+1e-6),0,1)
for k in range(1,N): B[k]=np.maximum(B[k],B[k-1]*.80)
np.save(f"{O}/bars.npy",B)

"""comp.py VIDEO salida.mp4 k0 k1 | comp.py VIDEO --stills k,k,..."""
import sys,subprocess,cv2,numpy as np; from lib import *
cv2.setNumThreads(2)
v=sys.argv[1];P,S,N=plan(v);O=f"{R}/vin/out{v}";bars=np.load(f"{O}/bars.npy")
st=sorted({int(x) for x in sys.argv[3].split(",")}) if sys.argv[2]=="--stills" else None
K0,K1=(0,N) if st else (int(sys.argv[3]),int(sys.argv[4]))
OV=f"{O}/ov" if st else f"{O}/ov";man=json.load(open(f"{OV}/manifest.json"))
hexc=lambda h:tuple(int(h[i:i+2],16) for i in (5,3,1))
# planos sobre el 4K: centro x, centro y, ancho inicial, ancho final (multiplicadores de empuje)
FULL={"ZP":(1130,1480,1500,1340),"RP":(1800,1980,720,610),"TL":(1760,1990,790,770),"RT":(1790,1800,680,600),"ZZ":(1400,1750,1260,1120),"CV":(1390,1900,1240,1120),"GF":(1560,1700,800,740),"W":(1080,1920,2160,2080),"W1":(960,1500,1800,1730),"TT":(1600,2060,1120,1030),"WM":(1000,1300,1420,1340),"MD":(930,1330,1500,1450)}
TOP=(1785,1965,700,610);SQ=(1780,2030,760,660);BY={("A",1):2190,("A",2):2270,("A",3):2310}
def crop(fr,c,u,w,h):
    cx,cy,a,b=c;b=a*.97;cw=a+(b-a)*u;ch=cw*h/w;cx=min(max(cx,cw/2),2160-cw/2);cy=min(max(cy,ch/2),3840-ch/2);s=w/cw
    if s<.75:
        fr2=cv2.resize(fr,(1080,1920),interpolation=cv2.INTER_AREA);s*=2;cx/=2;cy/=2
        return cv2.warpAffine(fr2,np.float64([[s,0,w/2-s*cx],[0,s,h/2-s*cy]]),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return cv2.warpAffine(fr,np.float64([[s,0,w/2-s*cx],[0,s,h/2-s*cy]]),(w,h),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
x=np.linspace(0,1,256);LUT=np.stack([np.interp(x,[0,.12,.3,.6,.85,1],q) for q in ([.012,.108,.275,.575,.825,.965],[.004,.108,.288,.605,.86,.99],[0,.112,.302,.622,.878,1])],1)
LUT=(LUT*255+.5).astype(np.uint8)[None]
CR=(208,231,243)
wipes=[(s["k0"],P["songs"][S[i-1]["song"]-1]["pal"]) for i,s in enumerate(S) if i and s["kind"] in("talk","needle") and S[i-1]["kind"]=="song"]
def drawbars(f,x,y,w,h,k,col,n):
    b=bars[k];b=np.interp(np.linspace(0,len(b)-1,n),range(len(b)),b);st_=w/n
    for i in range(n):
        q=max(6,int(b[i]*h));cv2.rectangle(f,(int(x+i*st_),y+h-q),(int(x+i*st_+st_*.6),y+h),col,-1,cv2.LINE_AA)
def over(f,k):
    m=man[k]
    if not m: return
    im=cv2.imread(f"{OV}/{m}",cv2.IMREAD_UNCHANGED)
    if im.shape[2]==3: f[:]=im;return
    ys=np.where(im[:,:,3].any(1))[0]
    if not len(ys): return
    a,b=ys[0],ys[-1]+1;al=im[a:b,:,3:].astype(np.uint16);f[a:b]=((f[a:b]*(255-al)+im[a:b,:,:3]*al+127)//255).astype(np.uint8)
def frame(fr,s,h,k):
    u=(k-h["k0"])/max(1,h["k1"]-h["k0"]);L=h["lay"];Q=h["pos"] and (*h["pos"],h["pos"][2]*.97)
    if L=="F": f=crop(fr,Q,u,1080,1920)
    elif L in FULL: f=crop(fr,FULL[L],u if L!="W" else u*.6,1080,1920)
    else:
        f=np.zeros((1920,1080,3),np.uint8)
        if L=="SL": f[560:1080,72:1008]=crop(fr,Q or TOP,u,936,520);f[1104:1564,72:1008]=crop(fr,(1785,1985,720,640) if Q else (1640,2390,1010,960) if v=="A" and s["song"]==3 and s["a"]+(k-s["k0"])/FPS>247.6 else (1730,BY.get((v,s["song"]),2290),850,890),u,936,460)
        else: f[290:1226,72:1008]=crop(fr,Q or SQ,u,936,936)
    f=cv2.LUT(f,LUT);over(f,k)
    if s["song"]:
        p=P["songs"][s["song"]-1]["pal"]
        if L in("SL","S2"): drawbars(f,728,1596,280,80,k,hexc(p["a"]),14)
        elif s["kind"]=="song": 
            w=chipw.get((s["song"]))
            if w: drawbars(f,72+w-190,1466,160,70,k,hexc(p["a"]),9)
    for c,p in wipes:   # barrido de franjas que tapa el corte
        d=k-c+6
        if 0<=d<=12:
            e=d/12;e=e*e*(3-2*e);W=1500;x0=-W-500+e*(1080+W+1000)
            for i,q in enumerate((hexc(p["c"]),hexc(p["a"]),hexc(p["b"]),CR)):
                a=x0+i*W/4;b=a+W/4+2;cv2.fillPoly(f,[np.int32([[a+300,0],[b+300,0],[b-100,1920],[a-100,1920]])],q,cv2.LINE_AA)
    return f
try: chipw={int(k):v_ for k,v_ in json.load(open(f"{O}/chip.json")).items()}
except Exception: chipw={}
enc=None
if not st:
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","1080x1920","-r","30","-i","-","-vf","scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p","-c:v","libx264","-threads","2","-preset","medium","-crf","18","-profile:v","high","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-color_range","tv","-g","60","-bf","2",sys.argv[2]],stdin=subprocess.PIPE)
def reader(a,n):
    return subprocess.Popen(["ffmpeg","-v","error","-threads","3","-ss",f"{a:.4f}","-i",f"{R}/dl{v}/raw.mov","-an","-vf","fps=30,scale=2160:3840:in_color_matrix=bt709:in_range=tv:out_range=pc,format=bgr24","-frames:v",str(n),"-f","rawvideo","-"],stdout=subprocess.PIPE,bufsize=1<<25)
Z=2160*3840*3
for s in S:
    a,b=max(K0,s["k0"]),min(K1,s["k0"]+s["n"])
    if a>=b: continue
    ks=[k for k in st if a<=k<b] if st else [None]
    for k1 in ks:
        q0,q1=(k1,k1+1) if st else (a,b)
        pr=reader(s["a"]+(q0-s["k0"])/FPS,q1-q0);last=None
        for k in range(q0,q1):
            d=pr.stdout.read(Z)
            if len(d)==Z: last=np.frombuffer(d,np.uint8).reshape(3840,2160,3)
            if last is None: raise SystemExit(f"sin cuadro en {k}")
            h=[h for h in s["shots"] if h["k0"]<=k<h["k1"]][0];f=frame(last,s,h,k)
            if st: cv2.imwrite(f"{O}/st_{k:05d}.jpg",f,[1,92])
            else: enc.stdin.write(f.tobytes())
        pr.stdout.close();pr.wait()
if enc: enc.stdin.close();enc.wait()
print("listo",K0,K1)

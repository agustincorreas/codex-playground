"""control: chk2.py <render> <plan>. OCR cuadro a cuadro cerca de pausas/titulos y 3 por segundo en el resto; lista textos ajenos al plan"""
import json,re,unicodedata,difflib,subprocess,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
v,p=sys.argv[1:3];P=json.load(open(p));sp=P['speed'];cut=P.get('cuts',[]);W,H,Y=540,512,900
_o=None
def job(a):
    global _o
    if _o is None:
        from rapidocr_onnxruntime import RapidOCR
        _o=RapidOCR(intra_op_num_threads=1,inter_op_num_threads=1)
    r,_=_o(np.frombuffer(a[1],np.uint8).reshape(H-2,W,3)); return a[0],[[int(min(q[0] for q in b)*2),int(min(q[1] for q in b)*2+Y),int(max(q[0] for q in b)*2),int(max(q[1] for q in b)*2+Y),t] for b,t,s in r or [] if float(s)>.55]
def src(t):
    t*=sp
    for a,b in cut:
        if t>=a: t+=b-a
    return t
E=[];C=P['caps']
for i,c in enumerate(C):
    if i==0 or c[0]-C[i-1][1]>.03: E.append(c[0])
    if i==len(C)-1 or C[i+1][0]-c[1]>.03: E.append(c[1])
for b in P['blocks']: E+=b['t']
n=lambda s:re.sub('[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn'))
def fr():
    q=subprocess.Popen(['ffmpeg','-v','error','-i',v,'-vf',f'crop=1080:{(H-2)*2}:0:{Y},scale={W}:{H-2}','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE);i=0;k=W*(H-2)*3
    while len(b:=q.stdout.read(k))==k:
        t=src(i/30)
        if i%15==0 or any(abs(t-e)<.14 for e in E): yield round(t,3),b
        i+=1
if __name__=='__main__':
    N=0;last=None
    with ProcessPoolExecutor(int(sys.argv[3])) as ex:
        for t,L in ex.map(job,fr(),chunksize=8):
            N+=1;now=[n(c[2]) for c in C if c[0]-.1<=t<=c[1]+.1]+[n(x) for b in P['blocks'] if b['t'][0]-.1<=t<=b['t'][1]+.1 for x in b['lines']]
            for b in L:
                s=n(b[4])
                if len(s)<2 or b[3]-b[1]<30 or re.search(P['ignore'],b[4],re.I): continue
                if not any(s in x or x in s or difflib.SequenceMatcher(None,s,x).ratio()>.65 for x in now) and s!=last: print(t,b,now[:2],flush=True);last=s
    print('CUADROS REVISADOS',N)

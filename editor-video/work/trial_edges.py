import json,sys,subprocess,numpy as np
from PIL import Image,ImageDraw
v,p,out=sys.argv[1:4];P=json.load(open(p));sp=P['speed'];C=P['caps'];E=set()
for i,c in enumerate(C):
    if i and c[0]-C[i-1][1]>.03: E.add(c[0])
    if i==len(C)-1 or C[i+1][0]-c[1]>.03: E.add(c[1])
for b in P['blocks']: E|=set(b['t'])
E=sorted(e for e in E if .1<e<9000);M=[]
for e in E:
    if not M or e-M[-1]>.12: M.append(e)
def o(t):
    for a,b in P.get('cuts',[]):
        if t>a: t-=b-a
    return t/sp
q=subprocess.Popen(['ffmpeg','-v','error','-i',v,'-vf','scale=144:256,crop=144:166:0:90','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE).communicate()[0]
F=np.frombuffer(q,np.uint8).reshape(-1,166,144,3);N=8;cols=2;R=(len(M)+cols-1)//cols
S=Image.new('RGB',((144*N+40)*cols,166*R));d=ImageDraw.Draw(S)
for k,e in enumerate(M):
    x0=(k%cols)*(144*N+40);y=(k//cols)*166;c=round(o(e)*30);d.text((x0+2,y+5),f'{e:.2f}',fill='yellow')
    for j in range(N):
        i=c-4+j
        if 0<=i<len(F): S.paste(Image.fromarray(F[i]),(x0+40+j*144,y))
S.save(out);print(len(M),S.size)

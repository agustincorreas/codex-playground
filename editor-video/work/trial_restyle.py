"""Tapa titulo y subtitulos quemados con otros nuevos de fondo solido.
uso: restyle.py <video> <ocr.json> <plan.json> <salida.mp4> [--still t1,t2,...]
plan: {"speed":1.04,"font":ttf,"size":60,"ignore":regex,"zones":[[t0,t1,yc]],
 "caps":[[t0,t1,"texto con *clave*"]],"blocks":[{"t":[t0,t1],"lines":[..],"size":58,"bg":..,"fg":..,"cover":[x0,y0,x1,y1]}]}"""
import sys,json,re,subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont
vid,oj,pj,out=sys.argv[1:5]; P=json.load(open(pj)); O=json.load(open(oj)); W,H,FPS=1080,1920,30
F=lambda s:ImageFont.truetype(P['font'],s)
ig=re.compile(P.get('ignore','$^'),re.I); PAD=26
def box(x0,y0,x1,y1,lines,size,bg,fg,key):
    f=F(size); m=ImageDraw.Draw(Image.new('L',(1,1))); lh=int(size*1.18)
    tw=max(m.textlength(l.replace('*',''),font=f) for l in lines); cx=(x0+x1)/2; cy=(y0+y1)/2
    w=max(x1-x0,tw+2*34); h=max(y1-y0,lh*len(lines)+2*18)
    X0=max(6,int(cx-w/2)); X1=min(W-6,int(cx+w/2)); Y0=int(cy-h/2); Y1=int(cy+h/2)
    im=Image.new('RGBA',(X1-X0,Y1-Y0)); d=ImageDraw.Draw(im); d.rounded_rectangle([0,0,X1-X0-1,Y1-Y0-1],22,fill=bg)
    a,b=f.getmetrics(); y=(Y1-Y0-lh*len(lines))/2+(lh-(a+b))/2
    for l in lines:
        x=(X1-X0-m.textlength(l.replace('*',''),font=f))/2
        for i,p in enumerate(l.split('*')):
            d.text((x,y),p,font=f,fill=key if i%2 else fg); x+=m.textlength(p,font=f)
        y+=lh
    if tw>X1-X0-40: print('ANCHO',lines)
    A=np.asarray(im).astype(np.float32); return X0,Y0,A[...,:3],A[...,3:]/255
import unicodedata,difflib
nn=lambda s:re.sub('[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn'))
def igual(a,b):   # el texto viejo pertenece a la frase nueva (no es del envase)
    a,b=nn(a),nn(b); return len(a)>1 and (a in b or b in a or sum(m.size for m in difflib.SequenceMatcher(None,a,b).get_matching_blocks())>=.7*len(a))
L=[]
for b in P.get('blocks',[]): L.append((*b['t'],box(*b['cover'],b['lines'],b['size'],b['bg'],b['fg'],b.get('key',b['fg']))))
for t0,t1,s,*xr in P['caps']:
    yc=next(z[2] for z in P['zones'] if z[0]<=t0<z[1]); bs=[]
    for r in O:
        if t0-.15<=r['t']<=t1+.15:
            bs+=[b for b in r['b'] if abs((b[1]+b[3])/2-yc)<32 and 40<b[3]-b[1]<110 and (igual(b[4],s) if P.get('match') else b[0]>=95 and b[2]<=885 and not ig.search(b[4]))]
    c=P.get('cx',490); c=c if c!='auto' else (min(b[0] for b in bs)+max(b[2] for b in bs))/2 if bs else 420; x0=min([b[0] for b in bs],default=c-120)-PAD; x1=max([b[2] for b in bs],default=c+120)+PAD
    h=max(c-x0,x1-c); x0,x1=c-h,c+h   # siempre centrado
    if xr: x0,x1=xr[0]
    L.append((t0,t1,box(x0,yc-56,x1,yc+56,[s],P['size'],P['bg'],P['fg'],P['key'])))
def draw(fr,t):
    for t0,t1,(x,y,rgb,a) in L:
        if t0<=t<t1:
            h,w=a.shape[:2]; r=fr[y:y+h,x:x+w]; r[:]=(r*(1-a)+rgb*a).astype(np.uint8)
    return fr
if '--still' in sys.argv:
    ts=[float(x) for x in sys.argv[sys.argv.index('--still')+1].split(',')]; S=[]
    for t in ts:
        b=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',vid,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
        S.append(Image.fromarray(draw(np.frombuffer(b,np.uint8).reshape(H,W,3).copy(),t)).resize((432,768)))
    c=6; R=(len(S)+c-1)//c; sh=Image.new('RGB',(432*c,768*R))
    for i,s in enumerate(S): sh.paste(s,(432*(i%c),768*(i//c)))
    sh.save(out); sys.exit()
sp=P.get('speed',1.04); cut=P.get('cuts',[]); seg=[]; a0=0   # cuts: [[desde,hasta]] en segundos, multiplos de 1/30
for a,b in cut+[[9999,0]]: seg.append((a0,a)); a0=b
AF=''.join(f'[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS'+(',afade=t=in:d=0.008' if a else '')+(f',afade=t=out:st={b-a-.008}:d=0.008' if b<9999 else '')+f'[s{i}];' for i,(a,b) in enumerate(seg))+''.join(f'[s{i}]' for i in range(len(seg)))+f'concat=n={len(seg)}:v=0:a=1[ac];'
rd=subprocess.Popen(['ffmpeg','-v','error','-i',vid,'-vf',f"fps={FPS},{P.get('grade','null')}",'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
wr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',vid,'-filter_complex',
 f"[0:v]setpts=PTS/{sp},fps={FPS},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];{AF}[ac]atempo={sp},highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=1.5[a]",
 '-map','[v]','-map','[a]','-map_metadata','-1','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-ar','48000','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
i=0;n=W*H*3
while len(b:=rd.stdout.read(n))==n: t=i/FPS; i+=1; any(a-1e-3<=t<c-1e-3 for a,c in cut) or wr.stdin.write(draw(np.frombuffer(b,np.uint8).reshape(H,W,3).copy(),t).tobytes())
wr.stdin.close(); wr.wait(); print(i,'cuadros',out)

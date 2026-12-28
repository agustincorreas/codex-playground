"""mosaico de lo que se ve en las pausas (sin subtitulo nuevo), 4 por segundo: huecos.py render plan out"""
import json,sys,subprocess,numpy as np
from PIL import Image,ImageDraw
v,p,out=sys.argv[1:4];P=json.load(open(p));sp=P['speed'];I=sorted([c[:2] for c in P['caps']]+[b['t'] for b in P['blocks']])
q=subprocess.run(['ffmpeg','-v','error','-i',v,'-vf','fps=10,scale=160:-2,crop=160:170:0:110','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(q,np.uint8).reshape(-1,170,160,3);K=[i for i in range(0,len(F),2) if not any(a<=i/10*sp<=b for a,b in I)]
c=14;S=Image.new('RGB',(160*c,170*((len(K)+c-1)//c)));d=ImageDraw.Draw(S)
for k,i in enumerate(K): S.paste(Image.fromarray(F[i]),(160*(k%c),170*(k//c)));d.text((160*(k%c)+2,170*(k//c)),f'{i/10*sp:.1f}',fill='red')
S.save(out);print(len(K))

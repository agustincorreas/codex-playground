"""Detecta los textos quemados: ocr.py <video> <out.json> [fps] [y0]"""
import sys,json,subprocess,numpy as np
from concurrent.futures import ProcessPoolExecutor
vid,out=sys.argv[1:3]; fps=float(sys.argv[3]) if len(sys.argv)>3 else 10; W,H=1080,1920; y0=int(sys.argv[4]) if len(sys.argv)>4 else 900
_o=None
def job(a):
    global _o
    i,b=a
    if _o is None:
        from rapidocr_onnxruntime import RapidOCR
        _o=RapidOCR(intra_op_num_threads=1,inter_op_num_threads=1)
    im=np.frombuffer(b,np.uint8).reshape((H-y0)//2,W//2,3)
    r,_=_o(im)
    L=[]
    for box,t,s in r or []:
        xs=[p[0]*2 for p in box]; ys=[p[1]*2+y0 for p in box]
        L.append([round(min(xs)),round(min(ys)),round(max(xs)),round(max(ys)),t,round(float(s),2)])
    return i,L
def frames():
    p=subprocess.Popen(['ffmpeg','-v','error','-i',vid,'-vf',f'fps={fps},crop={W}:{H-y0}:0:{y0},scale={W//2}:{(H-y0)//2}','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
    n=(W//2)*((H-y0)//2)*3;i=0
    while len(b:=p.stdout.read(n))==n: yield i,b; i+=1
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: R=[{'t':round(i/fps,3),'b':L} for i,L in ex.map(job,frames(),chunksize=4)]
    json.dump(R,open(out,'w'),ensure_ascii=False)

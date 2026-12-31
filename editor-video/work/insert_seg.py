"""Inserta en un EDL un tramo sin palabras (una risa). uso: insert_seg.py edl.json <n de tramo tras el que va> <in> <out>"""
import sys,json
f,n,a,b=sys.argv[1],int(sys.argv[2]),*[round(float(x)*30)/30 for x in sys.argv[3:5]]
E=json.load(open(f)); S=E['segments']; t=sum(s['out']-s['in'] for s in S[:n]); L=b-a
S.insert(n,{'in':round(a,4),'out':round(b,4)})
for w in E['words']:
    if w['s'] is not None and w['s']>=t-1e-3: w['s']=round(w['s']+L,3); w['e']=round(w['e']+L,3)
for c in E['cuts']:
    if c.get('out_time',0)>=t+1e-3: c['out_time']=round(c['out_time']+L,3)
E['duration']=round(E['duration']+L,3); json.dump(E,open(f,'w'),ensure_ascii=False,indent=1); print('insertado en',round(t,3),'dura',round(L,3),'total',E['duration'])

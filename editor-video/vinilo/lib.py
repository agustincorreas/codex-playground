import json,os,sys,re,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,R+"/vin")
import plans
FPS=30
def plan(v):
    P=getattr(plans,v);t=0;S=[]
    for s in P["segs"]:
        n=round((s[2]-s[1])*FPS); d=dict(kind=s[0],a=s[1],b=s[1]+n/FPS,k0=t,n=n,song=(s[4] if len(s)>4 else None),drop=(s[5] if len(s)>5 else None),shots=[])
        for i,(x,l) in enumerate(s[3]):
            e=s[3][i+1][0] if i+1<len(s[3]) else d["b"]; l,_,c=l.partition("@");d["shots"].append(dict(pos=[int(q) for q in c.split(",")] if c else None,k0=t+round((x-s[1])*FPS),k1=t+round((e-s[1])*FPS),lay=l))
        S.append(d);t+=n
    return P,S,t
def o(S,x):   # tiempo del crudo -> tiempo editado
    for s in S:
        if s["a"]-.03<=x<=s["b"]+.03: return s["k0"]/FPS+(x-s["a"])
    return None
def norm(s): return re.sub(r"[^a-z0-9]","","".join(c for c in unicodedata.normalize("NFD",s.lower()) if unicodedata.category(c)!="Mn"))

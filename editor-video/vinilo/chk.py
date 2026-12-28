import cv2; from lib import *
for v in "AB":
    P,S,N=plan(v);m=json.load(open(f"out{v}/ov/manifest.json"));bad=[];c={}
    for s in S:
        for h in s["shots"]:
            for k in range(h["k0"],h["k1"]):
                f=m[k]
                if f not in c: i=cv2.imread(f"out{v}/ov/{f}",-1) if f else None; c[f]=i is not None and (i.shape[2]==3 or i[1000,30,3]>250)
                if c[f]!=(h["lay"] in("SL","S2")): bad.append(k)
    print(v,N,len(m),"cuadros con marco mal puesto:",bad)

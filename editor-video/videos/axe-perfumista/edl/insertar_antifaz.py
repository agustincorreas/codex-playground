# agrega la toma de ponerse el antifaz (sin voz) justo antes de "Perfecto, no veo nada"
import json,sys
p=sys.argv[1];E=json.load(open(p));a,b=131.3667,132.5667

if "historia" in p: E["mask_at"]=None;json.dump(E,open(p,"w"),ensure_ascii=False,indent=1);print("historia sin toma del antifaz",E["duration"]);sys.exit()
L=round(b-a,4)
k=next(i for i,s in enumerate(E["segments"]) if abs(s["in"]-138.4333)<.05);t=sum(s["out"]-s["in"] for s in E["segments"][:k])
E["segments"].insert(k,{"in":a,"out":b});E["duration"]=round(E["duration"]+L,3)
for w in E["words"]:
    if w["s"]>=t-.01: w["s"]=round(w["s"]+L,3);w["e"]=round(w["e"]+L,3)
for c in E["cuts"]:
    if c.get("out_time",0)>=t+.01:c["out_time"]=round(c["out_time"]+L,3)
E["mask_at"]=round(t,3)
json.dump(E,open(p,"w"),ensure_ascii=False,indent=1);print(p,"antifaz en",round(t,2),"dur",E["duration"])

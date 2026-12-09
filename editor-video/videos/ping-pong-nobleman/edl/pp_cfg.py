import json,sys
d=json.load(open("analysis/src_words.json")); W=d["words"]
i=[k for k,w in enumerate(W) if w["w"]=="2026."][0]; assert W[i+1]["w"]=="One"
W[i]["e"]=16.00; W[i+1]["s"]=17.27
json.dump(d,open("analysis/src_words.json","w"),ensure_ascii=False)
DROP={0:"previa",1:"previa",2:"previa",4:"prescindible",13:"confusión",14:"confusión",15:"confusión",16:"confusión",19:"confusión",22:"repetida",28:"superpuesta",30:"superpuesta",
36:"toma repetida",37:"toma repetida",38:"toma repetida",47:"repetida",49:"prescindible",54:"repetida",55:"repetida",61:"prescindible",62:"prescindible",63:"toma repetida",73:"final",
21:"respuesta de Nobleman (pedido del dueño)",35:"respuesta de Nobleman (pedido del dueño)",58:"respuesta de Nobleman (pedido del dueño)",59:"respuesta de Nobleman (pedido del dueño)",60:"queda suelta sin la respuesta"}
drop=[];cur=None
for k,w in enumerate(W):
    if w["sent"] in DROP:
        if cur and cur[1]==k-1: cur[1]=k
        else: cur=[k,k,DROP[w["sent"]]]; drop.append(cur)
cfg={"drop":drop,"pause":{"sentence":0.24,"clause":0.17,"inner":0.12},"min_removal":0.24,"tail_share":0.58,"thr_db":-46.0,"lead_in":0.08,"lead_out":0.25,"manual":{}}
json.dump(cfg,open("build/edl/cfg_pp1.json","w"),ensure_ascii=False,indent=1)

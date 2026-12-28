import sys,json,html; from lib import *
v=sys.argv[1];P,S,N=plan(v);T=N/FPS;I=[]
def item(a,b,body): I.append(f'<div class="item" data-t0="{max(0,a-.006):.3f}" data-t1="{b-.006:.3f}">{body}</div>')
vars_=lambda p:f'--a:{p["a"]};--b:{p["b"]};--c:{p["c"]}'
def rr(x,y,w,h,r=22): return f"M{x+r},{y}h{w-2*r}a{r},{r} 0 0 1 {r},{r}v{h-2*r}a{r},{r} 0 0 1 -{r},{r}h-{w-2*r}a{r},{r} 0 0 1 -{r},-{r}v-{h-2*r}a{r},{r} 0 0 1 {r},-{r}z"
def paper(p,holes,arc):
    cols=[p["a"],p["b"],p["c"]]
    arcs="".join(f'<circle cx="1080" cy="0" r="{250-i*52}" fill="{c}"/>' for i,c in enumerate(cols+["#F3E7D0"]))
    band="".join(f'<rect x="0" y="{1770+i*34}" width="1080" height="34" fill="{c}"/>' for i,c in enumerate(cols))+f'<rect x="0" y="1872" width="1080" height="48" fill="{p["c"]}"/>'
    h=" ".join(rr(*x) for x in holes)
    return f'<svg class="paper" width="1080" height="1920"><defs><mask id="m{len(I)}"><path fill="#fff" fill-rule="evenodd" d="M0,0H1080V1920H0z {h}"/></mask></defs><g mask="url(#m{len(I)})"><rect width="1080" height="1920" fill="#F3E7D0"/>{arcs}{band}<g filter="url(#gr)" opacity=".10"><rect width="1080" height="1920" fill="#000"/></g></g>'+"".join(f'<path d="{rr(*x)}" fill="none" stroke="{p["c"]}" stroke-width="5"/>' for x in holes)+'</svg>'
HOL={"SL":[(72,560,936,520),(72,1104,936,460)],"S2":[(72,290,936,936)]}
for s in S:
    if s["song"] is None: continue
    g=P["songs"][s["song"]-1];p=g["pal"];first=True
    for h in s["shots"]:
        a,b=h["k0"]/FPS,h["k1"]/FPS
        if h["lay"] in HOL:
            an=f'data-in="{a:.3f}" data-anim="up" data-dur="0.3" data-dist="50"' if first else ""
            k=P["kick"].format(**g);first=False
            if h["lay"]=="SL": body=f'<div class="kick" style="top:296px">{k}</div><div class="ttl fit" style="top:336px" {an}>{g["title"]}</div><div class="art" style="top:1588px">{g["art"]}</div><div class="dis" style="top:1642px">{g["disc"]} · {g["yr"]}</div>'
            else: body=f'<div class="kick" style="top:1256px">{k}</div><div class="ttl fit" style="top:1294px" {an}>{g["title"]}</div><div class="art" style="top:1588px">{g["art"]}</div><div class="dis" style="top:1642px">{g["disc"]} · {g["yr"]}</div>'
            item(a,b,f'<div style="{vars_(p)}"><b data-in="0" data-anim="none"></b>{paper(p,HOL[h["lay"]],0)}{body}</div>')
        elif s["kind"]=="song" and s["drop"] and h["k0"]/FPS>=o(S,s["drop"])-.01:
            item(a,b,f'<div class="chip" style="{vars_(p)}"><b>{g["title"]}</b><span>{g["art"]}</span></div>')
stk=[];DY={('A','0',3):60,('A','2',151):170,('A','y',193):90,('A','3',226):150,('A','1',25):50}
for q in plans.STK[v]:
    a,b=o(S,q[1]),o(S,q[2]);stk.append((a,b));p=q[6]
    if q[0] in "123" and v=="B": b=b+(.0)
    an='' if q[0]=="0" else f'data-in="{a:.3f}" data-anim="pop" data-dur="0.28"'
    item(a,b,f'<div class="stk{" yr" if q[0]=="y" else ""}" style="{vars_(p)};margin-top:{DY.get((v,q[0],round(q[1])),0)}px{";transform:translateX(-250px)" if (v,q[0],round(q[1]))==("A","y",193) else ""}"><div class="in" {an}>'+(f'<div class="sk">{q[3]}</div>' if q[3] else "")+f'<div class="st fit">{q[4]}</div>'+(f'<div class="ss">{q[5]}</div>' if q[5] else "")+'<i></i></div></div>')
# subtítulos
W=[]
for c in plans.CAPS[v]:
    off=float(open(f"{R}/al/{c}.off").read())
    for w in json.load(open(f"{R}/al/{c}.json"))["words"]:
        x,e=o(S,w["s"]+off),o(S,min(w["e"]+off,1e9))
        if x is None: print("fuera",w["w"]);continue
        W.append(dict(w=w["w"],s=x,e=e or x+.3,c=c))
W=[w for w in W if not any(a-.03<=w["s"]<b-.02 for a,b in stk)]
FU=set("a al con de del e el en la las lo los me mi no o por que se su te tu un una y es si muy este esta para son hay era".split())
cards=[];cur=[]
for i,w in enumerate(W):
    if cur:
        pr=cur[-1];L=len(" ".join(x["w"] for x in cur+[w]))
        brk=pr["w"][-1] in ".,:;" or w["s"]-pr["e"]>.4 or pr["c"]!=w["c"] or w["w"]=="Led"
        if brk: cards.append(cur);cur=[]
        elif len(cur)>=4 or L>18:
            car=[]
            while len(cur)>1 and norm(cur[-1]["w"]) in FU and len(car)<2: car.insert(0,cur.pop())
            cards.append(cur);cur=car
    cur.append(w)
cards.append(cur)
i=0
while i<len(cards)-1:
    if len(cards[i])==1 and norm(cards[i][0]["w"]) in FU and cards[i+1][0]["s"]-cards[i][0]["e"]<.3: cards[i+1]=cards[i]+cards[i+1];cards.pop(i)
    else: i+=1
em=set(plans.EMPH[v]);out=[]
for i,c in enumerate(cards):
    a=c[0]["s"]-.05;nx=cards[i+1][0]["s"]-.05 if i+1<len(cards) else 1e9
    lim=min([x for x,_ in stk if x>a+.05]+[nx,T]); seg=[s for s in S if s["k0"]/FPS<=c[0]["s"]<(s["k0"]+s["n"])/FPS][0]
    b=min(c[-1]["e"]+.35,lim,(seg["k0"]+seg["n"])/FPS); a=max(a,seg["k0"]/FPS)
    if 0<nx-b<.15: b=min(nx,(seg["k0"]+seg["n"])/FPS)
    sp=" ".join(f'<span class="w{" em" if norm(w["w"]) in em else ""}" data-in="{max(a,w["s"]-.05):.3f}" data-anim="word" data-dur="0.1">{html.escape(re.sub(r"[.,:;]","",w["w"]))}</span>' for w in c)
    out.append((round(a,2),round(b,2)," ".join(w["w"] for w in c)));dy=130 if v=="B" and (a<4.9 and a>3.9 or a>102.5) else 0;item(a,b,f'<div class="cap" style="margin-top:{dy}px">{sp}</div>')
for x in out: print(*x)
if v=="A":
    a,b=o(S,155.9),o(S,160.3);item(a,b,f'<div class="cap"><span class="w" data-in="{a:.3f}" data-anim="word" data-dur=".1"><i>(cof, cof…)</i></span></div>')
css=open(f"{R}/vin/fonts.css").read()+open(f"{R}/vin/style.css").read()
rt=open(f"{R}/ve/build/overlay/runtime.js").read()
fit="""const _p=window.prepare;window.prepare=async()=>{await _p();document.querySelectorAll('.item').forEach(e=>e.style.display='');document.querySelectorAll('.fit').forEach(e=>{let n=0;while(e.scrollWidth>e.clientWidth+1&&n++<60)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*.96+'px'});document.querySelectorAll('.item').forEach(e=>e.style.display='none')};"""
open(f"{R}/vin/{v}.html","w").write(f'<!doctype html><meta charset="utf-8"><style>{css}</style><svg width="0" height="0" style="position:absolute"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -.6"/><feComposite operator="in" in2="SourceGraphic"/></filter></svg>{"".join(I)}<script>{rt}{fit}</script>')
print(v,"dur",T,"items",len(I))

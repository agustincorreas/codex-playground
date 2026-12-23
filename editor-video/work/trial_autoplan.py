"""Borrador de frases: autoplan.py <asr.json> <ocr.json> <yc,yc2..> [regex_ignorar]  -> imprime frases y textos grandes (titulos)"""
import sys,json,re,unicodedata,difflib
A=json.load(open(sys.argv[1]));O=json.load(open(sys.argv[2]));Y=[int(y) for y in sys.argv[3].split(',')];IG=re.compile(sys.argv[4] if len(sys.argv)>4 else '$^',re.I)
n=lambda s:re.sub('[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn'))
cap=lambda b:any(abs((b[1]+b[3])/2-y)<26 for y in Y) and 42<b[3]-b[1]<105 and not IG.search(b[4])
G=[];pt=-1
for r in O:
    bs=sorted([b for b in r['b'] if cap(b)]);s=n(''.join(b[4] for b in bs))
    if not s: continue
    y=min(Y,key=lambda y:abs((bs[0][1]+bs[0][3])/2-y))
    g=G[-1] if G else None
    if g and r['t']-g['t1']<.35 and g['y']==y and (s.startswith(g['s'][:max(2,len(g['s'])-2)]) or g['s'].startswith(s) or difflib.SequenceMatcher(None,s,g['s']).ratio()>.7):
        g['t1']=r['t'];
        if len(s)>len(g['s']): g['s']=s
    else: G.append({'t0':r['t'],'t1':r['t'],'s':s,'y':y})
# alinear letras OCR con palabras ASR
al=''.join(n(w['w']) for w in A);own=[i for i,w in enumerate(A) for _ in n(w['w'])]
ol=''.join(g['s'] for g in G);og=[i for i,g in enumerate(G) for _ in g['s']]
hit={}
for a,b,k in difflib.SequenceMatcher(None,al,ol,autojunk=False).get_matching_blocks():
    for j in range(k):
        w,g=own[a+j],og[b+j]
        if abs(A[w]['s']-G[g]['t0'])<2.5: hit.setdefault(w,[]).append(g)
C=[]
for i,w in enumerate(A):
    g=max(set(hit[i]),key=hit[i].count) if i in hit else None
    if C and g is not None and C[-1]['g']==g: C[-1]['w'].append(w['w'])
    elif C and g is None and C[-1]['g'] is None and len(' '.join(C[-1]['w']))<18 and w['s']-C[-1]['e']<.3: C[-1]['w'].append(w['w']);C[-1]['e']=w['e']
    else: C.append({'g':g,'w':[w['w']],'s':G[g]['t0'] if g is not None else w['s'],'e':G[g]['t1']+.1 if g is not None else w['e']})
M=[]
for c in C:
    t=' '.join(c['w']);p=M[-1] if M else None
    if p and (p['g'] is None)==(c['g'] is None) and len(p['t']+t)<24 and c['s']-p['e']<.3 and p['t'][-1] not in '.,?' : p['t']+=' '+t;p['e']=max(p['e'],c['e'])
    else: M.append({'t':t,'s':c['s'],'e':c['e'],'g':c['g']})
for i,m in enumerate(M):
    if i+1<len(M) and 0<M[i+1]['s']-m['e']<.35 or i+1<len(M) and m['e']>M[i+1]['s']: m['e']=M[i+1]['s']
print('[');print(',\n'.join(json.dumps([round(m['s'],2),round(m['e'],2),m['t']]+(['*'] if m['g'] is None else []),ensure_ascii=False) for m in M));print(']')
used={g for v in hit.values() for g in v}
print('SIN USAR',[(g['t0'],g['t1'],g['s'],g['y']) for i,g in enumerate(G) if i not in used])
print('--- grandes/otros');last={}
for r in O:
    for b in r['b']:
        if b[5]>.6 and not cap(b) and not IG.search(b[4]) and len(n(b[4]))>2:
            k=n(b[4]);u=last.get(k)
            if u and r['t']-u[1]<.5: u[1]=r['t'];u[2]=[min(u[2][0],b[0]),min(u[2][1],b[1]),max(u[2][2],b[2]),max(u[2][3],b[3])];u[3]+=1
            else:
                if u and u[3]>4: print(u[0],u[1],k,u[2])
                last[k]=[r['t'],r['t'],b[:4],1]
for k,u in last.items():
    if u[3]>4: print(u[0],u[1],k,u[2])

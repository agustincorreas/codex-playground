"""Genera data/sitio.json, data/relieve.json y data/seco.png a partir de fuentes públicas.
Uso: construir_datos.py <dir_ref>  (dir_ref: osm/map.xml, arba/Parcela.json, sat/*.npy, sat/bales.json)"""
import sys,json,math,random,os,io,urllib.request
import xml.etree.ElementTree as ET
import numpy as np,cv2
from scipy import ndimage as nd
from shapely.geometry import shape,Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import affinity
from trazado import *
REF=sys.argv[1];OUT=os.path.join(os.path.dirname(__file__),'..','data')
LA0,LO0=-34.5297066,-59.1296496;MLA=110927.0;MLO=111412.84*math.cos(math.radians(LA0))-93.5*math.cos(3*math.radians(LA0))
def en(lon,lat):return round((lon-LO0)*MLO,2),round((lat-LA0)*MLA,2)
def rect(c,m=0):
  e,n,w,d,rot=c[:5];return affinity.rotate(box(e-w/2-m,n-d/2-m,e+w/2+m,n+d/2+m),rot,origin=(e,n))
random.seed(7);rng=np.random.default_rng(7)
# --- OSM
r=ET.parse(REF+'/osm/map.xml').getroot()
nd_={k.get('id'):en(float(k.get('lon')),float(k.get('lat'))) for k in r.iter('node')}
roads=[];vec=[];agua=[];BAR=Polygon([en(*q) for q in [(-59.1291565,-34.5236743),(-59.1365180,-34.5275772),(-59.1334136,-34.5315514),(-59.1293250,-34.5368077),(-59.1248644,-34.5344391),(-59.1219534,-34.5328959),(-59.1231257,-34.5313952),(-59.1257636,-34.5280180)]])
core=prep(BAR.buffer(4))
for w in r.iter('way'):
  t={x.get('k'):x.get('v') for x in w.iter('tag')};p=[nd_[x.get('ref')] for x in w.iter('nd')]
  if len(p)<2:continue
  near=any(abs(q[0])<1150 and abs(q[1])<1150 for q in p)
  if 'highway' in t and near:
    ins=t['highway']=='living_street' or core.contains(LineString(p).centroid)
    roads.append(dict(a=5.2 if ins else 6.5,i=int(ins),p=p))
  elif 'building' in t and near and len(p)>3:
    P_=Polygon(p)
    if P_.area>14 and not core.contains(P_.centroid):
      m=P_.minimum_rotated_rectangle;c=list(m.exterior.coords);a=math.dist(c[0],c[1]);b=math.dist(c[1],c[2])
      vec.append([round(m.centroid.x,1),round(m.centroid.y,1),round(a,1),round(b,1),round(math.degrees(math.atan2(c[1][1]-c[0][1],c[1][0]-c[0][0])),1)])
  elif 'waterway' in t and near:agua.append(p)
# --- ARBA: sólo geometría, sin partida ni nomenclatura
par=[]
for f in json.load(open(REF+'/arba/Parcela.json'))['features']:
  g=shape(f['geometry']);g=max(g.geoms,key=lambda x:x.area) if g.geom_type=='MultiPolygon' else g
  q=[en(*c[:2]) for c in g.exterior.coords];G=Polygon(q)
  if core.contains(G.representative_point()) and 3500<G.area<7000:par.append(q[:-1])
print('lotes',len(par),'vecinas',len(vec),'calles',len(roads))
# --- barrio vecino SO: volúmenes claros detectados en la imagen
E0,E1,N1,N0,R=-720,780,640,-640,.5
g=cv2.imread(REF+'/sat/local.png').astype(np.float32).mean(2)
lab,k=nd.label(nd.binary_opening(g>165,iterations=2))
SO=Polygon([(-620,-60),(-360,-200),(-120,-520),(-60,-640),(-720,-640),(-720,-300)])
for i,s in enumerate(nd.find_objects(lab)):
  A=(lab[s]==i+1).sum()*R*R
  if 45<A<420:
    ys,xs=np.nonzero(lab[s]==i+1);(cx,cy),(w,h),a=cv2.minAreaRect(np.column_stack([xs+s[1].start,ys+s[0].start]).astype(np.float32))
    e,n=E0+cx*R,N1-cy*R
    if SO.contains(Point(e,n)):vec.append([round(e,1),round(n,1),round(w*R+2,1),round(h*R+2,1),round(-a,1)])
# --- obstáculos
bld=[];wat=[]
for c in CASAS:
  bld+=[rect(v) for v in c['v']]+[rect(c[k]) for k in('galpon','galpon2','pergola') if k in c]
  wat+=[rect(c[k]) for k in('pileta','deck') if k in c]
bld+=[rect(CLUB[k]) for k in('clubhouse','quincho','vestuario')]+[rect(x) for x in CLUB['servicio']]+[rect(PORTAL['porteria'])]
wat+=[Polygon(CLUB['pileta_L']).buffer(2),rect(CLUB['deck_rect'])];cor=[rect(x,2.5) for x in CLUB['tenis']+[CLUB['tenis_pasto']]+CLUB['paddle']]
RD=unary_union([LineString(x['p']).buffer(x['a']/2+1.6) for x in roads if x['i']]+[LineString(p).buffer(w/2+1) for w,p in ENTRADAS])
OBS=unary_union([b.buffer(3.2) for b in bld]+[w.buffer(3) for w in wat]+cor+[RD]);po=prep(OBS);BB=unary_union([b.buffer(14) for b in bld]);LOT=unary_union([Polygon(p) for p in par]);campo=Polygon(CAMPO)
bales=[b for b in json.load(open(REF+'/sat/bales.json')) if not BB.contains(Point(b)) and not RD.buffer(1).contains(Point(b)) and not LOT.buffer(-2).contains(Point(b)) and not any(w.buffer(5).contains(Point(b)) for w in wat+cor)]
print('rollos',len(bales))
# --- arbolado: muestreo Poisson dentro de las copas detectadas
can=np.load(REF+'/sat/canopy.npy');img=cv2.imread(REF+'/sat/local.png')[:,:,::-1].astype(np.float32);sm=cv2.GaussianBlur(img,(0,0),4)
POLO=Polygon([(160,130),(208,215),(262,262),(300,200),(345,120),(378,85),(368,58),(345,28),(300,20),(230,40),(185,55),(165,75)])
S1=[(-60,-457),(252,-250)] # cerco podado sur
FUERA=Polygon([(140,470),(760,-330),(900,-200),(900,640),(100,640)])
zona=lambda poly:prep(Polygon(poly))
EU=zona([(150,455),(175,470),(660,-190),(600,-230)]);CI=zona([(-520,150),(-400,100),(-396,70),(-515,95)]);MONTE=zona([(-396,20),(-190,30),(-190,-60),(-370,-125),(-400,-100)]);SUR=zona([(-90,-400),(250,-215),(262,-255),(-60,-470)]);OES=zona([(-640,240),(-590,250),(-345,-190),(-110,-500),(-140,-540),(-400,-210)])
CLB=zona([(-240,-85),(-180,-85),(-180,-150),(-280,-150),(-265,-95)])
pts=[];cell={}
def ok(x,y,rad):
  c=(int(x//8),int(y//8))
  for i in range(c[0]-2,c[0]+3):
    for j in range(c[1]-2,c[1]+3):
      for q in cell.get((i,j),()):
        if (q[0]-x)**2+(q[1]-y)**2<((rad+q[2])/2)**2:return False
  cell.setdefault(c,[]).append((x,y,rad));return True
def add(sp,x,y,h,rad):
  if ok(x,y,rad):pts.append([int(sp),round(float(x),1),round(float(y),1),round(float(h),1)])
# ejemplares ubicados a mano
for sp,x,y,h in [(7,-149,-53,8.5),(2,-256,196,15),(2,-241,214,17),(2,-226,222,17),(2,-217,226,16),(5,142,-207,14),(3,72,-150,12),(4,128,-157,8),(3,86,-194,11),(5,205,-172,17),(5,190,-222,16),(6,447,-65,15),(4,370,-152,8),(4,337,-169,9),(4,341,-178,8),(4,353,-167,7),(5,-342,-142,17),(9,-288,-100,16),(3,-129,-187,10),(3,-138,-238,9),(9,-152,-226,14),(9,-190,-226,14),(5,568,-368,18),(5,590,-330,15),(6,560,-300,14),(4,-298,308,9),(5,234,280,17),(2,198,240,15),(2,212,238,16)]:add(sp,x,y,h,7)
# máscaras rasterizadas (1 m/px ×2) para no consultar polígonos por píxel
def ras(*gs):
  m=np.zeros(can.shape,np.uint8)
  for G in gs:
    for q in (G.geoms if hasattr(G,'geoms') else [G]):
      cv2.fillPoly(m,[np.int32([((x-E0)/R,(N1-y)/R) for x,y in q.exterior.coords])],1)
      for h in q.interiors:cv2.fillPoly(m,[np.int32([((x-E0)/R,(N1-y)/R) for x,y in h.coords])],0)
  return m.astype(bool)
LIBRE=[Polygon([(-720,640),(-520,640),(-430,400),(-650,240),(-720,240)]),Polygon([(-520,640),(-290,640),(-330,440),(-430,395)]),
 Polygon([(250,640),(700,640),(700,470),(560,390),(420,470),(330,560)]),Polygon([(440,310),(600,310),(700,230),(560,130),(520,-40),(420,80)])]
ralo=ras(Polygon([(-60,-480),(262,-262),(425,-535),(560,-640),(-60,-640)]),SO.buffer(40))|ras(Polygon([(265,-240),(520,-20),(640,-280),(430,-520)]))
CLARO=ras(LOT.buffer(15));can=can&~(CLARO&~nd.binary_erosion(can,iterations=4))
NO=ras(OBS)|ras(POLO)|ras(campo)|ras(*LIBRE)|ras(*[Point(b).buffer(6) for b in bales]);DENTRO=ras(BAR.buffer(25))
ys,xs=np.nonzero(can&(rng.random(can.shape)<np.where(ralo,.0004,.06)));idx=rng.permutation(len(ys));print('candidatos',len(ys))
for i in idx:
  x,y=E0+xs[i]*R,N1-ys[i]*R;c=sm[ys[i],xs[i]];L=c.mean();dk=L<48
  if dk:x+=2.5;y+=3.5
  p=Point(x,y)
  j,i_=int((N1-y)/R),int((x-E0)/R)
  if not(0<=j<can.shape[0] and 0<=i_<can.shape[1]) or NO[j,i_]:continue
  if FUERA.contains(p) and not EU.contains(p):
    if rng.random()<.5:add(rng.choice([3,6,8]),x,y,rng.uniform(5,9),9.5)
    continue
  if not DENTRO[j,i_]:
    add(rng.choice([1,3,8]),x,y,rng.uniform(5,11),9);continue
  u=rng.random()
  if CI.contains(p):add(2,x,y,rng.uniform(13,17),4.2)
  elif EU.contains(p):add(0 if u<.6 else 1,x,y,rng.uniform(17,26),6.5)
  elif MONTE.contains(p):add(1 if u<.5 else 0 if u<.8 else 9,x,y,rng.uniform(15,23),6.8)
  elif CLB.contains(p):add(1 if u<.6 else 9,x,y,rng.uniform(14,19),7.5)
  elif SUR.contains(p):add(0 if u<.45 else 1 if u<.8 else 8,x,y,rng.uniform(11,17),6.5)
  elif OES.contains(p):add(1 if u<.55 else 0,x,y,rng.uniform(13,20),6.8)
  elif dk:add([1,9,4,5,2,8][int(u*6)],x,y,rng.uniform(8,16),8.4)
  elif c[1]>c[0]+4:
    if u<.4:add(8 if u<.2 else 4,x,y,rng.uniform(4,8),7)
  else:add([3,3,5,4,6][int(u*5)],x,y,rng.uniform(8,14),9)
# portal: túnel de árboles sobre el camino de acceso (fotos)
for s in range(0,60,7):
  for q in(-1,1):
    x=258+s*.62+q*5.2*.78+rng.uniform(-.6,.6);y=-234-s*.785+q*5.2*.62+rng.uniform(-.6,.6);add(5 if s%2 else 3,x,y,rng.uniform(10,13),4)
pts=limpiar_parque(pts)
print('arboles',len(pts),np.bincount([p[0] for p in pts]))
# cercos vivos
cercos=[dict(p=S1,h=4.5,a=3.2),dict(p=[(-393.5,66),(-393.5,-52)],h=3.2,a=2.6),dict(p=[(-391,78),(-372,72),(-350,64)],h=2.4,a=1.6),dict(p=[(-388,13.5),(-296,13.5)],h=2.2,a=1.2),dict(p=[(-101,-296),(-106,-372)],h=6,a=3.2),dict(p=[(-393,-62),(-386,-88)],h=3.2,a=2.6)]
# relieve
Z=14;n2=2**Z;fx=lambda lo:(lo+180)/360*n2*256;fy=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n2*256
H=2200;K=89;cx,cy=int(fx(LO0)//256),int(fy(LA0)//256);T=np.zeros((768,768),np.float32)
for i in range(3):
  for j in range(3):
    f=f'{REF}/dem_{cx-1+i}_{cy-1+j}.png'
    if not os.path.exists(f):open(f,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{cx-1+i}/{cy-1+j}.png').read())
    a=cv2.imread(f)[:,:,::-1].astype(np.float32);T[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
T=cv2.GaussianBlur(cv2.medianBlur(T,5),(0,0),7);ex=np.linspace(-H,H,K);E_,N_=np.meshgrid(ex,ex[::-1])
mx=((LO0+E_/MLO+180)/360*n2*256-(cx-1)*256).astype(np.float32);my=np.vectorize(lambda n:fy(LA0+n/MLA)-(cy-1)*256)(N_).astype(np.float32)
D=cv2.remap(T,mx,my,cv2.INTER_CUBIC);z0=float(cv2.remap(T,np.float32([[fx(LO0)-(cx-1)*256]]),np.float32([[fy(LA0)-(cy-1)*256]]),cv2.INTER_LINEAR)[0,0])
json.dump(dict(h=H,k=K,z0=round(z0,2),d=[round(float(v-z0),2) for v in D.ravel()]),open(OUT+'/relieve.json','w'),separators=(',',':'))
print('relieve',D.min()-z0,D.max()-z0)
dry=cv2.resize(np.load(REF+'/sat/dry.npy'),(750,640),interpolation=cv2.INTER_AREA);cv2.imwrite(OUT+'/seco.png',(cv2.GaussianBlur(dry,(0,0),2)*255).astype(np.uint8))
json.dump(dict(origen=[LA0,LO0],m=[MLA,round(MLO,1)],perimetro=[list(q) for q in list(BAR.exterior.coords)[:-1]],calles=roads,entradas=[dict(a=a,p=p) for a,p in ENTRADAS],lotes=par,casas=CASAS,club=CLUB,portal=PORTAL,campo=CAMPO,rollos=bales,arboles=pts,cercos=cercos,vecinas=vec,agua=agua,seco=[E0,E1,N0,N1]),open(OUT+'/sitio.json','w'),separators=(',',':'),ensure_ascii=False)
o=cv2.imread(REF+'/sat/local.png');C=[(255,255,0),(0,160,255),(0,0,255),(0,255,255),(0,255,0),(255,0,255),(255,120,120),(255,255,255),(120,255,180),(0,90,200)]
for sp,x,y,h in pts:cv2.circle(o,(int((x-E0)/R),int((N1-y)/R)),5,C[sp],-1)
for x,y in bales:cv2.circle(o,(int((x-E0)/R),int((N1-y)/R)),7,(255,255,255),2)
cv2.imwrite(REF+'/sat/trees.jpg',cv2.resize(o,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA))

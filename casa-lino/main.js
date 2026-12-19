import {planFor,houseCount,roomCount} from './plans.js'
import {icons,labels} from './icons.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),scene=new T.Scene,cam=new T.OrthographicCamera(-5,5,5,-5,.1,120)
let r
try{r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch(e){$('task').innerText='Activá WebGL o abrí el juego en Safari actualizado.';throw e}
r.setPixelRatio(Math.min(2,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
// Las sombras se recalculan cuando cambia la escena, no en cada giro de cámara.
r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
let shadowKey=''
function castAgain(key){if(key===undefined||key!==shadowKey){if(key!==undefined)shadowKey=key;r.shadowMap.needsUpdate=true}}
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04
const sun=new T.DirectionalLight(0xffe2ba,3.1);sun.position.set(4,6,9);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sun.shadow.normalBias=.014;sun.shadow.bias=-.00025
const ambient=new T.HemisphereLight(0xfff9f0,0xe4b58f,1.65)
scene.add(sun,ambient)
function tex(kind){
 let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d'),rand=Math.random
 if(kind==='shadow'){let grad=g.createRadialGradient(256,256,0,256,256,255);grad.addColorStop(0,'#241507aa');grad.addColorStop(.6,'#34170555');grad.addColorStop(1,'#35170500');g.fillStyle=grad;g.fillRect(0,0,512,512)}
 else{g.fillStyle='#eeeae3';g.fillRect(0,0,512,512)
 for(let i=0;i<3000;i++){let y=rand()*512,x=rand()*730-230;g.fillStyle=rand()<.5?'#44281418':'#ffffff58';if(kind==='wood'){g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+180,y+Math.sin(y*.08)*11,x+250,y-2,x+340,y);g.lineTo(x+200,y+1);g.fill()}else g.fillRect(x,y,2,3)}
 let a=g.getImageData(0,0,512,512);for(let i=0;i<a.data.length;i+=4){let v=(rand()-.5)*(kind==='wood'?19:60);for(let j=0;j<3;j++)a.data[i+j]+=v}g.putImageData(a,0,0)}
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const wood=tex('wood'),cloth=tex('cloth'),shade=tex('shadow'),oak='#bb8052',wal='#714327',iv='#fff3d9',iron='#362b23',brass='#ca974b',mats={},geos={}
function mat(c,t){if(c.isMaterial)return c;let k=c+t?.uuid;return mats[k]??=new T.MeshStandardMaterial({color:c,map:t||null,bumpMap:t||null,bumpScale:.008,roughness:c===brass?.32:.86,metalness:c===brass?.52:0})}
let root=scene
function mesh(geo,c,x,y,z,t){let o=new T.Mesh(geo,mat(c,t));o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);root.add(o);return o}
function box(x,y,z,a,b,d,c,t=null,e=.012){let k=[a,b,d,e];return mesh(geos[k]??=(e?new RoundedBoxGeometry(a,b,d,1,e):new T.BoxGeometry(a,b,d)),c,x,y,z,t)}
function cy(x,y,z,a,b,d,c){return mesh(geos['c'+[a,b,d]]??=new T.CylinderGeometry(a,b,d,32),c,x,y,z)}
function ball(x,y,z,a,b,d,c,t){let o=mesh(geos.s??=new T.SphereGeometry(1,20,14),c,x,y,z,t);o.scale.set(a,b,d);return o}
const sm=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
function shadow(x,y,z,a,b){let o=mesh(geos.p??=new T.PlaneGeometry(1,1),sm,x,y,z);o.rotation.x=-Math.PI/2;o.scale.set(a,b,1);o.castShadow=false}
let walls=[],floor=[]
box(0,-.18,0,6.32,.32,4.78,wal,wood,.045);shadow(0,-.36,.1,10,8)
for(let i=0;i<16;i++){let x=-3.05;for(let j=0;x<3;j++){let w=Math.min(j?2.32:1+i%3*.76,3.05-x);floor.push(box(x+w/2,-.034,(i-7.5)*.29,w-.009,.068,.285,matClone(oak,wood),null,.005));x+=w}}
function matClone(c,t){return mat(c,t).clone()}
for(let x of [-3.08,3.08]){walls.push(box(x,1.51,0,.15,3.02,4.67,matClone(iv,cloth)));box(x,1.51,2.34,.17,3.04,.08,oak,wood);box(x*.966,.1,0,.08,.2,4.6,iv,wood)}
walls.push(box(0,1.5,-2.39,6.3,3,.16,matClone(iv,cloth)))
for(let i=0;i<20;i++){let h=1.64*(1-Math.abs(i-9.5)/10);box((i-9.5)*.31,3+h/2,-2.39,.305,h,.16,oak,wood)}
box(0,.1,-2.26,6,.2,.1,iv,wood)
const roofIndex=scene.children.length
for(let s of [-1,1]){
 for(let i=0;i<12;i++)box(s*1.68,3.87,(i-5.5)*.43,3.84,.13,.424,wal,wood).rotation.z=-s*.48
 for(let z of [-2.23,0,2.58])box(s*1.68,3.78,z,3.88,.21,.17,oak,wood).rotation.z=-s*.48
}
box(0,4.49,0,.15,.2,5.2,wal,wood)
const roof=scene.children.slice(roofIndex)
let glass=new T.MeshBasicMaterial({color:0xfff8d8})
cy(0,3.69,-.48,.014,.014,1.65,iron);cy(0,2.87,-.48,.2,.54,.4,mat('#eeb878',wood));ball(0,2.68,-.48,.13,.12,.13,glass)
let light=new T.PointLight(0xffb365,5,5);light.position.set(0,2.55,-.48);scene.add(light)
const catalog=[['Sillón',35,1.28,1.15],['Lámpara',15,.48,.48],['Mesita',20,1,.76],['Ficus',10,.58,.58],['Biblioteca',30,1.12,.52],['Cama',45,1.55,2.16],['Escritorio',32,1.65,.8],['Banqueta',12,.54,.54]]
const tones=['#a35639','#708370','#e9cc9a','#465f6c','#b57973'],paints=['#ede1cb','#7f9787','#be8169','#728996'],woods=['#dba872','#945f3b','#e5c9a1']
function furniture(piece,isKit=false){let [k,x,z,q,v]=piece;
 let [name,price,w,d]=catalog[k],c=tones[v];root=new T.Group;if(!isKit)scene.add(root);root.position.set(x,.032,k===43&&!plan?-2.035:z);root.rotation.y=q*Math.PI/2;if(!rug(piece))shadow(0,.003,0,w*1.55,d*1.55)
 if(rug(piece))textile(k,w,d,c)
 if(k===44)closet(piece,c)
 if(isGift(k))giftPiece(k-giftBase,v)
 else if(k>=homeBase)homePiece(k-homeBase-(k>giftBase?gifts.length:0),v)
 else if(k>=84)storyProp(k-84,v)
 else if(k>=48)exclusive(k,v)
 function legs(y){for(let a of [-1,1])for(let b of [-1,1])cy(a*(w/2-.11),y/2,b*(d/2-.11),.05,.034,y,wal)}
 if(k===0){legs(.25);box(0,.31,0,w,.25,d,c,cloth,.09);box(0,.84,-.43,w,.99,.3,c,cloth,.13).rotation.x=-.1;box(0,.53,.09,.92,.26,.85,c,cloth,.11);for(let s of [-1,1])box(.535*s,.64,0,.22,.53,d,c,cloth,.1);box(.13,.88,-.09,.62,.57,.22,iv,cloth,.108).rotation.set(-.3,.12,-.21)}
 if(k===1){cy(0,.04,0,.21,.23,.08,iron);cy(0,.86,0,.022,.022,1.67,brass);cy(0,1.68,0,.21,.32,.43,mat(c,cloth));ball(0,1.48,0,.1,.1,.1,glass);let l=new T.PointLight(0xffbd75,2,2.6);l.position.y=1.39;if(!isKit&&state.pieces.filter(p=>p[0]===1).length<=3)root.add(l)}
 if(k===2||k===6){let y=k===2?.45:.92;legs(y);box(0,y,0,w,.1,d,oak,wood,.034);}
 if(k===3){cy(0,.24,0,.29,.19,.48,c);cy(0,.48,0,.26,.26,.02,wal);for(let i=0;i<21;i++){let a=i*2.4,y=.59+i*.047;cy(0,(y+.48)/2,0,.009,.014,y-.48,'#50512e');let leaf=ball(Math.cos(a)*.19,y,Math.sin(a)*.19,.12,.29,.038,['#35542a','#718642','#4c7236'][i%3]);leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=1.19-i*.024}}
 if(k===4){for(let s of [-1,1])box(s*.52,1.05,0,.08,2.1,.51,oak,wood);box(0,1.05,-.23,1,2.1,.05,c);for(let i=0;i<5;i++){let y=.08+i*.5;box(0,y,0,w,.068,.52,oak,wood);if(!isKit&&i<4)for(let j=0;j<7;j++){let h=.24+((i+j*7)%5)*.037;box(-.4+j*.12,y+.034+h/2,0,.106,h,.32,[iv,c,wal,...tones][(j+i)%8])}}}
 if(k===5){legs(.3);box(0,.29,0,w,.22,d,oak,wood);box(0,.67,-1,w,1.17,.13,oak,wood);box(0,.52,.04,w,.29,2,iv,cloth,.1);box(0,.646,.37,1.6,.22,1.44,c,cloth,.1);for(let s of [-1,1])box(.37*s,.76,-.67,.7,.21,.42,iv,cloth,.1);box(0,.76,.73,1.61,.08,.39,iv,cloth,.034)}
 if(k===7){legs(.52);cy(0,.53,0,.27,.27,.14,mat(c,cloth))}
 function base(y=.66){cy(0,y/2,0,.07,.1,y,brass);cy(0,.05,0,.23,.28,.1,wal);cy(0,y,0,.26,.21,.08,brass)}
 function table(h){legs(h);box(0,h,0,w,.087,d,oak,wood)}
 function mirror(y){ball(0,y,-.18,.39,.66,.065,brass);ball(0,y,-.13,.34,.61,.04,ice)}
 if(k===8){legs(.46);box(0,.48,0,1,.21,1,c,cloth,.08);box(0,1.2,-.43,1,1.8,.16,brass);box(0,1.26,-.36,.85,1.53,.17,c,cloth,.08);for(let i=-1;i<=1;i++){gem(i*.42,2.11,-.43,.14,i?.19:.34,brass);if(i){box(i*.44,.81,0,.13,.12,.98,brass);cy(i*.44,.54,.37,.07,.07,.6,brass)}}}
 if(k===9){box(0,.31,0,w,.53,d,wal,wood);box(0,.62,0,w,.24,d,c,wood,.11);for(let a of [-.33,0,.33])box(a,.39,0,.081,.73,.63,brass);box(0,.46,.34,.14,.16,.04,iron)}
 if(k===10){base(1.1);ball(0,1.15,0,.28,.46,.22,'#82868b');ball(0,1.72,0,.21,.24,.21,iron);box(0,1.74,.14,.42,.08,.16,brass);for(let a of [-1,1]){ball(.26*a,1.34,0,.16,.16,.19,c);cy(.25*a,.97,0,.08,.08,.6,iron)}gem(0,2,0,.07,.21,c)}
 if(k===11||k===19){base(1.02);for(let j=-1;j<=1;j++){if(k===19&&j)continue;let x=j*.18;cy(x,1.2,0,.04,.04,.41,iv);gem(x,1.48,0,.067,.14,glow)}if(k===11)cy(0,.42,0,.092,.092,.48,c);if(k===19){cy(0,1.32,0,.16,.16,.49,glow);cy(0,1.69,0,0,.25,.28,c);for(let a of [-1,1])box(.14*a,1.33,.1,.035,.56,.04,iron)}}
 if(k===12){legs(.29);ball(0,.42,0,.44,.37,.44,iron);cy(0,.72,0,.35,.3,.08,brass);cy(0,.769,0,.31,.31,.02,c);for(let i=0;i<6;i++)ball(.18*Math.sin(i),.81+i*.076,.14*Math.cos(i),.044,.044,.044,ice)}
 if(k===13){for(let a of [-1,1])box(a*.6,.88,0,.09,1.76,d,wal,wood);for(let j=0;j<3;j++){let y=.31+j*.52;box(0,y,0,w,.07,d,oak,wood);for(let i=-2;i<=2;i++){let h=y+.21,x=i*.213;cy(x,h,0,.038,.086,.29,tones[(i+v+2+j)%10]);cy(x,h+.17,0,.038,.038,.07,wal)}}}
 if(k===14||k===27){base();cy(0,.38,0,.14,.14,.31,c);ball(0,.99,0,.29,.29,.29,k===14?ice:iv);if(k===27)for(let i=-2;i<=2;i++)ball(i*.1,.96,-.22,.12,.42,.08,c).rotation.z=-i*.31}
 if(k===15)for(let j=-2;j<=2;j++)gem(j*.128,.33,Math.cos(j)*.15,.16,j?.49:.8,j?c:ice).rotation.z=-j*.28
 if(k===16){cy(0,.27,0,.12,.17,.54,iv);ball(0,.57,0,.34,.24,.34,c);for(let j=0;j<6;j++)ball(Math.sin(j)*.2,.759,Math.cos(j)*.2,.048,.019,.048,iv)}
 if(k===17){cy(0,.22,0,.31,.21,.44,iv);for(let i=0;i<11;i++){let x=Math.sin(i*7)*.23,z=Math.cos(i*7)*.22,h=.79+i*.046;cy(x,h/2,z,.012,.017,h,'#466636');ball(x,h,z,.12,.12,.12,i%2?c:'#c74767');ball(x,h-.21,z,.08,.16,.05,'#477651').rotation.z=i}}
 if(k===26)ball(0,.22,.215,.112,.112,.055,c);if(k===18){for(let j=0;j<3;j++){let a=.62-j*.19;cy(0,.21+j*.44,0,a,a*.59,.23,iv);cy(0,.33+j*.44,0,a*.96,a*.96,.033,sea)}cy(0,.71,0,.06,.12,1.35,c);ball(0,1.45,0,.113,.113,.113,ice)}
 if(k===20){cy(0,1.22,0,.11,.11,.19,c);for(let i=-1;i<=1;i++)cy(i*.22,.61,0,.032,.046,1.26,wal).rotation.z=i*.34;cy(0,1.36,0,.15,.081,1.06,brass).rotation.z=1.14;ball(-.48,1.59,0,.073,.16,.16,iron)}
 if(k===21||k===23){base();ball(0,1.1,0,.34,.34,.34,k===21?sea:glow);for(let j=-1;j<=1;j++){ring(0,1.1,0,.418,.019,brass).rotation.x=j*1.26;if(k===21)ball(.15*j,1.1+j*.16,.26,.11,.1,.062,c);else ball(.39*j,1.12,.2,.07,.07,.07,c)}}
 if(k===22){box(0,1,0,w,2,d,wal,wood);box(0,.77,.28,.49,1.12,.03,c);cy(0,1.68,.3,.282,.282,.08,iv).rotation.x=1.571;box(0,1.7,.35,.028,.4,.03,iron).rotation.z=.63;box(0,.94,.33,.024,.84,.03,brass);ball(0,.55,.34,.13,.13,.04,brass)}
 if(k===24){table(.67);box(0,1.14,0,w,.86,d,sea);box(0,1.59,0,w,.07,d,wal);for(let j=-2;j<=2;j++){let y=1.14+.21*Math.sin(4*j);ball(.24*j,y,.33,.111,.072,.04,j%2?c:'#ffd56f');gem(.24*j-.11,y,.33,.049,.084,iv)}}
 if(k===25||k===26)for(let i=-3;i<=3;i++){let a=i*.13;if(k===25){ball(i*.084,.36,Math.sin(i)*.14,.073,.48+.11*Math.cos(i*5),.086,c).rotation.z=-a;ball(i*.09,.52,.05,.056,.23,.047,'#ef8c74').rotation.z=.67}else ball(a*.59,.21,0,.11,.28-Math.abs(a)*.39,.26-Math.abs(a)*.39,iv).rotation.z=a}
 if(k===28){legs(.69);box(0,1,-.14,w,.87,.48,iron,wood);box(0,.78,.22,w,.13,.32,c);for(let i=-9;i<=9;i++){box(i*.083,.87,.22,.078,.07,.32,iv);if(i%3)box(i*.083+.04,.934,.16,.041,.063,.17,iron)}}
 if(k===29){box(0,.1,0,.89,.16,.48,wal);for(let j=-4;j<=4;j++){let h=1.35-j*.1;cy(j*.092,h/2,0,Math.abs(j)===4?.059:.009,.014,h,brass)}box(0,1.32,0,1.23,.13,.18,c).rotation.z=-.82}
 if(k===30){cy(0,.57,0,.065,.065,.54,c);base(1);box(0,1.31,0,.63,.47,.08,wal).rotation.x=-.29;box(0,1.32,.05,.53,.41,.028,iv).rotation.x=-.29}
 if(k===31){cy(0,.38,0,.34,.34,.76,c);cy(0,.78,0,.34,.34,.048,iv);for(let i=0;i<8;i++)cy(.33*Math.sin(i*.785),.38,.33*Math.cos(i*.785),.019,.019,.75,brass)}
 if(k===32){box(0,.77,0,1,1.43,.89,c,wood);box(0,.79,.45,.81,.72,.08,iron);box(0,.77,.5,.65,.53,.02,wal);box(0,1.17,.53,.81,.06,.09,brass);for(let j=-1;j<=1;j++)ball(j*.29,1.32,.46,.078,.078,.07,brass)}
 if(k===33||k===34||k===35){table(.73);if(k===33)for(let j=-1;j<=1;j++){cy(j*.38,.92,0,.17,.17,.29,c);cy(j*.38,1.08,0,.17,.17,.06,iv);ball(j*.38,1.15,0,.05,.05,.05,'#bd3542')}
 if(k===34){ball(0,.99,0,.24,.2,.22,c);ring(.21,1,0,.12,.026,c);cy(-.23,1.06,0,.048,.084,.31,c).rotation.z=.81;ball(0,1.19,0,.054,.054,.054,brass)}
 if(k===35){cy(0,.86,0,.33,.18,.15,c);for(let j=0;j<8;j++)ball(.21*Math.sin(j),.99+j*.016,.19*Math.cos(j),.1,.1,.1,j%2?'#b64622':'#fcb344')}}
 if(k===36){legs(.41);box(0,.46,0,w,.34,d,iv,cloth,.13);box(0,.62,.33,w,.16,1.41,c,cloth,.07);for(let a of [-1,1])for(let b of [-1,1]){cy(a*.76,1.28,b*.97,.052,.052,2.4,brass);cy(a*.68,1.67,b*.94,.17,.08,1.59,mat(c,cloth))}box(0,2.5,0,w,.16,d,c,cloth,.065)}
 if(k===37)for(let j=-1;j<=1;j++){box(j*.49,1.02,.09*Math.abs(j),.49,2,.08,brass).rotation.y=-j*.32;box(j*.49,1.02,.09*Math.abs(j)+.04,.43,1.89,.06,c,cloth).rotation.y=-j*.32;gem(j*.49,1,.09*Math.abs(j)+.09,.16,.41,iv)}
 if(k===38){base(.41);mirror(1.13);gem(0,1.82,-.15,.08,.11,c)}
 if(k===39){table(.85);mirror(1.52);for(let i of [-1,1]){box(.32*i,.7,0,.6,.23,.62,c);ball(.32*i,.67,.33,.04,.04,.04,brass);cy(.5*i,1,-.14,.06,.09,.2,c)}}
 if(isKit||tabletop(piece))dress(piece);let group=root;root=scene;return group
}
const jobs=['Rincón de lectura','Dormitorio botánico','Estudio de ilustración','Loft completo','Diseño libre'],needs=[[0,1,2],[5,3,2,1],[6,7,4,1,3],[5,6,7,4,0,1,3],[]],caps=[90,95,100,180,Infinity]
catalog.push(
 ['Trono',42,1,1],['Cofre',19,.94,.6],['Armadura',32,.7,.6],['Candelabro',14,.48,.48],
 ['Caldero',22,.83,.83],['Pociones',26,1.27,.52],['Oráculo',18,.62,.62],['Cristales',12,.66,.66],
 ['Hongo',9,.64,.64],['Rosal',14,.62,.62],['Fuente',34,1.24,1.24],['Farol',13,.43,.43],
 ['Telescopio',36,1.2,.85],['Globo',21,.78,.78],['Reloj',29,.7,.55],['Planetario',28,.8,.8],
 ['Acuario',37,1.36,.64],['Coral',16,.78,.62],['Caracola',11,.6,.58],['Perla',24,.72,.72],
 ['Piano',44,1.7,.8],['Arpa',33,.91,.58],['Atril',12,.58,.52],['Tambor',16,.68,.68],
 ['Horno',28,1,.92],['Pasteles',25,1.28,.78],['Tetera',13,.72,.72],['Frutero',14,.82,.75],
 ['Dosel',54,1.65,2.1],['Biombo',18,1.53,.47],['Espejo',20,.82,.51],['Tocador',32,1.3,.7])
tones.push('#7b468e','#29466c','#c99432','#508c90','#efbdb1')
paints.push('#65567f','#89b4c2','#ce97a0','#495266','#d1ae71')
woods.push('#625160','#d3b688','#6b888b')
const realms=[
 ['Castillo de las Rosas','#bc6481','#e8c5ae',6,2,['La coronación',8,11,9,10],['Baile de máscaras',28,7,29,11,17],['Alcoba real',36,39,38,37,19,8]],
 ['Bosque de las hadas','#527d4e','#915537',1,0,['Fiesta del té',34,16,17,33],['Jardín secreto',18,17,3,19,16],['El refugio',5,19,4,14,16,3]],
 ['Academia lunar','#56457e','#9585ad',4,3,['Alquimia',12,13,15,11],['Adivinación',14,7,4,22,13],['Mapa de estrellas',20,23,21,6,15,19]],
 ['Palacio de hielo','#69b6ce','#d6eced',5,5,['El deshielo',15,27,8,11],['Concierto polar',29,30,31,28,15],['Tesoro del norte',9,10,15,8,27,38]],
 ['Atlántida','#21878d','#88b6b0',5,5,['Criadero de peces',24,25,26,27],['La gruta',27,26,18,15,25],['Reina del arrecife',8,24,27,9,29,25]],
 ['Ciudad de cobre','#af6539','#ce9160',8,1,['El tiempo perdido',22,6,21,7],['Inventores',20,6,22,23,21],['Banquete aéreo',32,33,35,34,2,7]],
 ['Oasis de ámbar','#338481','#d69964',8,4,['Patio de agua',18,3,17,19],['Zoco nocturno',33,35,34,19,9],['Cámara del sultán',36,37,19,38,9,3]],
 ['Fortaleza volcánica','#a13f31','#685868',7,3,['La guardia',10,9,11,31],['Fuego antiguo',12,15,32,13,10],['Último concierto',28,30,29,31,11,8]]
]
for(let a of realms){
 for(let j=0;j<4;j++){
 let [name,...ids]=a[5+j]||['Diseño libre']
 jobs.push(name);needs.push(ids);caps.push(j===3?Infinity:ids.reduce((s,k)=>s+catalog[k][1],0)+[20,12,5][j])
 }}
realms[9]=['Casa del árbol','#668e42','#aa764a',1,0]
paints.push('#ffdb88','#80d9d6','#264760','#ae9877','#f1bedd','#b3a2e6','#ff9cc9','#ffe7e7','#ffe1a3','#96c6e2','#90baba','#88644a','#7c6894','#50615d','#415576','#abdfeb')
// Pinturas de las casas 18 a 23. Cada casa usa un par consecutivo.
paints.push('#ffd9e0','#c9eedd','#e3d6ff','#fff1c4','#f2e4c6','#dfa07c','#bfe3e0','#f6cfa9','#e7d3b1','#b9cfa6','#ffe6a6','#f3c26b')
// Pinturas de las casas 24 a 26, también de a pares.
paints.push('#f0e4c2','#c9d6a2','#bccca6','#f4e6b8','#b7cbe8','#f5f0e6')
const paintNames=['Cal','Salvia','Arcilla','Niebla','Lila','Glaciar','Rosa','Ceniza','Miel','Maíz','Menta','Petróleo','Latón','Malva','Lavanda','Chicle','Rubor','Durazno','Cielo','Laguna','Cuero','Violeta','Abeto','Órbita','Polar','Frutilla','Pistacho','Glicina','Vainilla','Avena','Ladrillo','Espuma','Coral','Arena','Helecho','Polen','Cera','Manteca','Musgo','Oliva','Trigo','Hortensia','Vellón']
const woodNames=['Roble','Nogal','Abedul','Ébano','Pino','Pizarra']
const storyHomes=[
 ['Casa del ratoncito Miguel','#e64b3b','#ffc24e',9,2],
 ['Bóveda del pato millonario','#21566a','#ffd379',11,1],
 ['Casa de Gaby','#a073d4','#ffb0cc',13,2],
 ['Villa rosa de la muñeca Lola','#ed3887','#ffc2d4',15,2],
 ['Casa de Tilo, el perrito azul','#4283bc','#ffe1a3',17,0],
 ['Dirigible de la pirata Brisa','#b34837','#dba16c',19,1],
 ['Mansión de la detective Vera','#42305c','#d1a76c',21,3],
 ['Estación del astronauta Cosmo','#a4c3da','#423c88',23,5],
 ['Heladería de la osa Frambuesa','#e2557f','#a5dfc5',25,2],
 ['Carrusel de la unicornio Alba','#7a8ce8','#ffb3cf',27,4],
 ['Granja de la vaca Margarita','#c2402f','#e6bf5c',29,0],
 ['Submarino del pulpo Tinta','#ee7b3a','#1c6f7a',31,5],
 ['Cueva del dinosaurio Roco','#4c9f78','#a79380',33,1],
 ['Panal de la abeja Melisa','#eda52e','#5a3a22',35,4],
 ['Mirador del bosque del tejón Nogal','#5f7f4a','#d9b25f',37,1],
 ['Casa de campo de la familia Zorzal','#d9a531','#c4643f',39,0],
 ['Taller de tejido de la oveja Lana','#5d7896','#b9a7d9',41,2]
]
realms.push(...storyHomes)
const world=i=>i<5?-1:Math.floor((i-5)/4),free=()=>caps[n]===Infinity
let shell,canopy,inside=false
const attic=scene.children.slice(scene.children.indexOf(walls[2])+1,roofIndex)
const fixtures=scene.children.slice(roofIndex+roof.length)
const glow=new T.MeshBasicMaterial({color:0xffdf87}),ice=new T.MeshStandardMaterial({color:'#98f6ff',emissive:'#3179ac',roughness:.17}),sea='#2d98ac'
function gem(x,y,z,w,h,c){let o=mesh(geos.gem??=new T.OctahedronGeometry(1),c,x,y,z);o.scale.set(w,h,w);return o}
function ring(x,y,z,a,b,c){return mesh(geos['r'+a+b]??=new T.TorusGeometry(a,b,8,36),c,x,y,z)}
function build(){
 castAgain()
 let id=world(n);if(shell)scene.remove(shell)
 root=shell=new T.Group;scene.add(shell);canopy=new T.Group;shell.add(canopy)
 attic.forEach(o=>o.visible=id<0);fixtures.forEach(o=>o.visible=id<0)
 document.body.style.background=id<0?'':'radial-gradient(ellipse at 45% 35%,#fff9ea,'+realms[id][2]+' 130%)'
 if(id<0){root=scene;return}
 let [,c,s]=realms[id],trim=id===3?iv:brass
 function tower(x,z,h,w){
 cy(x,h/2-.2,z,w,w*1.07,h+.35,mat(s,cloth))
 for(let y of [.1,h-.8,h-.1])cy(x,y,z,w*1.13,w*1.13,.14,trim)
 for(let y=1;y<h-.55;y+=1.32){box(x,y,z+w,.22,.51,.066,iron);box(x,y,z+w+.043,.135,.39,.04,glow)}
 if(id===3){gem(x,h+.55,z,w*1.39,1.48,ice);return}
 if(id===6){ball(x,h+.43,z,w*1.25,.83,w*1.25,c);cy(x,h+1,z,.01,w,.79,c)}
 else if(id===5){cy(x,h+.4,z,w*.72,w,.87,wal);ring(x,h+.45,z+w*.86,.31,.05,trim);box(x,h+.45,z+w*.87,.04,.46,.06,iv).rotation.z=.63}
 else{cy(x,h+.78,z,.025,w*1.45,1.81,c);cy(x,h+.15,z,w*1.18,w*1.29,.07,trim)}
 cy(x,h+1.79,z,.025,.025,.85,trim);box(x+.29,h+2,z,.58,.29,.046,c);ball(x,h+2.22,z,.066,.066,.066,trim)}
 for(let a of [-1,1]){
 if(id===1){
 cy(3.44*a,1.94,0,.47,.8,4.88,mat(wal,wood))
 for(let j=0;j<8;j++)ball(a*(3.26+Math.cos(j*4)*.65),4+j%3*.48,Math.sin(j*2)*1.9,1.02,.91,1.04,[c,'#749847','#386343'][j%3])
 for(let j=0;j<6;j++){let x=a*(3.3+j%2*.41);cy(x,.07,j*.36,.11,.16,.52,iv);ball(x,.35,j*.36,.34,.18,.34,'#b34439')}
 }else if(id===4){
 for(let j=0;j<4;j++){let x=a*(3.52+Math.sin(j)*.36);cy(x,1.32,j-1.7,.17,.27,3.26,iv);cy(x,3,j-1.7,.4,.25,.34,trim);gem(x,3.5,j-1.7,.31,.6,ice)}
 for(let j=0;j<12;j++)ball(a*(3.6+Math.cos(j)*.38),.37,j*.27-1,.14,.52+j%4*.13,.14,j%2?'#eb877b':c).rotation.z=Math.sin(j)*.44
 }else{
 tower(3.44*a,-1.62,4.44,.74)
 if(id!==2)tower(3.54*a,1.78,2.79,.54)
 else tower(3.48*a,.69,3.6,.52)
 }
 for(let j=0;j<6;j++)box(a*3.08,3.16,-2+j*.8,.24,.37,.52,s)
 for(let z of [-2.13,2.18]){cy(a*2.92,1.52,z,.085,.105,3.04,trim);cy(a*2.92,2.86,z,.2,.11,.31,trim)}

 }
 box(0,3,-2.33,6.2,.22,.28,s)
 for(let j=-5;j<=5;j++)box(j*.56,3.21,-2.32,.32,.33,.25,s)
 root=canopy
 if([0,2,7].includes(id)){tower(0,-2.92,id===2?5.1:3.72,1.04)}
 if(id===1){for(let i=-3;i<=3;i++)ball(i,3.52,-1.96,1,1,1,c)}
 if(id===4||id===6||id===5){ball(0,3.09,-1.92,2.65,1.97,1.61,c);cy(0,5.06,-1.92,0,.33,.91,trim);for(let j=-3;j<=3;j++)ball(j*.61,3.31,-.39,.17,.17,.17,trim)}
 if(id===3)for(let j=-4;j<=4;j++)gem(j*.67,3.1,-2.1,.54,2.46-Math.abs(j)*.35,ice)
 root=scene
}
// Taller de miniaturas. Los ambientes comparten la misma escena y sus propias coordenadas.
let kit=null,room=-1,focus=-1,tiny=-1,chosen=0,ink=0,area=0,keeps=[],grab=null,kitWorld=0
let cottage=new T.Scene,rooms=[],hall,ceiling,stands=[],models=[],detail,spots=[],kitYaw,kitPitch,kitZoom,kitLight
let plan=null,roomNames=['Sala de té','Taller','Dormitorio','Biblioteca']
const bits=['Libro','Cuaderno','Taza','Macetita','Poción','Vela','Lapicero','Portarretrato','Pastel','Paquete','Reloj','Tintero','Florero','Carta','Ovillo','Cristal','Notebook','Velador','Frutero','Tetera']
const dies=['#a94736','#265849','#374674','#cf913c','#a36a86','#643986','#70aeae','#f1dfbf']
const trays={2:[3,2,.33,.5,.31],4:[6,4,.154,.114,0],6:[5,2,.318,.97,.34],39:[4,1,.29,.894,0],40:[6,3,.299,.19,0],41:[5,2,.28,.814,.34],42:[4,1,.305,.512,0],43:[7,1,.275,1.335,0]}
const kitGroups=[['Taller',6,4,40,41,7,2,42,39],['Casa',44,0,1,3,5,36,37,38,17,19,22],['Cocina',32,33,34,35,11,18],['Fantasía',8,9,10,12,13,14,15,16,20,21,23,24,25,26,27],['Música',28,29,30,31],['Alfombras',45,46,47],['Estilo']]
catalog.push(['Estante',0,1.94,.48],['Mesa larga',0,1.44,.8],['Banco',0,1.32,.56],['Repisa de ventana',0,2.1,.4])
const styles=[
 ['Rosas','Diván real','Corona de rubíes',8,10,36],
 ['Hadas','Puf honguito','Flor mágica',16,17,19],
 ['Luna','Sillón lunar','Planetario',12,14,20],
 ['Hielo','Trono de hielo','Copo de cristal',15,29,27],
 ['Mar','Butaca caracol','Perla gigante',24,25,26],
 ['Cobre','Banco a vapor','Autómata',21,22,23],
 ['Oasis','Diván de seda','Ánfora',18,35,19],
 ['Dragón','Trono de lava','Huevo de dragón',9,11,12],
 ['Lino','Banco de lino','Canasta de lana',3,34,38],
 ['Árbol','Hamaca de soga','Casita de pájaros',3,17,20],
 ['Migas','Sillón a ruedas','Torre de quesos',34,32,35],
 ['Fortuna','Butaca imperial','Caja fuerte',9,22,39],
 ['Gatitos','Puf de nube','Flor de felpa',16,17,37],
 ['Moda','Diván pasarela','Maniquí de gala',38,39,36],
 ['Patio','Banco playero','Molinete',7,3,42],
 ['Brisa','Sofá timón','Barril del tesoro',20,23,9],
 ['Pistas','Sillón de lectura','Lupa de pie',22,4,13],
 ['Cosmos','Silla cápsula','Cohete lunar',21,20,23]
]
catalog.push(['Placar',32,1.86,.78],['Alfombra tejida',8,2.62,1.84],['Alfombra redonda',8,2,2],['Pasillo',6,1.08,2.9])
for(const [,seat,decor] of styles)catalog.push([seat,20,1.52,1.04],[decor,10,.84,.84])
const specials=['Ratón y queso','Horno de pan','Monedas de oro','Patito de oro','Rascador','Camita con gato','Vestidos','Espejo de luces','Casita con perrito','Baúl de pelotas','Tesoro pirata','Catalejo','Tablero de pistas','Bola de cristal','Robot','Sistema solar']
for(const name of specials)catalog.push([name,12,1.02,1.04])
bits.push('Miel','Siesta','Copito')
// Casas 18 en adelante: cuatro piezas propias por casa, siempre al final del catálogo.
// Los identificadores 0 a 99 ya están guardados en las partidas y no se mueven.
const homeBase=100,homeSets=[
 ['Helados','Sillón cucurucho','Copa helada','Carrito de helados','Máquina de sabores',33,35,34],
 ['Calesita','Carroza de gala','Caballito mecedor','Unicornio de calesita','Organillo',38,30,37],
 ['Granja','Sillón de fardos','Lechera','Gallinero','Tractorcito',35,17,32],
 ['Submarino','Sofá batiscafo','Escafandra','Timón y brújula','Cofre de burbujas',24,21,20],
 ['Dinos','Sillón de roca','Huevo moteado','Esqueleto del museo','Volcán de juguete',15,16,19],
 ['Panal','Sillón celdilla','Tarro de miel','Extractor de miel','Flor gigante',17,34,3],
 ['Bosque','Banco de troncos','Radio a pilas','Catalejo de mirador','Mapa del bosque',3,22,4],
 ['Zorzal','Hamaca de porche','Canasta de picnic','Veleta del jardín','Bebedero de pájaros',33,17,7],
 ['Lana','Sofá de vellón','Canasto de ovillos','Telar','Rueca',34,3,38]
]
// Piezas para todas las casas. Ocupan los identificadores 136 a 140, después de las piezas de
// las casas 18 a 26. Si se agregan más casas, sus piezas siguen después (ver ownBase).
const giftBase=136,gifts=[['Sofá corazón',30,1.5,.95],['Pileta inflable',24,1.5,1.5],['Caja sorpresa',14,.6,.6],['Xilófono',18,1.2,.7],['Cucheta',48,1.55,2.16]]
const xylo=giftBase+3,isGift=k=>k>=giftBase&&k<giftBase+gifts.length
const ownBase=i=>i<27?homeBase+4*(i-18):giftBase+gifts.length+4*(i-27)
for(const [label,seat,decor,first,second,...shared] of homeSets){
 if(catalog.length===giftBase)catalog.push(...gifts)
 styles.push([label,seat,decor,...shared])
 catalog.push([seat,20,1.52,1.04],[decor,10,.84,.84],[first,12,1.02,1.04],[second,12,1.02,1.04])
}
if(catalog.length===giftBase)catalog.push(...gifts)
kitGroups[1].splice(1,0,giftBase,giftBase+4);kitGroups[3].splice(1,0,giftBase+2,giftBase+1);kitGroups[4].splice(2,0,xylo)
const theme=()=>kit?(kitWorld<0?8:kitWorld):(world(n)<0?8:world(n))
function styleIds(){
 const i=theme()
 if(i>=18){const base=ownBase(i);return [base+2,base+3,base,base+1,...styles[i].slice(3)]}
 const extra=i<10?[]:[84+2*(i-10),85+2*(i-10)]
 return [...extra,48+i*2,49+i*2,...(i===12?[6,40]:[]),...styles[i].slice(3)]
}
function detailOrder(order=[]){return [...new Set([...(theme()===12?[20,21,22]:[]),...order,...bits.keys()])]}
const rug=p=>p[0]>=45&&p[0]<=47
function textile(k,w,d,c){
 if(k===46){
  cy(0,-.017,0,1,1,.021,mat(c,cloth))
  for(let a of [.19,.25,.8,.92])ring(0,-.006,0,a,.011,iv).rotation.x=Math.PI/2
  for(let j=0;j<12;j++){let a=j*Math.PI/6;ball(.52*Math.sin(a),-.005,.52*Math.cos(a),.105,.005,.228,iv,cloth).rotation.y=a}
 }else{
  box(0,-.017,0,w,.021,d,c,cloth)
  for(let s of [-1,1]){
   for(let a of [.07,.15])box(s*(w/2-a),-.005,0,.028,.004,d,iv)
   for(let j=0;j<15;j++)box(w*(j-7)/16,-.016,s*d/2,.034,.018,.135,iv,cloth)
   box(0,-.005,s*(d/2-.13),w,.004,.045,iv)
  }
  for(let j=-1;j<=1;j++){let a=k===45?.34:.29
   for(let l of [1,.61])box(k===45?j*.65:0,-.005-l*.002,k===45?0:j*.76,a*l,.004,a*l,l===1?iv:'#edbe75',cloth).rotation.y=.785}
 }
}
const outfits=['Vestido','Camisa','Buzo','Pantalón','Suéteres','Toallas','Botitas','Zapatillas']
function garment(k,c){
 if(k<4){
  ring(0,.46,0,.052,.01,brass)
  for(let s of [-1,1])box(.085*s,.37,0,.205,.022,.031,oak).rotation.z=-s*.43
  if(k===3){for(let s of [-1,1])box(s*.081,-.081,0,.15,.82,.11,c,cloth);box(0,.29,0,.32,.073,.13,wal);return}
  box(0,.085,0,.28,.5,.13,c,cloth,.035)
  for(let s of [-1,1]){
   box(s*.154,k===2?.103:.218,0,.103,k===2?.43:.18,.135,c,cloth).rotation.z=s*.22
   box(s*.048,.30,.076,.096,.07,.025,iv).rotation.z=s*.42
  }
  if(!k){cy(0,-.256,0,.14,.218,.44,mat(c,cloth)).scale.z=.61;box(0,-.04,.073,.28,.049,.025,brass)}
  else for(let j=0;j<3;j++)ball(0,.21-j*.12,.076,.015,.015,.014,iv)
 }else if(k<6){
  for(let j=0;j<3;j++)box(0,.054+j*.098,0,.49-j*.025,.101,.46,j===1?iv:c,cloth,k===4?.044:.016)
  if(k===5)box(0,.15,0,.08,.311,.47,brass)
 }else for(let s of [-1,1]){
  box(s*.119,.049,0,.19,.09,.436,iv,null,.043)
  box(s*.119,.114,0,.184,.134,.426,c,cloth,.057)
  if(k===6)cy(s*.119,.214,-.093,.095,.089,.245,c)
  else for(let j=0;j<3;j++)box(s*.119,.182,j*.048,.15,.014,.024,iv)
 }
}
function closet(p,c){
 for(let s of [-1,1])box(.88*s,1.14,0,.09,2.28,.72,wal,wood)
 box(0,1.14,-.326,1.72,2.24,.049,oak,wood)
 for(let y of [.081,.477,.882,2.238])box(0,y,0,1.86,.093,.76,y>2?c:wal,wood)
 for(let x of [-.28,.28])box(x,.48,0,.047,.79,.68,oak,wood)
 cy(0,1.988,0,.025,.025,1.7,brass).rotation.z=Math.PI/2
 for(let [i,it] of (p[5]||[]).entries())if(it){
  const parent=root;root=groupAt(parent,i<4?(i-1.5)*.412:((i-4)%3-1)*.556,i<4?1.53:i<7?.529:.134,0)
  garment(it[0],dies[it[1]]);root=parent
 }
 for(let s of [-1,1]){
  const x=s*(p[6]===false?.437:.805),w=p[6]===false?.866:.137
  box(x,1.151,.378,w,2.11,.065,c,wood)
  if(w>.2)for(let y of [.51,1.53])box(x,y,.414,.688,y<1?.597:1.14,.045,c,wood)
  ball(x-s*(w/2-.074),1.06,.469,.042,.041,.042,brass)
 }
}
// Los gatitos usan la misma escala en las repisas y en sus muebles.
function kitten(i,c){
 const fur=['#e29350','#60718a','#fff3de'][i],pink='#ff9da5'
 ball(0,.086,-.018,.08,.089,.068,fur,cloth)
 ball(0,.075,.028,.055,.06,.031,iv)
 ring(0,.13,0,.063,.011,c).rotation.x=1.571
 ball(0,.122,.066,.016,.017,.015,brass)
 ball(0,.194,0,.104,.086,.083,fur,cloth)
 for(const s of [-1,1]){
  cy(.067*s,.26,-.003,.002,.046,.112,fur).rotation.z=-s*.24
  cy(.067*s,.258,.021,.001,.027,.07,pink).rotation.z=-s*.24
  ball(.043*s,.024,.043,.036,.024,.043,iv)
  if(i===1)box(.043*s,.195,.078,.041,.009,.008,iron).rotation.z=-s*.16
  else{ball(.042*s,.198,.078,.013,.019,.009,iron);ball(.042*s-.003,.204,.086,.004,.005,.003,iv)}
  for(const a of [-1,1])box(.079*s,.165+a*.008,.074,.068,.003,.003,wal,null,0).rotation.z=s*a*.19
 }
 ball(0,.171,.085,.011,.008,.008,pink)
 for(const j of [-1,0,1])ball(j*.023,.252,.051,.007,.023,.012,i===2?'#dc994e':wal).rotation.x=-.66
 ball(.084,.08,-.059,.025,.087,.023,fur).rotation.z=-.41
 ball(.111,.148,-.059,.023,.029,.024,iv)
}
function petAt(i,x,y,z,size,c){
 const old=root;root=groupAt(old,x,y,z);root.scale.setScalar(size);kitten(i,c);root=old
}
function storyProp(k,v){
 const i= Math.floor(k/2)+10,c=v?tones[v]:realms[i][1]
 const gold='#ffc540',rose='#f999bb'
 if(k===0){
  cy(0,.29,0,.439,.45,.58,gold)
  for(let j=0;j<10;j++)ball(.425*Math.sin(j*1.257),.148+(j%2)*.27,.425*Math.cos(j*1.257),.071,.068,.071,'#ae5909')
  ball(0,.712,0,.235,.214,.189,wal)
  for(let s of [-1,1]){ball(.196*s,.883,0,.137,.139,.084,wal);ball(.196*s,.883,.053,.089,.091,.046,rose);ball(.084*s,.738,.181,.025,.033,.023,iron)}
  ball(0,.659,.209,.061,.054,.065,c)
 }
 if(k===1){
  box(0,.395,0,.832,.78,.741,oak,wood)
  box(0,.379,.382,.659,.455,.06,iron)
  for(let j=-1;j<=1;j++)ball(j*.187,.293,.412,.091,.16,.029,gold)
  box(0,.804,0,.927,.094,.798,c)
  cy(0,1.067,-.145,.303,.332,.472,c)
  cy(0,1.33,-.145,.394,.394,.067,iron)
 }
 if(k===2){
  box(0,.379,0,.879,.73,.671,c,wood)
  for(let x of [-.279,0,.279]){box(x,.442,.35,.242,.464,.044,wal);ball(x,.465,.396,.039,.039,.039,brass)}
  for(let j=-1;j<=1;j++)for(let n=0;n<4+j*2;n++)cy(j*.26,.785+n*.064,0,.123,.123,.06,n%2?gold:brass)
 }
 if(k===3){
  cy(0,.234,0,.428,.322,.453,c)
  ball(0,.51,0,.277,.232,.262,gold)
  ball(0,.803,.127,.235,.227,.202,gold)
  for(let s of [-1,1]){ball(.083*s,.853,.318,.023,.032,.02,iron);ball(.236*s,.509,0,.111,.103,.239,'#ff9b28')}
  ball(0,.757,.354,.151,.048,.101,'#f48128')
 }
 if(k===4){
  box(0,.069,0,.954,.134,.753,c,cloth,.06)
  for(let s of [-1,1]){
   const h=s<0?.62:1.14
   cy(.225*s,h/2,0,.068,.073,h,oak)
   for(let j=0;j<11;j++)cy(.225*s,.15+j*(h-.16)/11,0,.076,.076,.021,iv)
   box(.225*s,h,0,.484,.093,.58,s<0?rose:c,cloth,.042)
   petAt(s<0?1:0,.225*s,h+.047,0,1.81,c)
  }
 }
 if(k===5){
  cy(0,.101,0,.437,.402,.20,mat(c,cloth))
  ring(0,.195,0,.361,.093,mat(rose,cloth)).rotation.x=1.571
  petAt(2,0,.192,0,2.41,c)
 }
 if(k===6){
  for(let s of [-1,1])cy(s*.415,.723,0,.026,.039,1.446,brass)
  box(0,.058,0,.96,.11,.438,iv,wood)
  box(0,1.433,0,.917,.046,.04,brass)
  for(let j=-1;j<=1;j++){const old=root;root=groupAt(old,j*.264,.912,0);root.rotation.y=.92;root.scale.setScalar(.97);garment(0,[rose,c,'#a58bdc'][j+1]);root=old}
 }
 if(k===7){
  box(0,.359,0,.922,.693,.438,c,wood);box(0,.71,0,.96,.086,.52,iv)
  ball(0,1.179,-.158,.4,.47,.045,'#a9dfe9')
  for(let j=0;j<14;j++)ball(.39*Math.sin(j*.449),1.179+.463*Math.cos(j*.449),-.103,.047,.047,.046,glow)
  for(let s of [-1,1]){box(0,.351+s*.152,.228,.804,.259,.048,rose);ball(0,.351+s*.152,.269,.039,.036,.033,brass)}
 }
 if(k===8){
  box(0,.399,0,.783,.781,.706,c,wood)
  box(0,.194,.363,.359,.38,.038,iron)
  cy(0,.378,.363,.181,.181,.042,iron).rotation.x=1.571
  for(let s of [-1,1])box(.217*s,.888,0,.529,.09,.87,'#f89a46',wood).rotation.z=-.52*s
  ball(0,.121,.394,.149,.142,.123,oak);for(const s of [-1,1]){ball(.135*s,.146,.435,.056,.103,.05,wal);ball(.057*s,.148,.501,.016,.021,.015,iron)}
  ball(0,.096,.512,.038,.028,.026,iron)
 }
 if(k===9){
  box(0,.184,0,.836,.368,.598,c,wood)
  for(let j=-1;j<=1;j++){ball(j*.239,.425,0,.153,.172,.156,[rose,gold,sea][j+1]);box(j*.239,.183,.314,.201,.211,.028,iv)}
  for(let s of [-1,1])ball(.237*s,.134,.341,.062,.066,.032,wal)
 }
 if(k===10){
  box(0,.256,0,.897,.502,.56,wal,wood);box(0,.678,-.271,.899,.381,.087,c,wood).rotation.x=-.26
  for(let j=-2;j<=2;j++)for(let t of [-1,1])cy(.163*j,.522+.089*Math.cos(j),t*.122,.093,.093,.116,gold)
  box(0,.374,.293,.137,.182,.047,brass)
 }
 if(k===11){
  cy(0,.511,0,.033,.07,1.014,oak)
  for(let j=0;j<3;j++){const a=j*2.094;box(.19*Math.sin(a),.497,.19*Math.cos(a),.053,1.068,.056,wal).rotation.set(-.365,a,0,'YXZ')}
  cy(0,1.031,0,.141,.082,.93,brass).rotation.x=1.29
  cy(0,1.16,.451,.137,.137,.04,c).rotation.x=1.29
 }
 if(k===12){
  box(0,.901,0,.917,.785,.068,wal,wood);box(0,.901,.04,.851,.711,.03,oak)
  for(let s of [-1,1])box(.29*s,.274,0,.072,.548,.074,wal)
  for(let j=-1;j<=1;j++){box(.238*j,.892+.098*Math.cos(j*3),.077,.211,.297,.036,iv).rotation.z=j*.16;ball(.238*j,.997+.098*Math.cos(j*3),.111,.031,.031,.029,c)}
  for(let s of [-1,1])box(.119*s,.875,.114,.029,.324,.011,'#b32e35').rotation.z=.822*s
 }
 if(k===13){
  box(0,.138,0,.733,.271,.731,wal,wood)
  ball(0,.59,0,.361,.361,.361,c);ring(0,.59,0,.369,.027,gold);ring(0,.59,0,.391,.021,iv).rotation.x=.744
  ball(.149,.76,.275,.058,.058,.058,glow)
 }
 if(k===14){
  for(let s of [-1,1]){box(.146*s,.168,0,.234,.321,.33,iron);cy(.349*s,.509,0,.081,.092,.397,c)}
  box(0,.499,0,.556,.481,.369,c);box(0,.963,0,.669,.427,.448,iv,null,.089)
  box(0,.977,.21,.537,.272,.061,iron)
  for(let s of [-1,1])ball(.119*s,.986,.251,.051,.073,.02,'#6efaff')
  cy(0,1.269,0,.017,.017,.204,iron);ball(0,1.379,0,.066,.066,.066,glow)
 }
 if(k===15){
  cy(0,.078,0,.341,.37,.156,c);cy(0,.588,0,.031,.034,1.081,brass)
  ball(0,1.07,0,.268,.268,.268,glow)
  for(let j=0;j<3;j++){ring(0,1.07,0,.31+j*.066,.015,brass).rotation.x=1.02+j*.21;ball((j%2?1:-1)*(.31+j*.066),1.07,0,.081,.079,.082,[c,rose,sea][j])}
 }
}
function themedPiece(i,seat,c){
 const rim=[iv,brass,'#fc93bb',iv,iv,brass,oak,sea][i-10]
 if(seat){
  if(i===10){
   for(const x of [-.48,.48])for(const z of [-.34,.34])cy(x,.266,z,.218,.218,.12,iron).rotation.x=1.571
   box(0,.479,0,1.44,.39,.84,c,wood,.15)
   box(0,.69,-.28,1.24,.38,.27,'#ffc94d',cloth,.12)
   for(const x of [-.51,.51])ball(x,.457,.43,.103,.103,.034,glow)
   return
  }
  if(i===12){
   for(let j=-2;j<=2;j++)ball(j*.218,.63,-.258,.257,.53-.082*Math.abs(j),.194,j%2?rim:iv,cloth)
   ball(0,.287,0,.705,.286,.512,c,cloth);return
  }
  if(i===17){
   cy(0,.213,0,.09,.409,.426,iron)
   ball(0,.682,-.134,.615,.613,.382,c);ball(0,.735,.054,.506,.472,.267,iron)
   ball(0,.511,.192,.485,.112,.32,rim);return
  }
  for(const x of [-.55,.55])for(const z of [-.33,.33])cy(x,.206,z,.045,.07,.412,rim)
  box(0,.463,0,1.38,.23,.835,c,cloth,.105)
  for(let j=-3;j<=3;j++){
   const h=i===11?.98-.115*Math.abs(j):i===16?.741+.11*Math.cos(j*2):i===13?.38+j*.098:.57
   box(j*.182,.553+h/2,-.351,.18,h,.153,i===14&&j%2?iv:c,cloth,.067)
   if([11,16].includes(i))ball(j*.182,.543+h,-.348,.073,.077,.072,brass)
  }
  for(const s of [-1,1])cy(.61*s,.658,0,.094,.094,.82,rim).rotation.x=1.571
  if(i===15){ring(0,.85,-.21,.194,.036,iv);for(let j=0;j<4;j++)box(0,.85,-.21,.047,.553,.041,brass).rotation.z=j*.785}
  if(i===13)ball(.362,.785,-.072,.21,.21,.114,iv,cloth)
  return
 }
 cy(0,.055,0,.337,.37,.11,rim)
 if(i===10){for(let j=0;j<3;j++){cy(0,.19+j*.174,0,.316,.316,.173,'#ffbc32');for(let t=-2;t<=2;t++)ball(.316*Math.sin(t*.69+j*.35),.19+j*.174,.316*Math.cos(t*.69+j*.35),.057,.052,.056,'#c8811a')}ball(0,.752,0,.094,.094,.094,c)}
 if(i===11){box(0,.469,0,.72,.72,.61,c,wood);box(0,.463,.316,.61,.61,.05,iron);ring(0,.47,.366,.196,.037,brass);for(let j=0;j<3;j++)box(0,.47,.368,.042,.50,.042,brass).rotation.z=j*1.047}
 if(i===12){cy(0,.482,0,.066,.063,.91,oak);for(let j=0;j<5;j++)ball(.174*Math.sin(j*1.26),.91+.174*Math.cos(j*1.26),0,.156,.156,.136,c);ball(0,.925,.109,.157,.157,.119,'#ffd567')}
 if(i===13){cy(0,.5,0,.026,.047,.9,brass);ball(0,1.21,0,.206,.39,.124,c,cloth);cy(0,1.003,0,.143,.361,.392,mat(c,cloth));box(0,1.231,0,.326,.061,.276,brass);ball(0,1.64,0,.071,.071,.071,brass)}
 if(i===14){cy(0,.611,0,.034,.034,1.22,oak);for(let j=0;j<4;j++)box(.161*Math.sin(j*1.571),.981+.161*Math.cos(j*1.571),.051,.159,.335,.036,j%2?c:'#ffa943').rotation.z=-j*1.571+.24;ball(0,.981,.117,.072,.072,.062,iv)}
 if(i===15){cy(0,.39,0,.36,.36,.58,wal);for(let y of [.19,.59])cy(0,y,0,.375,.375,.07,brass);ball(0,.662,0,.355,.224,.352,c);box(0,.601,.36,.138,.18,.036,brass)}
 if(i===16){cy(0,.454,0,.043,.063,.86,wal);ring(0,1.118,0,.334,.052,brass);cy(0,1.118,0,.31,.31,.036,c).rotation.x=1.571;box(-.098,1.23,.024,.059,.234,.014,iv).rotation.z=-.64}
 if(i===17){cy(0,.638,0,.207,.201,.88,iv);cy(0,1.282,0,0,.213,.42,c);ball(0,.856,.181,.126,.126,.068,sea);for(let s of [-1,1])gem(s*.243,.363,0,.136,.31,c)}
}
function exclusive(k,v){
 const i=Math.floor((k-48)/2),a=v?tones[v]:realms[i]?.[1]||'#729080',b=[brass,iv,brass,ice,iv,brass,brass,iron,oak,wal][i]
 if(i>=10)return themedPiece(i,k%2===0,a)
 if(k%2===0){
  if(i===1){cy(0,.21,0,.24,.36,.42,iv);ball(0,.46,0,.626,.232,.5,a);for(let j=0;j<9;j++)ball(.45*Math.sin(j*.698),.604,.32*Math.cos(j*.698),.069,.024,.064,iv);return}
  if(i===9){
   for(let s of [-1,1]){
    cy(s*.69,1.04,0,.05,.066,2.08,wal)
    box(.69*s,.06,0,.108,.12,.98,wal,wood)
    for(let t of [-1,1])cy(.53*s,1.27,t*.146,.018,.018,1.56,iv).rotation.x=-.19*t
   }
   box(0,2.05,0,1.5,.095,.12,oak,wood)
  }else for(let s of [-1,1])for(let t of [-1,1])cy(.529*s,.235,t*.33,.052,.089,.47,b)
  box(0,.441,0,1.32,.116,.892,b,wood);box(0,.588,0,1.286,.213,.85,a,cloth,.096)
  if(i===5){for(let j=0;j<6;j++)ring(-.52+j*.208,.427,.46,.086,.022,brass);return}
  if([3,4,7].includes(i))for(let j=-3;j<=3;j++){
   const h=1.05-Math.abs(j)*.137
   if(i===4)ball(j*.171,.934,-.375,.172,h*.73,.118,j%2?a:'#ffa597').rotation.z=-j*.118
   else gem(j*.19,1,-.37,.174,h,j%2?b:a)
  }
  else if(i===2){ring(0,1.05,-.39,.604,.104,brass);ball(.165,1.19,-.366,.434,.434,.12,a)}
  else{
   box(0,.883,-.343,1.24,.61,.194,a,cloth,.089)
   for(let s of [-1,1]){
    cy(.56*s,.783,0,.119,.119,.79,b).rotation.x=Math.PI/2
    box(.345*s,.883,-.107,.366,.405,.172,i===6?'#ffab53':iv,cloth,.074).rotation.z=-s*.26
   }
   if(i===0)for(let j=-2;j<=2;j++)ball(j*.19,1.212,-.344,.1,.097,.09,j%2?brass:a)
  }
  return
 }
 cy(0,.063,0,.36,.39,.126,b)
 if(i===0){cy(0,.26,0,.332,.27,.293,brass);for(let j=0;j<8;j++)gem(.31*Math.sin(j*.785),.414,.31*Math.cos(j*.785),.084,.187,a)}
 if(i===1){cy(0,.49,0,.03,.061,.81,a);for(let j=0;j<7;j++)ball(.19*Math.sin(j*.898),.881+.19*Math.cos(j*.898),0,.089,.204,.08,'#ee98ab').rotation.z=-j*.898;ball(0,.88,.052,.132,.132,.122,glow)}
 if(i===2){ball(0,.57,0,.23,.23,.23,a);for(let j=-1;j<=1;j++)ring(0,.57,0,.398,.019,b).rotation.x=j*.85;ball(.39,.57,0,.052,.052,.052,glow)}
 if(i===3)for(let j=0;j<8;j++)gem(.201*Math.sin(j*.785),.547+.201*Math.cos(j*.785),0,.093,.224,ice).rotation.z=-j*.785
 if(i===4){for(let s of [-1,1])ball(0,.33,-.04,.4,.092,.38,a).rotation.x=s*.78;ball(0,.409,.113,.207,.207,.207,iv)}
 if(i===5){box(0,.435,0,.504,.562,.398,a);box(0,.909,0,.453,.34,.365,b);for(let s of [-1,1]){ball(.109*s,.934,.188,.05,.055,.04,glow);cy(s*.317,.491,0,.054,.063,.4,b)}ring(0,.431,.212,.123,.036,b)}
 if(i===6){ball(0,.483,0,.314,.427,.31,a);cy(0,.85,0,.18,.102,.344,brass);for(let s of [-1,1])ring(s*.212,.72,0,.147,.029,brass)}
 if(i===7){ball(0,.508,0,.321,.441,.314,iron);for(let j=0;j<5;j++)gem((j-2)*.081,.443+(j%2)*.127,.304,.044,.09,a)}
 if(i===8){cy(0,.276,0,.384,.286,.318,oak);ring(0,.43,0,.375,.032,wal).rotation.x=Math.PI/2;for(let j=0;j<5;j++)ball(.206*Math.cos(j*1.26),.456,.206*Math.sin(j*1.26),.13,.136,.129,j%2?iv:a,cloth)}
 if(i===9){cy(0,.618,0,.054,.093,1.19,wal);box(0,1.23,0,.55,.59,.455,oak,wood);for(let s of [-1,1])box(.19*s,1.59,0,.477,.068,.582,a).rotation.z=-s*.476;cy(0,1.29,.232,.108,.108,.028,iron).rotation.x=Math.PI/2;box(0,1.104,.31,.065,.065,.25,wal)}
}
const ornaments=[['Ventana',2.12,2.06],['Ojo de buey',1.82,1.82],['Paisaje',.96,1.1],['Espejo',.82,1.12],['Reloj',.77,.77],['Enredadera',.6,1.1],['Banderines',1.62,.48],['Aplique',.48,.72]]
function ornament([k,,, ,v,curtain],pane=glass){
 const c=dies[v],frame=v===7?oak:c
 if(k===0){
  box(0,0,0,2,1.89,.046,pane)
  for(let t of [-1,0,1]){
   box(.98*t,0,.039,.074,1.94,.083,frame,wood)
   box(0,.938*t,.043,2.032,.07,.083,frame,wood)
  }
  box(0,-.98,.094,2.12,.087,.21,oak,wood)
 }
 if(k===1){
  cy(0,0,0,.844,.844,.042,pane).rotation.x=Math.PI/2
  ring(0,0,.032,.844,.065,frame)
  for(let j=0;j<4;j++)box(0,0,.042,.03,1.7,.038,brass).rotation.z=j*.7854
 }
 if(k<2&&curtain){
  const w=k?.88:1.015
  box(0,w-.028,.142,2*w,.04,.04,brass)
  for(let s of [-1,1])for(let j=0;j<6;j++)cy(s*(w-.044-j*(curtain===2?(w-.07)/5:.067)),0,.166+j%2*.037,curtain===2?.112:.044,curtain===2?.117:.05,w*1.91,mat(c,cloth))
 }
 if(k===2){
  box(0,0,0,.96,1.1,.069,wal,wood);box(0,0,.043,.866,1,.031,iv)
  box(0,0,.063,.736,.84,.016,'#c2d8d7')
  ball(.122,.189,.084,.145,.145,.022,'#ffba58')
  for(let s of [-1,1])box(.114*s,-.17,.083+s*.012,.43,.424,.025,s<0?'#528774':c).rotation.z=s*.785
 }
 if(k===3){ball(0,0,0,.409,.56,.052,brass);ball(0,0,.028,.359,.504,.054,'#a9ced5');box(-.09,.142,.086,.043,.36,.013,iv).rotation.z=-.61}
 if(k===4){cy(0,0,0,.369,.369,.1,iv).rotation.x=Math.PI/2;ring(0,0,.055,.35,.032,frame);for(let j=0;j<12;j++)ball(.294*Math.sin(j*.524),.294*Math.cos(j*.524),.054,.018,.018,.019,brass);for(let s of [-1,1])box(.084*s,.069,.075,.032,.24,.022,iron).rotation.z=-s*.88}
 if(k===5){cy(0,.395,.09,.227,.167,.234,c);for(let j=0;j<11;j++)ball((j%2?1:-1)*.107,.307-.073*j,.184,.086,.149,.045,j%3?'#52805a':'#98ba58').rotation.z=j%2?.55:-.55}
 if(k===6)for(let j=-3;j<=3;j++){let y=.051+Math.abs(j)*.047;box(.22*j,y,0,.24,.024,.024,wal).rotation.z=Math.sign(j)*.2;cy(.22*j,y-.123,.028,.112,0,.249,dies[(v+j+8)%8]).scale.z=.19}
 if(k===7){box(0,0,0,.13,.67,.08,brass);ball(0,-.11,.169,.114,.133,.111,glow);cy(0,.094,.152,.134,.233,.279,mat(c,cloth))}
}
let missionWall,side=0,mount=-1
const space=()=>kit?current():state
function wallSpec(i){
 const r=kit&&plan?.rooms[i]
 if(!r)return {w:6.32,d:4.92,h:kit?3.2:3,doors:kit?{[i%2?-1:1]:(i%2?-1:1)*(i>1?-1.52:1.53)}:{}}
 const doors={}
 for(let s of [-1,1]){
  if(plan.rooms.some(q=>q!==r&&Math.abs(q.x-r.x-s*(q.w+r.w)/2)<.02&&q.y<r.y+r.h&&q.y+q.h>r.y))doors[s]=0
  else if(Math.sign(plan.stairs)===s)doors[s]=s*(r.level%2?-1:1)*(r.d/2-.86)
 }
 return {...r,h:r.h-.21,doors}
}
function attachWall(g,data,i){
 const r=wallSpec(i),layer=groupAt(g),old=root
 if(!data.mounts){
  const x=kit?(plan?sillX(r,i):(i%2?1:-1)*(i>1?1.35:-1.35)):-1.3
  const round=['stars','reef','mill','airship','orbit','cloud','sub','den','hive'].includes(plan?.kind)&&kit
  data.mounts=r.style==='deck'?[]:(r.w>=7?[x,-x]:[x]).map(a=>[round?1:0,0,a,1.8,7,!kit&&world(n)<0?1:0])
  if(kit&&!plan)for(let j=-1;j<=1;j++)data.mounts.push([2,0,-x+j*1.01,2.13,(j+i+8)%8])
  if(!kit&&world(n)<0)data.mounts.push([2,0,.88,1.95,0],[2,0,2,1.95,1])
 }
 data.mounts.forEach((p,j)=>{
  const [,s,x,y]=p
  root=groupAt(layer,s?s*(r.w/2-.188):x,y,s?s*x:-r.d/2+.193)
  root.rotation.y=-s*Math.PI/2;root.userData.mount=j
  ornament(p,kit?(kit.night?nightGlass:dayPanes[plan?.kind]||glass):glass)
 })
 root=old;return layer
}
function wallHit(e){
 if(kit&&(room<0||tiny>=0))return false
 point(e)
 let obj=ray.intersectObjects(kit?rooms[room].children:[missionWall,...objs],true).find(t=>t.object.material!==sm)?.object
 while(obj){
  if(obj.userData.mount!=null){const j=obj.userData.mount;wallPanel(space().mounts[j][1],j);return true}
  obj=obj.parent
 }
 return false
}
function change(fn){
 kit?keep():remember()
 fn();kit?rebuild():refresh()
}
function wallSize(){
 const r=wallSpec(room)
 return {w:(side?r.d:r.w)-.46,h:r.h-.08,door:r.doors[side]}
}
function fits(p,id){
 const [k,,x,y]=p,[,a,b]=ornaments[k],{w,h,door}=wallSize()
 return Math.abs(x)+a/2<=w/2&&y+b/2<=h&&y-b/2>=.21&&
 !(door!=null&&Math.abs(x-door)<.74+a/2&&y-b/2<2.44)&&
 !space().mounts.some(([t,s,u,v],j)=>id!==j&&s===side&&Math.abs(x-u)<(a+ornaments[t][1])/2&&Math.abs(y-v)<(b+ornaments[t][2])/2)
}
function hang(k){
 const {w,h}=wallSize()
 for(let y=h-ornaments[k][2]/2-.04;y>.2;y-=.093)for(let j=0;j<w*11;j++){
  let p=[k,side,(j%2?1:-1)*Math.ceil(j/2)*.095,y,k<2?7:1,0]
  if(fits(p,-1)){change(()=>mount=space().mounts.push(p)-1);return wallPanel(side,mount)}
 }
 $('wallHint').textContent='No entra. Probá en otra pared o mové un adorno.'
}
function wallEdit(t){
 change(()=>{
  const p=space().mounts[mount]
  if(t===0)p[4]=(p[4]+1)%8
  if(t===1)p[5]=((p[5]||0)+1)%3
  if(t===2){space().mounts.splice(mount,1);mount=-1}
 })
 wallPanel(side,mount)
}
function wallPanel(s=0,index=-1){
 if(wallSpec(room).style==='deck')return show('<h2>Terraza abierta</h2>Acá hay barandas. Elegí un ambiente con paredes para colgar adornos.')
 side=s;mount=index
 const {w,h,door}=wallSize(),data=space(),p=data.mounts[mount]
 const rect=(x,y,a,b)=>'left:'+100*(.5+(x-a/2)/w)+'%;bottom:'+100*(y-b/2)/h+'%;width:'+100*a/w+'%;height:'+100*b/h+'%'
 const items=data.mounts.map(([k,t,x,y,v,f],j)=>t!==s?'':'<button aria-label="'+ornaments[k][0]+'" data-peg="'+j+'" class="peg '+(mount===j?'chosen':'')+'" style="'+rect(x,y,...ornaments[k].slice(1))+';--dye:'+dies[v]+'">'+thumb(120+k)+(f?'<em class="drape d'+f+'"></em>':'')+'</button>').join('')
 show('<h2>Decorar pared</h2><div class="strip">'+['Izquierda','Fondo','Derecha'].map((name,j)=>btn(name,'wallPanel('+(j-1)+')',s===j-1)).join('')+'</div><div id="board" style="background:'+paints[data.wall]+';aspect-ratio:'+w+'/'+h+'">'+(door!=null?'<div class="door" style="'+rect(door,1.22,1.45,2.44)+'"></div>':'')+items+'</div><div id="wallHint">Tocá un adorno y arrastralo por la pared.</div><div class="strip">'+(p?(p[0]<2?btn(['Poner cortinas','Cerrar cortinas','Sacar cortinas'][p[5]||0],'wallEdit(1)',true):'')+btn('<i style="background:'+dies[p[4]]+'"></i>Color','wallEdit(0)')+btn('Quitar','wallEdit(2)'):'')+'</div><div class="strip">'+ornaments.map(([name],j)=>card(120+j,name,'hang('+j+')')).join('')+'</div>')
 const board=$('board')
 board.onpointerdown=e=>{
  const el=e.target.closest('[data-peg]')
  if(!el||!e.isPrimary)return
  board.setPointerCapture(e.pointerId)
  const j=+el.dataset.peg,item=data.mounts[j],test=item.slice(),bounds=board.getBoundingClientRect()
  board.onpointermove=m=>{
   if(m.pointerId!==e.pointerId)return
   const q=item.slice();q[2]+=(m.clientX-e.clientX)*w/bounds.width;q[3]-=(m.clientY-e.clientY)*h/bounds.height
   if(!fits(q,j))return
   test[2]=q[2];test[3]=q[3]
   el.style.cssText=rect(q[2],q[3],...ornaments[q[0]].slice(1))+';--dye:'+dies[q[4]]
  }
  board.onpointercancel=()=>wallPanel(s,j)
  board.onpointerup=m=>{
   if(m.pointerId!==e.pointerId)return
   if(test[2]!==item[2]||test[3]!==item[3]){change(()=>data.mounts[j]=test);effect()}
   wallPanel(s,j)
  }
 }
}
function wardrobe(index=0){
 const p=selectedPiece()
 if(!p||p[0]!==44)return
 if(p[6]===false)toggleDoors()
 const slot=j=>'<button class="'+(index===j?'active':'')+'" onclick="wardrobe('+j+')">'+(p[5]?.[j]?thumb(128+p[5][j][0]):'＋')+'</button>'
 const it=p[5]?.[index]
 show('<h2>Mi placar</h2>Elegí una percha o un hueco.<div class="closet">'+[[0,1,2,3],[4,5,6],[7,8,9]].map(row=>'<div>'+row.map(slot).join('')+'</div>').join('')+'</div><div class="strip">'+outfits.map((name,j)=>(index<4?j<4:j>=4)?card(128+j,name,'wear('+index+','+j+')'):'').join('')+'</div>'+(it?btn('<i style="background:'+dies[it[1]]+'"></i>Color','wear('+index+',-1)')+btn('Quitar','wear('+index+',-2)'):''))
}
function toggleDoors(){const p=selectedPiece();change(()=>p[6]=p[6]===false)}
function wear(j,k){
 const p=selectedPiece()
 change(()=>{p[5]??=[];p[5][j]=k===-2?null:k===-1?[p[5][j][0],(p[5][j][1]+1)%8]:[k,(k+j)%8]})
 wardrobe(j)
}
Object.assign(window,{wallPanel,hang,wallEdit,wardrobe,wear,toggleDoors})
let audioCtx,songTimer,beat=0
function unlock(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return false
  audioCtx??=new Audio()
  // iOS deja el contexto en «interrupted» después de una llamada o al cambiar de app.
  if(audioCtx.state&&audioCtx.state!=='running')audioCtx.resume?.()?.catch?.(()=>{})
  return true
 }catch{return false}
}
function tone(hz,len,volume,wave='sine',delay=0,fall=false){
 if(!audioCtx||document.hidden)return
 const ctx=audioCtx,t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=wave;o.frequency.setValueAtTime(hz,t)
 if(fall)o.frequency.exponentialRampToValueAtTime(58,t+.112)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+len+.02)
}
function effect(type=0){
 if(db.quiet||!unlock())return
 tone(type?622:432,.113,.047);tone(type?932:648,.144,.027,'sine',.052)
}
const musicNames=['Piano','Arpa','Atril','Tambor','Xilófono'],played=k=>k>=28&&k<=31||k===xylo,musicIndex=k=>k===xylo?4:k-28
const pitches=[261.63,293.66,329.63,349.23,392,440,493.88,523.25]
function playNote(k,j,delay=0){
 if(!unlock())return
 const f=pitches[j]
 if(k===31){tone(160+j*48,.34,.21,'sine',delay,true);tone(440+j*95,.048,.052,'triangle',delay)}
 else if(k===29){tone(f*2,1.65,.099,'sine',delay);tone(f*4,.341,.041,'triangle',delay)}
 else if(k===xylo){tone(f*2,.46,.12,'sine',delay);tone(f*6,.09,.035,'triangle',delay)}
 else{tone(f,.97,.099,'triangle',delay);tone(f*2,.544,.038,'sine',delay);tone(f*3,.189,.018,'sine',delay)}
}
function tune(k){
 const notes=[[0,2,4,7,6,4,1,2],[0,2,4,5,7,5,4,2],[4,3,2,0,1,2,4,0],[0,6,3,0,7,2,5,0],[0,1,2,3,4,5,6,7]][musicIndex(k)]
 notes.forEach((j,i)=>playNote(k===30?28+i%2:k,j,i*(k===29?.128:.216)))
}
function keys(k){
 show('<h2>'+musicNames[musicIndex(k)]+'</h2><p>Tocá para inventar tu melodía.</p><div class="keys">'+(k===31?['Bum','Tom','Tac','Tin']:['Do','Re','Mi','Fa','Sol','La','Si','Do⁺']).map((s,j)=>'<button onpointerdown="playNote('+k+','+(k===31?j*2:j)+')" onclick="if(!event.detail)playNote('+k+','+(k===31?j*2:j)+')">'+s+'</button>').join('')+'</div>'+btn('♫ Escuchar melodía','tune('+k+')',true))
}
// Cada partitura tiene pulso, tonalidad, modo, acordes y dos frases propias.
// Los puntos dejan silencios. Los grados se cuentan desde cero.
const scores=[
 ['Vals de pétalos',92,62,0,'05341430','024.32.4','754.234.'],
 ['Linternas de musgo',84,64,1,'03645230','0.2.465.','4.23.10.'],
 ['Órbita de papel',76,57,1,'05231640','0..42.6.','7.6.432.'],
 ['Campanas de escarcha',83,66,0,'03402540','7.42.10.','2.4.57..'],
 ['Marea de cristal',72,60,2,'06230530','0.34..2.','6..4.32.'],
 ['Minuto de cobre',111,59,1,'04603540','0242.41.','3.26.54.'],
 ['Seda al viento',89,62,1,'01603410','0.123.2.','54.32.1.'],
 ['Brasa viajera',95,55,1,'06530460','04.3.210','2.456.4.'],
 ['Té de la tarde',80,60,0,'03142540','2.43.2..','0.12.4..'],
 ['Entre ramas',99,67,2,'03506130','024.5.4.','3.12.0.2'],
 ['Polca de miguitas',118,65,0,'04031540','02.44.52','3.31.20.'],
 ['Monedas al compás',103,58,1,'03561430','0.2.34.2','6.5.42.3'],
 ['Nubes de algodón',87,63,0,'02531430','4..5.74.','2.1.02..'],
 ['Desfile al sol',114,62,2,'05146340','2.4.5.42','07.65.42'],
 ['Domingo en la galería',96,60,0,'03250430','0.24.2.1','4.57.5.4'],
 ['Rumbo al poniente',107,57,2,'06345030','04.27.54','2.36.4.2'],
 ['Pasos en la biblioteca',81,59,1,'04531640','2.3.06..','5.43.21.'],
 ['Satélites de papel',105,64,2,'03612540','7.4.20.2','35.4.62.'],
 ['Cucurucho de verano',104,65,0,'05140350','0.24.5.4','7.5.42.1'],
 ['Vuelta de calesita',108,62,0,'03624150','02.42.57','4.65.4.2'],
 ['Mañana en el tambo',100,60,2,'04050410','0.2.45.4','2.4.20..'],
 ['Burbujas en lo hondo',78,58,1,'05230640','0..3.4.2','6.4..2.0'],
 ['Pisadas de gigante',88,55,1,'04360540','0.0.3.2.','4.3.20..'],
 ['Zumbido de trébol',116,64,2,'02514630','0242.5.4','3.5.42.0'],
 ['Silbido del mirador',94,62,2,'04150340','0.24.5.7','5.4.2.10'],
 ['Trinos en el porche',110,65,0,'03041520','02.45.42','7.5.4.20'],
 ['Punto y ovillo',86,60,0,'05340130','0.2.4.32','5..4.2.0']
]
let playing=-1,queue=[],nextTime=0
const scales=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,4,5,7,9,10]]
function trackBeats(i){
 const bpm=scores[i][1]
 return 64*Math.round(145*bpm/1920)
}
function musicStep(i,step,delay){
 const [,bpm,key,mode,chords,a,b]=scores[i],dt=30/bpm
 const bar=Math.floor(step/8),pos=step%8,section=Math.floor(bar/8)%6
 const chord=+chords[(bar+(section===2?3:section===4?5:0))%8]
 const left=trackBeats(i)-step
 const level=Math.min(1,.4+step/14,left/15)
 const swing=[5,10,11,14,20].includes(i)&&pos%2?dt*.21:0
 const play=(deg,vol,len,wave='sine')=>{
  const midi=key+scales[mode][(deg%7+7)%7]+12*Math.floor(deg/7)
  tone(440*2**((midi-69)/12),len*dt,vol*level,wave,delay+swing)
 }
 if(!pos)play(chord-7,.044,7)
 if(pos===4&&section!==3)play(chord-3,.023,3)
 const rhythm=['0.24.242','0.4.2.4.','024.724.','0..42.4.','0.2.47.4'][i%5]
 const part=rhythm[section===2?(pos+4)%8:pos]
 if(part!=='.'&&(section!==3||pos%4===0))play(chord+Number(part),.016,3.2,i%3?'sine':'triangle')
 const phrase=(bar%4<2)!==(section===2||section===5)?a:b
 const note=phrase[section===4?7-pos:pos]
 if(note!=='.'&&bar>1&&!(bar%4===3&&pos>4)&&left>4){
  const bridge=section===3
  const degree=(bridge?7-Number(note):Number(note))+(bridge?0:7)+(bar%2?chord%3-1:0)
  const short=[5,7,10,11,13,18,23].includes(i)
  play(degree,.028,short?1.42:3.6,short?'triangle':'sine')
  if([2,3,6,12,19,21].includes(i))play(degree+7,.007,1.2)
  if(section===1||section===5)play(degree-2,.011,2)
  if(bridge&&pos%2===0)play(degree+7,.012,3,'triangle')
 }
 if(left===4)play(7,.023,4)
}
function nextSong(first){
 if(first!=null){queue=[];playing=first}
 else{
  if(!queue.length){
   queue=scores.map((_,i)=>i).filter(i=>i!==playing)
   for(let i=queue.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1)),temp=queue[i];queue[i]=queue[j];queue[j]=temp
   }
  }
  playing=queue.pop()
 }
 beat=0
 const label=$('nowPlaying')
 if(label)label.textContent=scores[playing][0]
}
function musicTick(){
 if(document.hidden||!db.song||!audioCtx||(audioCtx.state&&audioCtx.state!=='running'))return
 const now=audioCtx.currentTime
 if(nextTime<now)nextTime=now
 while(nextTime<now+.13){
  if(beat>=trackBeats(playing))nextSong()
  musicStep(playing,beat++,nextTime-now)
  nextTime+=30/scores[playing][1]
 }
}
function background(skip=false){
 clearInterval(songTimer)
 if(!db.song||!unlock()){playing=-1;return}
 nextSong(skip&&playing>=0?undefined:theme())
 nextTime=audioCtx.currentTime
 musicTick();songTimer=setInterval(musicTick,80)
}
function audioPanel(t){
 if(t===1){db.song=!db.song;background();persist()}
 if(t===2){db.quiet=!db.quiet;effect();persist()}
 if(t===3)background(true)
 const currentSong=playing<0?'':'<p>Suena <b id="nowPlaying">'+scores[playing][0]+'</b></p>'+btn('Siguiente canción','audioPanel(3)')
 show('<h2>Sonido</h2><div>'+btn('♫ Música de fondo · '+(db.song?'Sí':'No'),'audioPanel(1)',db.song)+btn('Efectos · '+(db.quiet?'No':'Sí'),'audioPanel(2)',!db.quiet)+'</div>'+currentSong+'<p>Cada casa empieza con su propia canción. La música cambia sola cada dos o tres minutos.</p><p>Para inventar tu melodía, elegí un instrumento en Música y tocá ♫ Tocar.</p>')
}
function extras(k){
 if(k===44)return btn('Ropa','wardrobe()',true)+btn(selectedPiece()[6]===false?'Abrir':'Cerrar','toggleDoors()')
 if(played(k))return btn('♫ Tocar','keys('+k+')',true)
 return ''
}
function heard(k,moved){
 if(moved)return effect()
 if(!db.quiet&&played(k))tune(k)
}
document.addEventListener?.('pointerdown',()=>{if(db.song)background()},{once:true,capture:true})
document.addEventListener?.('click',e=>{
 if(db.song&&audioCtx?.state&&audioCtx.state!=='running')unlock()
 const b=e.target.closest('button')
 if(!b||b.closest('.keys')||/tune|audioPanel|keys/.test(b.getAttribute('onclick')))return
 effect(b.classList.contains('card'))
},true)
// Con la pestaña oculta se suelta el audio para cuidar la batería. Al volver se retoma y se redibuja.
document.addEventListener?.('visibilitychange',()=>{
 if(document.hidden){clearInterval(songTimer);audioCtx?.suspend?.()?.catch?.(()=>{});return}
 if(audioCtx){
  audioCtx.resume?.()?.catch?.(()=>{})
  if(db.song){nextTime=0;clearInterval(songTimer);songTimer=setInterval(musicTick,80)}
 }
 castAgain();view()
})
Object.assign(window,{keys,tune,playNote,audioPanel})
function groupAt(parent,x=0,y=0,z=0){let o=new T.Group;o.position.set(x,y,z);parent.add(o);return o}
function miniature([type,color,angle],x,y,z,scale){
 let old=root,g=root=groupAt(old,x,y,z),c=dies[color];g.scale.setScalar(scale);g.rotation.y=angle*Math.PI/2
 if(type===0){let h=.284+.018*(color%4);box(0,h/2,0,.104,h,.208,c,null,.005);box(0,h/2,-.012,.087,h-.014,.197,iv,null,.002);for(let a of [.035,h-.047,h-.03])box(0,a,.105,.097,.009,.005,brass,null,0);box(0,h*.59,.106,.066,.043,.004,iv,null,0)}
 if(type===1){box(0,.024,0,.182,.046,.25,c);box(0,.025,.002,.179,.029,.25,iv);box(0,.049,0,.13,.008,.056,iv)}
 if(type===2){cy(0,.061,0,.076,.059,.122,c);cy(0,.123,0,.064,.064,.004,wal);ring(.076,.066,0,.037,.01,c)}
 if(type===3||type===12){cy(0,.066,0,.084,.055,.132,c);for(let j=-2;j<=2;j++){let x=j*.039,h=.24+.042*Math.cos(j*2);if(type===3)ball(x*.61,.19,0,.034,.103,.042,j%2?'#59773e':'#8b9c42').rotation.z=-j*.41;else{cy(x*.5,.18,0,.005,.005,.17,'#416448').rotation.z=-j*.21;ball(x,h,0,.041,.04,.034,j%2?'#c75348':'#f8d879')}}}
 if(type===4||type===11){ball(0,.083,0,.086,.084,.084,c);cy(0,.168,0,.036,.04,.086,c);cy(0,.22,0,.033,.029,.035,oak);box(0,.085,.077,.075,.051,.006,iv);if(type===11)ball(.035,.289,0,.033,.093,.02,iv).rotation.z=-.44}
 if(type===5){cy(0,.09,0,.054,.056,.18,c);gem(0,.222,0,.024,.049,glow)}
 if(type===6){cy(0,.083,0,.075,.067,.166,c);for(let j=-2;j<=2;j++){cy(j*.022,.205,0,.012,.012,.18,dies[j+3]).rotation.z=-j*.135;cy(j*.034,.301,0,0,.011,.028,wal)}}
 if(type===7){box(0,.136,0,.215,.263,.044,c);box(0,.136,.025,.18,.225,.012,iv);ball(0,.17,.033,.047,.058,.009,brass);box(0,.075,.033,.159,.044,.012,'#5e835f')}
 if(type===8){cy(0,.06,0,.09,.066,.119,c);ball(0,.128,0,.089,.046,.089,iv);ball(0,.188,0,.031,.031,.031,'#a63427')}
 if(type===9){box(0,.09,0,.191,.18,.179,c);box(0,.09,0,.032,.187,.187,brass);box(0,.09,0,.198,.186,.034,brass)}
 if(type===10){ball(0,.112,0,.113,.116,.051,c);ball(0,.112,.023,.095,.096,.04,iv);box(0,.143,.064,.008,.069,.006,iron);box(.017,.096,.064,.008,.05,.006,iron).rotation.z=.85}
 if(type===13){box(0,.008,0,.221,.016,.143,iv);cy(0,.024,0,.026,.026,.015,c)}
 if(type===14){ball(0,.093,0,.092,.098,.097,mat(c,cloth));for(let a of [-1,1])cy(a*.043,.167,0,.006,.006,.28,oak).rotation.z=-a*.42}
 if(type===15){gem(0,.17,0,.085,.168,c);cy(0,.019,0,.088,.09,.037,brass)}
 if(type===16){
  box(0,.014,0,.259,.024,.179,iron)
  box(0,.028,-.02,.227,.006,.088,c)
  for(let j=0;j<3;j++)box(0,.032,-.047+.029*j,.199,.003,.009,iv)
  box(0,.109,-.094,.26,.18,.016,iron).rotation.x=-.12
  box(0,.11,-.085,.236,.154,.005,sea).rotation.x=-.12
  box(-.032,.112,-.078,.139,.098,.005,iv).rotation.x=-.12
  box(-.032,.145,-.081,.14,.024,.006,c).rotation.x=-.12
 }
 if(type===17){
  cy(0,.017,0,.068,.083,.034,c)
  cy(-.036,.098,0,.011,.011,.185,brass).rotation.z=.44
  cy(-.028,.218,0,.01,.01,.138,brass).rotation.z=-.73
  ball(-.074,.182,0,.021,.021,.021,c)
  cy(.046,.232,0,.034,.081,.094,c).rotation.z=.27
  ball(.061,.185,0,.035,.026,.035,glow)
 }
 if(type===18){
  cy(0,.022,0,.119,.089,.038,c)
  cy(0,.042,0,.103,.096,.008,iv)
  for(let a of [0,2.09,4.19])ball(.046*Math.cos(a),.069,.046*Math.sin(a),.037,.032,.037,a===0?'#d64a38':a>3?'#f2ad37':'#739543')
 }
 if(type>=20&&type<=22)kitten(type-20,c)
 if(type===19){
  ball(0,.086,0,.086,.075,.084,c)
  cy(0,.153,0,.052,.069,.022,brass)
  ball(0,.178,0,.019,.019,.019,wal)
  ring(.082,.102,0,.039,.011,c)
  cy(-.087,.112,0,.02,.036,.097,c).rotation.z=.7
 }
 // Las miniaturas no proyectan sombra: son muchas y casi no se nota.
 g.traverse(o=>{o.castShadow=false})
 root=old
}
function cellsFor(k){
 let [cols,rows,step,y,d]=trays[k],cells=[]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 let h=k===4?.5:k===40?.52:0
 cells.push([(i-(cols-1)/2)*step,y+h*j,k===39?.19:k===42?0:h?.042:(j-.5)*d])
 }
 return cells
}
function dress(p){
 let [k,,,,v,stuff]=p
 if(k===43){
 box(0,1.263,0,2.1,.144,.405,wal,wood)
 box(0,1.31,.211,2.11,.043,.027,brass)
 for(let a of [-1,1])box(.87*a,1.12,-.04,.065,.29,.21,wal,wood)
 }
 if(k===40){for(let s of [-1,1])box(.93*s,.85,0,.08,1.71,.46,wal,wood);for(let j=0;j<=3;j++)box(0,.15+j*.52,0,1.94,.08,.48,oak,wood);box(0,.93,-.222,1.84,1.47,.04,tones[v],cloth)}
 if(k===41||k===42){let y=k===41?.764:.462,[,,w,d]=catalog[k];for(let a of [-1,1])for(let b of [-1,1])box(a*(w/2-.082),y/2,b*(d/2-.083),.081,y,.081,wal,wood);box(0,y,0,w,.1,d,tones[v],wood)}
 if(k===6){for(let i of [-1,1]){box(.49*i,.784,0,.56,.164,.65,wal,wood);ball(.49*i,.78,.34,.034,.033,.031,brass)}}
 if(trays[k]&&stuff)cellsFor(k).forEach(([x,y,z],i)=>{if(stuff[i])miniature(stuff[i],x,y,z,k===4&&stuff[i][0]!==0?.54:k===40?1.15:1)})
}
function seed(w){
 const a=realms[w]
 return {plan:2,rooms:planFor(w).rooms.map((r,i)=>({
  wall:w>=10?a[3]+i%2:i%2===0?(a?.[3]??1):[0,5,6,1][(w+i+1)%4],
  floor:r.style==='deck'?0:(a?.[4]??2),pieces:[]
 }))}
}
function planSummary(p){
 const {floors}=p.bounds
 return floors+' '+(floors===1?'planta':'plantas')+' · '+p.rooms.length+' ambientes'
}
function planTask(i){return plan?.tasks[i]??[i,[2,6,43,4][i]]}
// Filas de cada lámina de miniaturas. Salen de los totales del plano y deben coincidir
// con tools/catalog.cjs y con background-size en dist/visual.css (lo verifican las pruebas).
const sheets={houses:[3,Math.ceil(houseCount/3)],rooms:[6,Math.ceil(roomCount/6)],homePieces:[8,Math.ceil((catalog.length-homeBase)/8)]}
const starTotal=4*houseCount,missionTotal=caps.filter(c=>c!==Infinity).length
// Casas en el orden del menú: primero las más nuevas, al final la casa original.
const galleryOrder=[...Array.from({length:houseCount-24},(_,i)=>24+i),18,19,20,21,22,23,10,11,12,13,14,15,16,17,9,0,1,2,3,4,5,6,7,-1]
const medalFlags=()=>db[medalBook()]?.[kitWorld]||[]
// Estrella del ambiente: ☆ si le queda un reto, ★ si ya los ganó, vacío si no tiene.
function roomStar(i){
 const own=[0,1,2,3].filter(j=>planTask(j)[0]===i),flags=medalFlags()
 return own.length?(own.every(j=>flags[j])?'★ ':'☆ '):''
}
// Primer ambiente con un reto pendiente; ahí lleva el botón Entrar.
function nextRoom(){
 const flags=medalFlags(),j=[0,1,2,3].find(j=>!flags[j])
 return j===undefined?0:planTask(j)[0]
}
// Pista corta del reto pendiente, según cómo se le ponen miniaturas a ese mueble.
function retoHint(g){
 const name=catalog[g.kind][0],direct=[2,6,41].includes(g.kind),progress=g.count?' ('+g.count+'/'+g.total+')':''
 if(g.kind===43)return '☆ Reto de este ambiente: tocá Repisa y sumale '+g.label+progress+'.'
 if(g.index<0)return '☆ Reto de este ambiente: colocá '+name+(direct?' y sumale ':', tocá Detallar y sumale ')+g.label+'.'
 return '☆ Reto de este ambiente: tocá '+name+(direct?' y sumale ':', después Detallar, y sumale ')+g.label+progress+'.'
}
function roomGoal(){
 const flags=medalFlags()
 return goals().find((g,j)=>g.dest===room&&!flags[j])
}
function sheetSpot(sheet,index){
 const [cols,rows]=sheets[sheet]
 return (index%cols*100/(cols-1))+'% '+(Math.floor(index/cols)*100/(rows-1))+'%'
}
function roomCard(i,name){
 if(!plan)return card(60+i,name,'go('+i+')',roomStar(i)+(i<2?'Planta baja':'Planta alta'))
 const r=plan.rooms[i],index=plan.offset+i
 const image='<span aria-hidden="true" class="roomShot" style="background-position:'+sheetSpot('rooms',index)+'"></span>'
 return '<button class="card roomChip" onclick="go('+i+')">'+image+'<span>'+name+'</span><small>'+roomStar(i)+(r.level?'Piso '+r.level:'Planta baja')+'</small></button>'
}
function placeCount(r){return r.pieces.filter(p=>p[0]!==43).length}

// Cada encargo se valida sobre los objetos que realmente están juntos en un mueble.
const motifs=[
 ['Banquete real',9,7,12,10],['Herbario de las hadas',12,3,14,4],
 ['Clase de pociones',4,11,15,5],['Festival de hielo',15,13,5,7],
 ['Cartas del océano',13,15,4,12],['La hora del inventor',10,6,11,1],
 ['Jardín del oasis',12,3,7,14],['El taller del dragón',5,4,9,15],
 ['Una tarde en casa',14,13,3,11],['El club de las ramas',3,6,13,5],
 ['Desayuno en el molino',19,13,3,8],['El secreto del banco',10,11,7,13],
 ['Fiesta de almohadones',12,14,9,3],['Noche de estreno',7,14,5,9],
 ['Picnic en familia',18,3,6,7],['Bitácora del cielo',5,11,15,13],
 ['El enigma de la torre',10,13,5,4],['Viaje a Saturno',15,16,10,6],
 ['Copas para compartir',18,13,9,4],['Función de gala',9,7,14,10],
 ['Desayuno de campo',19,3,14,18],['Diario de a bordo',10,11,15,16],
 ['Merienda prehistórica',3,6,18,15],['Té con miel',12,13,3,5],
 ['Paseo por el bosque',10,13,17,3],['Merienda en el porche',19,6,18,12],['Tarde de tejido',14,7,5,17]
]
function goals(){
 const [title,a,b,c,d]=motifs[kitWorld<0?8:kitWorld]
 return [
  [2,[2,8,a]],[6,[1,0,b]],[43,[12===c?5:12,c,0]],[4,[0,0,0,0,d]]
 ].map(([,ids],i)=>{
  const [dest,kind]=planTask(i)
  ids=ids.slice(0,trays[kind][0]*trays[kind][1])
  const matches=kit.rooms[dest].pieces.map((p,index)=>{
   if(p[0]!==kind)return null
   const left=p[5].filter(Boolean).map(it=>it[0])
   let count=0
   for(const id of ids){const j=left.indexOf(id);if(j>=0){count++;left.splice(j,1)}}
   return {index,count}
  }).filter(Boolean).sort((a,b)=>b.count-a.count)
  const best=matches[0]
  const label=[...new Set(ids)].map(id=>{const n=ids.filter(k=>k===id).length;return (n>1?n+' × ':'')+bits[id]}).join(' · ')
  return {kind,dest,ids,label,index:best?.index??-1,count:best?.count||0,total:ids.length,done:best?.count===ids.length}
 })
}
// Los diseños anteriores guardan sus estrellas aparte para no marcar las de la casa nueva.
const medalBook=()=>plan?'medals':'oldMedals'
function award(){
 const badges=db[medalBook()]??={}
 const flags=badges[kitWorld]??=[false,false,false,false]
 const earned=[]
 goals().forEach((goal,i)=>{if(goal.done&&!flags[i]){flags[i]=true;earned.push(roomNames[goal.dest])}})
 return earned
}
function medalCount(){return (db[medalBook()]?.[kitWorld]||[]).filter(Boolean).length}
function notebook(){
 let flags=medalFlags()
 let total=Object.values(db.medals||{}).flat().filter(Boolean).length
 show('<h2>Retos · '+motifs[kitWorld<0?8:kitWorld][0]+'</h2><p><b>★ '+medalCount()+' de 4 estrellas en esta casa.</b> Cada reto pide juntar unas miniaturas en un mismo mueble. Tocá un reto y te llevamos al lugar.</p>'+
 goals().map((g,i)=>'<button class="recipe" onclick="visitGoal('+i+')"><b>'+(flags[i]?'★ ':'☆ ')+roomNames[g.dest]+' · '+catalog[g.kind][0]+'</b><span>'+g.count+'/'+g.total+'</span><span class="itemsNeeded">'+g.ids.map(id=>thumb(bitId(id))).join('')+'</span>'+g.label+'</button>').join('')+
 '<p>'+(medalCount()===4?'¡Completaste esta casa! Probá los retos de otra. ':'')+(plan?'En total llevás '+total+' de '+starTotal+' estrellas. ':'')+'Las estrellas no se pierden aunque después cambies la decoración.</p>'+btn('Elegir casa','kitMenu()'))
}
// Aviso al ganar una estrella: dice qué se logró y ofrece el paso siguiente.
function celebrate(where){
 const flags=medalFlags(),next=[0,1,2,3].find(j=>!flags[j]),whole=next===undefined
 note('★ ¡Estrella ganada en '+where.join(' y ')+'!')
 show('<h2>'+(whole?'★ ¡Casa completa!':'★ ¡Estrella ganada!')+'</h2><p>Completaste el reto de '+where.join(' y ')+'. '+(whole?'Ya tenés las 4 estrellas de esta casa. Podés seguir decorándola o probar otra.':'Llevás '+medalCount()+' de 4 estrellas en esta casa.')+'</p>'+
  (whole?btn('Elegir otra casa','kitMenu()',true):btn('Siguiente reto','visitGoal('+next+')',true))+btn('Guardar foto','snap()'))
}
function visitGoal(i){
 const g=goals()[i]
 $('modal').close();go(g.dest)
 if(g.kind===43&&g.index<0)return nook()
 if(g.index===-1){area=kitGroups.findIndex(group=>group.includes(g.kind));kitUI()
  show('<h2>'+roomNames[room]+'</h2><p>Para empezar este reto, colocá este mueble '+([2,6,41].includes(g.kind)?'y sumale las miniaturas que aparecen abajo.':'y después tocá Detallar.')+'</p>'+card(g.kind,catalog[g.kind][0],"$close();buy("+g.kind+")"))
  return}
 closeup(g.index)
 const vacant=cellsFor(g.kind).findIndex((_,j)=>!work()[5][j])
 if(vacant>=0)miniSelect(vacant)
}
const nightGlass=new T.MeshBasicMaterial({color:0x424e81})
function nightMode(){
 if(!kit&&!state)return mainMenu()
 db.lighting=kit?!kit.night:!db.lighting
 if(!kit){missionLighting();persist();return}
 kit.night=db.lighting
 rebuild()
}
function lightRoom(g,i){
 if(!kit.night)return
 const lamp=new T.PointLight(0xffbd73,5.5,5.8)
 const source=kit.rooms[i].pieces.findIndex(p=>[1,11,19].includes(p[0]))
 lamp.position.set(0,1.49,.12)
 if(source>=0)models[i][source].add(lamp)
 else{lamp.position.set(0,2.25,.25);g.add(lamp)}
}

let redoKits=[],newMedals=[]
function persist(){
 try{
  localStorage.lino=JSON.stringify(db)
  $('storage').hidden=true
 }catch{
  $('storage').hidden=false
 }
}
function kitSave(){
 const entry=keeps[keeps.length-1]
 if(entry&&!entry.after)entry.after=snapshot()
 newMedals=award()
 const key=plan?'homes':'kits'
 db[key]??={};db[key][kitWorld]=kit;db.lastKit=kitWorld;persist()}
function snapshot(){return JSON.stringify({kit,room,focus,tiny})}
function keep(){
 keeps.push({before:snapshot()})
 if(keeps.length>50)keeps.shift()
 redoKits=[]
}
function undoKit(forward=false){
 const from=forward?redoKits:keeps,to=forward?keeps:redoKits
 if(!from.length)return note(forward?'No hay cambios para rehacer.':'Todavía no hay cambios.')
 const entry=from.pop()
 if(!(forward?entry.after:entry.before))return note('Ese cambio ya no se puede '+(forward?'rehacer.':'deshacer.'))
 to.push(entry);fresh=-1
 const old=JSON.parse(forward?entry.after:entry.before)
 const recenter=room!==old.room||focus!==old.focus||(tiny>=0)!==(old.tiny>=0)
 old.kit.night=kit.night;kit=old.kit;room=old.room;focus=old.focus;tiny=old.tiny
 if(tiny>=0){
  const selected=work()[5][tiny]
  if(selected)ink=selected[1]
  if(recenter)detailCamera()
 }else if(recenter)centerKit()
 rebuild()
 note((forward?'Cambio rehecho en ':'Cambio deshecho en ')+roomNames[room]+'.')
}
function detailCamera(){
 panX=panY=0;kitZoom=1;kitYaw=0
 kitPitch=[4,40].includes(work()[0])?.079:work()[0]===43?.44:.94
}
function findSpace(piece,dest){
 const target=kit.rooms[dest]
 if(placeCount(target)>=20)return null
 const p=JSON.parse(JSON.stringify(piece))
 const layout=plan?.rooms[dest]
 const halfX=layout?Math.floor(layout.w*5):29,halfZ=layout?Math.floor(layout.d*5):21
 for(let turn=0;turn<2;turn++){
  for(let j=0;j<=halfZ*2;j++)for(let i=0;i<=halfX*2;i++){
   p[1]=(i%2?-1:1)*Math.ceil(i/2)/10
   p[2]=(j-halfZ)/10
   if(kitValid(p,-1,target))return p
  }
  p[3]=(p[3]+1)%4
 }
 return null
}
function transferMenu(){
 const title=catalog[work()[0]][0]
 show('<h2>'+title+'</h2><p>Los detalles se conservan. Si hace falta, el mueble gira para entrar.</p>'+
 btn('Duplicar en este ambiente','transfer('+room+')',true)+'<p>Mover a otro ambiente</p>'+
 roomNames.map((s,i)=>room===i?'':btn(s,'transfer('+i+')')).join(''))
}
function transfer(dest){
 $('modal').close()
 const copy=dest===room,p=findSpace(work(),dest)
 if(!p)return note('No hay lugar en '+roomNames[dest]+'. El mueble sigue en su sitio.')
 keep()
 if(!copy)current().pieces.splice(focus,1)
 room=dest;focus=current().pieces.push(p)-1;centerKit();rebuild()
 note((copy?'Copia lista en ':'Mueble trasladado a ')+roomNames[room]+'. Arrastralo para ubicarlo.')
}
function confirmRemoval(){
 if(work()[5]?.some(Boolean))show('<h2>¿Retirar el mueble?</h2><p>También se quitarán sus miniaturas. Podés recuperarlas con Deshacer.</p>'+btn('Retirar',"$close();alter(2)"))
 else alter(2)
}
function confirmClear(){
 show('<h2>¿Vaciar todos los huecos?</h2><p>Se quitarán las miniaturas de esta pieza.</p>'+btn('Vaciar',"$close();clearMini()"))
}

// Siluetas propias de cada mundo, visibles en la maqueta y en el selector.
function landmark(id,c){
 function clock(x,y,z,r){
  cy(x,y,z,r,r,.13,iv).rotation.x=Math.PI/2
  ring(x,y,z+.08,r,.09,brass)
  for(let j=0;j<12;j++){let a=j*Math.PI/6;box(x+Math.sin(a)*r*.79,y+Math.cos(a)*r*.79,z+.1,.062,.14,.04,wal).rotation.z=-a}
  for(let a of [-.78,1.05])box(x+.29*Math.sin(a),y+.29*Math.cos(a),z+.13,.09,.72,.07,iron).rotation.z=-a
 }
 if(id===0){
  cy(0,7.9,-1.34,1.02,1.28,2.53,'#f4c7af')
  cy(0,10,-1.34,.05,1.54,2.31,c)
  ball(0,11.22,-1.34,.17,.17,.17,brass)
  ring(0,8.12,-.28,.44,.082,brass)
  for(let i=0;i<6;i++)ball(Math.cos(i*1.047)*.23,8.12+Math.sin(i*1.047)*.23,-.19,.16,.166,.1,c)
 }else if(id===1){
  for(let s of [-1,1])for(let j=0;j<3;j++){
   let x=s*(2.76+1.69*j),y=8.06+(j===1?1.07:0)
   cy(x,y-.82,-1.4,.53,.74,1.87,iv)
   ball(x,y,-1.4,1.58,1.05,1.62,j===1?'#be493c':'#e58148')
   for(let k=-1;k<=1;k++)ball(x+k*.77,y+.48-k*k*.27,-.05,.21,.21,.18,iv)
  }
 }else if(id===2){
  ball(0,7.56,-1,2.19,2.14,2.1,c)
  for(let a of [-.43,.43])ring(0,9.68,-.67,1.57,.087,brass).rotation.set(.51,.75,a)
  ball(0,9.68,-.67,.85,.85,.85,glow)
 }else if(id===3){
  for(let i=-6;i<=6;i++)gem(i*.95,7.76,-1.43,.74,3.71-Math.abs(i)*.28-(i%2?.86:0),i%2?iv:ice)
 }else if(id===4){
  for(let i=-2;i<=2;i++){
   let x=2.95*i,y=7.44+(2-Math.abs(i))*.69
   ball(x,y,-1,1.85,1.85,1.87,i%2?'#66c3ca':c)
   ring(x,y,-1,1.9,.085,brass).rotation.x=1.4
   for(let j=-1;j<=1;j++)ball(x+j*.54,y+1.19+.52*Math.cos(j*2),.52,.21,.25,.21,iv)
  }
 }else if(id===5){
  box(0,8.42,-1,2.52,3.25,2.45,wal,wood);cy(0,10.63,-1,.14,2,1.64,c)
  clock(0,8.68,.35,1.11)
  for(let x of [-5.55,-3,3,5.55]){cy(x,8,-1,.51,.65,3.02,c);cy(x,9.53,-1,.68,.68,.37,brass)}
 }else if(id===6){
  for(let i=-1;i<=1;i++){
   let x=i*4.22,y=i?8:8.66,r=i?1.85:2.29
   ball(x,y,-1,r,1.8,r,c)
   cy(x,y+1.61,-1,.07,r*.88,1.54,brass)
   ball(x,y+2.49,-1,.19,.19,.19,brass)
  }
 }else if(id===7){
  for(let j=-3;j<=3;j++){
   let h=3.17-.45*Math.abs(j)
   box(j*.97,6.89+h/2,-1.65,.96,h,1.61,'#514456')
   gem(j*.97,6.89+h,-1.65,.62,1.23,j%2?'#f18836':'#ac3825')
   box(j*.97,7.7,-.81,.15,1.24,.08,glow)
  }
 }else{
  box(.19,7.97,-1.21,1.25,2.71,1.06,'#a65839',wood)
  box(.19,9.37,-1.21,1.56,.35,1.37,iv)
  for(let s of [-1,1])for(let j=0;j<3;j++)cy(7.13*s,4.97+j*1.29,-1.15,.08,1.35-j*.27,3.12,'#3c6648')
 }
}

// Fachadas de los talleres. Las buhardillas forman ojos y los aleros forman hocicos.
function characterRoof(kind,r,y){
 const {x,w,d}=r
 const save=root
 root=groupAt(save,x,y,0)
 root.name='facade-'+kind
 const copper='#b96b3a',pink='#fa9388',sunny='#ffba32',lagoon='#107d83'
 const cat=kind==='cloud',mouse=kind==='mill',pup=kind==='porch',duck=kind==='mint'
 const coat=mouse?copper:cat?'#9955bf':pup?'#29858f':'#238887'
 const radius=pup?3.32:w*.54,z=d/2+.09
 // Un tejado curvo con una cara plana en el frente.
 const curve=new T.Shape()
 curve.moveTo(-radius,0)
 curve.bezierCurveTo(-radius,3.26,radius,3.26,radius,0)
 curve.closePath()
 const key='dormer-'+kind
 mesh(geos[key]??=new T.ExtrudeGeometry(curve,{depth:d,bevelThickness:.07,bevelSize:.065,bevelSegments:2,curveSegments:24}),coat,0,0,-d/2)
 const eye=pup?1.26:duck?1.17:.86
 for(const s of [-1,1]){
  if(mouse){
   const ear=groupAt(root,s*2.06,s<0?2.13:2.43,z-.53)
   ear.rotation.z=s<0?.83:-.38
   root=ear
   ball(0,0,0,1.04,1.34,.42,copper)
   ball(0,0,.19,.78,1.049,.294,pink)
   root=ear.parent
   for(const j of [-1,0,1])box(s*1.76,.54+j*.23,z+.42,1.67,.056,.052,iv).rotation.z=s*j*.184
  }
  if(cat){
   for(const [size,col,off] of [[1,coat,0],[.62,'#ffb5ce',.355]]){
    const o=cy(s*1.68,2.12,z-.38+off,.053,1.02*size,2.27*size,col)
    o.scale.z=.55;o.rotation.z=-s*.265
   }
   for(let j of [-1,1])box(s*1.58,.55+j*.131,z+.132,1.22,.058,.05,iv).rotation.z=s*j*.147
  }
  if(pup){
   ball(3.21*s,1.25,z-.26,.865,1.653,.526,s>0?'#174568':'#225978').rotation.z=.54*s
   ball(1.28*s,1.79,z+.067,.456,.129,.094,'#ffcf77').rotation.z=s*.14
  }
  if(duck){
   box(s*3.056,.026,0,1.52,.167,1.283,coat,wood)
   for(let j=0;j<2;j++){
    const x=s*(2.746+j*.641)
    for(let l=0;l<6-j*2;l++)cy(x,.2+l*.172,0,.322,.322,.163,l%2?sunny:brass)
   }
  }
  const ex=eye*s
  if(pup&&s===-1)ball(ex,1.04,z,.903,.994,.072,'#fff1d1')
  if(cat){
   for(let j=0;j<2;j++)box(ex+s*(.34+j*.12),1.41-j*.126,z+.15,.067,.3,.07,iron).rotation.z=-s*.87
  }
  cy(ex,1.19,z+.116,.423,.423,.198,nightGlass).rotation.x=Math.PI/2
  ring(ex,1.19,z+.206,.452,.089,mouse?lagoon:duck?brass:iv)
  ball(ex-.111,1.312,z+.226,.127,.127,.034,iv)
  if(mouse||duck)box(s*(eye-.406)/2,1.22,z+.17,eye-.38,.083,.119,mouse?lagoon:brass)
  if(!duck)ball(.414*s,.519,z+.29,pup?.703:.518,.401,.26,iv)
 }
 if(mouse){
  box(0,.144,z+.466,.348,.316,.117,iv)
  box(0,.156,z+.532,.027,.269,.014,copper)
  ball(0,.723,z+.548,.284,.197,.197,pink)
  // Chimenea con forma de queso.
  cy(.45,2.661,-.4,.85,.85,.653,sunny)
  for(let j=-2;j<=2;j++)ball(.45+.83*Math.sin(j*.526),2.662+.09*Math.sin(j*2),-.4+.835*Math.cos(j*.526),.118,.114,.109,'#d77820')
  // Aspas montadas en el lateral.
  for(let j=0;j<4;j++){
   const a=j*1.571+.54
   box(-radius-.38,1.39+.632*Math.sin(a),.623*Math.cos(a),.136,.244,1.232,iv,wood).rotation.x=-a
  }
  cy(-radius-.13,1.39,0,.186,.186,1.11,lagoon).rotation.z=1.571
 }
 if(cat){
  ball(0,.705,z+.525,.216,.155,.127,'#fa7c93')
  for(let j=0;j<3;j++)ball((j-1)*.28,2.054-Math.abs(j-1)*.104,z+.058,.069,.272,.06,'#ffbde1').rotation.z=(j-1)*.26
  for(let s of [-1,1])for(let j=-1;j<=1;j++)ball(s*1.91+j*.48,.169,z,.476,j?.362:.59,.313,iv)
 }
 if(duck){
  ball(0,.346,z+.298,1.52,.221,.751,'#e37720')
  ball(0,.596,z+.319,1.61,.254,.827,sunny)
  for(let s of [-1,1])ball(.264*s,.751,z+.862,.074,.052,.08,'#98430b')
  for(let j=-1;j<=1;j++)ball(j*.281,2.52,-.3,.266,.751,.337,'#65c9a2').rotation.z=-j*.61
  cy(0,2.54,z-.238,.77,.77,.218,sunny).rotation.x=1.571
  ring(0,2.54,z-.112,.644,.046,brass)
  gem(0,2.54,z-.095,.327,.499,lagoon)
 }
 if(pup){
  ball(0,.408,z+.379,.282,.388,.094,pink)
  ball(0,.776,z+.588,.386,.235,.159,iron)
  ball(-.11,.845,z+.708,.106,.046,.033,iv)
 }
 root=save
}
// ── Casas 18 a 23 ────────────────────────────────────────────────────────────
// Cada casa nueva tiene un anfitrión original esculpido con primitivas, su techo,
// sus adornos de fachada y cuatro piezas propias. Los colores de apoyo están juntos
// para poder ajustarlos sin buscar en los modelos.
const homeKinds=['gelato','carousel','barn','sub','den','hive','lookout','thrush','wool']
const homeInk={
 gelato:{cream:'#fff1cf',mint:'#a5dfc5',waffle:'#dba25c',choc:'#7b4b30',fur:'#c58a55',cherry:'#d62f45'},
 carousel:{cream:'#fff6e2',lilac:'#c7b2f2',sky:'#a9dcf5',rose:'#ffb3cf',gold:'#f0bf4c',coat:'#fffaf4'},
 barn:{cream:'#fbf1dc',hay:'#e6bf5c',hide:'#fffaf0',spot:'#4a3b36',snout:'#f5b5ad',steel:'#c9d0d4'},
 sub:{teal:'#1c6f7a',skin:'#8b62c9',pale:'#c3a8ee',glassy:'#9fe6ee'},
 den:{rock:'#a79380',stone:'#8a7868',dark:'#6f6157',plate:'#f28c3a',belly:'#f6e7b8',lava:'#ff6a2b',bone:'#f4ead2'},
 hive:{honey:'#f6b83d',comb:'#ffd56b',stripe:'#5a3a22',wing:'#e9f7ff',petal:'#ff9fc0'},
 lookout:{rust:'#c0623d',timber:'#a9773f',bark:'#6f4a2c',pale:'#e3c58c',ochre:'#d9b25f',cream:'#f4ead0',pine:'#3f6a3c',fur:'#77706c',dark:'#3b3532',owl:'#a47a4f',quill:'#6b4a35',lens:'#bfe6ee'},
 thrush:{cream:'#fbf3df',sage:'#b9cba3',brick:'#c4643f',back:'#8a6242',wing:'#6f4c33',breast:'#f6e6c4',spot:'#5b3c28',beak:'#e9a23b',straw:'#e8cf8a',teal:'#4f9aa0',leaf:'#6f9a4f',stone:'#d3cab8',glassy:'#cdeefc',shingle:'#b98a22'},
 wool:{cream:'#fbf6ea',lilac:'#cbb8ea',slate:'#465f7a',wool:'#fbf5e8',face:'#e9cdb6',hoof:'#7b6a66',teal:'#3f9a98',bark:'#8a6242',timber:'#b98a5a',straw:'#d9b27a',glassy:'#e6dcff',mustard:'#e6b545',needle:'#c9a36a'}
}
function hex(x,y,z,r,h,c){return mesh(geos['h'+[r,h]]??=new T.CylinderGeometry(r,r,h,6),c,x,y,z)}
// Media esfera apoyada sobre su base. No asoma dentro del ambiente de abajo.
function dome(x,y,z,a,b,d,c){const o=mesh(geos.dome??=new T.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI/2),c,x,y,z);o.scale.set(a,b,d);return o}
// Dibuja un grupo de formas con su propio origen, tamaño y giro.
function part(x,y,z,draw,size=1,turn=0){const old=root,g=root=groupAt(old,x,y,z);g.scale.setScalar(size);g.rotation.y=turn;draw();root=old;return g}
// Gajos de carpa: se alternan dos colores alrededor del eje.
function stripes(x,y,z,radius,height,count,a,b){
 const key='slice'+count,g=part(x,y,z,()=>{
  for(let j=0;j<count;j++)mesh(geos[key]??=new T.CylinderGeometry(.05,1,1,2,1,false,0,Math.PI*2/count),j%2?b:a,0,.5,0).rotation.y=j*Math.PI*2/count
 })
 g.scale.set(radius,height,radius);return g
}

// Anfitriones. Todos miran hacia el frente (+z) y apoyan en y=0.
function bearHost(c,k){
 const fur=k.fur
 ball(0,.6,0,.5,.56,.44,fur,cloth);ball(0,.56,.27,.33,.38,.22,k.cream)
 for(const s of [-1,1]){
  ball(.27*s,.15,.36,.17,.15,.27,fur,cloth);ball(.27*s,.15,.6,.1,.1,.05,k.cream)
  ball(.34*s,1.83,-.02,.16,.16,.1,fur);ball(.34*s,1.83,.05,.09,.09,.06,'#f7a8b8')
  ball(.17*s,1.5,.37,.045,.058,.03,iron);ball(.17*s-.012,1.52,.395,.014,.016,.01,iv)
  ball(.27*s,1.33,.36,.07,.05,.03,'#f39aa9')
 }
 ball(-.5,.78,.12,.14,.3,.14,fur,cloth).rotation.z=-.45
 ball(.5,.86,.22,.14,.3,.14,fur,cloth).rotation.set(-.7,0,.5)
 ring(0,1.06,.02,.31,.075,k.mint).rotation.x=1.571
 ball(0,1.43,.04,.46,.42,.42,fur,cloth)
 ball(0,1.32,.4,.2,.15,.13,k.cream);ball(0,1.385,.51,.07,.05,.04,iron)
 // Gorro de heladera y cucurucho en la mano.
 cy(0,1.9,0,.2,.25,.2,iv);ball(0,2,0,.2,.1,.2,iv)
 cy(.6,1,.42,.13,.012,.36,k.waffle);ball(.6,1.25,.42,.15,.15,.15,c);ball(.6,1.4,.42,.05,.05,.05,k.cherry)
}
function unicornHost(k){
 const coat=k.coat
 // Busto de calesita: cuello robusto, hocico largo, cuerno dorado y crin en tres colores.
 cy(0,.5,0,.34,.5,1.1,coat).rotation.x=.32
 ball(0,.14,.02,.56,.2,.5,k.gold)
 part(0,1.2,.34,()=>{
  ball(0,0,0,.38,.4,.46,coat);ball(0,-.16,.46,.26,.25,.34,coat);ball(0,-.2,.68,.21,.19,.16,k.rose)
  for(const s of [-1,1]){
   ball(.1*s,-.18,.82,.03,.04,.02,'#c7798f')
   ball(.3*s,.1,.2,.07,.095,.05,iron);ball(.315*s,.13,.24,.022,.026,.014,iv)
   cy(.22*s,.46,-.14,.004,.1,.3,coat).rotation.z=-s*.25;cy(.22*s,.44,-.1,.003,.055,.2,k.rose).rotation.z=-s*.25
   ball(.33*s,-.1,.34,.08,.06,.03,'#ffc2d6')
  }
  cy(0,.72,.16,.004,.1,.9,k.gold).rotation.x=.3
  for(let j=0;j<4;j++)ring(0,.42+j*.15,.07+j*.046,.092-j*.02,.016,'#fff1bd').rotation.x=1.871
  ball(0,.36,.14,.17,.18,.16,k.lilac);ball(.12,.28,.24,.1,.14,.09,k.rose)
 }).rotation.x=.3
 ;[k.rose,k.lilac,k.sky,k.rose,k.lilac,k.sky,k.rose].forEach((col,j)=>ball(0,1.5-j*.2,-.22-j*.05,.2,.22,.26,col))
}
function cowHost(c,k){
 ball(0,0,0,.42,.44,.34,k.hide)
 ball(.2,.17,.1,.21,.22,.2,k.spot)
 ball(0,-.25,.2,.33,.2,.22,k.snout)
 for(const s of [-1,1]){
  ball(.12*s,-.24,.4,.04,.05,.03,'#b36f69')
  ball(.17*s,.07,.3,.05,.065,.035,iron);ball(.18*s,.09,.33,.016,.018,.01,iv)
  ball(.52*s,.16,-.02,.2,.1,.08,s>0?k.spot:k.hide).rotation.z=s*.35
  cy(.25*s,.5,-.04,.004,.07,.28,'#efe0bd').rotation.z=-s*.4
 }
 ball(0,.36,.06,.2,.12,.14,k.hide)
 // Una margarita junto a la oreja y el cencerro.
 for(let j=0;j<7;j++)ball(-.46+.1*Math.sin(j*.898),.36+.1*Math.cos(j*.898),.1,.05,.05,.02,iv)
 ball(-.46,.36,.13,.055,.055,.03,'#ffc93c')
 ring(0,-.42,.05,.3,.035,c).rotation.x=1.3;cy(0,-.56,.3,.07,.1,.14,brass)
}
function octopusHost(k,reach){
 ball(0,1.05,0,.92,1,.86,k.skin)
 for(const [x,y,z,s] of [[-.5,1.72,.3,.16],[.42,1.8,.1,.2],[.05,1.93,-.3,.14],[-.2,1.5,.72,.1]])ball(x,y,z,s,s*.6,s,k.pale)
 for(const s of [-1,1]){
  ball(.33*s,1.02,.74,.2,.25,.12,iv);ball(.34*s,.99,.83,.09,.13,.06,iron);ball(.36*s,1.05,.88,.03,.035,.02,iv)
  ball(.62*s,.72,.62,.11,.07,.05,'#ff9db5')
 }
 ball(0,.72,.84,.13,.05,.05,'#5a3f8c')
 // Gorra marinera.
 cy(0,2.06,0,.44,.5,.16,iv);ball(0,2.14,0,.44,.16,.44,iv);box(0,2.02,.44,.5,.05,.3,k.teal).rotation.x=.25;ball(0,2.29,0,.07,.07,.07,k.teal)
 // Ocho tentáculos apoyados sobre la cúpula. La punta se enrosca hacia arriba.
 for(let j=0;j<8;j++){
  const a=j*.785+.39
  for(let t=0;t<7;t++){
   const rad=.78+t*(reach-.86)/6,y=.75*Math.sqrt(Math.max(0,1-(rad/(reach+.06))**2))-.38+(t===6?.17:0),size=.24-t*.02
   ball(rad*Math.sin(a),y,rad*Math.cos(a),size,size*.85,size,t%2?k.skin:k.pale)
  }
 }
}
function dinoHost(c,k){
 const top=x=>.55+.78*Math.sqrt(Math.max(0,1-((x+.25)/1.5)**2))
 ball(-.25,.55,-.25,1.5,.78,1.05,c)
 ball(-.1,.3,.35,1.1,.4,.6,k.belly)
 for(let j=0;j<6;j++)ball(-1.5-j*.3,.5-j*.13,-.1+.12*j,.42-j*.055,.36-j*.05,.4-j*.055,c)
 ball(1.05,.95,.25,.5,.7,.5,c).rotation.z=-.5
 part(1.45,1.55,.55,()=>{
  ball(0,0,0,.52,.46,.5,c);ball(0,-.1,.42,.42,.3,.42,c)
  ball(0,-.28,.44,.36,.12,.36,k.belly)
  for(const s of [-1,1]){
   ball(.25*s,.3,.2,.16,.19,.13,iv);ball(.26*s,.3,.31,.07,.1,.05,iron);ball(.27*s,.34,.35,.022,.025,.015,iv)
   ball(.14*s,0,.82,.035,.03,.025,'#2f6e53')
   ball(.33*s,-.12,.4,.08,.06,.05,'#ffb38a')
   cy(.2*s,-.33,.7,.035,.004,.1,iv)
  }
 },1,.35)
 // Placas del lomo.
 for(let j=0;j<7;j++){const x=.75-j*.42;gem(x,top(x)+.14,-.3,.21,.3+.1*Math.sin(j*1.1+1),k.plate).scale.z=.07}
 for(const s of [-1,1])ball(.55+.25*s,.14,.85+.05*s,.24,.16,.3,c)
}
function beeHost(k){
 ball(0,.62,-.1,.5,.46,.66,k.comb)
 for(const [z,f] of [[-.38,.93],[-.02,1.01],[.3,.82]])cy(0,.62,z,.5*f,.5*f,.15,k.stripe).rotation.x=1.571
 ball(0,.74,.62,.4,.38,.36,k.comb)
 for(const s of [-1,1]){
  ball(.17*s,.8,.92,.09,.12,.06,iron);ball(.19*s,.84,.97,.03,.035,.02,iv)
  ball(.3*s,.64,.86,.08,.055,.04,'#ff9d8a')
  cy(.14*s,1.24,.66,.018,.022,.5,k.stripe).rotation.z=-s*.28;ball(.21*s,1.5,.66,.075,.075,.075,k.stripe)
  ball(.5*s,1.12,-.12,.5,.05,.3,k.wing).rotation.z=s*.55
  ball(.42*s,1.02,-.4,.36,.045,.22,k.wing).rotation.z=s*.4
  for(const z of [-.3,.15])cy(.3*s,.14,z,.025,.025,.3,k.stripe).rotation.z=s*.4
 }
 ball(0,.63,.99,.1,.03,.03,k.stripe)
 cy(0,.58,-.84,.11,.004,.24,k.stripe).rotation.x=1.571
 // Coronita.
 cy(0,1.15,.6,.16,.13,.1,brass);for(let j=0;j<5;j++)gem(.14*Math.sin(j*1.257),1.25,.6+.14*Math.cos(j*1.257),.04,.07,brass)
}
// ── Casas 24 a 26 ────────────────────────────────────────────────────────────
// Puntos sobre un elipsoide: sirven para pegar manchas, púas o mechones a un cuerpo.
function onBall(a,b,d,turn,lift){return [a*Math.sin(turn)*Math.cos(lift),b*Math.sin(lift),d*Math.cos(turn)*Math.cos(lift)]}
function spike(x,y,z,dir,r,h,c){const o=cy(x,y,z,.004,r,h,c);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...dir).normalize());return o}
function scarf(y,rad,col,side=1){
 ring(0,y,0,rad,.075,col).rotation.x=1.571
 box(.55*rad*side,y-.22,rad*.9,.14,.4,.05,col,cloth,.02).rotation.z=-.16*side
}
// Los amigos del mirador: el tejón Nogal, una lechuza y una eriza, cada uno con su bufanda.
function badgerHost(k){
 ball(0,.56,0,.46,.56,.4,k.fur,cloth);ball(0,.5,.25,.3,.4,.19,k.cream)
 for(const s of [-1,1]){
  ball(.25*s,.12,.3,.16,.12,.26,k.dark)
  ball(.47*s,.72,.1,.13,.3,.14,k.fur,cloth).rotation.z=s*.4
  ball(.55*s,.5,.14,.09,.09,.09,k.dark)
 }
 scarf(1.04,.3,k.ochre)
 part(0,1.42,.06,()=>{
  ball(0,0,0,.42,.37,.4,iv,cloth)
  ball(0,-.09,.36,.2,.15,.24,iv);ball(0,-.05,.6,.075,.06,.05,iron)
  for(const s of [-1,1]){
   // Franja oscura del hocico a la oreja.
   for(let t=0;t<7;t++){const [x,y,z]=onBall(.42,.37,.4,s*(.42+t*.05),-.05+t*.2);ball(x,y,z,.1,.1,.08,k.dark)}
   const [x,y,z]=onBall(.44,.39,.43,s*.47,.12);ball(x,y,z,.04,.05,.035,iv);ball(x+.004*s,y,z+.03,.022,.03,.02,iron)
   ball(.31*s,.3,-.08,.12,.12,.07,k.dark);ball(.31*s,.32,-.04,.065,.065,.04,iv)
   ball(.2*s,-.14,.34,.07,.05,.03,'#f2b8a8')
  }
 })
}
function owlHost(k){
 ball(0,.5,0,.38,.5,.34,k.owl,cloth);ball(0,.42,.2,.27,.36,.18,k.cream)
 for(let i=0;i<7;i++){const [x,y,z]=onBall(.27,.36,.18,(i%3-1)*.55+(i>2?.27:0),-.25+.3*Math.floor(i/3));ball(x,.42+y,.2+z,.035,.022,.012,k.quill)}
 for(const s of [-1,1]){
  ball(.36*s,.5,-.02,.1,.36,.24,k.quill).rotation.z=s*.15
  ball(.13*s,.03,.2,.08,.04,.12,k.ochre)
 }
 scarf(.8,.3,k.cream,-1)
 part(0,1.02,.04,()=>{
  ball(0,0,0,.37,.3,.32,k.owl,cloth)
  for(const s of [-1,1]){
   ball(.155*s,.01,.25,.17,.17,.07,k.cream);ball(.155*s,.01,.3,.095,.095,.04,'#f0b53c')
   ball(.155*s,.01,.33,.05,.055,.025,iron);ball(.17*s,.035,.35,.016,.018,.01,iv)
   cy(.25*s,.3,-.02,.004,.075,.22,k.quill).rotation.z=-s*.5
  }
  gem(0,-.08,.31,.04,.075,k.ochre)
 })
}
function hedgehogHost(k){
 ball(0,.36,-.06,.4,.36,.42,k.quill)
 for(let i=0;i<34;i++){
  const turn=1.1+(i*2.4)%4.1,lift=-.1+1.5*((i*.618)%1),dir=onBall(1,1,1,turn,lift)
  spike(.4*dir[0],.36+.36*dir[1],-.06+.42*dir[2],dir,.055,.2,i%3?k.bark:k.pale)
 }
 ball(0,.3,.24,.27,.25,.22,k.cream);ball(0,.27,.46,.11,.09,.13,k.cream);ball(0,.29,.59,.045,.04,.04,iron)
 for(const s of [-1,1]){
  ball(.12*s,.4,.4,.035,.045,.025,iron);ball(.126*s,.415,.42,.012,.014,.01,iv)
  ball(.22*s,.52,.2,.075,.075,.04,k.pale)
  ball(.16*s,.04,.3,.08,.05,.11,k.pale);ball(.27*s,.24,.34,.06,.06,.06,k.pale)
  ball(.19*s,.24,.4,.05,.035,.025,'#f2b8a8')
 }
 ring(0,.12,.2,.26,.05,k.rust).rotation.x=1.35
 // Una hoja seca enganchada en las púas.
 ball(.08,.78,-.08,.16,.02,.1,'#d9892e').rotation.set(.3,.5,.2)
}
// Catalejo con trípode. Apunta hacia adelante y un poco hacia arriba.
function spyglass(k,c){
 for(let i=0;i<3;i++){const a=i*2.094+.5;cy(.25*Math.sin(a),.5,.25*Math.cos(a),.026,.036,1.1,k.bark).rotation.set(-.46*Math.cos(a),0,.46*Math.sin(a))}
 ball(0,1.02,0,.085,.085,.085,k.dark)
 part(0,1.14,0,()=>{
  cy(0,0,.02,.1,.075,.52,brass).rotation.x=1.571
  cy(0,0,-.36,.06,.06,.3,c).rotation.x=1.571
  cy(0,0,.3,.125,.125,.1,c).rotation.x=1.571;cy(0,0,.355,.1,.1,.02,k.lens).rotation.x=1.571
  cy(0,0,-.53,.075,.075,.06,k.dark).rotation.x=1.571
 }).rotation.x=-.3
}
// Varilla entre dos puntos: hilos, sogas y palillos.
function rod(a,b,r,c){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),o=cy(0,0,0,r,r,1,c)
 o.scale.y=A.distanceTo(B);o.position.copy(A).add(B).multiplyScalar(.5)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o
}
// La familia Zorzal: cuerpo fino, lomo pardo, pecho claro con pintitas, pico largo y cola levantada.
function thrushHost(k,chick=false,extra=0){
 const hr=chick?.24:.2,hy=chick?.84:.9,hz=.14
 ball(0,.47,-.05,.3,.35,.44,k.back,cloth).rotation.x=.3;ball(0,.43,.11,.25,.3,.31,k.breast)
 for(let i=0;i<(chick?4:9);i++){const row=Math.floor(i/3),[x,y,z]=onBall(.26,.31,.32,(i%3-1)*.5+(row%2?.25:0),-.4+.32*row);ball(x,.43+y,.11+z,.028,.038,.014,k.spot)}
 ball(0,hy,hz,hr,hr*.94,hr,k.back,cloth);ball(0,hy-hr*.42,hz+hr*.5,hr*.62,hr*.5,hr*.55,k.breast)
 for(const s of [-1,1]){
  ball(hr*.62*s,hy+hr*.2,hz+hr*.7,.03,.036,.024,iron);ball(hr*.66*s,hy+hr*.28,hz+hr*.8,.01,.012,.008,iv)
  ball(.3*s,.5,-.12,.07,.24,.36,k.wing).rotation.x=.55
  cy(.11*s,.09,.06,.016,.016,.2,k.beak);ball(.11*s,.012,.12,.045,.012,.085,k.beak)
 }
 cy(0,hy-.01,hz+hr+.1,.003,.05,chick?.2:.3,k.beak).rotation.x=1.571
 ball(0,.6,-.6,.11,.035,.4,k.wing).rotation.x=.5;ball(0,.62,-.62,.06,.03,.38,k.back).rotation.x=.5
 if(chick)for(const x of [-.05,.05])ball(x,hy+hr+.02,hz-.04,.035,.07,.035,k.breast).rotation.z=-x*6
 if(extra===1){cy(0,hy+hr*.86,hz,.3,.3,.03,k.straw);cy(0,hy+hr*.86+.08,hz,.15,.18,.14,k.straw);cy(0,hy+hr*.86+.035,hz,.185,.185,.04,k.brick)}
 if(extra===2)scarf(.74,.19,k.teal)
}
// La oveja Lana, sentada tejiendo.
function sheepHost(k,c){
 ball(0,.62,-.05,.54,.5,.48,k.wool,cloth)
 for(let i=0;i<18;i++){const [x,y,z]=onBall(.54,.5,.48,i*2.4,-.55+1.6*((i*.618)%1));ball(x,.62+y,-.05+z,.2,.19,.2,k.wool,cloth)}
 for(const s of [-1,1]){
  ball(.42*s,.13,.22,.13,.11,.26,k.face);ball(.42*s,.12,.45,.1,.09,.08,k.hoof)
  cy(.25*s,.6,.5,.07,.08,.34,k.face).rotation.set(1.1,0,-s*.5);ball(.14*s,.66,.66,.075,.075,.075,k.hoof)
 }
 scarf(1.06,.3,k.teal)
 part(0,1.36,.24,()=>{
  ball(0,0,0,.3,.3,.27,k.face);ball(0,-.1,.19,.2,.16,.16,k.face)
  for(let i=0;i<5;i++)ball(-.24+.12*i,.24+.05*Math.sin(i*.785),-.02,.14,.13,.15,k.wool,cloth)
  for(const s of [-1,1]){
   ball(.37*s,.0,-.04,.16,.07,.09,k.face).rotation.z=-s*.5;ball(.37*s,-.01,-.0,.1,.04,.06,'#f2b8a8').rotation.z=-s*.5
   ball(.12*s,.05,.25,.04,.05,.03,iron);ball(.13*s,.07,.275,.014,.016,.01,iv)
   ball(.2*s,-.08,.22,.06,.045,.03,'#f6b3b0')
  }
  ball(0,-.06,.345,.05,.035,.03,'#d98c8c');box(0,-.13,.34,.012,.06,.012,k.hoof)
  for(let i=0;i<5;i++)ball(.2+.07*Math.sin(i*1.257),.36+.07*Math.cos(i*1.257),.1,.045,.045,.02,k.lilac)
  ball(.2,.36,.115,.035,.035,.02,k.mustard)
 })
 // Tejido, agujas y ovillo.
 box(0,.5,.68,.34,.32,.03,c,cloth,.01).rotation.x=.3
 for(const s of [-1,1])rod([.2*s,.74,.56],[-.14*s,.56,.76],.012,k.needle)
 ball(.62,.16,.46,.16,.16,.16,c,cloth);for(const a of [.4,1.6])ring(.62,.16,.46,.162,.012,k.lilac).rotation.set(a,a*2,0)
}
// El techo protagonista va en el ambiente descubierto más alto. Si hay empate, en el más ancho.
function mainRoof(r){
 const open=plan.rooms.filter(q=>q.style!=='deck'&&!plan.rooms.some(u=>Math.abs(u.y-q.y-q.h)<.005&&Math.abs(q.x-u.x)<(u.w+q.w)/2-.04))
 return open.sort((a,b)=>b.y+b.h-a.y-a.h||b.w-a.w)[0]===r
}
function homeRoof(kind,r,y,c){
 const k=homeInk[kind];if(!k)return false
 const {w,d}=r,front=d/2,star=mainRoof(r),save=root
 root=groupAt(save,r.x,y,0);if(star)root.name='facade-'+kind
 if(kind==='gelato'){
  // Toldo a rayas con festón.
  const n=Math.round(w/.58)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*w/n,col=j%2?k.cream:c
   box(x,.13,.14,w/n+.004,.2,d+.52,col)
   ball(x,.06,front+.4,w/n/2,.2,.07,col)
  }
  if(star){
   // Copa gigante: barquillo, tres bochas, salsa, cereza y oblea.
   part(-w*.17,.23,-.35,()=>{
    cy(0,.5,0,1.42,.9,1,k.waffle)
    for(const h of [.3,.64,.98])ring(0,h,0,.93+h*.52,.045,'#b97f3f').rotation.x=1.571
    ball(-.68,1.5,.1,.82,.78,.82,k.mint);ball(.68,1.5,.1,.82,.78,.82,k.cream)
    ball(0,2.28,-.05,.9,.86,.9,c)
    ball(0,2.74,-.05,.7,.44,.7,k.choc)
    for(let j=0;j<5;j++)ball(.62*Math.sin(j*1.257+.4),2.56-(j%2)*.16,-.05+.62*Math.cos(j*1.257+.4),.17,.3,.17,k.choc)
    ball(0,3.3,-.05,.25,.25,.25,k.cherry)
    cy(.1,3.66,-.05,.018,.024,.5,'#5d7d3c').rotation.z=-.4
    box(.86,2.5,-.3,.13,1.5,.52,k.waffle).rotation.z=-.5
   },.92)
   // La osa Frambuesa, sentada en el alero.
   part(w*.29,.23,front-.55,()=>bearHost(c,k),1.02,-.22)
  }
 }
 if(kind==='carousel'){
  const reach=3.45,h=star?1.5:1.3
  const tent=part(0,0,0,()=>{
   cy(0,.24,0,reach,reach,.46,k.cream)
   for(let j=0;j<12;j++)ball(reach*Math.sin((j+.5)*.5236),.03,reach*Math.cos((j+.5)*.5236),.5,.27,.5,[k.rose,k.sky,k.lilac][j%3])
   stripes(0,.47,0,reach,h,12,c,k.cream)
   cy(0,.5,0,reach+.03,reach+.03,.07,k.gold)
  })
  tent.scale.set((w/2+.3)/reach,1,(d/2+.3)/reach)
  ball(0,.47+h-.06,0,.36,.26,.36,k.gold)
  if(star)part(0,.47+h-.12,.02,()=>unicornHost(k),1.5,.62)
  else{cy(0,.47+h+.5,0,.03,.03,.9,k.gold);box(.3,.47+h+.78,0,.56,.28,.04,k.rose)}
 }
 if(kind==='barn'){
  // Mansarda de granero: dos faldones empinados y dos tendidos.
  const half=w/2+.28,kx=half*.66,ky=1.55,top=2.5
  const lowLen=Math.hypot(half-kx,ky)+.06,lowA=Math.atan2(ky,half-kx)
  const upLen=Math.hypot(kx,top-ky)+.08,upA=Math.atan2(top-ky,kx)
  for(const s of [-1,1]){
   box(s*(half+kx)/2,ky/2,0,lowLen,.17,d+.62,c,wood).rotation.z=-s*lowA
   box(s*kx/2,(ky+top)/2,0,upLen,.17,d+.62,c,wood).rotation.z=-s*upA
   box(s*(half+kx)/2,ky/2,front+.3,lowLen,.19,.13,k.cream).rotation.z=-s*lowA
   box(s*kx/2,(ky+top)/2,front+.3,upLen,.19,.13,k.cream).rotation.z=-s*upA
  }
  box(0,top+.02,0,.26,.24,d+.74,k.cream)
  const gable=new T.Shape()
  gable.moveTo(-half+.12,0);gable.lineTo(half-.12,0);gable.lineTo(kx,ky-.06);gable.lineTo(0,top-.1);gable.lineTo(-kx,ky-.06);gable.closePath()
  mesh(geos['gable'+w]??=new T.ExtrudeGeometry(gable,{depth:.16,bevelEnabled:false}),'#a3352b',0,0,front-.3)
  if(star){
   // Puerta del pajar con la vaca Margarita asomada.
   box(0,.94,front-.1,1.56,1.5,.08,k.cream);box(0,.94,front-.07,1.3,1.26,.08,'#3a2622')
   for(const s of [-1,1]){box(s*1.18,.94,front-.08,.62,1.46,.07,c,wood);for(const t of [-1,1])box(s*1.18,.94,front-.03,.07,1.5,.04,k.cream).rotation.z=t*.4}
   ball(0,.34,front+.02,.62,.16,.12,k.hay);ball(-.4,.4,front+.03,.2,.12,.1,k.hay)
   part(0,1.12,front+.12,()=>cowHost(c,k),1.12)
   // Veleta.
   cy(0,top+.75,-.4,.03,.04,1.3,iron);box(0,top+1.2,-.4,1.1,.05,.05,iron);gem(.62,top+1.2,-.4,.14,.1,iron).scale.z=.03
   box(-.5,top+1.2,-.4,.22,.26,.03,iron);ball(0,top+1.5,-.4,.15,.15,.04,brass)
  }
 }
 if(kind==='sub'){
  if(star){
   // Torreta con periscopio y el pulpo Tinta encima.
   dome(0,0,0,w/2+.06,.75,d/2+.06,c)
   const band=ring(0,.05,0,1,.045,k.teal);band.rotation.x=1.571;band.scale.set(w/2+.08,d/2+.08,1.6)
   cy(w*.33,1.5,-d*.2,.08,.1,2.1,k.teal);box(w*.33,2.52,-d*.2+.2,.2,.2,.62,k.teal);cy(w*.33,2.52,-d*.2+.53,.14,.14,.06,k.glassy).rotation.x=1.571
   cy(-w*.36,1.1,-d*.22,.025,.03,1.5,iron);ball(-w*.36,1.9,-d*.22,.09,.09,.09,glow)
   for(let j=0;j<3;j++)ball(w*.33+.42+j*.16,3+j*.38,-d*.2+.4,.1+j*.035,.1+j*.035,.1+j*.035,ice)
   part(-.15,.38,.1,()=>octopusHost(k,Math.min(w,d)/2-.05),1)
  }else{
   // Lomo del casco con escotilla.
   dome(0,0,-.05,w/2+.04,1.05,d/2+.02,c)
   const band=ring(0,.05,-.05,1,.045,k.teal);band.rotation.x=1.571;band.scale.set(w/2+.06,d/2+.04,1.6)
   cy(0,1.05,-.1,.5,.56,.2,k.teal);cy(0,1.18,-.1,.4,.4,.08,brass);ring(0,1.25,-.1,.2,.035,iron).rotation.x=1.571
   const n=Math.floor(w/.7)
   for(let j=0;j<n;j++){const x=(j-(n-1)/2)*.7,edge=Math.sqrt(Math.max(0,1-(x/(w/2+.04))**2));ball(x,.3,-.05+(d/2+.02)*edge*.955,.06,.06,.04,brass)}
  }
 }
 if(kind==='den'){
  // Montículo de roca. Las piedras apoyan sobre la losa.
  dome(0,0,-.1,w/2+.25,1.35,d/2+.12,k.rock)
  for(const [x,z,a,b] of [[-w*.42,front-.5,.8,.6],[w*.44,front-.7,.9,.55],[w*.1,front-.15,.55,.4],[-w*.2,-.9,1,1.5],[w*.34,-.6,.85,1.4]])dome(x,0,z,a,b,a*.85,x>0?k.stone:k.dark)
  ball(-w*.2,1.02,.75,.5,.1,.36,'#7fae5a')
  if(star)part(.1,.95,.1,()=>dinoHost(c,k),.95)
 }
 if(kind==='hive'){
  // Colmena de paja trenzada: anillos que se achican hacia arriba.
  const rx=w/2+.2,rz=d/2+.2
  ;[[1,0],[.9,.5],[.74,.98],[.54,1.42],[.3,1.8]].forEach(([f,h],j)=>ball(0,h+.3,0,rx*f,.36,rz*f,j%2?k.comb:c))
  cy(0,.8,rz*.9-.04,.36,.36,.14,'#4b2d18').rotation.x=1.571;ring(0,.8,rz*.9+.02,.38,.05,k.stripe)
  for(let j=-2;j<=2;j++)hex(j*.62,.28,rz*Math.sqrt(1-(j*.62/rx)**2)+.01,.25,.1,k.honey).rotation.x=1.571
  for(const [x,h] of [[-1.25,.95],[1.4,.5],[-.7,.42]])ball(x,h,rz*.9*Math.sqrt(1-(x/(rx*.9))**2)+.02,.1,.26,.08,k.honey)
  if(star)part(0,2.42,.1,()=>beeHost(k),1.1,.35)
 }
 if(kind==='lookout'){
  const px=w/2+.62,pz=d/2+.5
  box(0,.14,0,px*2,.2,pz*2,k.timber,wood)
  const n=Math.round(px*2/.48)
  for(let j=1;j<n;j++)box(-px+j*px*2/n,.243,0,.022,.01,pz*2-.06,k.bark,null,0)
  for(const s of [-1,1])box(s*(w/2+.24),-.1,front-.14,.11,.6,.13,k.bark,wood).rotation.z=-s*.72
  if(star){
   // Baranda: abierta al frente para que se vean los tres amigos.
   for(const s of [-1,1]){
    for(const z of [-pz+.12,-pz/3,pz/3,pz-.12])cy(s*(px-.12),.62,z,.05,.06,.78,k.bark)
    for(const h of [.66,1])box(s*(px-.12),h,0,.08,.07,pz*2-.2,k.pale,wood)
    box(s*(px-.82),1,pz-.12,1.4,.07,.08,k.pale,wood);cy(s*(px-1.5),.62,pz-.12,.05,.06,.78,k.bark)
    for(const t of [-1,1])cy(s*(px-.3),1.56,t*(pz-.3),.075,.09,2.66,k.bark)
   }
   for(const x of [-px/2,0,px/2])cy(x,.62,-pz+.12,.05,.06,.78,k.bark)
   for(const h of [.66,1])box(0,h,-pz+.12,px*2-.2,.07,.08,k.pale,wood)
   // Techito a cuatro aguas con banderín liso.
   box(0,2.93,0,px*2+.36,.1,pz*2+.36,k.ochre)
   const cap=mesh(geos.pyramid??=new T.ConeGeometry(1,1,4,1).rotateY(Math.PI/4),c,0,3.73,0);cap.scale.set((px+.3)/.7071,1.5,(pz+.3)/.7071)
   ball(0,4.5,0,.11,.11,.11,k.ochre);cy(0,4.95,0,.025,.03,.9,k.bark)
   mesh(geos.pennant??=new T.ConeGeometry(.17,.36,3),k.ochre,.26,5.2,0).rotation.z=-1.571
   // Farol colgado del alero.
   part(-px+.75,2.88,pz-.35,()=>{
    cy(0,-.16,0,.012,.012,.32,iron);ring(0,-.34,0,.05,.014,iron)
    cy(0,-.44,0,.05,.13,.1,iron);cy(0,-.66,0,.11,.11,.34,glow);cy(0,-.86,0,.13,.1,.07,iron)
    for(let j=0;j<4;j++)cy(.115*Math.sin(j*1.571+.785),-.66,.115*Math.cos(j*1.571+.785),.012,.012,.36,iron)
   },1.5)
   // Tocón para la lechuza, cajón para la eriza y el catalejo.
   cy(-1.72,.5,pz-1.05,.3,.34,.52,k.bark);cy(-1.72,.765,pz-1.05,.27,.27,.012,k.pale)
   box(1.05,.42,pz-.95,.62,.36,.52,k.pale,wood,.03)
   for(const s of [-1,1])box(1.05+.2*s,.42,pz-.685,.07,.36,.02,k.timber)
   part(-.42,.24,pz-1.25,()=>badgerHost(k),1.08,.12)
   part(-1.72,.77,pz-1.05,()=>owlHost(k),.9,.3)
   part(1.05,.6,pz-.98,()=>hedgehogHost(k),.86,.25)
   part(2.1,.24,pz-.8,()=>spyglass(k,c),1.12,.55)
  }
 }
 if(kind==='thrush'){
  // Un solo tejado a dos aguas cubre toda la planta alta.
  const mates=plan.rooms.filter(q=>q.style!=='deck'&&Math.abs(q.y+q.h-r.y-r.h)<.01)
  if(star){
   const L=Math.min(...mates.map(q=>q.x-q.w/2))-r.x,R=Math.max(...mates.map(q=>q.x+q.w/2))-r.x
   const cx=(L+R)/2,half=(R-L)/2+.34,rise=Math.min(2.9,half*.56),D=Math.max(...mates.map(q=>q.d))+.62
   const A=Math.atan2(rise,half),len=Math.hypot(half,rise)+.42
   for(const s of [-1,1]){
    const x=cx+s*(half/2+.17*Math.cos(A)),h=rise/2+.12-.17*Math.sin(A)
    box(x,h,0,len,.16,D,c,wood).rotation.z=-s*A
    box(x,h,D/2,len,.2,.1,k.cream).rotation.z=-s*A
    for(const t of [.22,.44,.66,.88])box(cx+s*half*t,rise*(1-t)+.215,0,.07,.03,D+.02,k.shingle).rotation.z=-s*A
   }
   box(cx,rise+.2,0,.26,.2,D+.12,k.cream)
   const gable=new T.Shape();gable.moveTo(-half+.3,0);gable.lineTo(half-.3,0);gable.lineTo(0,rise-.14);gable.closePath()
   for(const z of [front-.36,-front+.1])mesh(geos['gable'+kind+half]??=new T.ExtrudeGeometry(gable,{depth:.14,bevelEnabled:false}),k.sage,cx,.06,z)
   // Ventana redonda del altillo y repisa donde se asoma la familia.
   const wy=rise*.66
   cy(cx,wy,front-.2,.44,.44,.06,k.cream).rotation.x=1.571;cy(cx,wy,front-.18,.35,.35,.06,dayPanes.thrush).rotation.x=1.571
   for(const a of [0,1.571])box(cx,wy,front-.145,.72,.04,.03,k.cream).rotation.z=a
   box(cx,.36,front+.02,3.5,.1,.62,k.cream,wood)
   for(const x of [-1.5,1.5])box(cx+x,.16,front-.04,.1,.3,.4,k.sage)
   for(let i=0;i<9;i++){const x=cx-1.6+i*.4;ball(x,.5+.04*(i%2),front+.3,.12,.1,.08,i%2?k.leaf:'#86ad62');if(i%3===1)ball(x,.6,front+.33,.06,.06,.05,i%2?k.brick:k.cream)}
   part(cx-1.02,.41,front-.02,()=>thrushHost(k,false,1),.92,.5)
   part(cx-.12,.41,front-.02,()=>thrushHost(k,false,2),.86,-.45)
   part(cx+.98,.41,front+.02,()=>{
    cy(0,.1,0,.5,.36,.2,k.straw);ring(0,.2,0,.47,.07,k.wing).rotation.x=1.571
    for(const s of [-1,1])part(.2*s,.12,0,()=>thrushHost(k,true),.5,s*.3)
   })
   // Chimenea de ladrillo.
   const fx=cx+half*.56,base=rise*.44
   box(fx,base+1.1,-.7,.84,2.6,.84,k.brick,null,0)
   for(let j=0;j<7;j++)box(fx,base+.1+j*.34,-.7,.86,.03,.86,k.cream,null,0)
   box(fx,base+2.46,-.7,1,.14,1,k.cream);cy(fx,base+2.68,-.7,.2,.24,.3,k.brick)
   for(let j=0;j<2;j++)ball(fx+.14*j,base+3.1+j*.46,-.7,.28+.08*j,.22+.06*j,.26+.07*j,'#f1ece4')
  }else if(!mates.some(mainRoof)){
   box(0,.14,0,w+.3,.16,d+.4,c,wood);box(0,.14,front+.2,w+.34,.2,.1,k.cream)
  }
 }
 if(kind==='wool'){
  const rx=w/2+.34,rz=d/2+.34,flat=.42,h=1.7
  box(0,.08,0,rx*2+.12,.14,rz*2+.12,k.cream)
  if(star){
   // Tejado a cuatro aguas de pizarra, con la cumbre plana donde teje Lana.
   const hip=mesh(geos.hip??=new T.CylinderGeometry(flat/.7071,1/.7071,1,4,1).rotateY(Math.PI/4),c,0,.15+h/2,0);hip.scale.set(rx,h,rz)
   for(const t of [.3,.62]){const f=1-(1-flat)*t;box(0,.15+h*t,0,rx*2*f+.05,.035,rz*2*f+.05,k.slate,null,0)}
   box(0,.18+h,0,flat*rx*2+.16,.09,flat*rz*2+.16,k.cream)
   const n=Math.round(rx*2/.46);for(let j=0;j<n;j++)ball(-rx+(j+.5)*rx*2/n,.03,rz+.05,rx/n,.17,.06,j%2?k.lilac:k.cream)
   // Buhardilla con ventana redonda.
   part(0,.2,rz*.9-.45,()=>{
    box(0,.42,0,.96,.84,.9,k.lilac)
    for(const s of [-1,1])box(.3*s,1.02,.02,.76,.1,1,k.slate).rotation.z=-s*.6
    box(0,1.24,.02,.14,.12,1.04,k.cream)
    cy(0,.5,.46,.3,.3,.05,k.cream).rotation.x=1.571;cy(0,.5,.475,.23,.23,.05,dayPanes.wool).rotation.x=1.571
    for(const a of [0,1.571])box(0,.5,.505,.46,.035,.02,k.cream).rotation.z=a
    box(0,.06,.52,.9,.1,.2,k.cream);for(let i=0;i<4;i++)ball(-.3+i*.2,.17,.54,.09,.09,.07,i%2?k.mustard:k.lilac)
   })
   // Chimenea con humo de lana.
   box(rx*.62,1.15,-rz*.3,.52,1.9,.52,k.cream);box(rx*.62,2.14,-rz*.3,.66,.12,.66,k.slate)
   for(let j=0;j<3;j++)ball(rx*.62+.1*j*j,2.55+j*.46,-rz*.3,.26+.08*j,.22+.06*j,.25+.07*j,k.wool,cloth)
   part(.1,.225+h,.08,()=>sheepHost(k,k.mustard),1.22,.18)
  }
 }
 root=save
 if(star)homeYard(kind,c,k)
 return true
}
// Elementos que nacen en el suelo, detrás o al costado de la casa.
function homeYard(kind,c,k){
 const {left,right}=plan.bounds,save=root
 root=groupAt(save);root.name='yard-'+kind
 if(kind==='barn'){
  // Silo detrás de la huerta.
  const x=left+2,z=-3.6
  cy(x,3.73,z,1.15,1.15,8.34,k.cream)
  for(let j=0;j<5;j++)cy(x,.9+j*1.55,z,1.18,1.18,.13,c)
  dome(x,7.9,z,1.21,.95,1.21,c);ball(x,8.9,z,.12,.12,.12,brass)
 }
 if(kind==='sub'){
  // Popa redondeada con hélice.
  const nose=dome(left+.05,1.7,0,1.84,1.5,2.3,c);nose.rotation.z=1.571
  const band=ring(left+.02,1.7,0,1,.06,k.teal);band.rotation.y=1.571;band.scale.set(2.32,1.86,1.4)
  box(left-.85,3.1,0,1,.8,.09,k.teal).rotation.z=.5
  cy(left-1.6,1.7,0,.1,.16,.3,k.teal).rotation.z=1.571;ball(left-1.82,1.7,0,.2,.2,.2,brass)
  for(let j=0;j<3;j++){const a=j*2.094+.3;ball(left-1.74,1.7+.52*Math.cos(a),.52*Math.sin(a),.05,.5,.19,brass).rotation.x=a}
 }
 if(kind==='den'){
  // Volcán que humea detrás del mirador.
  const x=right-2.2,z=-4.5
  cy(x,4.78,z,.62,1.75,10.44,k.stone)
  cy(x,10.02,z,.56,.62,.1,k.lava)
  for(let j=0;j<5;j++){const a=-.9+j*.45;for(let t=0;t<2+j%2;t++)ball(x+(.68+t*.07)*Math.sin(a),9.8-t*.38,z+(.68+t*.07)*Math.cos(a),.16-.03*t,.24,.1,k.lava)}
  for(let j=0;j<3;j++)ball(x-.2+.3*j,10.65+j*.6,z,.48+j*.14,.36+j*.08,.42,'#efe9e2')
 }
 if(kind==='hive'){
  // Flores gigantes detrás del jardín.
  ;[[left+1,4.3,k.petal],[left+2.4,5.5,iv],[left+3.7,3.7,'#b79cf0']].forEach(([x,h,col],n)=>{
   cy(x,h/2-.22,-3.2,.07,.1,h+.44,'#5d8a3c')
   for(const s of [-1,1])ball(x+.42*s,h*.45+.3*s,-3.2,.44,.07,.2,'#6fa04a').rotation.z=s*.5
   part(x,h,-3.12,()=>{
    for(let i=0;i<8;i++)ball(.56*Math.sin(i*.785),.56*Math.cos(i*.785),0,.26,.42,.09,col).rotation.z=-i*.785
    ball(0,0,.08,.36,.36,.16,k.honey)
   },1-n*.08).rotation.x=-.2
  })
 }
 if(kind==='lookout'){
  // Pinos detrás de la torre y una pila de leña al costado.
  ;[[left-1.5,-3.3,9.6],[right+1.9,-3.5,12.4],[left+.9,-4.4,6.6]].forEach(([x,z,h],n)=>{
   cy(x,h*.2,z,.2,.34,h*.4+.44,k.bark)
   for(let j=0;j<5;j++){const y=h*.26+j*h*.16;cy(x,y+h*.13,z,.06,1.6-j*.27,h*.27,j%2?k.pine:n===1?'#4c7a45':c)}
  })
  for(let j=0;j<6;j++){const row=j<3?0:j<5?1:2,i=j-[0,3,5][row];cy(left-1.3+i*.4+row*.2,-.02+row*.34,2.1,.19,.19,1.1,j%2?k.bark:k.timber).rotation.x=1.571}
 }
 if(kind==='thrush'){
  // Banderines en la pérgola, un peral detrás del porche y una casita de pájaros sobre su poste.
  const porch=plan.rooms.find(q=>q.style==='deck'),L=porch.x-porch.w/2+.15,R=porch.x+porch.w/2-.15,bz=-porch.d/2+1.5
  const line=[...Array(10)].map((_,i)=>[L+(R-L)*i/9,2.95-.42*Math.sin(i/9*Math.PI),bz])
  line.forEach((p,i)=>{
   if(!i)return
   const q=line[i-1];rod(q,p,.012,iv)
   const flag=mesh(geos.pennant??=new T.ConeGeometry(.17,.36,3),[c,k.brick,k.cream,k.teal,k.sage][i%5],(p[0]+q[0])/2,(p[1]+q[1])/2-.2,bz);flag.rotation.x=Math.PI;flag.scale.z=.1
  })
  const tx=right-1,tz=-3.3
  cy(tx,1.9,tz,.2,.32,4.7,k.wing)
  ;[[0,5.2,0,1.1],[-.55,4.5,.2,.85],[.6,4.55,.1,.9],[.05,4.3,.45,.8]].forEach(([a,b,d,size],i)=>ball(tx+a,b,tz+d,size,size*.9,size*.9,i%2?'#86ad62':k.leaf))
  for(let i=0;i<6;i++){const a=i*1.05,x=tx+.85*Math.sin(a),y=4.6+.55*Math.cos(a*1.7),z=tz+.95+.15*Math.cos(a);ball(x,y,z,.12,.16,.12,k.beak);ball(x,y+.19,z,.065,.075,.065,k.beak)}
  part(L+1.5,-.44,tz+.2,()=>{
   cy(0,2.6,0,.07,.1,5.2,k.wing);box(0,5.24,.04,.9,.08,.8,k.cream,wood)
   box(0,5.66,0,.68,.76,.6,k.sage);for(const s of [-1,1])box(.24*s,6.2,.02,.7,.09,.78,c,wood).rotation.z=-s*.75
   box(0,6.43,.02,.14,.1,.82,k.cream)
   cy(0,5.74,.305,.15,.15,.03,k.spot).rotation.x=1.571;ring(0,5.74,.31,.16,.03,k.cream);cy(0,5.46,.4,.022,.022,.24,k.wing).rotation.x=1.571
   part(.02,5.28,.3,()=>thrushHost(k,true),.36,.5)
  })
 }
 if(kind==='wool'){
  // Árbol de lana detrás del jardín y un tendedero con madejas recién teñidas.
  const tx=right-1.2,tz=-3.4,T0=4.7,px=tx-3.3
  cy(tx,T0/2-.22,tz,.17,.28,T0+.44,k.bark)
  ;[[0,.7,0,1.2],[-.95,.3,.1,.85],[.95,.25,.15,.9],[-.35,1.4,.1,.8],[.5,1.25,-.1,.75],[.05,.1,.6,.7]].forEach(([u,v,w2,size])=>ball(tx+u,T0+v,tz+w2,size,size*.82,size*.8,k.wool,cloth))
  cy(px,2,tz,.07,.1,4.9,k.timber);ball(px,4.5,tz,.11,.11,.11,k.cream)
  const a=[px,4.3,tz],m=[(px+tx)/2,4.08,tz],b=[tx,4.3,tz]
  rod(a,m,.014,k.cream);rod(m,b,.014,k.cream)
  ;[c,k.mustard,k.teal,k.lilac,k.cream].forEach((col,i)=>{
   const t=(i+1)/6,x=px+(tx-px)*t,y=4.3-.44*(.5-Math.abs(t-.5))
   const hank=ring(x,y-.42,tz,.115,.09,mat(col,cloth));hank.scale.y=2.1;hank.rotation.y=.95
   box(x,y-.42,tz,.3,.06,.22,i===4?k.lilac:k.cream,cloth,.03).rotation.y=.95
  })
 }
 root=save
}
// Detalles de fachada de las casas nuevas: postes y friso del fondo.
function homeTrim(kind,x,h,z,k,c){
 if(kind==='gelato')[c,k.mint,k.cream].forEach((col,j)=>ball(x,h-.24-j*.25,z,.1,.1,.06,col))
 if(kind==='carousel')for(let j=0;j<4;j++)ball(x,h-.3-j*.32,z,.07,.07,.05,j%2?k.rose:k.gold)
 if(kind==='barn'){ring(x,h-.36,z,.1,.028,iron);box(x,h-.26,z,.12,.05,.04,k.cream)}
 if(kind==='sub')for(let j=0;j<4;j++)ball(x,h-.3-j*.3,z,.048,.048,.03,brass)
 if(kind==='den')for(let j=0;j<2;j++)gem(x,h-.3-j*.36,z,.085,.14,k.plate).scale.z=.03
 if(kind==='hive')for(let j=0;j<3;j++)hex(x,h-.3-j*.3,z,.1,.05,j%2?k.honey:k.comb).rotation.x=1.571
 if(kind==='thrush'){ball(x,h-.3,z,.09,.13,.03,k.leaf);for(let j=0;j<3;j++)ball(x+.05*(j-1),h-.46-.06*(j%2),z+.01,.05,.05,.04,k.brick)}
 if(kind==='wool')for(let j=0;j<3;j++)ball(x,h-.28-j*.2,z,.09-.012*j,.09-.012*j,.06,j%2?k.lilac:iv)
 if(kind==='lookout')for(let j=0;j<2;j++)ball(x+(j?-.03:.03),h-.3-j*.24,z,.085,.13,.03,j?k.ochre:k.pine).rotation.z=j?.5:-.5
}
function pony(k,c){
 ball(0,0,0,.4,.23,.2,k.coat);box(-.02,.17,0,.28,.07,.3,c,cloth,.03)
 ball(.3,.26,0,.13,.27,.13,k.coat).rotation.z=-.5
 ball(.45,.46,0,.2,.13,.12,k.coat);ball(.58,.42,0,.09,.085,.09,k.rose)
 for(const s of [-1,1]){
  ball(.48,.5,.1*s,.025,.03,.015,iron);cy(.36,.62,.07*s,.004,.04,.12,k.coat)
  cy(.24,-.26,.1*s,.045,.035,.4,k.coat).rotation.z=.5;cy(-.26,-.26,.1*s,.045,.035,.4,k.coat).rotation.z=-.45
  ball(.34,-.45,.1*s,.05,.04,.05,k.gold);ball(-.35,-.45,.1*s,.05,.04,.05,k.gold)
 }
 cy(.44,.68,0,.003,.035,.3,k.gold).rotation.z=-.5
 ;[k.rose,k.lilac,k.sky,k.rose].forEach((col,i)=>ball(.2-i*.03,.48-i*.12,0,.08,.1,.07,col))
 for(let i=0;i<3;i++)ball(-.42-i*.07,.02-i*.12,0,.07,.11,.07,[k.sky,k.lilac,k.rose][i])
}
// Piezas propias: cuatro por casa, en el orden asiento, adorno y dos especiales.
function homePiece(j,v){
 const house=18+Math.floor(j/4),c=v?tones[v]:realms[house][1],k=homeInk[homeKinds[house-18]]
 if(j===0){ // Sillón cucurucho
  cy(0,.27,0,.66,.4,.54,k.waffle).scale.z=.72
  for(const h of [.14,.34,.52]){const o=ring(0,h,0,.42+h*.48,.03,'#b97f3f');o.rotation.x=1.571;o.scale.y=.72}
  ball(0,.6,.06,.62,.17,.42,c,cloth)
  ;[k.mint,c,k.cream].forEach((col,i)=>ball((i-1)*.42,1.02-Math.abs(i-1)*.1,-.3,.34,.36,.24,col,cloth))
  ball(0,1.42,-.3,.09,.09,.09,k.cherry)
  for(const s of [-1,1])ball(.62*s,.72,.05,.14,.2,.36,k.waffle)
 }
 if(j===1){ // Copa helada
  const glassy='#cdeef3'
  cy(0,.03,0,.26,.3,.06,glassy);cy(0,.3,0,.045,.045,.5,glassy);cy(0,.72,0,.36,.1,.4,glassy)
  ball(-.15,.98,.04,.2,.2,.2,k.mint);ball(.15,.98,.04,.2,.2,.2,k.cream);ball(0,1.2,-.02,.22,.21,.22,c)
  ball(0,1.36,-.02,.16,.08,.16,k.choc);ball(0,1.47,-.02,.07,.07,.07,k.cherry)
  box(.2,1.3,-.1,.035,.5,.16,k.waffle).rotation.z=-.45
 }
 if(j===2){ // Carrito de helados
  box(0,.56,0,.86,.46,.6,k.cream,null,.05);box(0,.82,0,.9,.07,.64,c)
  for(let i=-2;i<=2;i++)box(i*.172,.56,.305,.086,.44,.02,i%2?k.cream:c)
  for(const s of [-1,1]){cy(.47*s,.24,.05,.24,.24,.07,k.choc).rotation.z=1.571;cy(.5*s,.24,.05,.07,.07,.09,brass).rotation.z=1.571}
  cy(-.3,.17,-.22,.03,.03,.34,iron)
  cy(.2,1.45,-.12,.02,.02,1.2,iron)
  stripes(.2,1.9,-.12,.6,.3,8,c,k.cream)
  for(let i=0;i<3;i++){cy(-.26+i*.2,.95,.12,.06,.008,.18,k.waffle);ball(-.26+i*.2,1.07,.12,.075,.075,.075,[k.mint,c,k.cream][i])}
 }
 if(j===3){ // Máquina de sabores
  box(0,.75,-.05,.86,1.5,.7,k.cream,null,.07);box(0,1.5,-.05,.9,.14,.74,c,null,.05)
  box(0,1.02,.31,.7,.5,.03,k.mint)
  ;[k.mint,c,k.cream].forEach((col,i)=>{const x=(i-1)*.22;cy(x,1.3,.33,.07,.07,.06,col).rotation.x=1.571;box(x,.98,.36,.05,.2,.05,iron);ball(x,1.1,.38,.05,.05,.05,col);cy(x,.84,.36,.04,.03,.08,iron)})
  box(0,.5,.4,.74,.05,.22,iron)
  cy(0,.63,.4,.075,.01,.2,k.waffle);for(let i=0;i<4;i++)ball(0,.76+i*.07,.4,.09-i*.018,.05,.09-i*.018,i%2?k.cream:c)
  for(const s of [-1,1])cy(.33*s,.03,.2,.05,.06,.06,iron)
 }
 if(j===4){ // Carroza de gala
  for(const s of [-1,1])for(const t of [-1,1])ball(.56*s,.1,.34*t,.1,.1,.1,k.gold)
  box(0,.24,0,1.36,.12,.9,k.gold,null,.05)
  box(0,.44,.02,1.2,.26,.8,c,cloth,.1)
  ball(0,.92,-.38,.7,.56,.15,c,cloth);ball(0,.92,-.3,.55,.42,.1,k.rose,cloth)
  for(const s of [-1,1]){ball(.66*s,.66,0,.1,.42,.46,k.lilac);ball(.66*s,1.06,-.3,.11,.11,.11,k.gold);ring(.66*s,.62,.44,.12,.03,k.gold).rotation.y=1.571}
  ball(0,1.5,-.38,.1,.1,.1,k.gold)
  for(let i=-2;i<=2;i++)ball(i*.25,.33,.44,.13,.1,.05,[k.rose,k.sky,k.lilac][(i+2)%3])
 }
 if(j===5){ // Caballito mecedor
  for(const s of [-1,1])mesh(geos.rock??=new T.TorusGeometry(.62,.035,8,18,1.5),k.gold,0,.66,.17*s).rotation.z=-2.321
  part(0,.7,0,()=>pony(k,c))
 }
 if(j===6){ // Unicornio de calesita
  cy(0,.06,0,.46,.5,.12,c);cy(0,.14,0,.36,.4,.05,k.gold)
  cy(0,1.15,0,.035,.035,2.1,k.gold);ball(0,2.22,0,.09,.09,.09,k.gold)
  for(let i=0;i<5;i++)ring(0,.4+i*.38,0,.05,.014,k.cream).rotation.x=1.571
  part(0,.98,0,()=>pony(k,c))
 }
 if(j===7){ // Organillo
  box(0,.62,0,.9,.62,.6,c,wood,.05);box(0,.96,0,.96,.08,.66,k.gold)
  box(0,.62,.305,.66,.42,.02,k.cream)
  for(let i=-3;i<=3;i++){const h=.3+.04*(3-Math.abs(i));cy(i*.085,.44+h/2,.33,.03,.03,h,k.gold)}
  for(const s of [-1,1]){cy(.46*s,.26,0,.26,.26,.06,k.lilac).rotation.z=1.571;cy(.49*s,.26,0,.06,.06,.08,k.gold).rotation.z=1.571;for(let t=0;t<4;t++)box(.5*s,.26,0,.02,.46,.04,k.gold).rotation.x=t*.785}
  cy(.55,.72,.1,.02,.02,.2,iron).rotation.z=1.571;box(.64,.62,.1,.03,.24,.03,iron);ball(.66,.5,.1,.045,.045,.045,k.rose)
  for(let i=-2;i<=2;i++)ball(i*.19,1.03,.3,.1,.08,.04,[k.rose,k.sky,k.lilac][(i+2)%3])
  cy(-.36,1.3,-.2,.015,.015,.6,k.gold);box(-.24,1.5,-.2,.24,.14,.02,k.rose)
 }
 if(j===8){ // Sillón de fardos
  box(0,.26,.04,1.44,.5,.88,k.hay,cloth,.07);box(0,.8,-.32,1.44,.56,.3,k.hay,cloth,.07)
  for(const x of [-.42,.42]){box(x,.26,.04,.05,.52,.9,c);box(x,.8,-.32,.05,.58,.32,c)}
  for(const s of [-1,1])box(.6*s,.66,.1,.26,.3,.7,k.hay,cloth,.07)
  box(0,.55,.1,.9,.1,.6,c,cloth,.04)
  for(let i=-1;i<=1;i++){box(i*.3,.6,.1,.04,.012,.6,k.cream);box(0,.6,.1+i*.2,.9,.012,.04,k.cream)}
  ball(.36,.84,-.1,.2,.2,.1,k.cream,cloth)
 }
 if(j===9){ // Lechera
  cy(0,.36,0,.28,.3,.72,k.steel);cy(0,.8,0,.17,.28,.16,k.steel);cy(0,.92,0,.19,.17,.1,k.steel);cy(0,1,0,.22,.22,.05,k.steel);ball(0,1.05,0,.06,.04,.06,k.steel)
  for(const h of [.12,.6])cy(0,h,0,.305,.305,.05,c)
  for(const s of [-1,1])ring(.3*s,.62,0,.09,.022,k.steel)
  for(let i=0;i<3;i++){
   const x=.24+i*.06,z=.26-i*.1,h=.4+i*.07
   cy(x,h/2,z,.008,.008,h,'#5d8a3c')
   for(let p=0;p<6;p++)ball(x+.05*Math.sin(p*1.047),h+.05*Math.cos(p*1.047),z+.01,.028,.028,.012,iv)
   ball(x,h,z+.02,.03,.03,.02,'#ffc93c')
  }
 }
 if(j===10){ // Gallinero
  for(const s of [-1,1])for(const t of [-1,1])cy(.36*s,.2,-.12+.2*t,.035,.035,.4,wal)
  box(0,.7,-.12,.86,.6,.56,c,wood,.03)
  for(const s of [-1,1])box(.24*s,1.14,-.12,.62,.07,.68,wal,wood).rotation.z=-s*.5
  box(0,.62,.165,.3,.36,.02,'#3a2622');ball(0,.8,.165,.15,.12,.012,'#3a2622')
  box(0,.44,.17,.36,.04,.06,k.cream)
  box(0,.22,.36,.26,.03,.5,k.hay,wood).rotation.x=.62
  part(.32,0,.34,()=>{
   ball(0,.16,0,.13,.12,.16,k.hide);ball(0,.3,.1,.08,.08,.08,k.hide)
   cy(0,.3,.19,.004,.025,.06,'#f2a23a').rotation.x=1.571;ball(0,.39,.09,.02,.04,.05,c)
   ball(0,.22,-.14,.05,.1,.04,k.hide).rotation.x=-.6
   for(const s of [-1,1])ball(.04*s,.32,.16,.012,.014,.01,iron)
  },1.15,-.5)
  for(let i=0;i<2;i++)ball(-.36+i*.09,.045,.36,.04,.05,.04,k.cream)
 }
 if(j===11){ // Tractorcito
  box(.12,.5,0,.62,.3,.4,c,null,.05);box(-.26,.62,0,.34,.5,.44,c,null,.05)
  box(-.26,1.12,0,.4,.05,.5,k.cream);for(const s of [-1,1])for(const x of [-.42,-.1])cy(x,.98,.2*s,.02,.02,.26,iron)
  for(const s of [-1,1]){
   cy(-.26,.32,.3*s,.32,.32,.14,k.spot).rotation.x=1.571;cy(-.26,.32,.34*s,.13,.13,.1,k.hay).rotation.x=1.571
   cy(.32,.19,.26*s,.19,.19,.1,k.spot).rotation.x=1.571;cy(.32,.19,.29*s,.08,.08,.08,k.hay).rotation.x=1.571
  }
  cy(.3,.82,.1,.03,.03,.36,iron);cy(.3,1.02,.1,.045,.03,.06,iron)
  box(.44,.5,0,.03,.22,.3,k.steel);for(const s of [-1,1])ball(.46,.56,.13*s,.04,.04,.02,glow)
  cy(-.04,.82,0,.09,.09,.02,iron).rotation.z=.9;cy(.02,.74,0,.012,.012,.2,iron).rotation.z=.9
 }
 if(j===12){ // Sofá batiscafo
  for(const s of [-1,1])for(const t of [-1,1])cy(.56*s,.12,.32*t,.05,.07,.24,brass)
  box(0,.36,.02,1.4,.24,.86,c,cloth,.11)
  ball(0,.86,-.36,.72,.5,.17,c,cloth)
  for(let i=-1;i<=1;i++){ring(i*.4,.9,-.21,.13,.03,brass);ball(i*.4,.9,-.23,.12,.12,.04,k.glassy)}
  for(const s of [-1,1]){cy(.66*s,.6,.02,.11,.11,.84,k.teal).rotation.x=1.571;ball(.66*s,.6,.44,.11,.11,.05,brass)}
  cy(.56,1.24,-.38,.03,.03,.5,k.teal);box(.56,1.48,-.3,.07,.07,.2,k.teal)
  ball(-.3,.56,.1,.22,.12,.2,k.pale,cloth)
 }
 if(j===13){ // Escafandra
  cy(0,.05,0,.3,.34,.1,wal);cy(0,.24,0,.06,.08,.3,brass)
  cy(0,.44,0,.3,.36,.14,brass);ball(0,.78,0,.36,.36,.36,c)
  ring(0,.78,.33,.17,.04,brass);ball(0,.78,.3,.16,.16,.06,k.glassy)
  for(const s of [-1,1]){ring(.33*s,.8,0,.11,.03,brass).rotation.y=1.571;ball(.3*s,.8,0,.05,.1,.1,k.glassy)}
  for(let i=0;i<8;i++)ball(.31*Math.sin(i*.785),.5,.31*Math.cos(i*.785),.03,.03,.03,k.teal)
  cy(0,1.17,0,.07,.09,.08,brass);ball(0,1.24,0,.06,.06,.06,k.teal)
 }
 if(j===14){ // Timón y brújula
  box(0,.4,-.12,.5,.8,.4,c,wood,.04);box(0,.83,-.12,.58,.06,.48,k.teal)
  cy(0,.9,-.12,.17,.17,.06,brass);cy(0,.935,-.12,.14,.14,.02,iv);box(0,.95,-.12,.03,.01,.2,'#c2402f').rotation.y=.6
  ring(0,.86,.22,.36,.04,wal);ring(0,.86,.22,.12,.035,brass)
  for(let i=0;i<4;i++)box(0,.86,.22,.045,1,.045,wal,wood).rotation.z=i*.785
  cy(0,.86,.12,.04,.04,.24,brass).rotation.x=1.571
  for(const s of [-1,1])cy(.3*s,.03,0,.07,.08,.06,iron)
 }
 if(j===15){ // Cofre de burbujas
  box(0,.26,0,.86,.5,.56,k.teal,wood,.04)
  for(const x of [-.3,.3])box(x,.26,0,.07,.52,.58,brass)
  part(0,.5,-.28,()=>{box(0,.07,.28,.88,.14,.58,k.teal,wood,.05);ball(0,.12,.28,.42,.1,.27,k.teal);for(const x of [-.3,.3])box(x,.08,.28,.07,.17,.6,brass)}).rotation.x=-1.05
  ball(0,.5,.02,.36,.1,.22,glow)
  for(let i=0;i<6;i++){const s=.06+.012*(i%3);ball(.1+.05*Math.sin(i*2),.7+i*.17,.05*Math.cos(i*3),s,s,s,ice)}
  ball(.24,.6,.1,.1,.1,.1,iv)
  for(let i=0;i<6;i++){const s=.075-.007*i;ball(-.22-.012*i*i,.56+i*.09,.16-.02*i,s,s,s,i%2?k.pale:k.skin)}
 }
 if(j===16){ // Sillón de roca
  ball(0,.2,.02,.74,.24,.5,k.stone);box(0,.36,.04,1.3,.16,.84,k.rock,null,.07)
  ;[[-.46,.7,.36,.5],[0,.8,.42,.6],[.46,.68,.34,.46]].forEach(([x,h,a,b],i)=>ball(x,h,-.36,a,b,.17,i%2?k.rock:k.stone))
  for(const s of [-1,1])ball(.66*s,.5,.06,.15,.24,.4,k.dark)
  box(0,.48,.08,1.06,.1,.66,c,cloth,.05)
  ball(-.3,.62,.1,.2,.09,.18,k.belly,cloth)
  for(let i=0;i<3;i++)gem(-.46+i*.46,1.36-Math.abs(i-1)*.14,-.36,.1,.16,k.plate).scale.z=.05
 }
 if(j===17){ // Huevo moteado
  cy(0,.1,0,.36,.3,.2,wal);ring(0,.2,0,.33,.07,'#8a5b35').rotation.x=1.571
  for(let i=0;i<10;i++)cy(.34*Math.sin(i*.63),.2,.34*Math.cos(i*.63),.014,.014,.36,'#a8773f').rotation.set(1.3,i*.63,0,'YXZ')
  ball(0,.6,0,.27,.37,.27,k.belly)
  for(let i=0;i<10;i++){const a=i*2.4,b=.45+i*.22,s=.07-.008*(i%3);ball(.27*Math.sin(b)*Math.cos(a),.6+.37*Math.cos(b),.27*Math.sin(b)*Math.sin(a),s,s*1.1,s,c)}
  ball(.3,.14,.2,.09,.1,.09,k.belly)
 }
 if(j===18){ // Esqueleto del museo
  const spine=t=>[-.44+.84*t,.3+.75*Math.sin(t*1.9)+.25*t**3]
  box(0,.09,0,.96,.18,.6,wal,wood,.03);box(0,.2,0,.86,.04,.5,c)
  for(let i=0;i<=12;i++){const [x,h]=spine(i/12);ball(x,h,0,.042,.042,.05,k.bone)}
  for(let i=4;i<=8;i++){const [x,h]=spine(i/12);mesh(geos.rib??=new T.TorusGeometry(.16,.016,6,14,Math.PI),k.bone,x,h-.02,0).rotation.set(0,1.571,Math.PI)}
  const [hx,hy]=spine(1)
  ball(hx+.1,hy+.02,0,.13,.1,.1,k.bone);ball(hx+.22,hy-.03,0,.1,.06,.08,k.bone);box(hx+.2,hy-.1,0,.16,.025,.1,k.bone).rotation.z=-.25
  ball(hx+.1,hy+.05,.08,.03,.035,.02,iron)
  for(const s of [-1,1]){cy(-.08,.5,.13*s,.03,.025,.6,k.bone).rotation.z=.12;ball(-.04,.24,.13*s,.07,.03,.05,k.bone);cy(.2,.72,.11*s,.02,.015,.3,k.bone).rotation.z=-.5}
  cy(.05,.44,-.1,.012,.012,.46,brass);cy(-.3,.36,-.1,.012,.012,.3,brass)
 }
 if(j===19){ // Volcán de juguete
  cy(0,.04,0,.4,.42,.08,c)
  cy(0,.55,0,.15,.36,.95,k.stone);cy(0,1.03,0,.14,.15,.03,k.lava)
  for(let i=0;i<5;i++){const a=i*1.257+.3;for(let t=0;t<2+i%2;t++)ball((.18+t*.05)*Math.sin(a),.94-t*.2,(.18+t*.05)*Math.cos(a),.045,.12,.04,k.lava)}
  for(let i=0;i<3;i++)ball(.05*i,1.2+i*.2,0,.1+.03*i,.08+.02*i,.1+.03*i,'#efe9e2')
  cy(.3,.28,.2,.02,.03,.44,wal);for(let i=0;i<5;i++)ball(.3+.09*Math.sin(i*1.257),.5,.2+.09*Math.cos(i*1.257),.1,.03,.05,'#5d9a4e').rotation.y=i*1.257
  for(let i=0;i<4;i++)ball(-.32+.07*i,.11,.26-.1*i,.06,.045,.055,k.dark)
 }
 if(j===20){ // Sillón celdilla
  for(let i=-1;i<=1;i++){
   hex(i*.49,.24,.12,.28,.48,[k.comb,c,k.comb][i+1])
   hex(i*.49,.5,.12,.25,.07,[c,k.honey,c][i+1])
   hex(i*.49,1,-.36,.28,.16,[c,k.comb,c][i+1]).rotation.x=1.571
  }
  for(const s of [-1,1])hex(.245*s,.58,-.36,.28,.16,k.honey).rotation.x=1.571
  ball(.34,.63,.14,.18,.09,.16,k.petal,cloth)
 }
 if(j===21){ // Tarro de miel
  cy(0,.3,0,.3,.27,.6,k.honey);cy(0,.63,0,.24,.3,.08,k.honey);cy(0,.72,0,.27,.27,.1,c);ball(0,.78,0,.3,.07,.3,k.comb,cloth)
  box(0,.34,.285,.26,.2,.02,iv);hex(0,.34,.3,.07,.02,k.stripe).rotation.x=1.571
  cy(.2,1.02,.05,.018,.018,.6,wal).rotation.z=-.5
  for(let i=0;i<4;i++)cy(.2+.48*(.18+i*.045),1.02+.88*(.18+i*.045),.05,.065,.065,.028,k.comb).rotation.z=-.5
  ball(-.24,.46,.17,.045,.13,.04,k.comb);ball(.34,.03,.26,.12,.025,.1,k.comb)
 }
 if(j===22){ // Extractor de miel
  for(let i=0;i<3;i++){const a=i*2.094+.5;cy(.34*Math.sin(a),.2,.34*Math.cos(a)-.1,.03,.04,.4,iron)}
  cy(0,.82,-.1,.4,.4,.9,'#c9d0d4');for(const h of [.42,1.22])cy(0,h,-.1,.415,.415,.07,c)
  cy(0,1.29,-.1,.38,.38,.04,k.stripe)
  box(0,1.36,-.1,.7,.05,.08,iron);cy(0,1.44,-.1,.05,.05,.14,iron);box(.2,1.52,-.1,.4,.04,.05,iron);cy(.4,1.6,-.1,.04,.04,.16,wal)
  cy(0,.5,.33,.045,.045,.14,brass).rotation.x=1.571;box(0,.56,.39,.03,.1,.03,brass);ball(0,.4,.39,.035,.06,.035,k.honey)
  cy(0,.13,.38,.12,.11,.24,k.honey);cy(0,.27,.38,.125,.125,.04,c)
  for(let i=0;i<5;i++)hex(-.24+i*.12,.9+(i%2)*.1,.3-.08*Math.abs(i-2)*Math.abs(i-2)*.25,.065,.02,k.comb).rotation.x=1.571
 }
 if(j===23){ // Flor gigante
  cy(0,.18,0,.3,.22,.36,c);cy(0,.36,0,.32,.32,.05,k.stripe)
  cy(0,.9,0,.035,.045,1.1,'#5d8a3c')
  for(const s of [-1,1])ball(.2*s,.7+.1*s,0,.2,.035,.1,'#6fa04a').rotation.z=s*.5
  part(0,1.55,.06,()=>{
   for(let i=0;i<8;i++)ball(.3*Math.sin(i*.785),.3*Math.cos(i*.785),0,.13,.24,.05,i%2?k.petal:iv).rotation.z=-i*.785
   ball(0,0,.04,.2,.2,.09,k.honey)
   part(.1,.08,.14,()=>{
    ball(0,0,0,.07,.06,.09,k.comb);cy(0,0,-.01,.066,.066,.03,k.stripe).rotation.x=1.571;ball(0,0,.08,.05,.05,.05,k.stripe)
    for(const s of [-1,1])ball(.06*s,.07,-.02,.06,.01,.04,k.wing).rotation.z=s*.5
   },1,.4)
  }).rotation.x=-.25
 }
 if(j===24){ // Banco de troncos
  for(const s of [-1,1]){cy(.46*s,.13,.06,.17,.2,.26,k.bark);cy(.46*s,.262,.06,.15,.15,.012,k.pale)}
  const log=cy(0,.4,.06,.34,.34,1.42,k.bark);log.rotation.z=1.571;log.scale.x=.5
  for(const s of [-1,1]){const end=cy(.715*s,.4,.06,.3,.3,.02,k.pale);end.rotation.z=1.571;end.scale.x=.5;const core=cy(.728*s,.4,.06,.15,.15,.012,k.timber);core.rotation.z=1.571;core.scale.x=.5}
  box(0,.6,.08,1.22,.1,.56,c,cloth,.045)
  for(const s of [-1,1])cy(.6*s,.74,-.38,.055,.07,.96,k.bark)
  for(const h of [.82,1.08])cy(0,h,-.38,.07,.07,1.34,h>1?k.timber:k.bark).rotation.z=1.571
  ball(.3,.72,.02,.2,.1,.18,k.ochre,cloth)
  cy(-.62,.33,.42,.03,.04,.14,iv);ball(-.62,.42,.42,.09,.05,.09,k.rust)
 }
 if(j===25){ // Radio a pilas
  cy(0,.1,0,.34,.38,.2,k.bark);cy(0,.205,0,.31,.31,.012,k.pale)
  box(0,.52,0,.68,.5,.3,c,null,.07)
  box(0,.52,.152,.6,.42,.02,k.cream,null,.02)
  cy(-.12,.54,.165,.15,.15,.02,k.dark).rotation.x=1.571
  for(const a of [.05,.1])ring(-.12,.54,.178,a,.008,k.pale)
  for(const [x,y] of [[.17,.62],[.17,.44]]){cy(x,y,.175,.055,.055,.04,brass).rotation.x=1.571;box(x,y+.03,.198,.012,.04,.01,k.dark)}
  box(.17,.53,.166,.16,.012,.01,k.rust)
  mesh(geos.handle??=new T.TorusGeometry(.2,.022,8,16,Math.PI),k.bark,0,.76,0)
  cy(.27,1.08,-.08,.008,.012,.66,iron).rotation.z=-.22;ball(.345,1.4,-.08,.03,.03,.03,k.rust)
  box(-.34,.5,0,.02,.3,.2,k.bark)
 }
 if(j===26){ // Catalejo de mirador
  part(0,0,-.05,()=>spyglass(k,c),1.12)
  box(.02,.09,.42,.4,.06,.3,k.pale,wood,.02);for(const s of [-1,1])box(.02+.15*s,.04,.42,.05,.08,.28,k.bark)
 }
 if(j===27){ // Mapa del bosque
  for(const s of [-1,1]){cy(.36*s,.62,-.02,.03,.04,1.26,k.bark).rotation.x=-.17;cy(.36*s,.56,-.3,.025,.035,1.16,k.bark).rotation.x=.24}
  box(0,.34,.1,.9,.05,.08,k.bark,wood)
  part(0,.9,-.03,()=>{
   box(0,0,0,.94,.8,.04,k.timber,wood,.015);box(0,0,.024,.84,.7,.012,k.cream,null,.004)
   for(const [x,y,a,b] of [[-.26,.16,.13,.1],[-.12,.22,.1,.08],[-.3,-.02,.1,.09],[.2,-.2,.14,.1],[.3,-.12,.09,.08]])ball(x,y,.034,a,b,.012,x<0?k.pine:c)
   for(let i=0;i<9;i++){const t=i/8;ball(-.36+.74*t,-.2+.42*t+.07*Math.sin(t*7),.034,.055,.03,.008,'#6fb7cf').rotation.z=.5+.5*Math.cos(t*7)}
   for(let i=0;i<5;i++)ball(.02+.065*i,.2-.03*i*i*.3,.036,.014,.014,.006,k.rust)
   for(const t of [-1,1])box(.31,.12,.036,.09,.02,.006,k.rust).rotation.z=t*.785
   ring(-.28,-.24,.036,.06,.01,k.ochre);gem(-.28,-.24,.036,.022,.07,k.rust).scale.z=.006
  }).rotation.x=-.17
  cy(.24,.16,.34,.13,.11,.32,k.pale);for(const h of [.07,.25])cy(.24,h,.34,.135,.125,.03,k.bark)
  for(let i=0;i<3;i++)cy(.2+.05*i,.4+.02*i,.33+.03*(i%2),.035,.035,.36,i%2?k.cream:iv).rotation.z=-.2+.2*i
 }
 if(j===28){ // Hamaca de porche
  for(const s of [-1,1]){
   for(const t of [-1,1])cy(.7*s,.82,.3*t,.04,.05,1.68,k.cream).rotation.x=-t*.19
   box(.7*s,.05,0,.09,.08,.96,k.cream,wood);rod([.56*s,1.62,0],[.56*s,.72,.02],.012,iron)
  }
  cy(0,1.63,0,.05,.05,1.56,k.cream).rotation.z=1.571
  part(0,.5,.02,()=>{
   box(0,0,.06,1.22,.07,.52,k.sage,wood,.02)
   part(0,.03,-.2,()=>{box(0,.3,0,1.22,.6,.06,k.sage,wood,.02);for(let i=-2;i<=2;i++)box(i*.24,.3,.034,.03,.56,.01,k.cream)}).rotation.x=-.2
   box(0,.08,.08,1.08,.08,.42,c,cloth,.04)
   for(const s of [-1,1]){box(.6*s,.24,.06,.06,.06,.54,k.cream,wood);box(.6*s,.12,.3,.05,.22,.05,k.cream)}
   ball(-.3,.22,-.04,.19,.19,.09,k.cream,cloth).rotation.x=-.2;ball(.32,.2,-.03,.16,.16,.08,k.brick,cloth).rotation.x=-.2
  }).rotation.x=.05
 }
 if(j===29){ // Canasta de picnic
  box(0,.012,0,.8,.02,.8,k.cream,cloth,.005)
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)if((a+b)%2)box((a-1.5)*.2,.024,(b-1.5)*.2,.2,.006,.2,c,cloth,0)
  box(-.08,.22,-.1,.5,.34,.36,k.straw,cloth,.05)
  for(const h of [.12,.3])box(-.08,h,-.1,.52,.035,.38,k.back,null,.01)
  part(-.08,.39,-.28,()=>box(0,.015,.18,.5,.03,.36,k.straw,cloth,.01)).rotation.x=-1.15
  mesh(geos.handle??=new T.TorusGeometry(.2,.022,8,16,Math.PI),k.back,-.08,.38,-.1)
  cy(0,.46,-.08,.045,.045,.42,'#dba25c').rotation.z=.9
  cy(-.22,.46,-.06,.045,.05,.26,k.teal);cy(-.22,.63,-.06,.02,.03,.1,k.teal)
  box(-.08,.385,.02,.44,.02,.2,c,cloth,.005).rotation.x=.5
  ball(.27,.105,.22,.08,.075,.08,k.brick);cy(.27,.19,.22,.008,.008,.05,k.wing)
  ball(.12,.1,.3,.075,.07,.075,k.beak)
  cy(.28,.04,-.18,.11,.09,.02,iv);ball(.28,.07,-.18,.07,.035,.07,'#dba25c')
 }
 if(j===30){ // Veleta del jardín
  cy(0,.1,0,.27,.31,.2,k.stone)
  for(let i=0;i<6;i++){const a=i*1.047;ball(.3*Math.sin(a),.08,.3*Math.cos(a),.08,.07,.08,i%2?k.leaf:'#86ad62');ball(.3*Math.sin(a),.17,.3*Math.cos(a),.045,.045,.045,[c,k.brick,k.cream][i%3])}
  cy(0,.9,0,.03,.04,1.44,k.wing)
  box(0,1.3,0,.52,.026,.026,iron);box(0,1.3,0,.026,.026,.52,iron)
  for(const [x,z] of [[.28,0],[-.28,0],[0,.28],[0,-.28]])ball(x,1.3,z,.04,.04,.04,brass)
  ball(0,1.63,0,.05,.05,.05,brass)
  part(0,1.52,0,()=>{
   box(0,0,0,.74,.03,.03,brass);cy(.42,0,0,.004,.07,.15,brass).rotation.z=-1.571;box(-.36,0,0,.18,.17,.02,brass)
   ball(0,.2,0,.16,.12,.09,c);ball(.14,.3,0,.08,.08,.075,c);cy(.24,.3,0,.003,.03,.08,k.beak).rotation.z=-1.571
   ball(-.19,.25,0,.11,.03,.05,c).rotation.z=-.5;ball(.15,.32,.07,.016,.018,.012,iron)
   for(const x of [-.04,.05])cy(x,.07,0,.008,.008,.1,brass)
  },1,.45)
 }
 if(j===31){ // Bebedero de pájaros
  cy(0,.05,0,.3,.34,.1,k.stone);cy(0,.4,0,.09,.14,.62,k.stone);cy(0,.74,0,.42,.15,.14,k.stone)
  ring(0,.81,0,.4,.035,k.stone).rotation.x=1.571;cy(0,.816,0,.38,.38,.02,k.glassy)
  ring(-.08,.828,-.05,.11,.006,iv).rotation.x=1.571;ring(-.08,.828,-.05,.19,.005,iv).rotation.x=1.571
  part(.27,.845,.2,()=>thrushHost(k,true),.3,-.9)
  for(let i=0;i<6;i++){const a=i*1.1;ball(.12*Math.sin(a),.14+i*.09,.12*Math.cos(a),.07,.05,.03,i%2?k.leaf:'#86ad62').rotation.y=a}
  ball(-.3,.07,.22,.09,.07,.09,c);ball(.34,.06,-.1,.07,.06,.07,k.brick)
 }
 if(j===32){ // Sofá de vellón
  for(const s of [-1,1])for(const t of [-1,1])cy(.56*s,.1,.3*t,.045,.06,.2,k.bark)
  box(0,.3,.02,1.36,.2,.82,k.lilac,cloth,.09)
  for(let i=-2;i<=2;i++){ball(i*.26,.47,.1,.19,.13,.34,k.wool,cloth);ball(i*.28,.88-.06*Math.abs(i),-.34,.22,.27,.16,k.wool,cloth)}
  for(const s of [-1,1])ball(.66*s,.56,.04,.15,.2,.4,k.wool,cloth)
  box(.3,.68,.0,.3,.3,.1,c,cloth,.04).rotation.set(-.4,-.3,0)
  box(-.3,.68,.0,.3,.3,.1,k.teal,cloth,.04).rotation.set(-.4,.3,0)
 }
 if(j===33){ // Canasto de ovillos
  cy(0,.2,0,.34,.27,.4,k.straw);ring(0,.4,0,.34,.035,k.bark).rotation.x=1.571;ring(0,.1,0,.3,.02,k.bark).rotation.x=1.571
  ;[[-.14,.46,.06,c],[.15,.47,-.05,k.lilac],[.02,.6,.0,k.teal],[.0,.43,-.2,k.mustard],[.36,.11,.28,k.cream]].forEach(([x,y,z,col],i)=>{
   const size=i===4?.11:.15;ball(x,y,z,size,size,size,col,cloth)
   for(const a of [.5,1.9])ring(x,y,z,size+.002,.01,i%2?iv:k.bark).rotation.set(a+i,a*2,0)
  })
  for(const s of [-1,1]){rod([.1*s,.5,-.1],[.24*s+.1,.98,-.2],.011,k.needle);ball(.24*s+.1,.98,-.2,.025,.025,.025,k.bark)}
  for(let i=0;i<5;i++)ball(.3-.03*i*i*.3,.02,.18-.04*i,.02,.012,.03,k.cream)
 }
 if(j===34){ // Telar
  for(const s of [-1,1]){box(.44*s,.04,0,.08,.08,.74,k.bark,wood);box(.44*s,.78,-.08,.07,1.5,.07,k.bark,wood)}
  cy(0,1.5,-.08,.04,.04,1,k.timber).rotation.z=1.571;cy(0,.32,-.08,.07,.07,.9,k.cream).rotation.z=1.571
  for(let i=-6;i<=6;i++)cy(i*.056,.92,-.08,.006,.006,1.14,k.cream)
  ;[c,k.lilac,k.cream,k.teal,k.mustard,c,k.lilac].forEach((col,i)=>box(0,.44+i*.085,-.07,.76,.086,.022,col,cloth,0))
  box(0,1.12,-.06,.88,.05,.05,k.timber,wood);box(.12,1.2,-.03,.26,.03,.05,k.bark,null,.012)
  box(0,.3,.34,.56,.05,.24,k.timber,wood,.02);for(const s of [-1,1])for(const t of [-1,1])cy(.23*s,.14,.34+.08*t,.022,.028,.28,k.bark)
  ball(-.34,.1,.3,.1,.1,.1,k.teal,cloth);ring(-.34,.1,.3,.102,.01,iv).rotation.set(.6,.4,0)
 }
 if(j===35){ // Rueca
  box(0,.5,0,.9,.07,.26,k.timber,wood,.02).rotation.z=.18
  cy(-.36,.2,0,.03,.04,.44,k.bark);for(const t of [-1,1])cy(.36,.28,.09*t,.03,.04,.6,k.bark)
  for(const t of [-1,1])cy(.24,.86,.1*t,.025,.03,.66,k.bark)
  ring(.24,1.02,0,.38,.03,k.timber);ring(.24,1.02,0,.33,.012,k.bark)
  for(let i=0;i<4;i++)box(.24,1.02,0,.03,.7,.025,k.timber).rotation.z=i*.785
  cy(.24,1.02,0,.05,.05,.26,k.bark).rotation.x=1.571
  cy(-.3,.7,0,.025,.03,.46,k.bark);cy(-.3,.94,0,.06,.06,.2,k.cream).rotation.x=1.571;ball(-.3,.94,0,.085,.085,.07,k.wool,cloth)
  cy(-.44,.98,-.06,.016,.02,1.04,k.bark);ball(-.44,1.52,-.06,.17,.22,.17,k.wool,cloth);ball(-.4,1.4,.02,.12,.12,.12,k.wool,cloth)
  rod([-.42,1.4,-.02],[-.3,.96,.0],.006,k.cream)
  box(.05,.06,.24,.42,.03,.16,k.timber,wood,.01).rotation.x=.15;rod([.24,.1,.24],[.24,.7,.1],.01,k.bark)
  ball(.3,.1,-.3,.1,.1,.1,c,cloth);ring(.3,.1,-.3,.102,.01,iv).rotation.set(.6,.4,0)
 }
}
// Piezas para todas las casas: toman el color elegido, como los muebles de siempre.
function heartGeo(){
 if(geos.heart)return geos.heart
 const h=new T.Shape();h.moveTo(0,0)
 h.bezierCurveTo(-.75,.45,-.8,1.1,-.35,1.12);h.bezierCurveTo(-.1,1.13,0,.96,0,.86)
 h.bezierCurveTo(0,.96,.1,1.13,.35,1.12);h.bezierCurveTo(.8,1.1,.75,.45,0,0)
 return geos.heart=new T.ExtrudeGeometry(h,{depth:.14,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3,curveSegments:14})
}
function starGeo(){
 if(geos.star)return geos.star
 const h=new T.Shape()
 for(let i=0;i<10;i++){const a=i*Math.PI/5,rad=i%2?.115:.25;h[i?'lineTo':'moveTo'](rad*Math.sin(a),rad*Math.cos(a))}
 h.closePath()
 return geos.star=new T.ExtrudeGeometry(h,{depth:.08,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2})
}
const rainbow=['#d8453b','#ef8a34','#f2c53d','#7fb851','#3fa7a0','#4a7fc4','#7a5bb5','#c56ab0']
function giftPiece(j,v){
 const c=tones[v],second=tones[(v+3)%tones.length]
 if(j===0){ // Sofá corazón
  for(const s of [-1,1])for(const t of [-1,1])cy(.56*s,.09,.3*t,.04,.055,.18,wal)
  box(0,.3,.04,1.36,.22,.8,c,cloth,.1);box(0,.46,.12,1.1,.12,.56,iv,cloth,.06)
  mesh(heartGeo(),c,0,.36,-.47)
  for(const s of [-1,1])box(.62*s,.52,.1,.2,.3,.7,c,cloth,.09)
  const mini=mesh(heartGeo(),iv,.28,.5,.06);mini.scale.setScalar(.3);mini.rotation.set(-.3,-.25,0)
 }
 if(j===1){ // Pileta inflable con flotador de ballena
  const water='#8fd8ea',whale='#4f8fb3'
  cy(0,.03,0,.62,.62,.04,c)
  ;[[.14,c],[.34,iv],[.54,c]].forEach(([y,col])=>ring(0,y,0,.58,.125,col).rotation.x=1.571)
  cy(0,.53,0,.47,.47,.02,water);cy(.5,.36,.5,.03,.03,.06,iv).rotation.set(1.571,0,-.785)
  part(.08,.55,.04,()=>{
   ring(0,.05,0,.25,.1,whale).rotation.x=1.571
   ball(0,.12,.33,.2,.18,.2,whale);ball(0,.05,.38,.16,.1,.15,iv)
   for(const s of [-1,1]){ball(.12*s,.17,.48,.03,.035,.02,iron);ball(.19*s,.07,.36,.05,.02,.09,whale).rotation.z=s*.6}
   cy(0,.33,.3,.012,.012,.1,iv);for(const [x,y] of [[-.06,.44],[0,.5],[.06,.44]])ball(x,y,.3,.03,.04,.03,water)
   ball(0,.2,-.3,.07,.16,.07,whale).rotation.x=-.5;for(const s of [-1,1])ball(.1*s,.34,-.4,.12,.035,.07,whale).rotation.z=s*.5
  },1,.6)
  ball(-.28,.61,-.2,.12,.12,.12,iv);for(const a of [0,1.047,2.094])ring(-.28,.61,-.2,.122,.012,rainbow[a?a>2?5:2:0]).rotation.y=a
 }
 if(j===2){ // Caja sorpresa
  box(0,.2,0,.44,.4,.44,c,null,.03)
  for(const [x,z,turn] of [[0,.222,0],[.222,0,1.571],[-.222,0,-1.571]]){const o=gem(x,.2,z,.1,.1,rainbow[2]);o.scale.z=.012;o.rotation.y=turn}
  for(const h of [.03,.37])box(0,h,0,.46,.04,.46,second,null,.012)
  part(0,.4,-.22,()=>box(0,.025,.22,.46,.05,.46,second,null,.02)).rotation.x=-1.95
  cy(.25,.22,0,.015,.015,.08,iron).rotation.z=1.571;box(.29,.17,0,.015,.12,.015,iron);ball(.31,.11,0,.032,.032,.032,rainbow[0])
  for(let i=0;i<7;i++)ring(.012*Math.sin(i*1.3),.44+i*.055,.01*Math.cos(i*1.3),.1-.005*i,.013,'#c9d0d4').rotation.set(1.571+.1*Math.sin(i*2),0,.1*Math.cos(i*2))
  // Payaso estrella: cara en una estrella amarilla, cuello de volados y guantes.
  for(let i=0;i<8;i++)ball(.12*Math.sin(i*.785),.82,.12*Math.cos(i*.785),.06,.045,.06,i%2?iv:rainbow[4])
  mesh(starGeo(),mat(rainbow[2]),0,1.05,-.04)
  for(const s of [-1,1]){
   ball(.065*s,1.08,.075,.022,.03,.015,iron);ball(.12*s,1.02,.07,.03,.022,.012,'#f6a6a0')
   rod([.1*s,.84,0],[.3*s,.95,.06],.012,'#c9d0d4');ball(.32*s,.97,.06,.05,.05,.05,iv)
  }
  ball(0,1.03,.085,.036,.036,.03,rainbow[0])
  mesh(geos.smile??=new T.TorusGeometry(.06,.009,6,12,Math.PI),iron,0,1.0,.07).rotation.z=Math.PI
  for(let i=0;i<5;i++){const a=i*1.2566;ball(.25*Math.sin(a),1.05+.25*Math.cos(a),0,.035,.035,.035,i?rainbow[4+i%3]:rainbow[0])}
 }
 if(j===3){ // Xilófono
  for(const t of [-1,1]){
   box(0,.42,t*.235,1.14,.06,.05,wal,wood).rotation.y=t*.118
   cy(-.52,.2,t*.3,.03,.035,.4,wal);cy(.52,.2,t*.17,.03,.035,.4,wal)
  }
  box(-.54,.3,0,.05,.05,.62,wal,wood);box(.54,.3,0,.05,.05,.36,wal,wood)
  rainbow.forEach((col,i)=>{
   const x=-.49+i*.14,len=.76-.052*i
   box(x,.475,0,.115,.04,len,col,null,.014)
   for(const t of [-1,1])ball(x,.5,t*(len/2-.07),.014,.008,.014,brass)
  })
  rod([-.42,.53,.3],[.02,.51,-.06],.012,oak);ball(.02,.52,-.06,.045,.045,.045,c)
  rod([.5,.53,.3],[.16,.51,-.1],.012,oak);ball(.16,.52,-.1,.045,.045,.045,second)
 }
 if(j===4){ // Cucheta
  for(const s of [-1,1])for(const t of [-1,1])box(.72*s,1.05,1.02*t,.1,2.1,.1,oak,wood)
  ;[.3,1.4].forEach((y,level)=>{
   box(0,y,0,1.42,.12,2.02,oak,wood)
   box(0,y+.14,0,1.3,.18,1.92,iv,cloth,.07)
   box(0,y+.2,.3,1.31,.14,1.3,level?second:c,cloth,.07);box(0,y+.275,-.3,1.315,.03,.14,iv,cloth,.01)
   box(0,y+.29,-.7,.8,.14,.38,iv,cloth,.07)
   for(const t of [-1,1])box(0,y+.36,1.02*t,1.36,t<0?.56:.36,.06,oak,wood)
  })
  // Barandas de la cama de arriba, de poste a poste.
  for(const s of [-1,1]){box(.72*s,1.92,0,.05,.07,1.94,oak,wood);box(.72*s,1.74,0,.05,.05,1.94,oak,wood)}
  // Escalera al pie de la cama.
  for(const x of [.2,.58])box(x,1.02,1.1,.05,2.04,.05,wal,wood)
  for(let i=0;i<5;i++)box(.39,.3+i*.37,1.1,.4,.05,.05,wal,wood)
  box(-.3,1.72,.1,.5,.06,.4,iv,cloth,.02)
 }
}
function tailorBow(x,y,z){
 const parent=root;root=groupAt(parent,x,y,z);root.name='facade-palm';root.scale.setScalar(1.38)
 for(let s of [-1,1]){
  ball(.765*s,.714,0,.873,.586,.31,'#ed2684').rotation.z=s*.3
  ball(.869*s,.781,.116,.513,.321,.237,'#a72165').rotation.z=s*.3
  box(.483*s,.343,-.049,.477,1.09,.122,'#e43896').rotation.z=s*.68
 }
 ball(0,.56,.148,.418,.418,.37,'#ffbcdc')
 gem(0,.56,.5,.19,.249,iv)
 root=parent
}
function storyRoof(kind,r,y,c){
 const {x,w,d}=r,z=d/2+.08
 if(homeRoof(kind,r,y,c))return
 if(['mill','mint','cloud','porch'].includes(kind)&&r.y+r.h>=plan.bounds.top-.01){
  characterRoof(kind,r,y)
 }else if(kind==='mint'){
  for(let j=0;j<4;j++){
   box(x,y+.209+j*.42,0,w*(1-j*.17),.42,d*.92-j*.48,c)
   box(x,y+.409+j*.42,0,w*(1-j*.17)+.15,.081,d*.92-j*.48+.1,brass)
  }
  cy(x,y+1.896,0,.87,.87,.264,brass).rotation.x=1.571
  gem(x,y+1.9,.123,.426,.59,'#8beddb')
 }else if(kind==='palm'){
  if(x>0)tailorBow(x,y+1.39,z-.36)
  else for(let j=-2;j<=2;j++)ball(x+j*.74,y+1.36,z,.153,.153,.153,glow)
  for(const s of [-1,1])for(let t of [-1,1])cy(x+s*(w/2-.21),y+.61,t*(d/2-.21),.062,.062,1.22,iv)
  for(let j=0;j<10;j++)box(x+(j-4.5)*w/10,y+1.27,0,w/10+.007,.146,d+.6,j%2?iv:c)
  box(x,y+.16,z,w,.316,.08,c)
 }else if(kind==='secret'){
  const pitch=kind==='secret'?.79:.354,rise=w/2*Math.tan(pitch)
  for(let s of [-1,1]){
   const length=w/2/Math.cos(pitch)+.43
   box(x+s*w/4,y+rise/2,0,length,.175,d+.65,c,wood).rotation.z=-s*pitch
   box(x+s*w/4,y+rise/2,z+.264,length,.176,.14,iv).rotation.z=-s*pitch
  }
  box(x,y+rise,0,.26,.31,d+.77,c)
  for(let j=-10;j<=10;j++)box(x+j*w/21,y+rise*(1-Math.abs(j)/11)/2,z-.22,w/21+.001,rise*(1-Math.abs(j)/11),.18,kind==='secret'?'#74548e':'#ffdf9f',wood,0)
  ball(x,y+.48*rise,z-.112,.587,.587,.159,glow);ring(x,y+.48*rise,z,.612,.094,brass)
  box(x+.63,y+.48*rise-.63,z,.19,.797,.19,oak,wood).rotation.z=.785
  ball(x,y+.48*rise+.11,z+.038,.164,.166,.059,iron)
  cy(x,y+.48*rise-.134,z+.049,.066,.173,.34,iron).scale.z=.38
 }else if(kind==='airship'){
  for(let s of [-1,1])cy(x+s*1.92,y+.64,0,.053,.053,1.29,wal)
  ball(x,y+1.59,0,4.61,1.47,1.64,c)
  for(let j=-3;j<=3;j++){
   const radius=Math.sqrt(1-(j*1.13/4.61)**2)
   ring(x+j*1.13,y+1.59,0,1.65*radius,.065,iv).rotation.y=1.571
  }
  gem(x-4.21,y+1.6,0,.95,1.59,brass)
  ring(x,y+1.59,1.72,.821,.104,brass)
  for(let j=0;j<4;j++)box(x,y+1.59,1.745,.1,2.272,.118,iv,wood).rotation.z=j*.7854
  ball(x,y+1.59,1.87,.236,.236,.13,brass)
 }else if(kind==='orbit'){
  ball(x,y,0,w/2,1.58,d/2,c)
  ring(x,y+.29,0,w/2+.41,.132,glow).rotation.x=1.571
  for(let j=-3;j<=3;j++)ball(x+j*.716,y+.67,Math.sqrt(.803-(j*.716/(w/2))**2)*d/2,.213,.216,.187,sea)
  for(const s of [-1,1]){
   cy(x+s*1.411,y+1.943,0,.071,.095,1.663,iron).rotation.z=-s*.448
   ball(x+s*1.769,y+2.681,0,.331,.331,.331,glow)
   ball(x+s*.726,y+1.227,1.194,.474,.34,.218,'#143857')
   ball(x+s*.726,y+1.244,1.351,.156,.148,.095,'#76fdfd')
  }
 }
}
function storyTrim(kind,w,h,d,c){
 const back=-d/2+.17
 const ink=homeInk[kind]
 const edge={mill:'#ffc632',mint:brass,cloud:'#ffa7cc',palm:'#f04592',porch:iv,airship:oak,secret:wal,orbit:'#4fdef0',gelato:ink?.cream,carousel:ink?.gold,barn:ink?.cream,sub:ink?.teal,den:ink?.stone,hive:ink?.stripe,lookout:ink?.timber,thrush:ink?.cream,wool:ink?.cream}[kind]
 for(const s of [-1,1]){
  const x=s*(w/2-.09)
  box(x,h/2,d/2-.075,.193,h,.23,edge,wood)
  for(let y of [.145,h-.148])box(x,y,d/2-.073,.244,.18,.265,c)
  const z=d/2+.088
  if(kind==='mill')for(let j=0;j<5;j++)ball(x,h-.38-j*.287,z-.041,.065,.066,.026,'#be6423')
  if(kind==='mint')for(let j=0;j<3;j++)ring(x,h-.349-j*.272,z,.093,.022,brass)
  if(kind==='porch'||kind==='cloud'){
   ball(x,h-.23,z,.113,.089,.041,c)
   for(let j=-1;j<=1;j++)ball(x+j*.094,h-.091-Math.abs(j)*.051,z,.042,.054,.032,c)
  }
  if(kind==='palm'){
   for(let j=-1;j<=1;j++)ball(x,h-.411+j*.197,z,.079,.079,.061,iv)
   for(let t of [-1,1])ball(x+.094*t,h-.144,z+.044,.114,.076,.045,'#ffafed').rotation.z=t*.32
   ball(x,h-.144,z+.093,.059,.059,.037,brass)
  }
  if(ink)homeTrim(kind,x,h,z,ink,c)
 }
 box(0,h-.056,back,w-.32,.105,.042,edge)
 if(kind==='cloud'||kind==='palm')for(let j=0;j<Math.floor(w*2);j++)ball(-w/2+.23+.5*j,.125,back+.058,.245,.154,.069,j%2?iv:edge)
 if(kind==='mint'||kind==='secret')for(let y of [.276,.341])box(0,y,back,w-.3,.037,.046,edge)
 if(kind==='mill'||kind==='orbit'||kind==='carousel')for(let j=0;j<Math.floor(w);j++)ball(j-(Math.floor(w)-1)/2,h-.066,back+.031,.049,.049,.041,glow)
 if(kind==='barn'||kind==='den')for(let y of [.276,.341])box(0,y,back,w-.3,.037,.046,edge)
 if(kind==='carousel'&&h>4){
  // La pista tiene doble altura: la parte alta lleva banderines, luces y un medallón de feria.
  const flags=Math.floor(w*1.7),tints=[ink.rose,ink.sky,ink.lilac,ink.gold]
  for(let j=0;j<flags;j++){
   const u=j/(flags-1)*2-1,x=u*(w/2-.55),y=h*.69-.42*(1-u*u)
   const flag=mesh(geos.pennant??=new T.ConeGeometry(.17,.36,3),tints[j%4],x,y-.2,back+.06)
   flag.rotation.x=Math.PI;flag.scale.z=.16
   ball(x,y,back+.06,.045,.045,.035,ink.gold)
  }
  cy(0,h*.82,back+.05,.62,.62,.05,ink.cream).rotation.x=1.571
  for(let j=0;j<8;j++)box(.37*Math.sin(j*.7854),h*.82+.37*Math.cos(j*.7854),back+.085,.2,.34,.02,tints[j%3]).rotation.z=-j*.7854
  ring(0,h*.82,back+.085,.62,.045,ink.gold)
  ball(0,h*.82,back+.1,.13,.13,.06,ink.gold)
  for(let j=0;j<Math.floor(w);j++)ball(j-(Math.floor(w)-1)/2,h*.56,back+.031,.049,.049,.041,glow)
 }
 if(kind==='gelato')for(let j=0;j<Math.floor(w*2.4);j++)ball(-w/2+.3+j*(w-.6)/Math.max(1,Math.floor(w*2.4)-1),h-.13,back+.03,.085,.1+.05*(j%3),.03,[c,ink.mint,ink.cream][j%3])
 if(kind==='sub')for(let j=0;j<Math.floor(w*2);j++)ball(-w/2+.4+j*.5,h-.066,back+.031,.04,.04,.03,brass)
 if(kind==='hive')for(let j=0;j<Math.floor(w*2.2);j++)hex(-w/2+.36+j*(w-.72)/Math.max(1,Math.floor(w*2.2)-1),h-.13,back+.03,.1,.04,j%2?ink.comb:ink.honey).rotation.x=1.571
}
function houseShell(accent,stone){
 const {rooms:layout,bounds:{left,right,center,width,top,floors},kind,stairs}=plan
 const trim=['ice','reef','gelato','thrush','wool'].includes(kind)?iv:['tree','linen','oak','barn','den','lookout'].includes(kind)?wal:brass
 hall=root=groupAt(cottage)
 shadow(center,-.48,0,width*1.56,11)
 box(center,-.32,0,width+.48,.24,Math.max(...layout.map(o=>o.d))+.38,wal,wood,.04)
 if(stairs){
  const sign=Math.sign(stairs)
  const stair=groupAt(hall,stairs,0,0)
  root=stair
  for(let floor=1;floor<floors;floor++){
   const landing=floor*3.52
   const direction=floor%2===1?1:-1
   for(let k=0;k<16;k++){
    const y=landing-3.52+(k+1)*.22-.075,z=(1.875-k*.25)*direction
    box(0,y,z,1.42,.15,.3,kind==='ice'?ice:oak,wood)
    if(k%2===0)cy(sign*.64,y+.49,z,.03,.04,.93,trim)
   }
   box(.64*sign,landing-.77,0,.073,.078,5.34,trim).rotation.x=.722*direction
   const row=layout.filter(r=>r.level===floor)
   const edge=sign>0?Math.max(...row.map(r=>r.x+r.w/2)):Math.min(...row.map(r=>r.x-r.w/2))
   const span=Math.abs(edge-stairs)+.72
   box(edge-stairs+sign*span/2,landing-.108,-1.51*direction,span,.216,1.48,oak,wood)
  }
  for(const z of [-2.17,2.17])cy(.65*sign,top/2-1.36,z,.079,.12,top-2.72,trim)
 }
 ceiling=root=groupAt(cottage)
 for(const r of layout){
  if(r.style==='deck')continue
  let y=r.y+r.h
  box(r.x,y-.109,0,r.w+.09,.198,r.d+.14,accent,wood)
  const next=layout.filter(u=>u.y>=y-.005&&u.y<y+.005&&Math.abs(r.x-u.x)<(u.w+r.w)/2-.04)
  if(next.length)continue
  if(kitWorld>=10){storyRoof(kind,r,y,accent);continue}
  if(['tree','linen','oak'].includes(kind)){
   // Cada faldón va desde la cumbrera hasta el alero, sin cruzar el otro.
   const slope=kind==='tree'?.35:.52,run=r.w/2+.24
   const ridge=y+r.w/2*Math.tan(slope),mid=ridge-run/2*Math.tan(slope)
   const len=run/Math.cos(slope)
   for(const t of [-1,1]){
    const x=r.x+t*run/2
    box(x,mid,0,len,.16,r.d+.54,accent,wood).rotation.z=-t*slope
    box(x,mid,r.d/2+.29,len,.18,.13,oak,wood).rotation.z=-t*slope
   }
   box(r.x,ridge,0,.18,.19,r.d+.72,oak,wood)
  }else if(kind==='reef'||kind==='sun'){
   ball(r.x,y,-.15,r.w*.498,1.35,r.d*.48,accent)
   ring(r.x,y+.1,-.15,r.w*.493,.073,brass).rotation.x=Math.PI/2
  }else{
   const count=Math.ceil(r.w/.72)
   for(let j=0;j<count;j++)box(r.x-r.w/2+(j+.5)*r.w/count,y+.17,r.d/2,.41,.42,.32,stone)
  }
 }
 const highest=layout.filter(r=>r.level===floors-1)
 const crown=groupAt(ceiling,highest.length===1?highest[0].x:center,top-6.7,-.32)
 const crownWidth=kind==='linen'?width:highest.reduce((sum,r)=>sum+r.w,0)
 crown.scale.x=Math.min(1.15,crownWidth/({stars:5,clock:12,fire:8,stone:4}[kind]||15))
 if(kind==='tree'){crown.scale.x=.8;crown.position.y+=.24}
 if(kind==='linen'){crown.position.x=center;crown.position.y+=.68}
 if(kind==='sun')crown.position.x=-.8
 if(kind==='fire'||kind==='sun'||kind==='tree'){
  const span=kind==='fire'?10.6:kind==='tree'?4.1:7,offset=kind==='fire'?0:kind==='tree'?2.55:-.8
  box(offset,top-.13,-1.32,span,.26,2.1,accent,wood)
  for(let t of [-1,1])cy(offset+t*(span/2-.15),top-1.76,-1.88,.13,.16,3.52,trim)
 }
 root=crown;if(kitWorld<10&&kind!=='oak')landmark(kitWorld,accent)
 if(kind==='oak'){
  root=ceiling
  cy(-1.3,5,-3.25,.49,1.17,10.7,wal)
  for(let s of [-1,1]){
   cy(s*3.37,4.51,-2.88,.28,.55,10.3,wal).rotation.z=-s*.413
   for(let j=0;j<7;j++)ball(s*(4.31+.92*Math.cos(j*2)),8.09+j*.54,-2.47+1.32*Math.sin(j*2),1.75,1.39,1.53,['#81a24c','#477742','#649753'][j%3])
   cy(s*3.97,1.59,-1.8,.13,.23,3.89,oak).rotation.z=-s*.55
  }
  for(let j=-3;j<=3;j++)ball(j,11.82+.48*Math.cos(j),-2.55,1.86,1.36,1.55,j%2?accent:'#80a445')
  for(let s of [-1,1])cy(-3.62+s*.49,1.78,2,.037,.037,3.56,iv)
  for(let i=0;i<10;i++)box(-3.62,.26+i*.34,2,1.14,.083,.113,oak,wood)
 }
 root=ceiling
 if(['stone','fire','ice'].includes(kind)){
  for(const x of [left+.42,right-.42]){
   let h=kind==='ice'?top+.27:top-2.1
   cy(x,h*.5,-2.33,.71,.79,h,stone)
   cy(x,h,-2.33,.86,.79,.24,trim)
   cy(x,h+1.05,-2.33,.035,1.02,2.21,accent)
   if(kind==='stone'){cy(x,h+2.58,-2.33,.03,.03,1.12,trim);box(x+.36,h+2.9,-2.33,.74,.37,.035,accent)}
  }
 }
 if(kind==='tree'){
  for(const s of [-1,1]){
   cy(s*4.9,3,-1.98,.33,.67,6.65,wal)
   for(let j=0;j<4;j++)ball(s*(4.7+.68*Math.sin(j*4)),5.36+j*.6,-1.8+.7*Math.cos(j*3),1.29,1.26,1.16,j%2?accent:'#83a14b')
  }
 }
 layout.forEach((r,i)=>planRoom(i,r,accent,trim))
 root=scene
}
const dayPanes=Object.fromEntries(Object.entries({reef:0x65d7dc,stars:0x788ac4,ice:0xadf3ff,fire:0xffad61,tree:0xc9e8ae,oak:0xb8dcc1,mill:0xade9fe,mint:0xffda91,cloud:0xbefaff,palm:0x68d8ee,porch:0xceebff,airship:0xfdbf81,secret:0xe7a464,orbit:0x192551,gelato:0xbdf0e6,carousel:0xcfe4ff,barn:0xbfe6ff,sub:0x4fc3d0,den:0xffd9a0,hive:0xffe9a8,lookout:0xd6ecb8,thrush:0xcdeefc,wool:0xe6dcff}).map(([kind,color])=>[kind,new T.MeshBasicMaterial({color})]))
function planRoom(i,r,accent,trim){
 const g=root=groupAt(cottage,r.x,r.y,0),data=kit.rooms[i]
 rooms.push(g)
 const {w,d,style}=r,h=r.h-.21,X=w/2,Z=d/2,paint=paints[data.wall]
 const deck=style==='deck',kind=plan.kind
 const tile=['ice','reef','sun','stone'].includes(kind)
 box(0,-.114,0,w,.213,d,wal,wood)
 const n=Math.ceil(d/(tile ? .8 : .38))
 for(let j=0;j<n;j++)box(0,-.022,(j+.5)*d/n-Z,w-.04,.046,d/n-.009,woods[data.floor],tile?cloth:wood,.003)
 if(tile)for(let j=1;j<Math.round(w/.85);j++)box(j*w/Math.round(w/.85)-X,.002,0,.014,.003,d,wal,null,0)
 // Estructura abierta al frente. Los pasos laterales coinciden entre ambientes.
 for(let t of [-1,1]){
  const x=(X-.075)*t
  const adjacent=plan.rooms.some(q=>q!==r&&Math.abs(q.x-r.x-t*(q.w+w)/2)<.02&&q.y<r.y+r.h&&q.y+q.h>r.y)
  const stairSide=plan.stairs&&Math.sign(plan.stairs)===t&&!adjacent
  const door=stairSide?(r.level%2?-1:1)*(Z-.86):0
  if(deck){
   for(let j=0;j<5;j++)cy(x,.38,(j-2)*d/5,.034,.047,.76,trim)
   box(x,.76,0,.11,.085,d,trim)
  }else if(adjacent||stairSide){
   for(let a of [-1,1]){
    const len=Z-a*door-.63
    box(x,h/2,door+a*(len/2+.63),.15,h,len,paint,cloth)
    box(x,1.17,door+a*.63,.192,2.34,.071,trim)
   }
   box(x,(h+2.34)/2,door,.15,h-2.34,1.26,paint,cloth)
   box(x,2.35,door,.205,.086,1.41,trim)
  }else box(x,h/2,0,.15,h,d,paint,cloth)
  if(!deck){
   box(x,h-.031,0,.18,.09,d,trim,wood)
   box(x,h/2,Z-.04,.17,h,.12,trim,wood)
  }
 }
 const back=-Z+.08
 if(deck){
  box(0,.45,back,w,.9,.16,paint,cloth)
  for(const z of [back,back+1.28]){
   for(const t of [-1,1])cy((X-.108)*t,1.52,z,.076,.088,3.04,trim)
   box(0,3.04,z,w,.142,.19,trim,wood).name='pergolaBeam'
  }
  for(let j=0;j<Math.ceil(w);j++)box(-X+.23+j*(w-.46)/Math.max(1,Math.ceil(w)-1),3.148,back+.64,.086,.085,1.56,trim,wood)
 }else{
  box(0,h/2,back,w,h,.16,paint,cloth)
  box(0,.11,back+.11,w,.22,.092,trim,wood)
  if(kitWorld>=10)storyTrim(kind,w,h,d,accent)
  if(['clock','oak','tree','linen'].includes(kind)){
   // Dintel entre los dos postes, fuera del área de decoración.
   for(const s of [-1,1])box(s*(X-.1),(h-.076)/2,back+.02,.18,h-.076,.204,trim,wood)
   box(0,h-.031,back+.016,w-.33,.09,.194,trim,wood).name='rearBeam'
  }
  if(kind==='ice'||kind==='fire'||kind==='stone')for(let t of [-1,1]){
   cy(t*(X-.21),h/2,back+.16,.13,.171,h,accent)
   cy(t*(X-.21),h-.168,back+.16,.23,.18,.32,trim)
  }
 }
 attachWall(g,kit.rooms[i],i)
 stands[i]=g.children.slice()
 models[i]=data.pieces.map(p=>{const m=furniture(p,true);g.add(m);return m})
 lightRoom(g,i)
}
function sillX(r,i){return r.w>=7?(i%2?1:-1)*r.w*.245:r.w>4.8?(i%2?1:-1)*(r.w/2-1.58):0}

function architecture(){
 castAgain()
 kitLight?.shadow.dispose()
 cottage=new T.Scene;rooms=[];models=[];stands=[];let a=realms[kitWorld],accent=a?.[1]??'#59735f',stone=a?.[2]??'#b78555'
 let key=kitLight=new T.DirectionalLight(kit.night?0xb8cbff:0xffe5cb,kit.night ? .87 : 2.55);key.position.set(4,6,10);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10});key.shadow.normalBias=.012;key.shadow.bias=-.0003
 cottage.add(key,kit.night?new T.HemisphereLight(0xadbdff,0xc07855,.84):new T.HemisphereLight(0xfff4e6,0xd1ab99,1.75))
 document.body.style.background=kit.night?'radial-gradient(ellipse at 50% 43%,#65759b,#19223d 95%)':''
 document.body.classList?.toggle('night',!!kit.night)
 if(plan)return houseShell(accent,stone)
 hall=root=groupAt(cottage)
 shadow(0,-.49,0,23,9);box(0,-.32,0,15.34,.26,5.49,wal,wood)
 box(0,3.22,-2.36,2.22,6.78,.18,accent,cloth)
 for(let j=0;j<18;j++){
 let z=2.08-j*.237,y=(j+1)*.19-.08
 box(0,y,z,1.93,.16,.264,oak,wood)
 if(j%2===0)for(let side of [-1,1]){cy(side*.87,y+.47,z,.028,.039,.91,wal);ball(side*.87,y+.96,z,.061,.061,.061,brass)}
 }
 for(let side of [-1,1])box(side*.87,2.685,.066,.071,.078,5.27,wal,wood).rotation.x=.676
 box(0,3.32,-2.18,2.15,.2,.46,wal,wood)
 for(let j=0;j<8;j++){box(-.96,1.7+j*.18,-1.95,.11,.13,.38,oak,wood)}
 for(let j=0;j<4;j++){let y=4.15+j*.49;box(0,y,-2.13,1.2,.068,.39,wal,wood);for(let i=-2;i<=2;i++)miniature([j===3?3:0,(i+j+5)%8,0],i*.19,y+.034,-2.09,1.14)}
 ceiling=root=groupAt(cottage)
 for(let s of [-1,1]){
 box(s*3.89,6.65,0,7.05,.19,5.13,wal,wood)
 for(let t of [-1,1]){
 let piece=box(4.16*s+t*1.73,7.51,0,4,.19,5.37,accent,wood);piece.rotation.z=-t*.468
 box(4.16*s+t*1.73,7.48,2.71,4.07,.21,.17,oak,wood).rotation.z=-t*.468}
 for(let j=-8;j<=8;j++){let h=1.72-.199*Math.abs(j);box(4.16*s+j*.39,6.74+h/2,-2.28,.393,h,.15,stone,wood,0)}
 ring(s*4.16,7.36,-2.14,.48,.074,brass);cy(s*4.16,7.36,-2.19,.45,.45,.073,glow).rotation.x=Math.PI/2
 if([0,2,3,7].includes(kitWorld)){
 cy(7.24*s,3.78,-1.57,.83,.95,8.15,stone)
 for(let h of [3.34,6.7,7.83])cy(7.24*s,h,-1.57,.96,.96,.18,brass)
 cy(7.24*s,8.98,-1.57,.012,1.16,2.34,accent)
 cy(7.24*s,10.15,-1.57,.027,.027,1.19,brass);box(7.24*s+.42,10.41,-1.57,.81,.42,.05,accent)
 for(let j=0;j<3;j++)box(7.24*s,1.6+2.7*j,-.711,.23,.74,.06,glow)
 }else for(let j=0;j<6;j++){ball(s*(7.21+Math.sin(j)*.39),.38+j*.99,-1.69,1.03,1.15,.81,j%2?'#718149':accent)}
 }
 box(0,6.72,0,2.44,.19,4.99,wal,wood)
 for(let j=-2;j<=2;j++)box(j*.49,7,0,.32,.46,4.99,stone)
 landmark(kitWorld,accent)
 for(let i=0;i<4;i++)makeRoom(i,accent)
 root=scene
}
function makeRoom(i,accent){
 let sign=i%2?1:-1,upper=i>1,r=kit.rooms[i],g=root=groupAt(cottage,sign*4.19,upper?3.42:0)
 rooms.push(g)
 if(!r.pieces.some(p=>p[0]===43))r.pieces.push([43,sign*(upper?1.35:-1.35),-2.83,0,0,[[3,1,0],null,[0,i,0],[0,i+2,0],null,null,[5,3,0]]])
 box(0,-.112,0,6.34,.21,4.94,wal,wood)
 for(let j=0;j<14;j++)box(0,-.024,(j-6.5)*.347,6.13,.05,.342,woods[r.floor],wood,.003)
 box(0,1.626,-2.38,6.24,3.25,.17,paints[r.wall],cloth)
 let paint=paints[r.wall]
 box(3.09*sign,1.63,0,.17,3.26,4.88,paint,cloth)
 // Paso abierto al descanso de la escalera.
 let z=upper?-1.52:1.53
 for(let t of [-1,1]){let len=2.43-t*z-.68;box(-3.09*sign,1.62,z+t*(.68+len/2),.16,3.24,len,paint,cloth);box(-3.09*sign,1.2,z+t*.68,.25,2.4,.083,wal,wood)}
 box(-3.09*sign,2.81,z,.17,.84,1.4,paint,cloth);box(-3.09*sign,2.4,z,.27,.105,1.48,wal,wood)
 for(let t of [-1,1]){box(3.1*t,1.62,2.44,.2,3.24,.12,oak,wood);box(3*t,2.99,0,.14,.16,4.83,iv,wood)}
 box(0,.1,-2.245,6,.18,.09,iv,wood)
 attachWall(g,kit.rooms[i],i)
 stands[i]=g.children.slice()
 models[i]=r.pieces.map(p=>{let m=furniture(p,true);g.add(m);return m})
 lightRoom(g,i)
}
function rebuild(){
 architecture();renderKit();kitSave();kitUI()
}
function openKit(w,night,legacy=false){
 w=Number(w)
 if(!validHome(w)){w=10;legacy=false}
 const stored=legacy?db.kits?.[w]:db.homes?.[w]
 if(legacy&&!cleanKit(stored,w,true))legacy=false
 tap=null;inMenu=false
 $('modal').close();kitWorld=w
 plan=legacy?null:planFor(w)
 roomNames=plan?plan.rooms.map(r=>r.name):['Sala de té','Taller','Dormitorio','Biblioteca']
 db.seenIntro=1
 const enter=data=>{
  kit=data
  if(night!==undefined)kit.night=night
  room=focus=tiny=fresh=-1;keeps=[];redoKits=[];area=0;centerKit();rebuild()
 }
 try{enter(legacy?stored:cleanKit(stored,w,false))}
 catch(error){
  // Un diseño que no se puede armar se aparta sin borrarlo y la casa empieza de nuevo.
  if(legacy)throw error
  if(stored)(db.broken??={})[w]=JSON.stringify(stored)
  enter(seed(w))
  note('No pudimos abrir el diseño guardado de esta casa. Empezás con una casa nueva.')
 }
 if(db.song&&playing!==theme())background()
}
function archive(){
 const links=Object.keys(db.kits||{}).map(w=>btn(realms[w]?.[0]||'Casa Lino','openKit('+Number(w)+',undefined,true)')).join('')
 show('<h2>Diseños anteriores</h2><p>Estas copias conservan el plano anterior, los muebles y los cambios que hiciste. Las casas nuevas se guardan aparte.</p>'+links)
}

function centerKit(){panX=panY=0;kitZoom=1;kitYaw=room<0?-.122:room%2?-.21:.21;kitPitch=room<0?.145:.38}
function go(i){tap=null;room=i;focus=tiny=-1;area=6;centerKit();renderKit();kitUI()}
function current(){return kit.rooms[room]}
function work(){return current().pieces[focus]}
function up(){if(tiny>=0){tiny=-1;focus=-1;centerKit();renderKit();kitUI()}else go(-1)}
function closeup(j){
 if(!trays[current().pieces[j][0]])return
 focus=j;tiny=0;fresh=-1;chosen=0;ink=work()[5][0]?.[1]??0;detailCamera()
 renderKit();kitUI()
}
const slotFocus=new T.MeshBasicMaterial({color:0x00bc93,depthTest:false,depthWrite:false,transparent:true})
let canvasW=0,canvasH=0
function fitCanvas(width,height){
 if(width===canvasW&&height===canvasH)return
 canvasW=width;canvasH=height;r.setSize(width,height,false)
}
function renderKit(){
 if(!kit||!rooms.length)return
 const w=canvas.clientWidth||390,h=canvas.clientHeight||430,ar=w/h
 fitCanvas(w,h)
 castAgain('kit'+[room,tiny,tiny<0?-1:focus])
 hall.visible=ceiling.visible=room<0
 rooms.forEach((g,i)=>{g.visible=room<0||room===i;stands[i].forEach(o=>o.visible=tiny<0);models[i].forEach((m,j)=>m.visible=tiny<0||j===focus)})
 let target=new T.Vector3(0,5.12,0),width=18.5,height=14.1
 if(plan){
  const b=plan.bounds
  target.set(b.center,(b.top+3.6)/2,0)
  width=b.width+4.55;height=b.top+(kitWorld>=10?7.36:6.4)
 }
 if(detail){detail.removeFromParent();detail=null}
 spots=[]
 if(room>=0){
 target.copy(rooms[room].position);target.y+=1.28;width=7.62;height=5.64
 if(plan&&tiny<0){
  const r=plan.rooms[room]
  target.y+=r.h*.42-1.28
  width=r.w+1.6;height=r.h+r.d*.48+.6
 }
 if(tiny>=0){
 let p=work(),k=p[0],h0=trays[k][3],shelf=k===4||k===40
 target.x+=p[1];target.z+=models[room][focus].position.z;target.y+= (shelf?k===4?1.06:.91:h0+.122)-1.25
 width=catalog[k][2]+.4;height=shelf?k===4?2.55:2.14:1.44
 let old=root;detail=root=groupAt(models[room][focus])
 for(let [x,y,z] of cellsFor(k)){
 let i=spots.length,active=i===tiny
 let m=ring(x,y+(shelf?.142:.009),shelf?.285:z,k===4?.061:.109,active?.014:.005,active?slotFocus:iv)
 m.castShadow=false;m.receiveShadow=false;if(active)m.renderOrder=5
 if(!shelf)m.rotation.x=-Math.PI/2
 m.visible=active||!p[5][i];spots.push(m)
 }
 root=old
 }}
 railShift=0
 if(tiny>=0||room<0){
  const rail=$('sound').getBoundingClientRect(),rect=canvas.getBoundingClientRect()
  const covered=rect.width&&rail.left>rect.left?Math.min(.24,Math.max(0,(rect.left+rect.width-rail.left+6)/rect.width)):0
  width/=1-covered;railShift=covered/2
 }
 let u=Math.max(width,height*ar)/kitZoom
 frameCamera(u,u/ar,kitZoom)
 let ang=kitYaw+(tiny>=0?work()[3]*Math.PI/2:0)
 cam.position.set(24*Math.sin(ang)*Math.cos(kitPitch),24*Math.sin(kitPitch),24*Math.cos(ang)*Math.cos(kitPitch)).add(target)
 cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 r.render(cottage,cam);positionTools()
}
// fresh recuerda el hueco recién llenado con un toque: el toque siguiente busca otro hueco libre
// en vez de pisar la miniatura. Elegir un hueco a mano vuelve al modo de reemplazo.
let fresh=-1
function miniSelect(i){fresh=-1;tiny=i;let a=work()[5][i];if(a){chosen=a[0];ink=a[1]}renderKit();kitUI()}
function miniSet(type){
 let stuff=work()[5]
 if(type===-3&&!stuff[tiny]){ink=(ink+1)%dies.length;kitUI();return}
 if((type===-1||type===-2)&&!stuff[tiny])return
 if(type>=0&&fresh===tiny&&stuff[tiny]){
  const count=cellsFor(work()[0]).length
  for(let j=1;j<count;j++)if(!stuff[(tiny+j)%count]){tiny=(tiny+j)%count;break}
 }
 if(type>=0&&stuff[tiny]?.[0]===type&&stuff[tiny][1]===ink){chosen=type;return note('Ese hueco ya tiene '+bits[type]+'. Elegí otro hueco u otra miniatura.')}
 keep()
 if(type===-1)stuff[tiny]=null
 else if(type===-2&&stuff[tiny])stuff[tiny][2]=(stuff[tiny][2]+1)%4
 else if(type===-3){ink=(ink+1)%8;if(stuff[tiny])stuff[tiny][1]=ink}
 else if(type>=0){chosen=type;stuff[tiny]=[type,ink,0];fresh=tiny}
 let old=models[room][focus];old.removeFromParent()
 let replacement=furniture(work(),true);rooms[room].add(replacement);models[room][focus]=replacement
 castAgain();kitSave();renderKit();kitUI()
}
function clearMini(){if(!work()[5].some(Boolean))return;keep();work()[5]=[];tiny=0;rebuild()}
function miniGrid(){
 let k=work()[0],cells=cellsFor(k),cols=trays[k][0],rows=trays[k][1]
 let msg='<h2>Elegí un lugar</h2><p>Los huecos libres tienen un +. Tocá un objeto para cambiarlo.</p><div class="slots" style="grid-template-columns:repeat('+cols+',1fr)">'
 for(let j=0;j<rows;j++)for(let x=0;x<cols;x++){
 let i=([4,40].includes(k)?rows-1-j:j)*cols+x,a=work()[5][i]
 msg+=btn(a?thumb(bitId(a[0]))+bits[a[0]]:'+',"$close();miniSelect("+i+")",tiny===i)}
 show(msg+'</div>'+btn('Vaciar mueble','confirmClear()'))
}
function kitValid(p,id,target=current()){
 if(p[0]===43)return true
 let [,x,z]=p,[a,b]=size(p)
 const r=plan?.rooms[kit.rooms.indexOf(target)]
 const maxX=r?r.w/2-.2:2.975,maxZ=r?r.d/2-.14:2.16
 const back=r?r.d/2-.32:2.16
 if(r&&!rug(p)&&target.pieces.some(t=>t[0]===43&&Math.abs(t[1]-x)<1.06+a/2&&z-b/2< -r.d/2+.65))return false
 return Math.abs(x)+a/2<maxX&&z+b/2<=maxZ&&z-b/2>=-back&&!target.pieces.some((t,j)=>{if(rug(p)!==rug(t))return false;let [w,d]=size(t);return j!==id&&Math.abs(t[1]-x)<(w+a)/2-.0001&&Math.abs(t[2]-z)<(d+b)/2-.0001})
}
// Lugar válido más cercano al actual. Así un mueble pegado a la pared puede girar:
// se corre lo justo, hasta un metro y medio, en vez de negarse.
function nearSpace(q,id){
 if(kitValid(q,id))return q
 const [,x,z]=q;let best=null,far=Infinity
 for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
  const d=i*i+j*j
  if(d>=far)continue
  const t=q.slice();t[1]=Math.round(x*10+i)/10;t[2]=Math.round(z*10+j)/10
  if(kitValid(t,id)){best=t;far=d}
 }
 return best
}
function buy(k){
 const p=findSpace([k,0,0,0,0,[]],room)
 if(!p)return note('No hay espacio para otro mueble. Podés mover uno a otro ambiente.')
 keep();focus=current().pieces.push(p)-1;rebuild()
}
function alter(t){
 let p=work()
 let turned
 if(t===0){turned=nearSpace([p[0],p[1],p[2],p[3]+1],focus);if(!turned)return note('Necesita más espacio para girar. Movelo a un lugar más libre.')}
 keep()
 if(t===0){p[1]=turned[1];p[2]=turned[2];p[3]++}
 if(t===1)p[4]=(p[4]+1)%tones.length
 if(t===2){current().pieces.splice(focus,1);focus=-1}
 rebuild()
}
function finishKit(){focus=tiny=-1;centerKit();renderKit();kitUI()}
function nook(){
 let j=current().pieces.findIndex(p=>p[0]===43)
 if(j<0&&plan){
  const r=plan.rooms[room],x=sillX(r,room)
  if(current().pieces.some(t=>{if(rug(t))return false;const [w,d]=size(t);return Math.abs(t[1]-x)<1.06+w/2&&t[2]-d/2< -r.d/2+.65}))return note('Dejá libre el fondo debajo de la ventana para poner la repisa.')
  keep();j=current().pieces.push([43,x,-r.d/2+.42,0,0,[]])-1;rebuild()
 }
 if(j>=0)closeup(j)
}
function kitCategory(i){area=i;kitUI()}
function stain(k){
 const wall=k==='wall',list=wall?paints:woods
 keep();current()[k]=(current()[k]+1)%list.length;rebuild()
 note((wall?'Pared: ':'Piso: ')+(wall?paintNames:woodNames)[current()[k]]+' · '+(current()[k]+1)+' de '+list.length+'. Tocá de nuevo para ver el siguiente.')
}
function emptyRoom(confirm=false){
 if(!plan||room<0)return
 if(!confirm)return show('<h2>¿Vaciar '+roomNames[room]+'?</h2><p>Se quitarán los muebles, las ventanas y los adornos de este ambiente. Podés recuperarlos con Deshacer.</p>'+btn('Vaciar','emptyRoom(true)'))
 $('modal').close()
 keep()
 current().pieces=[];current().mounts=[];tiny=focus=-1;centerKit();rebuild()
 note('Ambiente vacío. Tocá Deshacer si querés recuperar lo que había.')
}
function kitUI(){
 positionTools()
 const oldScroll=$('list').scrollLeft,oldMode=$('list').getAttribute?.('data-mode')
 const mode=tiny>=0?'mini':room<0?'home':focus>=0?(tabletop(work())?'top'+focus:'edit'):'browse'+area
 $('list').setAttribute?.('data-mode',mode)
 const w=realms[kitWorld]?.[0]||'Casa Lino',overview=room<0,zoomed=tiny>=0
 $('cut').innerHTML=face(overview?'Entrar':zoomed?'Ambiente':'Casa')
 $('night').hidden=false
 $('night').innerHTML=face(kit.night?'Día':'Noche')
 $('check').innerHTML=zoomed?face('Listo'):icon('trophy')+'<span>Retos '+medalCount()+'/4</span>'
 $('check').classList?.toggle('hint',!zoomed&&medalCount()===0)
 $('task').innerHTML='<b>'+w+'</b><br>'+(overview?(plan?planSummary(plan):'Diseño anterior · 4 ambientes'):roomNames[room]+(focus>=0?' · '+catalog[work()[0]][0]:''))
 $('cats').hidden=true
 $('nav').innerHTML=overview?btn('Cómo jugar','help()')+btn('Guardar foto','snap()'):btn(zoomed?'Volver al ambiente':'Volver a la casa','up()')+btn('Deshacer','undoKit()')+(redoKits.length?btn('Rehacer','undoKit(true)'):'')+(zoomed?btn('Huecos','miniGrid()',true):btn('Decorar pared','wallPanel()')+btn('Pared',"stain('wall')")+btn('Piso',"stain('floor')"))
 if(plan&&!overview&&!zoomed&&(current().pieces.length||current().mounts.length))$('nav').innerHTML+=btn('Vaciar','emptyRoom()')
 if(overview){
 $('list').innerHTML=roomNames.map((name,i)=>roomCard(i,name)).join('')
 note(medalCount()===4?'★ ¡Casa completa! Seguí decorándola o elegí otra en Menú.':'Ganá las 4 estrellas: entrá a un ambiente con ☆ (tocalo dos veces o elegilo abajo) y completá su reto.')
 }else if(zoomed){
 let p=work(),it=p[5][tiny],count=cellsFor(p[0]).length
 $('cats').hidden=false
 $('cats').innerHTML=btn('‹','miniSelect('+(tiny+count-1)%count+')')+btn((tiny+1)+' / '+count,'miniGrid()')+btn('›','miniSelect('+(tiny+1)%count+')')+btn('<i style="background:'+dies[ink]+'"></i>Color','miniSet(-3)')+(it?btn('Girar','miniSet(-2)')+btn('Quitar','miniSet(-1)'):'')
 $('list').innerHTML=detailOrder().map(i=>card(bitId(i),bits[i],'miniSet('+i+')','',it&&it[0]===i)).join('')
 const g=goals().find(t=>t.dest===room&&t.kind===p[0])
 note(g&&!g.done?'Reto '+g.count+'/'+g.total+' · '+g.label:(it?bits[it[0]]:'Lugar libre')+' · Arrastrá un detalle a un círculo o elegilo con un toque.')
 }else if(focus>=0&&tabletop(work())){
 topCatalog(work(),oldMode===mode?oldScroll:0)
 }else if(focus>=0){
 $('list').innerHTML=extras(work()[0])+(work()[0]===44?'':btn(trays[work()[0]]?'Detallar':'Ver de cerca','preview('+focus+')',true))+btn('Mover o copiar','transferMenu()')+btn('Color','alter(1)')+btn('Listo','finishKit()')
 note(work()[0]===44?'Tocá Ropa para colgar prendas. Arrastrá el placar para moverlo.':trays[work()[0]]?'Tocá Detallar para ponerle miniaturas. Arrastralo para moverlo.':'Arrastralo para moverlo. Con dos toques lo ves de cerca.')
 }else{
 $('cats').hidden=false
 $('cats').innerHTML=btn(styles[theme()][0],'kitCategory(6)',area===6)+btn('Alfombras','kitCategory(5)',area===5)+btn('Placar','buy(44)')+btn('Música','kitCategory(4)',area===4)+btn(plan?'Repisa':'Ventana','nook()')+kitGroups.slice(0,4).map(([name],i)=>btn(name,'kitCategory('+i+')',i===area)).join('')
 $('list').innerHTML=(area===6?styleIds():kitGroups[area].slice(1)).map(k=>card(k,catalog[k][0],'buy('+k+')',trays[k]?'Con huecos':'')).join('')
 const pending=roomGoal()
 note(pending&&area!==4?retoHint(pending):area===4?'Colocá un instrumento y tocá ♫ Tocar para inventar una melodía.':area===6?(theme()===12?'Elegí una mesa o repisa para poner a Miel, Siesta y Copito.':theme()>=10?'Las cuatro primeras piezas son exclusivas de esta casa.':'Las dos primeras piezas son exclusivas de esta casa. Deslizá para ver más.'):'Tocá o arrastrá una pieza. Doble toque para verla de cerca.')
 }
 $('list').scrollLeft=oldMode===mode?oldScroll:0
 edges()
 if(newMedals.length){const where=newMedals;newMedals=[];celebrate(where)}
}
// Sombra en los bordes de las filas que siguen hacia un costado.
function edges(){
 for(const id of ['nav','cats','list']){
  const row=$(id),rest=row.scrollWidth-row.clientWidth-row.scrollLeft
  row.classList?.toggle('moreLeft',row.scrollLeft>6)
  row.classList?.toggle('moreRight',rest>6)
 }
}
function icon(name){
 return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
}
function face(text){
 const t=text.replace(/^[↻↶] /,'')
 if(!labels[t])return text
 return icon(labels[t])+(t==='‹'||t==='›'?'':'<span>'+t+'</span>')
}
function stars(values){
 return '<span class="stars" aria-label="'+values.filter(Boolean).length+' de '+values.length+' estrellas">'+values.map(v=>'<span class="'+(v?'earned':'')+'">'+icon('star')+'</span>').join('')+'</span>'
}
const sky=[
 ['#f7b4b8','#ffebc7'],['#8bc8a0','#f1efad'],['#403976','#d6a5e2'],
 ['#8ac9eb','#e4fcff'],['#59d2d6','#157394'],['#ca8665','#ffd792'],
 ['#f1be73','#ffebbf'],['#564064','#ee8664'],['#a2cdd4','#fae6bb'],['#98d6cf','#ffeeb7'],
 ['#6dd2ff','#ffeb92'],['#23465e','#e8b875'],['#d3a7ff','#ffe2ef'],['#7bdaef','#ffbed9'],
 ['#86d5ff','#ffdf9e'],['#60b9df','#ffe5c6'],['#524579','#efa86a'],['#171e56','#877acc'],
 ['#ffc2d1','#fff0c9'],['#9fd8ff','#ffd9ec'],['#8fd0f0','#d8ec9a'],
 ['#2f7fb8','#0e3a63'],['#ffc98a','#c9e08f'],['#ffe28a','#ffc0a0'],
 ['#a9d8b0','#f4e3a6'],['#9fd4f2','#f6dd9a'],['#c9b8ee','#bfe6b0']
]
function housePic(i){
 const k=i===-1?8:i,[a,b]=sky[k]
 return '<span aria-hidden="true" class="landscape" style="--sky:'+a+';--land:'+b+'"><span class="miniHouse" style="background-position:'+sheetSpot('houses',k)+'"></span></span>'
}
let inMenu=false,menuMissions=false,menuNight=false
function mainMenu(single=false){
 inMenu=true;menuMissions=single
 menuNight=kit?!!kit.night:!!(db.lighting??db.homes?.[db.lastKit]?.night??db.kits?.[db.lastKit]?.night)
 houseGallery(single)
}
function setTime(night){
 const modal=$('modal'),scroll=modal.scrollTop
 menuNight=night;db.lighting=night
 if(kit&&!!kit.night!==night){kit.night=night;rebuild()}
 else {if(!kit&&state)missionLighting();persist()}
 houseGallery(menuMissions)
 modal.scrollTop=scroll
}
function missionLighting(){
 const dark=!!db.lighting
 $('night').hidden=false
 $('night').innerHTML=face(dark?'Día':'Noche')
 document.body.classList?.toggle('night',dark)
 const realm=realms[world(n)]
 document.body.style.background=dark?'radial-gradient(ellipse at 50% 43%,#65759b,#19223d 95%)':realm?'radial-gradient(ellipse at 45% 35%,#fff9ea,'+realm[2]+' 130%)':''
 sun.intensity=dark ? .86 : 3.1
 sun.color.set(dark?0xa0bdff:0xffe2ba)
 ambient.intensity=dark ? .72 : 1.65
 ambient.color.set(dark?0xb7c7ff:0xfff9f0)
 light.intensity=dark?9:5
 glass.color.set(dark?0xffc469:0xfff8d8)
 castAgain()
 if(state)view()
}
function chooseHome(id){
 if(kit&&plan&&id===kitWorld){leaveMenu();go(-1);return}
 openKit(id,menuNight)
}
function leaveMenu(){
 inMenu=false
 $('modal').close()
}
function closeDialog(){
 if(inMenu){houseGallery(menuMissions);return}
 $('modal').close()
}
function menuTabs(single){
 menuMissions=single
 houseGallery(single)
}
function option(text,action,selected){
 return '<button aria-pressed="'+selected+'" onclick="'+action+'">'+face(text)+'</button>'
}
function houseGallery(single=false){
 const active=single?world(n):(kit?kitWorld:db.lastKit)
 const cards=(single?[0,1,2,3,4,5,6,7,-1]:galleryOrder).map(i=>{
  const title=i===-1?'Casa Lino':realms[i][0],first=i<0?0:5+i*4
  const flags=single?Array.from({length:i<0?4:3},(_,j)=>won(first+j)):(db.medals?.[i]||[false,false,false,false])
  const here=i===active&&(single?(state||db.last!=null):(!kit||plan))
  const action=single?'chapter('+i+')':'chooseHome('+i+')'
  const fresh=!single&&!here&&i>=18&&!db.homes?.[i]
  return '<button class="houseCard'+(here?' here':'')+'" '+(here?'aria-current="true" ':'')+'onclick="'+action+'">'+housePic(i)+(here?'<span class="hereTag">'+icon('circle-check')+((single?state&&!kit:kit)?' Actual':' Seguir acá')+'</span>':fresh?'<span class="hereTag newTag">'+icon('sparkles')+' Nueva</span>':'')+'<b>'+title+'</b>'+(single?'':'<small>'+planSummary(planFor(i))+'</small>')+stars(flags)+'</button>'
 }).join('')
 const count=single?jobs.filter((_,i)=>won(i)).length:Object.values(db.medals||{}).flat().filter(Boolean).length
 const canReturn=!!(kit||state)
 const close=canReturn?'<button class="dismiss" aria-label="Volver al juego" onclick="leaveMenu()">'+icon('x')+'</button>':''
 const brand='<div class="bar"><h2>'+icon('house')+' Casa Lino</h2><span class="medals" aria-label="'+(single?'Misiones cumplidas':'Estrellas de retos')+'">'+icon('star')+(single?'Misiones ':'Retos ')+count+' / '+(single?missionTotal:starTotal)+'</span>'+close+'</div>'
 const time='<div class="timeChoice" role="group" aria-label="Iluminación">'+option('Día','setTime(false)',!menuNight)+option('Noche','setTime(true)',menuNight)+'</div>'
 const tabs='<div class="menuTabs" role="group" aria-label="Modo de juego">'+option('Casas','menuTabs(false)',!single)+option('Misiones','menuTabs(true)',single)+'</div>'
 const extra=!single&&Object.keys(db.kits||{}).length?btn('Diseños anteriores','archive()'):single&&state&&!kit?btn('Vaciar este proyecto','resetAsk()')+btn('Guardar foto','snap()'):''
 // Qué se hace en cada modo, y un saludo corto la primera vez.
 const goal='<p class="goal">'+(single?'<b>Misiones:</b> armá una sala con los muebles pedidos sin quedarte sin fichas y tocá Comprobar.':'<b>Casas:</b> elegí una, decorá sus ambientes y ganá sus 4 estrellas completando los retos.')+'</p>'
 // Una partida de una versión anterior no trae seenIntro, pero quien la jugó ya conoce el juego.
 const played=db.seenIntro||canReturn||db.homes||db.kits||db.lastKit!=null||db.last!=null
 const steps=single?['Elegí un capítulo y una sala.','Poné los muebles pedidos sin pasarte de fichas.','Tocá Comprobar para ver si cumpliste la misión.']:['Elegí una casa de la lista.','Entrá a un ambiente y poné muebles: tocalos o arrastralos.','Tocá Retos para ver qué miniaturas juntar y ganar estrellas.']
 const hello=played?'':'<div class="welcome"><b>¡Hola! Así se juega:</b><ol>'+steps.map(t=>'<li>'+t+'</li>').join('')+'</ol></div>'
 const last=!single&&!kit&&validHome(db.lastKit)&&db.homes?.[db.lastKit]?'<button class="active resume" onclick="chooseHome('+db.lastKit+')">'+icon('arrow-right')+'<span>Seguir decorando · '+(realms[db.lastKit]?.[0]||'Casa Lino')+'</span></button>':''
 show('<div class="gallery"><div class="menuTop">'+brand+time+tabs+'</div>'+hello+goal+last+'<div class="worldGrid">'+cards+'</div>'+btn('♫ Sonido y música','audioPanel()')+extra+'</div>')
 $('modal').className='picker mainPicker'+(menuNight?' moonlit':'')
}
function kitMenu(){mainMenu(false)}
function chapter(i){
 const first=i<0?0:5+i*4
 const rows=jobs.slice(first,first+(i<0?5:4)).map((name,j)=>{
  const index=first+j, pieces=needs[index]
  return '<button class="missionRow'+(n===index?' active':'')+'" aria-label="'+name+(won(index)?', cumplida':'')+'" onclick="start('+index+')"><span class="stamp">'+icon(won(index)?'star':pieces.length?'clipboard-list':'paintbrush')+'</span><span><b>'+name+'</b><span class="samples">'+(pieces.length?pieces.map(id=>thumb(id)).join(''):'Sin límite de fichas')+'</span></span>'+icon('chevron-right')+'</button>'
 }).join('')
 show('<div class="chapterCover">'+housePic(i)+'<h2>'+(i<0?'Casa Lino':realms[i][0])+'</h2></div><p class="goal">Cada misión es una sala para armar. La estrella marca las que ya cumpliste.</p>'+rows+btn('Todas las misiones','projects()'))
}
// The toolbar is a screen overlay. Project only the selected furniture, not
// its contact shadow, to keep the handle close to the model at every zoom.
let movingPiece=null,placement=null
function selectedPiece(){
 if(viewer)return null
 if(kit)return room>=0&&tiny<0&&focus>=0&&work()?.[0]!==43?work():null
 return state?.pieces[sel]||null
}
function positionTools(){
 const bar=$('pieceTools'),p=selectedPiece()
 if(p!==movingPiece)movingPiece=placement=null
 const model=p&&(kit?models[room]?.[focus]:objs[sel])
 bar.hidden=true
 if(!model||!model.visible)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const region=new T.Box3(),bounds=new T.Box3(),projection=new T.Matrix4()
 cam.updateMatrixWorld()
 model.updateWorldMatrix(true,true)
 const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 model.traverseVisible(o=>{
  if(!o.isMesh||o.material===sm)return
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  projection.multiplyMatrices(vp,o.matrixWorld)
  region.union(bounds.copy(o.geometry.boundingBox).applyMatrix4(projection))
 })
 if(region.isEmpty()||region.max.x< -1||region.min.x>1||region.min.y>1||region.max.y< -1)return
 const mid=(1+(region.min.x+region.max.x)*.5)*w/2
 let top=(1-region.max.y)*h/2-63
 const controls=$('sound').getBoundingClientRect(),rect=canvas.getBoundingClientRect()
 const right=controls.left>rect.left&&top+56>controls.top-rect.top?controls.left-rect.left-5:w-5
 const left=T.MathUtils.clamp(mid-76,5,Math.max(5,right-152))
 bar.style.left=left+'px'
 bar.style.top=T.MathUtils.clamp(top,5,Math.max(5,h-56))+'px'
 bar.style.setProperty?.('--tip',T.MathUtils.clamp(mid-left,12,140)+'px')
 $('placePiece').setAttribute?.('aria-pressed',String(!!movingPiece))
 bar.hidden=false
}
function quickAction(action){
 const p=selectedPiece()
 if(!p||grab||drag||fingers.size)return
 tap=null
 if(action==='move'){
  movingPiece=movingPiece===p?null:p
  positionTools()
  note(movingPiece?'Tocá un lugar libre en el piso. Tocá las flechas para cancelar.':'Movimiento cancelado.')
  return
 }
 movingPiece=placement=null
 positionTools()
 if(action==='turn')return kit?alter(0):edit(0)
 if(kit)confirmRemoval()
 else edit(2)
}
function placeSelected(e){
 const p=selectedPiece()
 if(!p||movingPiece!==p)return
 const v=point(e)
 if(!v)return
 if(kit)v.sub(rooms[room].position)
 const dest=p.slice()
 dest[1]=v.x;dest[2]=v.z
 if(!(kit?kitValid(dest,focus):valid(dest,sel))){
  note('Ahí no entra. Tocá otro lugar o las flechas para cancelar.')
  return
 }
 movingPiece=null
 if(kit){
  keep();current().pieces[focus]=dest;rebuild()
 }else{
  remember();state.pieces[sel]=dest;refresh()
 }
 effect(1);note('Mueble colocado. Podés volver atrás con Deshacer.')
}
function setupTools(){
 for(const [id,key,action] of [['turnPiece','rotate-cw','turn'],['placePiece','move','move'],['removePiece','trash-2','remove']]){
  const button=$(id)
  button.innerHTML=icon(key)
  button.onclick=()=>quickAction(action)
 }
}

function initControls(){
 setupTools()
 $('chooseHouse').innerHTML=icon('house')+'<span>Menú</span>'
 for(const [id,name] of Object.entries({returnView:'Volver'}))$(id).innerHTML=face(name)
 for(const [id,key] of Object.entries({info:'circle-help',closer:'plus',farther:'minus',centerView:'focus'}))$(id).innerHTML=icon(key)
}

function missions(){mainMenu(true)}
function kitHelp(){show('<h2>Cómo jugar</h2>'+
 '<p class="goal"><b>El objetivo:</b> decorá la casa a tu gusto y ganá sus 4 estrellas. Cada estrella es un reto: juntar ciertas miniaturas en un mueble. Tocá Retos para verlos.</p>'+
 '<p><b>Entrar a un ambiente.</b> Tocalo dos veces o elegilo en la lista de abajo. Los que tienen ☆ guardan un reto.</p>'+
 '<p><b>Poner muebles.</b> Tocá una pieza del catálogo o arrastrala hacia arriba. Deslizá el catálogo a los costados para ver más.</p>'+
 '<p><b>Mover, girar o quitar.</b> Al tocar un mueble aparecen tres botones: la flecha curva lo gira, las cuatro flechas lo llevan a otro lugar y la papelera lo saca.</p>'+
 '<p><b>Miniaturas.</b> Tocá una mesa, un escritorio o una repisa y después Detallar. Elegí una miniatura abajo o arrastrala hasta un círculo verde. Las miniaturas viajan con el mueble.</p>'+
 '<p><b>Paredes y pisos.</b> Pared y Piso cambian el color con cada toque. En Decorar pared hay ventanas, cuadros y cortinas.</p>'+
 '<p><b>Más cosas.</b> En el placar, tocá Ropa y elegí una percha. En Música, colocá un instrumento y tocá ♫ Tocar. Con Mover o copiar llevás un mueble a otro ambiente.</p>'+
 '<p><b>La cámara.</b> Arrastrá el fondo para girar la casa. Separá dos dedos para acercarte y juntalos para alejarte.</p>'+btn('Ir al escritorio',"$close();go(planTask(1)[0]);firstDesk()"))}
function firstDesk(){let i=current().pieces.findIndex(p=>p[0]===6);if(i>=0)closeup(i);else note('Elegí Escritorio en Taller para agregar uno.')}
function thumb(id){
 // 160 en adelante: piezas propias de las casas nuevas (catálogo 100+), en homes.png.
 if(id>=160)return '<span aria-hidden="true" class="thumb homeArt" style="background-position:'+sheetSpot('homePieces',id-160)+'"></span>'
 if(id>=136||(id>=68&&id<=70)){
  const j=id>=136?id-136:id-68+16
  return '<span aria-hidden="true" class="thumb friendArt" style="background-position:'+((j%5)*25)+'% '+(Math.floor(j/5)*100/3)+'%"></span>'
 }
 if(id>=80){let j=id-80;return '<span aria-hidden="true" class="thumb decorArt" style="background-position:'+((j%8)*100/7)+'% '+(Math.floor(j/8)*100/7)+'%"></span>'}
 if(id>=64)return '<span aria-hidden="true" class="thumb extraBit" style="background-position:'+((id-64)*100/3)+'% 50%"></span>'
 return '<span aria-hidden="true" class="thumb" style="background-position:'+((id%8)*100/7)+'% '+(Math.floor(id/8)*100/7)+'%"></span>'
}
function card(id,title,action,caption='',active=false){
 if(id>=44&&/^(buy|add)\(/.test(action))id+=id>=homeBase?60:id>=84?52:36
 return '<button class="card'+(active?' active':'')+'" data-card="'+id+'" onclick="'+action+'">'+thumb(id)+'<span>'+title+'</span>'+(caption?'<small>'+caption+'</small>':'')+'</button>'
}
let tap=null,viewer=null,spin=null
function recent(e){
 return tap&&performance.now()-tap.at<420&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<30
}
function stamp(e,id){
 tap={id,x:e.clientX,y:e.clientY,at:performance.now(),room:kit?room:n,owner:kit||state}
}
function repeated(e){
 return recent(e)&&tap.owner===(kit||state)&&tap.room===(kit?room:n)
}
function preview(j){
 tap=null
 if((kit?current():state).pieces[j][0]===44){if(kit)focus=j;else sel=j;return wardrobe()}
 if(kit&&trays[current().pieces[j][0]]){
  closeup(j)
  const next=cellsFor(work()[0]).findIndex((_,i)=>!work()[5][i])
  if(next>0)miniSelect(next)
  return
 }
 const [k]=kit?current().pieces[j]:state.pieces[j]
 let model=(kit?models[room][j]:objs[j]).clone()
 model.position.set(0,0,0);model.rotation.y=0
 const scene3=new T.Scene,light=new T.DirectionalLight(0xffecd5,2.85)
 light.position.set(3,6,4)
 scene3.add(model,light,new T.HemisphereLight(0xfff7ed,0xdba775,1.8))
 const bounds=new T.Box3()
 model.updateMatrixWorld(true)
 model.traverse(o=>{if(o.isMesh&&o.material!==sm){
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
 }})
 const dim=bounds.getSize(new T.Vector3())
 viewer={scene:scene3,center:bounds.getCenter(new T.Vector3()),size:Math.max(dim.x,dim.y,dim.z)*1.48,yaw:-.32,pitch:.31,z:1,oldX:panX,oldY:panY}
 panX=panY=0
 $('viewerTitle').textContent=catalog[k][0]
 document.body.classList?.add('viewing')
 drawViewer()
}
function drawViewer(){
 railShift=0
 positionTools()
 const w=canvas.clientWidth||390,h=canvas.clientHeight||440,a=w/h
 fitCanvas(w,h)
 let {center,size,yaw:y,pitch:p,z}=viewer,u=size*Math.max(a,1)/z
 frameCamera(u,u/a,z)
 cam.position.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)).multiplyScalar(20).add(center)
 cam.lookAt(center);cam.updateProjectionMatrix();r.render(viewer.scene,cam)
}
function leaveViewer(){
 if(!viewer)return
 panX=viewer.oldX;panY=viewer.oldY;viewer=spin=null
 document.body.classList?.remove('viewing');view()
}
function nearbySlot(e){
 let b=canvas.getBoundingClientRect(),nearest=-1,min=Infinity
 spots.forEach((s,i)=>{
  let p=s.getWorldPosition(new T.Vector3).project(cam)
  let d=Math.hypot(b.left+(p.x+1)*b.width/2-e.clientX,b.top+(1-p.y)*b.height/2-e.clientY)
  if(d<min){min=d;nearest=i}
 })
 return min<65?nearest:-1
}
// Quick placement in the room uses the same local slots as the detail editor.
function tabletop(p){return !!p&&[2,6,41].includes(p[0])}
function bitId(i){return i<16?44+i:64+i-16}
function surfaceChoice(e){
 const p=selectedPiece()
 if(!tabletop(p))return null
 const m=kit?models[room][focus]:objs[sel]
 const rect=canvas.getBoundingClientRect(),slots=cellsFor(p[0])
 m.updateWorldMatrix(true,false);cam.updateMatrixWorld()
 let index=-1,dist=Infinity,where=null
 for(let j=0;j<slots.length;j++){
  if(p[5]?.[j])continue
  const v=new T.Vector3(...slots[j]).applyMatrix4(m.matrixWorld).project(cam)
  const x=(v.x+1)*rect.width/2,y=(1-v.y)*rect.height/2
  const d=e?Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y):j
  if(d<dist){index=j;dist=d;where={x,y}}
 }
 if(index<0)return {full:true}
 if(e&&dist>46)return null
 return {index,...where}
}
function putOnTop(type,e){
 const p=selectedPiece(),choice=surfaceChoice(e)
 if(!choice)return note('Soltá el objeto sobre el mueble seleccionado.')
 if(choice.full)return note('No queda espacio. Quitá un objeto para hacer lugar.')
 tap=null;movingPiece=null
 if(kit)keep();else remember()
 p[5]??=[]
 p[5][choice.index]=[type,type%7,0]
 if(kit){
  const old=models[room][focus]
  old.removeFromParent()
  const next=furniture(p,true)
  rooms[room].add(next);models[room][focus]=next
  castAgain();kitSave();renderKit();kitUI()
 }else refresh()
}
function manageTop(){
 const p=selectedPiece()
 if(!tabletop(p))return
 if(kit)return preview(focus)
 const items=(p[5]||[]).map((a,j)=>a?btn(thumb(bitId(a[0]))+'Quitar '+bits[a[0]],'$close();removeTop('+j+')'):'').join('')
 show('<h2>'+catalog[p[0]][0]+'</h2>'+(items||'<p>Elegí objetos en el catálogo inferior.</p>')+btn('Ver de cerca','$close();preview('+sel+')'))
}
function removeTop(j){
 if(kit||!selectedPiece()?.[5]?.[j])return
 remember();state.pieces[sel][5][j]=null;refresh()
}
function topCatalog(p,oldScroll){
 const desk=p[0]===6
 const order=desk?[16,17,6,1,0,2,3,7,10]:[18,2,19,8,12,5,3,1,0]
 const actions=kit?btn('Detallar','manageTop()',true)+btn('Color','alter(1)')+btn('Mover o copiar','transferMenu()')+btn('Listo','finishKit()'):btn('Detalles','manageTop()',true)+btn('Color','edit(1)')+btn('Listo','choose(0)')
 $('cats').hidden=false
 $('cats').innerHTML=actions
 $('list').innerHTML=detailOrder(order).map(i=>card(bitId(i),bits[i],'putOnTop('+i+')')).join('')
 $('list').scrollLeft=oldScroll||0
 const count=(p[5]||[]).filter(Boolean).length,total=cellsFor(p[0]).length
 const reto=kit&&roomGoal()
 note(reto&&reto.kind===p[0]?'☆ Reto '+reto.count+'/'+reto.total+' · '+reto.label+'. Tocá cada miniatura acá abajo.':count+' / '+total+' · '+(count===total?'Tocá '+(kit?'Detallar':'Detalles')+' para quitar objetos.':'Tocá una miniatura o arrastrala sobre '+(desk?'el escritorio.':'la mesa.')))
}
function guideDrop(id,e){
 const marker=$('topTarget')
 marker.hidden=true
 if(id>=80||id<44||!tabletop(selectedPiece())||tiny>=0&&kit)return
 const slot=surfaceChoice(e)
 if(!slot||slot.full)return
 marker.style.left=slot.x+'px'
 marker.style.top=slot.y+'px'
 marker.hidden=false
}
Object.assign(window,{putOnTop,manageTop,removeTop})

function dropCard(id,e){
 let rect=canvas.getBoundingClientRect()
 if(e.clientY<rect.top||e.clientY>rect.top+rect.height||e.clientX<rect.left||e.clientX>rect.left+rect.width)return
 if(id>=80)id-=id>=160?60:id>=136?52:36
 else if(id>=44){
  const type=id>=64?id-48:id-44
  if(!kit||tiny<0)return putOnTop(type,e)
  let i=nearbySlot(e)
  if(i<0)return note('Soltá el detalle cerca de un círculo.')
  tiny=i;fresh=-1;miniSet(type);return
 }
 const p=point(e)
 if(!p)return
 if(kit)p.sub(rooms[room].position)
 let item=[id,p.x,p.z,0,kit?0:id%5]
 if(kit){
  if(placeCount(current())>=20||!kitValid(item,-1))return note('Ahí no entra. Probá en un espacio libre.')
  keep();item.push([]);focus=current().pieces.push(item)-1;rebuild()
 }else{
  if(state.pieces.length>=30||cost()+catalog[id][1]>caps[n])return add(id)
  if(!valid(item,-1))return note('Ahí no entra. Probá en un espacio libre.')
  remember();sel=state.pieces.push(item)-1;refresh()
 }
}
function enableCards(){
 const list=$('list'),ghost=$('floating')
 let action=null
 list.onpointerdown=e=>{
  const el=e.target.closest('button[data-card]')
  if(!el||!e.isPrimary||e.button!==0||(+el.dataset.card>=60&&+el.dataset.card<64))return
  action={el,id:e.pointerId,x:e.clientX,y:e.clientY,active:false}
  el.setPointerCapture(e.pointerId)
 }
 list.onpointermove=e=>{
  if(!action||action.id!==e.pointerId)return
  if(!action.active){
   const dx=e.clientX-action.x,dy=e.clientY-action.y
   if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)){action=null;return}
   if(dy>-10)return
   action.active=true
   ghost.innerHTML=thumb(+action.el.dataset.card)
   ghost.hidden=false
   action.el.classList.add('dragging')
  }
  guideDrop(+action.el.dataset.card,e)
  ghost.style.transform='translate('+(e.clientX-34)+'px,'+(e.clientY-68)+'px)'
 }
 list.onpointerup=list.onpointercancel=list.onlostpointercapture=e=>{
  if(!action||e.pointerId!==action.id)return
  const old=action;action=null;ghost.hidden=true;$('topTarget').hidden=true
  if(!old.active)return
  old.el.classList.remove('dragging')
  const stop=ev=>{ev.preventDefault();ev.stopImmediatePropagation()}
  old.el.addEventListener('click',stop,{capture:true,once:true})
  setTimeout(()=>old.el.removeEventListener('click',stop,true),300)
  if(e.type==='pointerup'){dropCard(+old.el.dataset.card,e);effect(1)}
 }
}
enableCards()
Object.assign(window,{preview,leaveViewer})

// Un solo dibujo por cuadro mientras se gira la casa.
let kitFrame=0
function renderSoon(){
 if(kitFrame)return
 kitFrame=1;(window.requestAnimationFrame||(fn=>fn()))(()=>{kitFrame=0;renderKit()})
}
function kitDown(e){
 if(grab)return
 canvas.setPointerCapture(e.pointerId)
 let p=point(e),j=-1
 if(room>=0&&tiny<0){
 let m=ray.intersectObjects(models[room],true).find(t=>t.object.material!==sm)?.object
 while(m&&m.parent!==rooms[room])m=m.parent
 j=models[room].indexOf(m)
 }
 grab={id:e.pointerId,x:e.clientX,y:e.clientY,p,j,room,tiny,yaw:kitYaw,pitch:kitPitch,orig:j>=0?current().pieces[j].slice():null}
}
function kitMove(e){
 if(!grab||grab.id!==e.pointerId)return
 let dx=e.clientX-grab.x,dy=e.clientY-grab.y
 if(!grab.moved&&Math.hypot(dx,dy)<8)return
 tap=null
 if(grab.orig?.[0]===43){grab.moved=true;return}
 if(grab.j<0){
 kitYaw=T.MathUtils.clamp(grab.yaw-dx*.009,-1.05,1.05);kitPitch=T.MathUtils.clamp(grab.pitch+dy*.007,.035,room<0?.49:1.41)
 renderSoon()
 }else{
 let p=point(e),j=grab.j;if(!p||!grab.p)return
 let t=grab.orig.slice();t[1]+=p.x-grab.p.x;t[2]+=p.z-grab.p.z
 if(!kitValid(t,j)){note('Ahí no entra. Probá otro lugar.');return}
 if(!grab.moved)keep()
 current().pieces[j]=t;models[room][j].position.set(t[1],.032,t[2]);castAgain();r.render(cottage,cam);positionTools()
 }
 grab.moved=true
}
function kitUp(e){
 if(!grab||grab.id!==e.pointerId)return
 let g=grab;grab=null
 if(g.room!==room||g.tiny!==tiny)return
 if(!g.moved&&g.j<0&&wallHit(e))return
 if(!g.moved&&tiny<0&&repeated(e)){
  const id=tap.id;tap=null
  if(id>=0&&current().pieces[id]){focus=id;kitUI();preview(id)}
  return
 }
 if(g.j>=0){
  if(g.moved&&g.orig?.[0]===43)return
  focus=g.j;heard(work()[0],g.moved)
  if(g.moved)kitSave()
  else if(work()[0]===43){closeup(focus);stamp(e,-1);return}
  else stamp(e,g.j)
  kitUI();return
 }
 if(g.moved)return
 point(e)
 if(room<0){let node=ray.intersectObjects(rooms,true).find(o=>o.object.material!==sm)?.object
 while(node&&node.parent!==cottage)node=node.parent
 if(node){go(rooms.indexOf(node));stamp(e,-1)}
 }else if(tiny<0){focus=-1;kitUI()}
 else{
 if(repeated(e)&&tap.id===-1){tap=null;return}
 const i=nearbySlot(e)
 if(i>=0)miniSelect(i)
 }
}
Object.assign(window,{emptyRoom,planTask,archive,mainMenu,chooseHome,setTime,menuTabs,leaveMenu,nightMode,notebook,visitGoal,transferMenu,transfer,confirmClear,confirmRemoval,nook,resumeKit:()=>openKit(db.lastKit??0),kitMenu,missions,openKit,go,up,closeup,miniSelect,miniSet,miniGrid,clearMini,undoKit,stain,alter,finishKit,kitCategory,buy,firstDesk})

// Las partidas vienen de localStorage: pueden faltar, estar cortadas o ser de otra versión.
// Se repara solo lo que está roto. Una partida sana queda exactamente igual.
function soundItem(it,k){return it==null||Array.isArray(it)&&!!dies[it[1]]&&!!(k===44?outfits[it[0]]:bits[it[0]])}
function soundPiece(p){return Array.isArray(p)&&!!catalog[p[0]]&&Number.isFinite(p[1])&&Number.isFinite(p[2])}
function soundMount(m){return Array.isArray(m)&&!!ornaments[m[0]]&&[-1,0,1].includes(m[1])&&Number.isFinite(m[2])&&Number.isFinite(m[3])&&!!dies[m[4]]}
function cleanRoom(r,base,inKit){
 if(!r||typeof r!=='object'||Array.isArray(r))return base
 if(!paints[r.wall])r.wall=base.wall
 if(!woods[r.floor])r.floor=base.floor
 if(!Array.isArray(r.pieces))r.pieces=[]
 if(!r.pieces.every(soundPiece))r.pieces=r.pieces.filter(soundPiece)
 for(const p of r.pieces){
  if(!Number.isInteger(p[3]))p[3]=0
  if(!tones[p[4]])p[4]=0
  if(p[5]===undefined&&!inKit)continue
  if(!Array.isArray(p[5]))p[5]=[]
  p[5].forEach((it,i)=>{if(!soundItem(it,p[0]))p[5][i]=null})
 }
 if(r.mounts!==undefined){
  if(!Array.isArray(r.mounts))delete r.mounts
  else if(!r.mounts.every(soundMount))r.mounts=r.mounts.filter(soundMount)
 }
 return r
}
// Un mueble guardado lejos del ambiente no se ve ni se puede tocar: vuelve al borde.
// El margen de 30 cm deja intacto todo lo que el juego pudo haber colocado.
function fence(r,halfX,halfZ){
 for(const p of r.pieces){
  if(p[0]===43)continue
  const [a,b]=size(p)
  if(Math.abs(p[1])>halfX+.3)p[1]=Math.sign(p[1])*Math.max(0,Math.floor((halfX-a/2-.25)*10)/10)
  if(Math.abs(p[2])>halfZ+.3)p[2]=Math.sign(p[2])*Math.max(0,Math.floor((halfZ-b/2-.35)*10)/10)
 }
 return r
}
function cleanKit(k,w,legacy){
 const fresh=()=>legacy?{wall:1,floor:0,pieces:[]}:seed(w).rooms
 if(!k||typeof k!=='object'||!Array.isArray(k.rooms))return legacy?null:seed(w)
 const base=legacy?[0,1,2,3].map(fresh):fresh()
 if(k.rooms.length>base.length)k.rooms.length=base.length
 const layout=legacy?null:planFor(w).rooms
 base.forEach((room,i)=>{k.rooms[i]=fence(cleanRoom(k.rooms[i],room,true),layout?layout[i].w/2:2.975,layout?layout[i].d/2:2.16)})
 return k
}
function cleanSave(x){
 if(!x||typeof x!=='object'||Array.isArray(x))return {}
 for(const key of ['homes','kits','medals','oldMedals','awards'])if(x[key]!==undefined&&(!x[key]||typeof x[key]!=='object'||Array.isArray(x[key])))delete x[key]
 for(const key of ['medals','oldMedals'])for(const [w,flags] of Object.entries(x[key]||{}))if(!Array.isArray(flags))delete x[key][w]
 if(!(Number.isInteger(x.last)&&x.last>=0&&x.last<jobs.length))delete x.last
 return x
}
const validHome=w=>Number.isInteger(w)&&(w===-1||w>=0&&w<houseCount&&w!==8)
let db={};try{db=JSON.parse(localStorage.lino||'{}')}catch{}
db=cleanSave(db)
let n=db.last??5,state,objs=[],sel=-1,tab=0,undo=[],yaw=-.34,pitch=.32,scale=1,mark
function photo(){r.render(viewer?viewer.scene:kit?cottage:scene,cam);positionTools()}
function view(){if(!kit&&!state)return;if(viewer)return drawViewer();if(kit)return renderKit();railShift=0;let high=inside||pitch>=.55;castAgain('mission'+[inside,high]);roof.forEach(o=>o.visible=world(n)<0&&!high);if(canopy)canopy.visible=!high;if(shell)shell.visible=!inside;for(let i=0;i<2;i++)walls[i].visible=!inside;$('cut').innerHTML=face(inside?'Fachada':'Interior');let a=canvas.clientWidth||1,b=canvas.clientHeight||1;fitCanvas(a,b);let u=Math.max(...(world(n)>=0&&!inside?[11.6,9.35*a/b]:[9.7,7.6*a/b]))/scale;frameCamera(u,u*b/a,scale);let center=world(n)>=0&&!inside?2.88:1.52;cam.position.set(24*Math.sin(yaw)*Math.cos(pitch),center+24*Math.sin(pitch),24*Math.cos(yaw)*Math.cos(pitch));cam.lookAt(0,center,0);cam.updateProjectionMatrix();photo()}
function home(){if(viewer){viewer.z=1;viewer.yaw=-.32;viewer.pitch=.31;return drawViewer()}if(kit){if(tiny>=0)detailCamera();else centerKit();renderKit();return}inside=false;yaw=-.34;pitch=.32;panX=panY=0;scale=1;view()}
function zoom(f){if(viewer){viewer.z=T.MathUtils.clamp(viewer.z*f,.65,2.4);return drawViewer()}if(kit){kitZoom=T.MathUtils.clamp(kitZoom*f,.65,2.4);renderKit();return}scale=Math.min(2.25,Math.max(.72,scale*f));view()}
new ResizeObserver(view).observe(canvas.parentNode)
function save(){if(state.win){db.awards??={};db.awards[n]=true}db[n]=state;db.last=n;persist()}
function start(i,clear=false){db.seenIntro=1;if(inMenu)db.lighting=menuNight;inMenu=false;tap=null;kit=null;document.body.classList?.remove('night');$('night').hidden=true;n=i;if(db.song&&playing!==theme())background();sel=-1;tab=0;undo=[];category=free()?1:0;let a=realms[world(n)],blank={wall:a?.[3]??1,floor:a?.[4]??0,pieces:[]};state=clear?blank:fence(cleanRoom(db[i],blank,false),2.94,2.16);$('modal').close();build();missionLighting();home();refresh()}
function cost(){return state.pieces.reduce((v,p)=>v+catalog[p[0]][1],0)}
function remember(){undo.push(JSON.stringify(state));if(undo.length>60)undo.shift()}
function back(){if(!undo.length)return note('Todavía no hay cambios.');let quest=state.quest,win=state.win;state=JSON.parse(undo.pop());state.quest=quest;state.win=win;sel=-1;refresh()}
function refresh(){
 castAgain()
 missionWall?.removeFromParent();missionWall=attachWall(scene,state,0)
 objs.forEach(o=>scene.remove(o));objs=state.pieces.map(p=>furniture(p))
 walls.forEach(o=>o.material.color.set(paints[state.wall]));floor.forEach((o,i)=>o.material.color.set(woods[state.floor]).multiplyScalar(.83+(i*23%17)/70))
 save();ui();photo()
}
function size(p){let [,,a,b]=catalog[p[0]];return p[3]%2?[b,a]:[a,b]}
function valid(p,id){let [,x,z]=p,[a,b]=size(p);return Math.abs(x)+a/2<=2.94&&Math.abs(z)+b/2<=2.16&&!state.pieces.some((t,j)=>{if(rug(p)!==rug(t))return false;let [w,d]=size(t);return j!==id&&Math.abs(t[1]-x)<(w+a)/2&&Math.abs(t[2]-z)<(d+b)/2})}
function add(k){if(state.pieces.length>=30)return note("Máximo de 30 piezas por sala.");if(cost()+catalog[k][1]>caps[n])return note('No alcanza el presupuesto. Retirá algo para recuperar fichas.')
 for(let j=0;j<22;j++)for(let i=0;i<30;i++){let p=[k,((i+15)%30-15)/5,(j-10)/5,0,k%5];if(valid(p,-1)){remember();sel=state.pieces.push(p)-1;refresh();return}}
 note('Hace falta más lugar. Mové o girá los muebles.')}
function edit(t){let p=state.pieces[sel];if(t===0){let q=[...p];q[3]++;if(!valid(q,sel))return note('Movelo hacia el centro para girarlo.')}
 remember();if(t===0)p[3]++;else if(t===1)p[4]=(p[4]+1)%5;else{state.pieces.splice(sel,1);sel=-1}refresh()}
function paint(k,i){remember();state[k]=i;refresh()}
function note(t){$('note').textContent=t}
function btn(t,f,on=false){
 const arrow=t==='‹'||t==='›'
 return '<button class="'+(on?'active':'')+(arrow?' arrow':'')+'" '+(arrow?'aria-label="'+(t==='‹'?'Anterior':'Siguiente')+'" ':'')+'onclick="'+f+'">'+face(t)+'</button>'
}
let category=0
const groups=['Encargo','Hogar','Realeza','Magia','Jardín','Ciencia','Océano','Música','Cocina','Dormitorio','Textiles','Estilo']
function pick(i){category=i;sel=-1;tab=0;ui()}
function brief(){
 if(free())return 'Diseño libre · Usá todos los objetos sin límite de fichas.'
 let ids=needs[n],name=i=>catalog[ids[i]][0]
 if(n<5)return 'Poné la lámpara cerca de '+catalog[[0,5,6,0][n]][0]+(n>1?' y la banqueta delante del escritorio.':'.')
 return 'Poné '+name(0)+' cerca de '+name(1)+'.'+(ids.length>4?' Dejá '+name(2)+' lejos de '+name(3)+'.':'')+(ids.length>5?' Usá el mismo color en '+name(4)+' y '+name(5)+'.':'')
}
function ui(){
 positionTools()
 const oldScroll=$('list').scrollLeft
 const previous=$('list').getAttribute('data-mode')
 $('list').setAttribute('data-mode','mission'+sel)
 let id=world(n)
 $('task').innerHTML='<b>'+jobs[n]+'</b> · '+(free()?'Libre':'Te quedan '+(caps[n]-cost())+' fichas')+'<br>'+(free()?(id<0?'Casa Lino':realms[id][0]):needs[n].map(k=>state.pieces.some(t=>t[0]===k)?'<s>'+catalog[k][0]+'</s>':catalog[k][0]).join(' · '))
 $('check').innerHTML=face(free()?(state.quest?'Ver reto':'Sorpresa'):'Comprobar')
 $('check').classList?.remove('hint')
 $('nav').innerHTML=btn('Decorar pared','wallPanel()')+['Objetos','Pared','Piso'].map((s,i)=>btn(s,'choose('+i+')',sel<0&&tab===i)).join('')+btn('↶ Deshacer','back()')
 if(sel>=0&&tabletop(state.pieces[sel])){
  topCatalog(state.pieces[sel],previous==='mission'+sel?oldScroll:0)
  edges()
  return
 }
 let key=tab===1?'wall':'floor'
 let ids=category===10?[44,45,46,47]:category===11?styleIds():category===0?(state.quest||needs[n]):catalog.map((_,i)=>i).filter(i=>category===1?i<8:Math.floor(i/4)===category)
 $('cats').hidden=sel>=0||tab!==0
 $('cats').innerHTML=groups.map((s,i)=>free()&&!state.quest&&!i?'':btn(s,'pick('+i+')',category===i)).join('')
 $('list').innerHTML=sel>=0?extras(state.pieces[sel][0])+btn('Ver de cerca','preview('+sel+')',true)+btn('Color','edit(1)')+btn('Listo','choose(0)'):tab?(tab===1?paints:woods).map((c,i)=>btn('<i style="background:'+c+'"></i>'+(tab===1?paintNames:woodNames)[i],"paint('"+key+"',"+i+")")).join(''):ids.map(i=>card(i,catalog[i][0],'add('+i+')',(state.pieces.some(p=>p[0]===i)?'✓ ':'')+(free()?'Añadir':catalog[i][1]+' fichas'))).join('')
 $('list').scrollLeft=0
 note(sel>=0?catalog[state.pieces[sel][0]][0]+' · Arrastrá para mover y tocá Listo.':free()?(state.quest?'Reto · '+state.quest.map(k=>catalog[k][0]).join(' + '):'Deslizá las categorías para ver más objetos.'):brief()+' Después tocá Comprobar.')
 edges()
}
function surprise(){
 if(!free())return
 const pool=catalog.slice(0,40).map((_,i)=>i)
 let pickOne=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]
 state.quest=[pickOne(),pickOne(),pickOne()]
 save();ui();challenge()
}
function challenge(){
 let q=state.quest
 if(!q)return surprise()
 let [a,b,c]=q.map(k=>catalog[k][0])
 show('<h2>Reto sorpresa</h2><p>Juntá '+a+' y '+b+'. Ubicá '+c+' a más de dos metros y medio de '+a+'.</p><p>Retos completados · '+(db.stars||0)+'</p>'+btn('Ver las piezas',"$close();pick(0)",true)+btn('Comprobar','judge()')+btn('Cambiar reto','surprise()')+btn('Dejar el reto','leave()'))
}
function leave(){delete state.quest;save();choose(0);category=1;ui();$('modal').close()}
function judge(){
 let [a,b,c]=state.quest
 let near=(t,k,f)=>state.pieces.some(u=>u[0]===k&&f(Math.hypot(t[1]-u[1],t[2]-u[2])))
 if(state.pieces.some(t=>t[0]===a&&near(t,b,d=>d<2)&&near(t,c,d=>d>2.5))){
 db.stars=(db.stars||0)+1;leave();show('<h2>¡Reto superado!</h2><p>Ya completaste '+db.stars+' retos sorpresa.</p>'+btn('Otro reto','surprise()',true))
 }else show('<h2>Un ajuste más</h2><p>Revisá las piezas y sus distancias. Podés mover lo que ya tenés.</p>'+btn('Ver reto','challenge()'))
}
function won(i){return db.awards?.[i]||db[i]?.win}
function projects(){if(inMenu)houseGallery(menuMissions);else mainMenu(!kit)}
function cut(){if(!kit&&!state)return mainMenu();if(kit)return room<0?go(nextRoom()):up();inside=!inside;panX=panY=0;scale=1;yaw=-.18;pitch=inside?.85:.29;view()}
function help(){if(!kit&&!state)return mainMenu();if(kit)return kitHelp();show('<h2>'+jobs[n]+'</h2><p class="goal"><b>El objetivo:</b> '+brief()+(free()?'':' Cuando te parezca que está, tocá Comprobar.')+'</p><p><b>Poner muebles.</b> Deslizá las categorías y tocá un objeto para sumarlo. Arrastralo hasta su lugar. Cada mueble cuesta fichas: si lo sacás, las recuperás.</p><p><b>Cerca y lejos.</b> «Cerca» es a menos de dos metros y «lejos» a más de dos metros y medio, medidos de centro a centro.</p><p><b>Colores.</b> Tocá un mueble y después Color, varias veces, hasta encontrar el que buscás.</p><p><b>La cámara.</b> Separá o juntá dos dedos para hacer zoom. Arrastrá el fondo para girar. Interior muestra la sala desde arriba y Fachada, la casa por fuera.</p><p>Tu avance se guarda solo en este dispositivo.</p>'+btn('Todas las misiones','projects()'))}

function choose(i){sel=-1;tab=i;ui()}
function show(html){
 movingPiece=placement=null;positionTools()
 const modal=$('modal'),gallery=html.startsWith('<div class="gallery">')
 modal.className=gallery?'picker':''
 modal.innerHTML=html+(gallery?'':'<br>'+btn('Volver',"$close()"))
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}

function resetAsk(){show('<p>¿Empezar de cero este proyecto?</p>'+btn('Sí, vaciar','start('+n+',true)'))}

// La foto se toma en el mismo instante del dibujo y se muestra para guardarla o compartirla.
let shot=''
function snap(){
 if(!kit&&!state)return
 photo()
 try{shot=canvas.toDataURL('image/png')}catch{shot=''}
 if(!shot||shot.length<200)return note('No pudimos sacar la foto. Probá de nuevo.')
 const share=typeof navigator!=='undefined'&&navigator.canShare&&typeof File!=='undefined'
 show('<h2>Foto lista</h2><img class="shot" alt="Foto de tu diseño" src="'+shot+'"><p>Tocá Descargar para guardarla. En un iPhone o iPad también podés mantener apretada la imagen y elegir «Guardar en Fotos».</p><a class="saveLink" download="Casa-Lino.png" href="'+shot+'">'+face('Descargar')+'</a>'+(share?btn('Compartir','sharePhoto()'):''))
}
function sharePhoto(){
 try{
  const raw=atob(shot.split(',')[1]),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  const files=[new File([bytes],'Casa-Lino.png',{type:'image/png'})]
  if(!navigator.canShare({files}))throw 0
  navigator.share({files,title:'Casa Lino'}).catch(()=>{})
 }catch{note('Este navegador no puede compartir la foto. Usá Descargar.')}
}
function verify(){if(!kit&&!state)return mainMenu();if(kit)return tiny>=0?up():notebook();
 if(free())return challenge()
 let missing=needs[n].filter(k=>!state.pieces.some(t=>t[0]===k));if(missing.length)return show('<h2>Faltan muebles</h2><p>Todavía te falta colocar: '+missing.map(k=>catalog[k][0].toLowerCase()).join(', ')+'. Están en la categoría Encargo.</p>')
 let near=(a,b,f)=>state.pieces.some(t=>t[0]===a&&state.pieces.some(p=>p[0]===b&&f(p[1]-t[1],p[2]-t[2],t[3]*Math.PI/2)))
 if(n>=5){
 let [a,b,c,d,e,f]=needs[n]
 if(!near(a,b,(x,z)=>Math.hypot(x,z)<2))return show('<h2>Más cerca</h2><p>'+catalog[a][0]+' y '+catalog[b][0]+' tienen que quedar a menos de dos metros.</p><p>'+brief()+'</p>')
 if(e!==undefined&&!near(c,d,(x,z)=>Math.hypot(x,z)>2.5))return show('<h2>Dejá más espacio</h2><p>'+catalog[c][0]+' y '+catalog[d][0]+' tienen que quedar a más de dos metros y medio.</p><p>'+brief()+'</p>')
 if(f!==undefined&&!state.pieces.some(t=>t[0]===e&&state.pieces.some(u=>u[0]===f&&t[4]===u[4])))return show('<h2>Falta combinar colores</h2><p>Tocá '+catalog[e][0]+' o '+catalog[f][0]+' y usá Color hasta que queden iguales.</p><p>'+brief()+'</p>')
 }else{
 let target=[0,5,6,0][n];if(!near(target,1,(x,z)=>Math.hypot(x,z)<1.55))return show('<h2>Un poco más de luz</h2><p>Acercá la lámpara a este mueble · '+catalog[target][0]+'</p>')
 if(n>=2&&!near(6,7,(x,z,a)=>Math.abs(x*Math.cos(a)-z*Math.sin(a))<.74&&x*Math.sin(a)+z*Math.cos(a)>.62&&Math.hypot(x,z)<1.4))return show('<h2>Probá el escritorio</h2><p>Ubicá la banqueta justo delante del escritorio, del lado de la taza. Si hace falta, girá el escritorio.</p>')
 }
 state.win=true;save();show('<h2>★ ¡Misión cumplida!</h2><p>'+jobs[n]+' quedó como pedía el encargo'+(caps[n]-cost()>0?' y te sobraron '+(caps[n]-cost())+' fichas':'')+'. Llevás '+jobs.filter((_,i)=>won(i)).length+' de '+missionTotal+' misiones.</p>'+(caps[n+1]===Infinity?btn('Todas las misiones','projects()',true):btn('Siguiente misión','start('+(n+1)+')',true))+btn('Guardar foto','snap()'))}
let ray=new T.Raycaster,plane=new T.Plane(new T.Vector3(0,1,0),-.03),drag
function point(e){plane.constant=-(.032+(kit&&room>=0?rooms[room].position.y:0));let b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),cam);return ray.ray.intersectPlane(plane,new T.Vector3)}
const singleDown=e=>{
 if(movingPiece&&movingPiece===selectedPiece()){
  canvas.setPointerCapture(e.pointerId);placement=e.pointerId;return
 }
 if(viewer){canvas.setPointerCapture(e.pointerId);spin={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:viewer.yaw,pitch:viewer.pitch};return}if(kit)return kitDown(e);if(drag)return;canvas.setPointerCapture(e.pointerId);let p=point(e),hit=ray.intersectObjects(objs,true).find(h=>h.object.material!==sm)?.object;while(hit&&hit.parent!==scene)hit=hit.parent;sel=objs.indexOf(hit);drag={id:e.pointerId,p,x:e.clientX,y:e.clientY,yaw,pitch,orig:sel>=0?[...state.pieces[sel]]:null};ui()}
let pending=false
const singleMove=e=>{
 if(viewer){
  if(spin?.id===e.pointerId){
   viewer.yaw=spin.yaw-(e.clientX-spin.x)*.012
   viewer.pitch=T.MathUtils.clamp(spin.pitch+(e.clientY-spin.y)*.009,-.8,1.5);drawViewer()
  }
  return
 }
 if(kit)return kitMove(e);if(!drag||e.pointerId!==drag.id)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<8)return;tap=null
 if(sel<0){yaw=T.MathUtils.clamp(drag.yaw-dx*.008,-1.18,1.18);pitch=T.MathUtils.clamp(drag.pitch+dy*.007,.13,1.49);if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;view()})}}
 else{let p=point(e);if(!p||!drag.p)return;let t=[...drag.orig];t[1]+=p.x-drag.p.x;t[2]+=p.z-drag.p.z;if(valid(t,sel)){if(!drag.moved)remember();state.pieces[sel]=t;objs[sel].position.set(t[1],.032,t[2]);castAgain();photo();note('Soltá para colocar.')}else{note('Ese lugar está ocupado o queda afuera.');return}}
 drag.moved=true}
const singleUp=e=>{
 if(placement===e.pointerId){
  placement=null
  if(e.type==='pointerup')placeSelected(e)
  return
 }
 if(viewer){spin=null;return}
 if(kit)return kitUp(e)
 if(drag?.id!==e.pointerId)return
 let moved=drag.moved;drag=null
 if(!moved&&sel<0&&wallHit(e))return
 if(sel>=0)heard(state.pieces[sel][0],moved)
 if(!moved&&repeated(e)&&tap.id>=0&&state.pieces[tap.id]){sel=tap.id;ui();preview(sel);return}
 if(!moved&&sel>=0)stamp(e,sel)
 else tap=null
 save();ui()
}
// Desplazamiento medido en fracciones del encuadre inicial.
// railShift corre el encuadre para que la columna de botones no tape el mueble en detalle ni el costado de la casa vista de afuera.
let panX=0,panY=0,pinch=null,multi=false,beforeTouch=null,frame=0,railShift=0
const fingers=new Map()
function frameCamera(width,height,z){
 const edge=Math.max(0,(z-1)/2)
 panX=T.MathUtils.clamp(panX,-edge,edge)
 panY=T.MathUtils.clamp(panY,-edge,edge)
 Object.assign(cam,{left:width*(panX-.5+railShift),right:width*(panX+.5+railShift),top:height*(panY+.5),bottom:height*(panY-.5)})
}
function pair(){
 const [a,b]=fingers.values(),box=canvas.getBoundingClientRect()
 return {x:((a.clientX+b.clientX)/2-box.left)/box.width-.5,
 y:.5-((a.clientY+b.clientY)/2-box.top)/box.height,
 distance:Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
}
function beginPair(){
 let p=pair()
 pinch={...p,z:viewer?viewer.z:kit?kitZoom:scale,anchorX:p.x+panX,anchorY:p.y+panY}
}
function movePair(){
 const p=pair(),ratio=p.distance/pinch.distance
 const z=(viewer||kit)?T.MathUtils.clamp(pinch.z*ratio,.65,2.4):T.MathUtils.clamp(pinch.z*ratio,.72,2.25)
 const prev=viewer?viewer.z:kit?kitZoom:scale
 panX=pinch.anchorX*z/pinch.z-p.x
 panY=pinch.anchorY*z/pinch.z-p.y
 if(viewer)viewer.z=z;else if(kit)kitZoom=z;else scale=z
 frameCamera((cam.right-cam.left)*prev/z,(cam.top-cam.bottom)*prev/z,z)
 cam.updateProjectionMatrix()
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;photo()})
}
function abortSingle(){tap=null;spin=null;placement=movingPiece=null;
 if(grab){
  if(grab.j>=0&&grab.moved){
   current().pieces[grab.j]=grab.orig
   models[room][grab.j].position.set(grab.orig[1],.032,grab.orig[2])
   keeps=beforeTouch.history;redoKits=beforeTouch.future
  }
  kitYaw=grab.yaw;kitPitch=grab.pitch;grab=null;kitUI()
 }else if(drag){
  if(sel>=0&&drag.moved){
   state.pieces[sel]=drag.orig
   objs[sel].position.set(drag.orig[1],.032,drag.orig[2])
   undo=beforeTouch.history
  }
  yaw=drag.yaw;pitch=drag.pitch;sel=beforeTouch.selection;drag=null;ui()
 }
 view()
}
canvas.onpointerdown=e=>{
 if(e.pointerType!=='touch'){if(!fingers.size)singleDown(e);return}
 canvas.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,e)
 if(fingers.size===1){
  beforeTouch={selection:sel,future:redoKits,history:(kit?keeps:undo).slice()}
  singleDown(e)
 }else if(fingers.size===2){
  if(!multi)abortSingle()
  multi=true;beginPair()
 }
}
canvas.onpointermove=e=>{
 if(e.pointerType!=='touch'){if(!fingers.size)singleMove(e);return}
 if(!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,e)
 if(!multi)singleMove(e)
 else if(fingers.size===2)movePair()
}
function release(e){
 if(e.pointerType!=='touch'){if(!fingers.size)singleUp(e);return}
 if(!fingers.delete(e.pointerId))return
 if(!multi){
  if(e.type==='pointerup')singleUp(e)
  else abortSingle()
 }
 if(fingers.size===2)beginPair()
 if(!fingers.size){multi=false;pinch=beforeTouch=null}
}
canvas.onpointerup=canvas.onpointercancel=release
canvas.onlostpointercapture=e=>{if(fingers.has(e.pointerId))release(e)}

Object.assign(window,{challenge,leave,judge,surprise,chapter,cut,pick,start,home,zoom,projects,help,choose,paint,edit,add,verify,back,snap,sharePhoto,resetAsk,$close:closeDialog})
initControls()
for(const id of ['nav','cats','list'])$(id).addEventListener?.('scroll',edges,{passive:true})
window.addEventListener?.('resize',()=>{edges();view()})
// Si el menú se cierra sin ninguna casa abierta (Escape o gesto atrás), vuelve a abrirse.
$('modal').addEventListener?.('close',()=>{if(!kit&&!state)mainMenu()})
$('modal').oncancel=e=>{
 if(!inMenu)return
 e.preventDefault()
 if($('modal').className.includes('mainPicker')&&(kit||state))leaveMenu()
 else closeDialog()
}
mainMenu()

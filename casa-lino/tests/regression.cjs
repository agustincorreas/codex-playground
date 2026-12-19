// Run with node tests/regression.cjs. Use real Three.js geometry and raycasting,
// with simulated browser controls and a renderer that does not require a GPU.
const fs=require('node:fs')
const esbuild=require('esbuild')
const source=fs.readFileSync('main.js','utf8').replace(/new T.WebGLRenderer\(.*?\)/,'{shadowMap:{},setSize(){},setPixelRatio(){},render(){}}')
const setup=`global.window=global;global.devicePixelRatio=1
const el={getBoundingClientRect(){return {left:332,top:300,width:52,height:44}},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},clientWidth:390,clientHeight:520,close(){},showModal(){},getContext(){return {createRadialGradient(){return {addColorStop(){}}},fillRect(){},beginPath(){},moveTo(){},bezierCurveTo(){},lineTo(){},fill(){},getImageData(){return {data:[]}},putImageData(){}}}}
const elements={}
global.document={body:{style:{}},getElementById:id=>(elements[id]??={...el,style:{},scrollLeft:0}),querySelector:()=>el,createElement:()=>el}
global.ResizeObserver=class{observe(){}}`
const tests=`global.localStorage={}
const nodeFs=require('node:fs'),nodeCrypto=require('node:crypto'),{PNG}=require('pngjs')
// Todas las casas por su número de guardado. Casa Lino es -1 y el 8 queda reservado para ella.
const allHomes=[-1,0,1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26]
function legacySample(w){
 let a=realms[w],item=(k,x,z,v=0,stuff=[])=>[k,x,z,0,v,stuff.map((t,i)=>t<0?null:[t,(i+w+2)%8,0])]
 let signature=[8,16,14,15,27,21,19,9][w]??3
 return {rooms:[
 {wall:a?.[3]??1,floor:0,pieces:[item(0,-1.68,-.85,1),item(2,-.67,.54,2,[2,8,3]),item(3,2.31,-1.41),item(signature,.46,-1.48,3)]},
 {wall:0,floor:1,pieces:[item(6,-.93,-1.35,0,[6,-1,-1,11,-1,1]),item(7,-.88,-.24,4),item(40,1.48,-1.67,1,[14,9,3,-1,2,-1,0,0,4,-1,-1,10]),item(1,2.38,.55)]},
 {wall:6,floor:2,pieces:[item(5,-1.57,-.62,4),item(42,.15,-1.49,2,[10,5]),item(39,1.94,-1.5,3,[4,12]),item(17,1.89,1.2)]},
 {wall:1,floor:a?.[4]??0,pieces:[item(4,-1.94,-1.7,1,[0,0,0,-1,0,0,0,0,-1,-1,0,0,0,0,0,0,-1,-1,0,0]),item(4,-.69,-1.7,0,[0,-1,-1,0,0,0,0,0,0]),item(0,1.27,-.72,2),item(1,2.42,-1.25)]}
 ]}
}

function loadPrevious(w){
 db.kits??={}
 db.kits[w]??=legacySample(w)
 openKit(w,undefined,true)
}

assert(inMenu&&!kit&&!state,'starts in the menu')
assert($('modal').innerHTML.includes('Día')&&$('modal').innerHTML.includes('Noche'),'lighting control')
assert($('modal').innerHTML.includes('class="welcome"')&&$('modal').innerHTML.includes('class="goal"'),'first visit explains the game')
assert($('modal').innerHTML.includes('Retos 0 / 108')&&(($('modal').innerHTML.match(/newTag/g)||[]).length===9),'star total and new houses')
// Sin casa ni misión abierta, los botones del juego llevan al menú en vez de fallar.
for(const action of [verify,cut,help,nightMode,snap]){inMenu=false;action();assert((inMenu||action===snap)&&!kit&&!state,'button without a house')}
mainMenu()
setTime(true);assert(menuNight&&inMenu&&!kit,'choose night before opening')
chooseHome(2);assert(kitWorld===2&&kit.night&&!inMenu,'start at night')
assert(db.seenIntro===1&&!$('nav').innerHTML.includes('missions()')&&$('nav').innerHTML.includes('help()'),'overview actions')
kitMenu();assert(!$('modal').innerHTML.includes('class="welcome"'),'welcome only once');leaveMenu()
go(1);const pieces=JSON.stringify(current().pieces)
mainMenu();setTime(false);leaveMenu()
assert(!kit.night&&room===1&&JSON.stringify(current().pieces)===pieces,'return from menu')
mainMenu();setTime(true);menuTabs(true);chapter(1);closeDialog()
assert(inMenu&&menuMissions,'return to menu from chapters')
start(5);assert(sun.intensity<1&&db.lighting===true,'mission at night')
nightMode();assert(sun.intensity===3.1&&!db.lighting,'switch mission to day')
mainMenu();setTime(true);chooseHome(-1)
nightMode();assert(!kit.night&&!db.lighting,'switch house to day')
db=JSON.parse(localStorage.lino);mainMenu();assert(!menuNight,'saved lighting')
console.log('Startup menu, day and night, saved choice and room preservation passed')
db={}
canvas.setPointerCapture=()=>{}
canvas.getBoundingClientRect=()=>({left:0,top:0,width:390,height:520})
function touchAt(v){
 let p=v.clone().project(cam),e={clientX:(p.x+1)*195,clientY:(1-p.y)*260,pointerId:1}
 kitDown(e);kitUp(e)
}
for(let a=-1;a<8;a++){
 loadPrevious(a)
 for(let i=0;i<4;i++){
 go(-1);cottage.updateMatrixWorld(true)
 touchAt(rooms[i].localToWorld(new T.Vector3(0,1,0)))
 if(room!==i)throw Error("room "+room+" "+i)
 current().pieces.forEach((p,j)=>{if(!kitValid(p,j))throw Error("overlap "+a+" "+i+" "+j)})
 }
 nook();miniSelect(1);miniSet(14);undoKit();if(work()[5][1])throw Error("undo nook");miniSet(12);finishKit()
 go(1);cottage.updateMatrixWorld(true)
 touchAt(models[1][0].localToWorld(new T.Vector3(.4,.97,.17)))
 if(focus!==0)throw Error("desk touch "+focus)
 closeup(0);miniSelect(3);miniSet(12);miniSet(-3);miniSet(-2);finishKit()
 let f=current().pieces[0];if(f[5][3][0]!==12)throw Error("mini")
 focus=0;alter(1)
 go(3);closeup(0);miniSelect(17);miniSet(0);miniSet(-3);miniSet(-3);finishKit()
 let saved=JSON.stringify(kit);db=JSON.parse(localStorage.lino);loadPrevious(a);if(JSON.stringify(kit)!==saved)throw Error("reload")
 if(kit.rooms[3].pieces[0][5][17][1]!==((a+4)%8)||kit.rooms[1].pieces[0][5][3][2]!==1)throw Error("lost")
}
console.log("rooms and detail persistence OK")
go(0);buy(6);let p=work();p[1]=1;p[2]=.52;miniSelect(0);miniSet(2);tiny=-1;alter(0);let m=models[0][focus];cottage.updateMatrixWorld(true)
assert(m.rotation.y===Math.PI/2,'rotation')
projects();chapter(2);help();cut();cut();
global.requestAnimationFrame=fn=>{fn();return 0}
function finger(type,id,x=170,y=260){canvas['on'+type]({type,pointerType:'touch',pointerId:id,clientX:x,clientY:y})}
function checkPinch(){
 let before=JSON.stringify(kit||state),indices=[room,tiny,focus,sel].join()
 finger('pointerdown',1,110);finger('pointerdown',2,210);finger('pointermove',1,60);finger('pointermove',2,260)
 if((kit?kitZoom:scale)!==2||Math.abs(panX+35/390)>.0001)throw Error('zoom around midpoint')
 finger('pointermove',1,100);finger('pointermove',2,300)
 if(Math.abs(panX+75/390)>.0001)throw Error('pan')
 finger('pointerup',2);finger('pointermove',1,140);finger('pointerup',1)
 if(before!==JSON.stringify(kit||state)||indices!==[room,tiny,focus,sel].join())throw Error('accidental edit')
 finger('pointerdown',1,80);finger('pointerdown',2,280);finger('pointermove',2,180)
 finger('pointercancel',2);finger('lostpointercapture',1)
 if(fingers.size||multi||panX||panY||(kit?kitZoom:scale)!==1)throw Error('reset')
}
loadPrevious(0);checkPinch();go(1);checkPinch()
cottage.updateMatrixWorld(true)
let desk=models[1][0].localToWorld(new T.Vector3(.4,.97,.17)).project(cam)
let dx=(desk.x+1)*195,dy=(1-desk.y)*260
let before=JSON.stringify(kit)
finger('pointerdown',1,dx,dy);finger('pointermove',1,dx+10,dy)
if(!grab.moved||grab.j!==0)throw Error('drag test')
finger('pointerdown',2,dx+110,dy);finger('pointermove',2,dx+160,dy);finger('pointerup',1);finger('pointerup',2)
if(before!==JSON.stringify(kit)||keeps.length)throw Error('desk moved')
closeup(0);checkPinch();start(0);checkPinch();console.log('Pinch tests passed')
for(let i=0;i<5;i++){
start(i);for(let k of needs[i])if(!state.pieces.some(p=>p[0]===k))add(k)

if(!state.pieces.every(valid))throw Error('invalid')
if(i<4){let plan=[[0,-2.15,1],[1,-1.1,1],[2,1.8,1],[3,0,1.6],[4,2.15,-1.8],[5,-2,-1],[6,.2,-1.6],[7,.2,-.65]];if(i===1)plan[1]=[1,-.85,-1];if(i===2)plan[1]=[1,-1,-1.6];state.pieces=plan.filter(p=>needs[i].includes(p[0])).map(p=>[...p,0,1]);if(!state.pieces.every(valid))throw Error("overlap");verify();if(!state.win)throw Error("not won");}
}
for(let i=5;i<jobs.length;i++){
 start(i);cut();cut()
 if(free()){for(let j=0;j<40;j++){state.pieces=[];add(j);if(!valid(state.pieces[0],0)) throw Error(j)}continue}
 for(let k of needs[i])add(k)
 if(state.pieces.length!==needs[i].length)throw Error('missing '+i)
 let slots=[[-2,-1],[-.25,-1],[2,1],[-2,1],[1.65,-1],[-.3,1]]
 state.pieces=needs[i].map((k,j)=>[k,...slots[j],0,2])
 if(!state.pieces.every(valid))throw Error('bad '+i)
 else {verify();if(!state.win)throw Error(i)}
}
console.log('Total wins',jobs.filter((_,i)=>db[i]?.win).length)
start(8);for(let j=0;j<100;j++){surprise();state.pieces=state.quest.map((k,i)=>[k,[-2,-.25,1.7][i],0,0,0]);if(!state.pieces.every(valid))throw Error("invalid");judge()}assert(db.stars===100,'random challenges')
function assert(test,label){if(!test)throw Error(label)}
db={};loadPrevious(0)
go(1);focus=0
let original=JSON.stringify(work()[5])
transfer(1)
assert(work()!==current().pieces[0]&&JSON.stringify(work()[5])===original,'copy')
closeup(focus);miniSet(15);finishKit()
assert(JSON.stringify(current().pieces[0][5])===original,'independent copy')
focus=0;transfer(0);assert(room===0&&JSON.stringify(work()[5])===original,'transfer')
nightMode();go(3);undoKit();assert(room===1&&kit.night&&JSON.stringify(work()[5])===original,'undo')
undoKit(true);assert(room===0&&JSON.stringify(work()[5])===original,'redo')
undoKit();stain('wall');assert(redoKits.length===0,'discard stale redo')
go(1);focus=0;let dummy=kit.rooms[2];while(dummy.pieces.length<21)dummy.pieces.push([7,0,0,0,0,[]])
let hold=JSON.stringify(kit);transfer(2);assert(JSON.stringify(kit)===hold,'full room')
console.log('Move, copy, history and full destination passed')
db={}
for(let i of allHomes){
 openKit(i);assert(medalCount()===0,'star before completing '+i)
 nightMode();let lamps=0;cottage.traverse(o=>{if(o.isPointLight)lamps++})
 assert(lamps===plan.rooms.length,'night lamps')
 for(let j=0;j<4;j++){
  visitGoal(j);let g=goals()[j]
  if(g.index<0){closeDialog();buy(g.kind);closeup(focus)}
  assert(room===g.dest,'goal room')
  assert(work()[0]===g.kind,'goal navigation')
  clearMini()
  g.ids.forEach((id,index)=>{miniSelect(index);miniSet(id)})
  assert(goals()[j].done&&medalCount()===j+1,'bad goal '+i+' '+j)
  miniSet(-1);assert(medalCount()===j+1,'star lost')
  undoKit();assert(goals()[j].done,'undo mini')
 }
 db=JSON.parse(localStorage.lino);openKit(i);assert(kit.night&&medalCount()===4,'progress reload')
}
assert(Object.values(db.medals).flat().filter(Boolean).length===108&&starTotal===108,'award')
kitMenu();assert($('modal').innerHTML.includes('Retos 108 / 108'),'menu total');leaveMenu()
console.log('All 108 room challenges passed')
start(4,true)
for(let i=0;i<6;i++)add(i)
assert(objs.length===6&&objs.every(o=>o.parent===scene),'mission objects missing')
console.log('Mission scene graph passed')
function projectToScreen(v){
 const p=v.clone().project(cam)
 return {clientX:(1+p.x)*195,clientY:(1-p.y)*260}
}
function doubleTouchAt(v){
 const pos=projectToScreen(v)
 for(let i=0;i<2;i++){
  finger("pointerdown",1,pos.clientX,pos.clientY)
  finger("pointerup",1,pos.clientX,pos.clientY)
 }
}
db={};loadPrevious(0)
for(let i=0;i<4;i++){
 go(-1);cottage.updateMatrixWorld(true)
 doubleTouchAt(rooms[i].localToWorld(new T.Vector3(0,1,0)))
 assert(room===i&&tiny===-1&&focus===-1,'double touch room '+i)
}
go(1);cottage.updateMatrixWorld(true)
doubleTouchAt(models[1][0].localToWorld(new T.Vector3(.32,.97,.13)))
assert(tiny===1&&focus===0,'desk detail')
cottage.updateMatrixWorld(true)
dropCard(44+9,projectToScreen(spots[2].getWorldPosition(new T.Vector3)))
assert(work()[5][2][0]===9,'drag tiny item')
up()
go(2);cottage.updateMatrixWorld(true)
doubleTouchAt(models[2][0].localToWorld(new T.Vector3(0,.72,.1)))
assert(viewer&&focus===0,'bed viewer')
zoom(1.15);assert(viewer.z>1,'zoom viewer')
leaveViewer();assert(!viewer&&room===2,'return upstairs')
cottage.updateMatrixWorld(true)
let floorTarget=rooms[2].localToWorld(new T.Vector3(.55,.032,1))
let count=current().pieces.length
dropCard(7,projectToScreen(floorTarget))
assert(current().pieces.length===count+1&&Math.abs(work()[1]-.55)<.01&&Math.abs(work()[2]-1)<.01,'drop upstairs')
dropCard(7,projectToScreen(floorTarget));assert(current().pieces.length===count+1,'overlap')
for(let k=0;k<=43;k++){
 go(0);current().pieces=[[k,0,0,0,0,[]]]
 rebuild();focus=0;preview(0)
 assert(trays[k]?tiny===0:viewer&&viewer.size>0,'preview '+k)
 leaveViewer()
}
start(4,true);add(0);choose(0);scene.updateMatrixWorld(true);cam.updateMatrixWorld()
doubleTouchAt(objs[0].localToWorld(new T.Vector3(0,.5,.1)))
assert(viewer,'mission viewer');leaveViewer()
for(let i=0;i<64;i++)assert(!thumb(i).includes('NaN'),'catalog coordinates')
goTestCards()
function goTestCards(){
 db={}
 loadPrevious(0);go(2);cottage.updateMatrixWorld(true)
 const list=$('list'),cardNode={dataset:{card:7},setPointerCapture(){},classList:{add(){},remove(){}},addEventListener(){},removeEventListener(){}}
 const ev={pointerId:2,isPrimary:true,button:0,target:{closest:()=>cardNode},clientX:200,clientY:620}
 const count=current().pieces.length
 list.onpointerdown(ev);list.onpointermove({...ev,clientX:100})
 list.onpointerup({...ev,type:'pointerup'})
 assert(current().pieces.length===count,'horizontal scroll added an item')
 const pos=projectToScreen(rooms[2].localToWorld(new T.Vector3(.55,.032,1)))
 list.onpointerdown(ev);list.onpointermove({...ev,...pos})
 list.onpointerup({...ev,...pos,type:'pointerup'})
 assert(current().pieces.length===count+1,'drag from catalog')
 start(4,true)
}
console.log('Double taps, all previews, upper floors, drop targets and mission inspection passed')
for(let w=-1;w<8;w++){
 openKit(w);kitMenu()
 const html=$('modal').innerHTML
 assert((html.match(/class="miniHouse"/g)||[]).length===27,'twenty-seven houses')
 assert((html.match(/aria-current="true"/g)||[]).length===1,'current house')
 assert(html.includes('class="hereTag"')&&!html.includes('undefined'),'current and valid icons')
 notebook()
 assert(($('modal').innerHTML.match(/class="itemsNeeded"/g)||[]).length===4,'visual goals')
 start(w<0?0:5+4*w);projects()
 assert(($('modal').innerHTML.match(/class="houseCard/g)||[]).length===9,'mission atlas')
 chapter(w)
 assert($('modal').innerHTML.includes('class="samples"')&&$('modal').innerHTML.includes('class="miniHouse"'),'mission samples')
}
for(let label of Object.keys(labels))assert(face(label).includes('<svg')&&!face(label).includes('undefined'),'invalid icon '+label)
console.log('House selector, action icons, visual goals and mission atlas passed')
db={}; loadPrevious(0);go(1)
assert($('pieceTools').hidden,'tools present without selection')
cottage.updateMatrixWorld(true)
const target=projectToScreen(models[1][0].localToWorld(new T.Vector3(.28,.97,.13)))
finger('pointerdown',1,target.clientX,target.clientY)
finger('pointerup',1,target.clientX,target.clientY)
const bar=$('pieceTools')
assert(!bar.hidden&&parseFloat(bar.style.top)<target.clientY,'floating actions above desk')
const leftEdge=bar.style.left
zoom(1.18)
assert(!bar.hidden&&leftEdge!==bar.style.left,'actions follow zoom')
zoom(1/1.18)
$('placePiece').onclick()
assert(movingPiece&&$('placePiece')['aria-pressed']==='true','move mode')
const table=work(),spot=projectToScreen(rooms[1].localToWorld(new T.Vector3(.35,.032,.88)))
finger('pointerdown',1,spot.clientX,spot.clientY);finger('pointerup',1,spot.clientX,spot.clientY)
assert(!movingPiece&&Math.abs(work()[1]-.35)<.001&&JSON.stringify(work()[5])===JSON.stringify(table[5]),'move desk')
$('turnPiece').onclick()
assert(work()[3]===1,'rotate desk')
$('removePiece').onclick()
assert($('modal').innerHTML.includes('¿Retirar el mueble?')&&current().pieces.includes(work()),'confirm desk')
closeDialog();alter(2);assert(bar.hidden,'hide after removal')
undoKit();assert(!bar.hidden,'show after undo')
closeup(focus);assert(bar.hidden,'hide inside shelf')
go(2);focus=1;kitUI()
$('placePiece').onclick()
const high=projectToScreen(rooms[2].localToWorld(new T.Vector3(.7,.032,.9)))
finger('pointerdown',1,high.clientX,high.clientY);finger('pointerup',1,high.clientX,high.clientY)
assert(Math.abs(work()[2]-.9)<.001,'move upstairs')
start(4,true);add(7)
assert(!bar.hidden,'actions in mission mode')
$('turnPiece').onclick();assert(state.pieces[0][3]===1,'turn in mission')
$('removePiece').onclick()
assert(bar.hidden&&!state.pieces.length,'remove in mission')
back();assert(state.pieces.length===1,'undo mission deletion')
console.log('Floating controls, zoom, rotate, move, remove and undo passed')
db={}
const shapes=new Set()
let roomTotal=0
for(let w of allHomes){
 if(w<9)loadPrevious(w)
 const preserved=JSON.stringify(db.kits[w])
 openKit(w)
 assert(kit.rooms.every(r=>r.pieces.length===0),'not empty '+w)
 assert(JSON.stringify(db.kits[w])===preserved,'old kit changed')
 shapes.add(plan.rooms.map(r=>[r.w,r.d,r.x,r.level,r.style].join(':')).join('/'))
 for(let i=0;i<plan.rooms.length;i++){
  roomTotal++
  go(-1);cottage.updateMatrixWorld(true)
  if((w>=10&&w<=14)||w>=18){
   const faceRoof=ceiling.getObjectByName('facade-'+plan.kind)
   assert(ceiling.visible&&faceRoof,'visible roof '+w)
   const bounds=new T.Box3().setFromObject(faceRoof,true)
   assert(bounds.min.y>=plan.bounds.top-.45,'roof clearance '+w)
  }
  touchAt(rooms[i].localToWorld(new T.Vector3(0,1,0)))
  assert(!ceiling.visible,'clear interior '+w+' '+i)
  assert(room===i,'enter room '+w+' '+i+' result '+room)
  assert(current().pieces.length===0,'preloaded item')
  assert(findSpace([36,0,0,0,0,[]],i),'no space for canopy bed')
  const r=plan.rooms[i]
  if(r.style==='deck')assert(rooms[i].children.filter(m=>m.name==='pergolaBeam').length===2,'pergola supports '+r.name)
  if(r.style!=='deck'&&['clock','oak','tree','linen'].includes(plan.kind)){
   const beam=rooms[i].getObjectByName('rearBeam')
   assert(beam&&beam.rotation.z===0,'level beam '+r.name)
   const localBounds=m=>new T.Box3().setFromObject(m).translate(rooms[i].position.clone().negate())
   const bounds=localBounds(beam)
   assert(bounds.min.y>=wallSize().h-1e-5,'wall clearance '+r.name)
   assert(bounds.min.x<=-r.w/2+.17&&bounds.max.x>=r.w/2-.17,'end supports '+r.name)
   rooms[i].traverse(m=>{
    if(m.userData.mount!=null)assert(!bounds.intersectsBox(localBounds(m)),'window clearance '+r.name)
    if(m.isMesh&&m.material.map===wood&&m.position.y>2.4)assert(!m.rotation.z,'loose beam '+r.name)
   })
  }
  assert(!kitValid([2,r.w/2,0,0,0,[]],-1)&&!kitValid([2,0,r.d/2,0,0,[]],-1),'invalid boundary')
  buy(6);assert(work()[0]===6,'desk placement')
  closeup(focus);miniSet(6);finishKit()
  const pt=projectToScreen(rooms[i].localToWorld(new T.Vector3(0,.032,r.d*.26)))
  dropCard(7,pt)
  assert(current().pieces.length===2&&Math.abs(work()[2]-r.d*.26)<.01,'drop floor '+w+' '+i)
 }
 let stored=JSON.stringify(kit)
 emptyRoom(true);assert(!current().pieces.length,'empty room')
 undoKit();assert(stored===JSON.stringify(kit),'restore room')
 db=JSON.parse(localStorage.lino);openKit(w)
 assert(stored===JSON.stringify(kit),'reload world '+w)
 if(w<9)loadPrevious(w)
 assert(JSON.stringify(db.kits[w])===preserved,'archive affected')
}
assert(shapes.size===27&&roomTotal===120&&roomTotal===roomCount,'layouts')
console.log('27 distinct empty houses, 120 rooms, independent saves and archive passed')
db={};openKit(2);go(3)
for(const [kind,max] of [[2,6],[6,10],[41,10]]){
 current().pieces=[[kind,0,0,1,0,[]]];focus=0;rebuild()
 assert($('list').innerHTML.includes('putOnTop(16)')&&$('list').innerHTML.includes('Velador'),'surface menu')
 const pos=projectToScreen(models[room][focus].localToWorld(new T.Vector3(...cellsFor(kind)[max-1])))
 guideDrop(64,pos);assert(!$('topTarget').hidden,'drag target')
 dropCard(64,pos)
 assert(work()[5][max-1][0]===16,'targeting a rotated tabletop upstairs')
 for(let t=0;t<max-1;t++)putOnTop(t)
 let contents=JSON.stringify(work()[5])
 putOnTop(19);assert(contents===JSON.stringify(work()[5]),'no overwrites when full')
 alter(0);assert(contents===JSON.stringify(work()[5]),'contents rotate')
 transfer(2);assert(contents===JSON.stringify(work()[5]),'items travel with furniture')
 db=JSON.parse(localStorage.lino);openKit(2);go(2)
 assert(contents===JSON.stringify(current().pieces.at(-1)[5]),'saved surface')
 emptyRoom(true);go(3)
}
start(4,true)
for(const k of [2,6]){
 add(k);putOnTop(17);putOnTop(19)
 assert(state.pieces[sel][5][1][0]===19,'mission top')
 removeTop(0);assert(!state.pieces[sel][5][0],'remove top')
 back();assert(state.pieces.at(-1)[5][0][0]===17,'restore top')
}
console.log('Room and mission tabletops, full capacity, drag, rotation, transfer and reload passed')
db={}
for(let w of allHomes){
 openKit(w);go(0)
 for(const k of styleIds().slice(0,w>=10?4:2)){
  assert($('list').innerHTML.includes('data-card="'+(k+(k>=100?60:k>=84?52:36))+'"'),'style item missing '+w)
  buy(k);assert(work()[0]===k&&models[room][focus].children.length>1,'unique theme '+k);finishKit()
 }
}
db={};openKit(12);go(1)
assert($('task').innerHTML.includes('Casa de Gaby'),'house name')
buy(6)
assert($('list').innerHTML.includes('Miel')&&detailOrder()[0]===20,'kittens first')
for(let t=20;t<=22;t++)putOnTop(t)
assert(work()[5].filter(Boolean).length===3,'kittens on desk')
finishKit();buy(40);closeup(focus);miniSet(22)
db=JSON.parse(localStorage.lino);openKit(12);go(1)
assert(current().pieces[1][5][0][0]===22&&current().pieces[0][5].some(p=>p?.[0]===21),'kitten persistence')
go(0);cottage.updateMatrixWorld(true)
dropCard(140,projectToScreen(rooms[0].localToWorld(new T.Vector3(0,.032,0))))
assert(work()[0]===88,'drag scratching post')
console.log('Story props, kittens on desk and shelf, save and reload passed')

// ---- Totales: todo lo que depende de la cantidad de casas tiene que coincidir.
assert(houseCount===27&&roomCount===120&&missionTotal===28&&catalog.length===homeBase+4*homeSets.length+gifts.length&&catalog.length===141,'totals')
assert(giftBase===136&&ownBase(18)===100&&ownBase(23)===120&&ownBase(26)===132&&ownBase(27)===141,'piece numbers stay put')
assert(new Set(catalog.slice(homeBase).map(p=>p[0])).size===catalog.length-homeBase&&catalog.every(p=>p[0]&&p[2]>0&&p[3]>0),'every new piece has its own name and size')
assert(new Set([24,25,26].map(w=>planFor(w).tasks[0][1])).size===3,'the three newest houses start with different furniture')
assert(sky.length===houseCount&&motifs.length===houseCount&&scores.length===houseCount,'one sky, one set of retos and one melody per house')
assert(allHomes.length===houseCount&&allHomes.every(w=>w<0||realms[w]),'every house has a name')
assert(galleryOrder.length===houseCount&&allHomes.every(w=>galleryOrder.includes(w)),'menu lists every house once')
assert(new Set(allHomes.map(w=>planFor(w).kind)).size===houseCount,'distinct house kinds')
assert(paintNames.length===paints.length&&woodNames.length===woods.length,'every finish has a name')
const usedTiles=new Set()
for(const w of allHomes){const p=planFor(w);p.rooms.forEach((_,i)=>usedTiles.add(p.offset+i))}
assert(usedTiles.size===roomCount&&Math.max(...usedTiles)===roomCount-1,'room pictures')
const css=nodeFs.readFileSync('dist/visual.css','utf8')
const sheetRule=(selector,sheet)=>{const at=css.indexOf(selector);return at>=0&&css.slice(at,css.indexOf('}',at)).includes('background-size:'+sheets[sheet][0]*100+'% '+sheets[sheet][1]*100+'%')}
assert(sheetRule('.miniHouse{','houses')&&sheetRule('.roomShot{','rooms')&&sheetRule('.thumb.homeArt{','homePieces'),'sprite sheets and CSS disagree')
const sheetFile=(file,side,sheet)=>{const b=nodeFs.readFileSync('dist/'+file);return b.readUInt32BE(16)===side*sheets[sheet][0]&&b.readUInt32BE(20)===side*sheets[sheet][1]}
assert(sheetFile('houses.png',352,'houses')&&sheetFile('rooms.png',128,'rooms')&&sheetFile('homes.png',128,'homePieces'),'sprite sheets need regenerating')
const page=nodeFs.readFileSync('dist/index.html','utf8'),gameCode=nodeFs.readFileSync('main.js','utf8')
assert(page.includes('</title><meta name="claude:search" content="'),'search description after the title')
assert(!page.includes('http')&&!css.includes('http')&&!gameCode.includes('alert(')&&!gameCode.includes('confirm(')&&!gameCode.includes('prompt('),'no external resources or blocking dialogs')
console.log('Totals, names, sprite sheets and page checks passed')

// ---- Casas nuevas: fachada, día y noche, piezas propias, arrastre, vista de cerca y guardado.
db={}
for(let w=18;w<houseCount;w++){
 const base=ownBase(w),own=[base+2,base+3,base,base+1]
 openKit(w,true)
 assert(plan.kind===homeKinds[w-18]&&plan.rooms.length>=3&&plan.rooms.length<=5&&plan.tasks.length===4,'plan '+w)
 let lamps=0;cottage.traverse(o=>{if(o.isPointLight)lamps++})
 assert(kit.night&&lamps===plan.rooms.length,'night '+w)
 openKit(w,false);cottage.updateMatrixWorld(true)
 const front=ceiling.getObjectByName('facade-'+plan.kind);let parts=0
 front.traverse(o=>{if(o.isMesh)parts++})
 assert(!kit.night&&parts>=12,'sculpted roof '+w)
 assert($('task').innerHTML.includes(realms[w][0])&&!$('task').innerHTML.includes('undefined'),'title '+w)
 assert($('list').innerHTML.includes('☆')&&$('note').textContent.includes('4 estrellas'),'overview shows the goal '+w)
 cut();assert(room===plan.tasks[0][0]&&$('note').textContent.includes('Reto de este ambiente'),'enter the room with the first reto '+w)
 go(-1);const big=plan.rooms.reduce((best,r,i)=>r.style!=='deck'&&r.w*r.d>plan.rooms[best].w*plan.rooms[best].d?i:best,plan.rooms.findIndex(r=>r.style!=='deck'))
 go(big)
 assert(JSON.stringify(styleIds().slice(0,4))===JSON.stringify(own),'own pieces first '+w)
 for(const k of own){
  assert(catalog[k][0]&&thumb(k+60).includes('homeArt')&&!thumb(k+60).includes('NaN'),'thumbnail '+k)
  buy(k);assert(work()[0]===k&&kitValid(work(),focus),'place '+k)
  let meshes=0;models[room][focus].traverse(o=>{if(o.isMesh)meshes++})
  assert(meshes>=6,'model '+k)
  preview(focus);assert(viewer&&viewer.size>0,'close view '+k);leaveViewer()
  alter(0);alter(1);finishKit()
 }
 assert(current().pieces.length===4,'four own pieces '+w)
 emptyRoom(true);cottage.updateMatrixWorld(true)
 dropCard(own[0]+60,projectToScreen(rooms[room].localToWorld(new T.Vector3(0,.032,.2))))
 assert(current().pieces.length===1&&work()[0]===own[0],'drag own piece '+w)
 undoKit();assert(current().pieces.length===0,'undo drag');undoKit()
 assert(current().pieces.length===4,'undo empties')
 const saved=JSON.stringify(kit);db=JSON.parse(localStorage.lino);openKit(w)
 assert(JSON.stringify(kit)===saved&&db.lastKit===w,'reload '+w)
 kitMenu();assert($('modal').innerHTML.includes(realms[w][0])&&!$('modal').innerHTML.includes('NaN'),'menu card '+w);leaveMenu()
}
console.log((houseCount-18)+' new houses: roofs, day and night, own pieces, drag, close view, undo and reload passed')

// ---- Una partida guardada con el build original se abre igual en este.
const fixture=JSON.parse(nodeFs.readFileSync('tests/fixtures/original-save.json','utf8')),oldSave=JSON.parse(fixture.save)
localStorage.lino=fixture.save
db=cleanSave(JSON.parse(localStorage.lino))
assert(JSON.stringify(db)===fixture.save,'a healthy save must not be rewritten')
kit=null;state=undefined;mainMenu()
assert($('modal').innerHTML.includes('Seguir decorando')&&$('modal').innerHTML.includes('chooseHome('+oldSave.lastKit+')'),'continue where you left off')
let oldPieces=0;const oldIds=new Set()
for(const w of Object.keys(oldSave.homes).map(Number)){
 openKit(w)
 assert(JSON.stringify(kit)===JSON.stringify(oldSave.homes[w]),'saved house changed '+w)
 assert(medalCount()===(oldSave.medals[w]||[]).filter(Boolean).length,'saved stars '+w)
 kit.rooms.forEach((r,i)=>{assert(models[i].length===r.pieces.length,'pieces rebuilt '+w);r.pieces.forEach(p=>{oldPieces++;oldIds.add(p[0])})})
 go(-1)
 fixture.rooms[w].forEach((pos,i)=>{
  const [x,y]=pos.split(' ').map(parseFloat),tile=Math.round(y/100*13)*6+Math.round(x/100*5)
  assert(tile===plan.offset+i&&$('list').innerHTML.includes('background-position:'+sheetSpot('rooms',tile)+'"'),'room picture '+w+' '+i)
 })
}
assert(oldIds.size===100&&oldPieces>100,'the saved game uses every original piece')
for(const [w,pos] of Object.entries(fixture.house)){
 const [x,y]=pos.split(' ').map(parseFloat),tile=Math.round(y/100*5)*3+Math.round(x/100*2)
 assert(tile===(Number(w)<0?8:Number(w))&&housePic(Number(w)).includes(sheetSpot('houses',tile)),'house picture '+w)
}
openKit(3,undefined,true)
// Al abrir un diseño anterior el juego le agrega la repisa y las ventanas de siempre. Lo guardado queda adelante, sin cambios.
assert(!plan&&kit.rooms.length===4&&oldSave.kits[3].rooms.every((old,i)=>kit.rooms[i].wall===old.wall&&kit.rooms[i].floor===old.floor&&JSON.stringify(kit.rooms[i].pieces.slice(0,old.pieces.length))===JSON.stringify(old.pieces)),'earlier design changed')
start(5);assert(JSON.stringify(state)===JSON.stringify(oldSave[5])&&won(5),'saved mission 5')
start(2);assert(JSON.stringify(state)===JSON.stringify(oldSave[2]),'saved mission 2')
const afterLoad=JSON.parse(localStorage.lino)
for(const key of ['homes','medals','awards','5','2'])assert(JSON.stringify(afterLoad[key])===JSON.stringify(oldSave[key]),'saved '+key+' rewritten')
openKit(-1);go(0)
for(const [action,t] of Object.entries(fixture.thumbs)){
 const numbers=(action.match(/-?[0-9]+/g)||[]).map(Number),name=action.slice(0,action.indexOf('('))
 const id=name==='buy'?numbers[0]:name==='miniSet'?bitId(numbers[0]):name==='hang'?120+numbers[0]:128+numbers[1]
 const html=card(id,'x',action)
 assert(html.includes('data-card="'+t.card+'"')&&html.includes('class="'+t.cls+'"')&&html.includes('background-position:'+t.pos+'"'),'thumbnail moved '+action)
}
const tileHash=(img,side,t)=>{
 const cols=img.width/side,buf=Buffer.alloc(side*side*4)
 for(let y=0;y<side;y++){const from=((Math.floor(t/cols)*side+y)*img.width+t%cols*side)*4;img.data.copy(buf,y*side*4,from,from+side*4)}
 return nodeCrypto.createHash('sha1').update(buf).digest('hex').slice(0,16)
}
for(const [file,hashes] of Object.entries(fixture.tiles)){
 const img=PNG.sync.read(nodeFs.readFileSync('dist/'+file)),side=file==='houses.png'?352:128
 hashes.forEach((hash,t)=>assert(tileHash(img,side,t)===hash,'old picture changed '+file+' '+t))
}
console.log('Original save: 18 houses, '+oldPieces+' pieces, stars, missions, earlier design and every old thumbnail intact')

// ---- Una partida guardada con el build de 24 casas (antes de las casas 24 a 26) se abre igual.
const fixture24=JSON.parse(nodeFs.readFileSync('tests/fixtures/save-24-houses.json','utf8')),save24=JSON.parse(fixture24.save)
localStorage.lino=fixture24.save
db=cleanSave(JSON.parse(localStorage.lino))
assert(JSON.stringify(db)===fixture24.save,'a healthy 24-house save must not be rewritten')
kit=null;state=undefined;mainMenu()
assert($('modal').innerHTML.includes('chooseHome('+save24.lastKit+')')&&($('modal').innerHTML.match(/newTag/g)||[]).length===3,'only the three newest houses are marked as new')
const ids24=new Set()
for(const w of Object.keys(save24.homes).map(Number)){
 openKit(w)
 assert(JSON.stringify(kit)===JSON.stringify(save24.homes[w]),'24-house save changed '+w)
 assert(medalCount()===save24.medals[w].filter(Boolean).length,'24-house stars '+w)
 kit.rooms.forEach((r,i)=>{assert(models[i].length===r.pieces.length,'24-house pieces rebuilt '+w);r.pieces.forEach(p=>ids24.add(p[0]))})
 const own=styleIds().slice(0,4)
 assert(own.every(k=>ids24.has(k))&&own.every(k=>catalog[k][0]===fixture24.names[k]),'own pieces kept their numbers and names '+w)
}
for(let k=100;k<124;k++)assert(ids24.has(k)&&thumb(k+60).includes(sheetSpot('homePieces',k-100)),'piece '+k+' keeps its picture')
assert(JSON.stringify(JSON.parse(localStorage.lino).homes)===JSON.stringify(save24.homes)&&JSON.stringify(JSON.parse(localStorage.lino).medals)===JSON.stringify(save24.medals),'24-house save rewritten')
for(const [file,hashes] of Object.entries(fixture24.tiles)){
 const img=PNG.sync.read(nodeFs.readFileSync('dist/'+file)),side=file==='houses.png'?352:128
 hashes.forEach((hash,t)=>assert(tileHash(img,side,t)===hash,'24-house picture changed '+file+' '+t))
}
console.log('24-house save: '+ids24.size+' kinds of pieces, stars and every earlier thumbnail intact')

// ---- Piezas para todas las casas: se consiguen en una casa vieja, en una de las 24 y en una nueva.
for(const w of [-1,0,12,18,23,24,26]){
 db={};openKit(w);go(0)
 const big=plan.rooms.reduce((best,r,i)=>r.style!=='deck'&&r.w*r.d>plan.rooms[best].w*plan.rooms[best].d?i:best,plan.rooms.findIndex(r=>r.style!=='deck'))
 go(big)
 for(let j=0;j<gifts.length;j++){
  const k=giftBase+j,group=kitGroups.findIndex(g=>g.includes(k))
  assert(group>=0&&group<5,'gift '+k+' has a tray')
  kitCategory(group);assert($('list').innerHTML.includes('buy('+k+')')&&$('list').innerHTML.includes(catalog[k][0]),'gift '+k+' is offered in house '+w)
  assert(thumb(k+60).includes('homeArt')&&thumb(k+60).includes(sheetSpot('homePieces',k-homeBase)),'gift thumbnail '+k)
  emptyRoom(true);buy(k);assert(work()[0]===k&&kitValid(work(),focus),'place gift '+k+' in house '+w+' '+$('note').textContent)
  let meshes=0;models[room][focus].traverse(o=>{if(o.isMesh)meshes++})
  assert(meshes>=8,'gift model '+k)
  alter(1);assert(work()[4]===1,'gift takes a colour');alter(0);assert(kitValid(work(),focus),'gift turns')
  preview(focus);assert(viewer&&viewer.size>0,'gift close view '+k);leaveViewer();finishKit()
  const saved=JSON.stringify(kit);db=JSON.parse(localStorage.lino);openKit(w);assert(JSON.stringify(kit)===saved&&kit.rooms[big].pieces[0][0]===k,'gift reload '+k);go(big)
 }
}
console.log('Five pieces for every house: offered, placed, tinted, turned and reloaded in old and new houses')

// ---- Partidas rotas: se repara lo que se puede y el juego abre igual.
for(const junk of ['[]','null','7','"x"','{"homes":5,"medals":[],"kits":"no","awards":3,"last":99,"oldMedals":1}']){
 db=cleanSave(JSON.parse(junk));kit=null;state=undefined
 mainMenu();menuTabs(true);openKit(18);assert(kit.rooms.length===plan.rooms.length,'junk save '+junk)
 start(db.last??5);assert(state.pieces.length===0,'junk mission '+junk)
}
db=cleanSave({homes:{10:{plan:2,rooms:[{wall:999,floor:-4,pieces:[[6,0,0,0,0,[[2,1,0],'x',[999,0,0]]],[9999,0,0,0,0,[]],'zz',[2,'a',0,0,0,[]],[4,1.5,0,1,99]],mounts:[[0,0,0,1.4,0],[77,0,0,1,0],'m']},null]},11:'nope',12:{rooms:'x'},13:{plan:2,rooms:[]}},medals:{10:'x',11:[true]},kits:{2:{rooms:[null]},3:7},5:{wall:77,floor:1,pieces:[[1,0,0,0,0],[500,0,0,0,0],null]},last:5})
openKit(10)
assert(kit.rooms.length===plan.rooms.length&&paints[kit.rooms[0].wall]&&woods[kit.rooms[0].floor],'rooms padded and finishes fixed')
assert(kit.rooms[0].pieces.length===2&&kit.rooms[0].pieces[0][5][0][0]===2&&kit.rooms[0].pieces[0][5][1]===null&&kit.rooms[0].pieces[0][5][2]===null,'unknown pieces and miniatures dropped')
assert(kit.rooms[0].pieces[1][4]===0&&Array.isArray(kit.rooms[0].pieces[1][5])&&kit.rooms[0].mounts.length===1,'colour, contents and wall items repaired')
for(const w of [11,12,13])openKit(w),assert(kit.rooms.length===plan.rooms.length&&kit.rooms.every(r=>r.pieces.length===0),'unreadable house starts empty '+w)
assert(medalCount()===0,'bad stars ignored')
openKit(2,undefined,true);assert(!plan&&kit.rooms.length===4,'earlier design padded')
openKit(3,undefined,true);assert(plan&&kitWorld===3,'unreadable earlier design opens the current house')
openKit('7');assert(kitWorld===7,'house number as text')
openKit(99);assert(kitWorld===10,'unknown house');openKit(8);assert(kitWorld===10,'reserved number')
start(5);assert(paints[state.wall]&&state.floor===1&&state.pieces.length===1,'mission repaired')
// Un mueble guardado fuera del ambiente vuelve adentro; los que estaban bien no se tocan.
db=cleanSave({homes:{20:{plan:2,rooms:[{wall:1,floor:0,pieces:[[108,50,-50,0,0,[]],[2,.4,-.3,0,0,[]]]}]}},3:{wall:1,floor:0,pieces:[[0,-80,9,0,0]]}})
openKit(20)
{const far=kit.rooms[0].pieces[0],r=plan.rooms[0]
 assert(Math.abs(far[1])<r.w/2&&Math.abs(far[2])<r.d/2&&kitValid(far,0,kit.rooms[0]),'far piece returns to the room '+far)
 assert(kit.rooms[0].pieces[1][1]===.4&&kit.rooms[0].pieces[1][2]===-.3,'sound piece untouched')}
start(3);assert(valid(state.pieces[0],0),'far mission piece returns to the room '+state.pieces[0])
// Girar un mueble recién colocado: se corre lo justo en vez de negarse.
for(let w=18;w<houseCount;w++){
 db={};openKit(w)
 for(let i=0;i<plan.rooms.length;i++){
  go(i);buy(ownBase(w))
  const before=work().slice(),id=focus
  alter(0)
  assert(focus===id&&work()[3]===before[3]+1&&kitValid(work(),focus),'fresh seat rotates '+w+' room '+i+' '+$('note').textContent)
  assert(Math.hypot(work()[1]-before[1],work()[2]-before[2])<=2.13,'rotation nudge stays close')
  undoKit();assert(work()[3]===before[3]&&work()[1]===before[1]&&work()[2]===before[2],'undo restores place and turn')
  up()
 }
}
// El saludo de primera vez no aparece si ya hay una partida, y en Misiones explica las misiones.
db={};kit=null;state=undefined;mainMenu()
assert($('modal').innerHTML.includes('Así se juega')&&$('modal').innerHTML.includes('Elegí una casa de la lista'),'first launch greeting')
menuTabs(true);assert($('modal').innerHTML.includes('Así se juega')&&$('modal').innerHTML.includes('Comprobar para ver')&&!$('modal').innerHTML.includes('Elegí una casa de la lista'),'mission greeting')
for(const old of [{homes:{}},{kits:{}},{lastKit:0},{last:6}]){db=cleanSave(old);kit=null;state=undefined;mainMenu();assert(!$('modal').innerHTML.includes('Así se juega'),'returning player sees no greeting '+JSON.stringify(old))}
// El reto que empieza con una mesa no pide un botón Detallar que esa mesa no tiene.
db={};openKit(18);visitGoal(0)
assert(planTask(0)[1]===41&&$('modal').innerHTML.includes('miniaturas que aparecen abajo')&&!$('modal').innerHTML.includes('Detallar'),'tabletop reto wording')
// Si una casa guardada no se puede armar, se guarda una copia y se empieza de cero.
db={homes:{14:{plan:2,rooms:planFor(14).rooms.map(()=>({wall:1,floor:0,pieces:[[0,0,0,0,0,[]]],mounts:[]}))}}}
const copy=JSON.stringify(db.homes[14]),realFurniture=furniture
furniture=()=>{throw Error('broken model')}
openKit(14);furniture=realFurniture
assert(kitWorld===14&&kit.rooms.every(r=>!r.pieces.length)&&db.broken[14]===copy,'fallback keeps a copy')
console.log('Damaged saves are repaired or set aside without stopping the game')

// ---- Miniaturas: cada toque llena el hueco libre siguiente y no deja pasos vacíos en Deshacer.
db={};openKit(10);go(0);buy(6);closeup(focus)
let steps=keeps.length
miniSet(2);miniSet(3);miniSet(5)
assert(work()[5][0][0]===2&&work()[5][1][0]===3&&work()[5][2][0]===5&&keeps.length===steps+3,'taps fill free slots in order')
miniSelect(0);miniSet(7);assert(work()[5][0][0]===7&&work()[5][1][0]===3,'a chosen slot is replaced')
steps=keeps.length;miniSelect(1);miniSet(3);assert(keeps.length===steps&&work()[5][1][0]===3,'same miniature adds no undo step')
miniSelect(6);miniSet(-1);miniSet(-2);assert(keeps.length===steps,'empty slot adds no undo step')
undoKit();assert(work()[5][0][0]===2,'undo replacement')
keeps.push({before:keeps.at(-1).before});redoKits.push({before:snapshot()})
const frozen=JSON.stringify(kit);undoKit(true);assert(JSON.stringify(kit)===frozen,'redo without a saved result is ignored')
finishKit()
// Las sombras se recalculan solo cuando cambia la escena.
assert(r.shadowMap.autoUpdate===false,'shadows on demand')
r.shadowMap.needsUpdate=false;renderKit();renderKit();assert(!r.shadowMap.needsUpdate,'turning the camera keeps the shadow map')
buy(0);assert(r.shadowMap.needsUpdate,'new furniture refreshes shadows')
r.shadowMap.needsUpdate=false;go(-1);assert(r.shadowMap.needsUpdate,'changing view refreshes shadows')
r.shadowMap.needsUpdate=false;nightMode();assert(r.shadowMap.needsUpdate,'night refreshes shadows');nightMode()
// Pared y piso avisan qué acabado quedó.
go(0);stain('wall');assert($('note').textContent.includes(paintNames[current().wall])&&$('note').textContent.includes(' de '+paints.length),'wall feedback')
stain('floor');assert($('note').textContent.includes(woodNames[current().floor]),'floor feedback')
// Los diseños anteriores guardan sus estrellas aparte.
db={};loadPrevious(0)
visitGoal(0);if(goals()[0].index<0){closeDialog();buy(goals()[0].kind);closeup(focus)}
clearMini();goals()[0].ids.forEach((id,index)=>{miniSelect(index);miniSet(id)})
assert(medalCount()===1&&db.oldMedals[0][0]&&!db.medals?.[0],'earlier designs keep their own stars')
assert($('modal').innerHTML.includes('Estrella ganada')&&$('modal').innerHTML.includes('visitGoal('),'star message offers the next reto')
openKit(0);assert(medalCount()===0,'new house starts without stars')
console.log('Miniature slots, undo guards, shadows on demand, finish feedback and separate stars passed')
openKit(9);go(2)
wallPanel(0,0);wallEdit(1)
assert(current().mounts[0][5]===1,'curtain')
wallPanel(1)
assert(!fits([4,1,wallSize().door,1,0],-1),'blocked door')
hang(4);assert(current().mounts[mount][0]===4,'clock mount')
wallEdit(2);undoKit()
assert(current().mounts.at(-1)[0]===4,'undo clock')
wallPanel(0,0)
const panel=$('board'),peg={dataset:{peg:'0'},style:{}}
panel.setPointerCapture=()=>{}
let origX=current().mounts[0][2]
panel.onpointerdown({target:{closest:()=>peg},isPrimary:true,pointerId:1,clientX:0,clientY:0})
panel.onpointermove({pointerId:1,clientX:2,clientY:0})
panel.onpointerup({pointerId:1})
assert(current().mounts[0][2]>origX&&current().mounts[0][5]===1,'wall drag with curtain')
buy(44);wear(0,0);wear(4,4);wear(7,7);toggleDoors()
assert(work()[6]===false,'closed')
db=JSON.parse(localStorage.lino);openKit(9);go(2);focus=0
assert(!work()[6]&&work()[5][7][0]===7&&current().mounts[0][5]===1,'saved shoes and curtain')
wardrobe();assert(work()[6]===true,'opened')
wear(7,-2);undoKit();assert(work()[5][7][0]===7,'undo shoes')
go(0);emptyRoom(true);buy(45)
assert(kitValid([0,work()[1],work()[2],0,0],-1)&&!kitValid(work(),-1),'rug layer')
const rugPos=work().slice();buy(0)
assert(Math.abs(rugPos[2]-work()[2])<1,'under chair')
go(4);cottage.updateMatrixWorld(true)
dropCard(80,projectToScreen(rooms[room].localToWorld(new T.Vector3(0,.032,.25))))
assert(work()[0]===44,'wardrobe drag')
start(4,true);wallPanel();hang(7);add(44);wear(3,2);toggleDoors()
assert(state.pieces[sel][5][3][0]===2&&state.mounts.at(-1)[0]===7,'mission contents')
let sounds=[]
const param={setValueAtTime(v){if(!Number.isFinite(v))throw Error('bad pitch')},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
window.AudioContext=class{currentTime=0;createGain(){return {gain:param,connect(){}}}createOscillator(){return {frequency:param,connect(){},start(t){sounds.push(t)},stop(){}}}}
for(const k of [28,29,30,31,xylo]){let l=sounds.length;heard(k,false);assert(sounds.length>=l+8,'instrument '+k)}
assert(extras(xylo).includes('keys('+xylo+')')&&!extras(giftBase).includes('keys'),'only the xylophone plays');keys(xylo);assert($('modal').innerHTML.includes('Xilófono')&&$('modal').innerHTML.includes('playNote('+xylo+',7)'),'xylophone keyboard');closeDialog()
audioPanel(2);let countNotes=sounds.length;effect();assert(countNotes===sounds.length,'quiet')
audioPanel(1);assert(db.song&&sounds.length>countNotes,'song started')
const setList=new Set(),durations=[]
for(let j=0;j<houseCount;j++){
 const track=playing,seconds=trackBeats(track)*30/scores[track][1]
 assert(seconds>=120&&seconds<=180,'duration '+track)
 durations.push(seconds)
 setList.add(track)
 const firstTime=audioCtx.currentTime
 while(playing===track&&audioCtx.currentTime-firstTime<181){
  audioCtx.currentTime+=.08
  musicTick()
 }
 assert(playing!==track&&Math.abs(audioCtx.currentTime-firstTime-seconds)<.25,'automatic transition '+track)
}
assert(setList.size===27&&houseCount===27,'playlist repeated')
console.log('Full playlist passed',Math.round(Math.min(...durations)),Math.round(Math.max(...durations)),'seconds')
for(let w=0;w<houseCount;w++){
 openKit(w===8?-1:w)
 assert(playing===w,'home song '+w)
 audioPanel(3);assert(playing!==w,'skip song')
}
audioPanel(1);assert(!db.song,'song stopped')
start(4)
console.log('Themed catalogs, wall drag, doors, clothing, rugs, instrument scheduling and audio toggles passed')
Object.defineProperty(localStorage,'lino',{set(){throw Error('quota')}})
save()
assert(!document.getElementById('storage').hidden,'silent storage failure')
console.log('Storage failure warning passed')
`
const result=esbuild.buildSync({
 stdin:{contents:setup+'\n'+source+'\n'+tests,resolveDir:process.cwd()},
 bundle:true,platform:'node',write:false
})
new Function('require',result.outputFiles[0].text)(require)

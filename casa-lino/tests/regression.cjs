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
setTime(true);assert(menuNight&&inMenu&&!kit,'choose night before opening')
chooseHome(2);assert(kitWorld===2&&kit.night&&!inMenu,'start at night')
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
for(let i of [-1,0,1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17]){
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
assert(Object.values(db.medals).flat().filter(Boolean).length===72,'award')
console.log('All 72 room challenges passed')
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
 assert((html.match(/class="miniHouse"/g)||[]).length===18,'eighteen houses')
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
for(let w of [-1,0,1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17]){
 if(w<9)loadPrevious(w)
 const preserved=JSON.stringify(db.kits[w])
 openKit(w)
 assert(kit.rooms.every(r=>r.pieces.length===0),'not empty '+w)
 assert(JSON.stringify(db.kits[w])===preserved,'old kit changed')
 shapes.add(plan.rooms.map(r=>[r.w,r.d,r.x,r.level,r.style].join(':')).join('/'))
 for(let i=0;i<plan.rooms.length;i++){
  roomTotal++
  go(-1);cottage.updateMatrixWorld(true)
  if(w>=10&&w<=14){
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
assert(shapes.size===18&&roomTotal===81,'layouts')
console.log('18 distinct empty houses, 81 rooms, independent saves and archive passed')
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
for(let w of [-1,0,1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17]){
 openKit(w);go(0)
 for(const k of styleIds().slice(0,w>=10?4:2)){
  assert($('list').innerHTML.includes('data-card="'+(k+(k>=84?52:36))+'"'),'style item missing '+w)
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
for(let k=28;k<32;k++){let l=sounds.length;heard(k,false);assert(sounds.length>=l+8,'instrument '+k)}
audioPanel(2);let countNotes=sounds.length;effect();assert(countNotes===sounds.length,'quiet')
audioPanel(1);assert(db.song&&sounds.length>countNotes,'song started')
const setList=new Set(),durations=[]
for(let j=0;j<18;j++){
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
assert(setList.size===18,'playlist repeated')
console.log('Full playlist passed',Math.round(Math.min(...durations)),Math.round(Math.max(...durations)),'seconds')
for(let w=0;w<18;w++){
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

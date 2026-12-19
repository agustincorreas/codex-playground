// Run from the project root. Orthographic software render of the Three.js models.
// Supersample once at build time so the phone only needs one image for all cards.
const fs=require('node:fs'),esbuild=require('esbuild')
const setup=fs.readFileSync('tests/regression.cjs','utf8').split('const setup=`')[1].split('`')[0]
const source=fs.readFileSync('main.js','utf8').replace(/new T.WebGLRenderer\(.*?\)/,'{shadowMap:{},setSize(){},setPixelRatio(){},render(){}}')
function renderCatalog(){
 const {PNG}=require('pngjs'),fs=require('node:fs')
 const friends=process.argv.includes('--friends'),decor=process.argv.includes('--decor'),extra=process.argv.includes('--extras'),houses=process.argv.includes('--houses'),interiors=process.argv.includes('--rooms'),homes=process.argv.includes('--homes')
 // Las láminas de casas, ambientes y piezas nuevas crecen por filas: los mosaicos anteriores no cambian de lugar.
 const cols=friends?5:decor?8:extra?4:houses?sheets.houses[0]:interiors?sheets.rooms[0]:8,side=houses?352:128,aa=houses?2:3,N=side*aa
 const img=new PNG({width:side*cols,height:side*(friends?4:extra?1:interiors?sheets.rooms[1]:houses?sheets.houses[1]:homes?sheets.homePieces[1]:cols)})
 const key=new T.Vector3(-.45,.85,.66).normalize()
 function tile(model,id,angle=.38,tilt=.36){
  let meshes=[],bounds=new T.Box3()
  let camera=new T.Matrix4().makeRotationX(tilt).multiply(new T.Matrix4().makeRotationY(-angle))
  model.updateWorldMatrix(true,true)
  model.traverseVisible(o=>{
   if(!o.isMesh||o.material===sm)return
   const M=camera.clone().multiply(o.matrixWorld),normal=new T.Matrix3().getNormalMatrix(M)
   let {position,normal:n}=o.geometry.attributes,V=[]
   for(let i=0;i<position.count;i++){
    let p=new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(M)
    bounds.expandByPoint(p)
    const v=new T.Vector3().fromBufferAttribute(n,i).applyNormalMatrix(normal)
    p.bright=.53+.21*v.y+.48*Math.max(0,v.dot(key))+.09*v.z
    V.push(p)
   }
   meshes.push([V,o.geometry.index?.array,o.material.color.clone().convertLinearToSRGB()])
  })
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),s=.935*N/Math.max(size.x,size.y)
  const z=new Float32Array(N*N).fill(-Infinity),data=new Uint8ClampedArray(N*N*4)
  for(let [V,I,c] of meshes){
   V.forEach(p=>{p.x=(p.x-center.x)*s+N/2;p.y=(center.y-p.y)*s+N/2})
   for(let j=0;j<(I?.length??V.length);j+=3){
    let a=V[I?I[j]:j],b=V[I?I[j+1]:j+1],d=V[I?I[j+2]:j+2]
    let bx=b.x-a.x,by=b.y-a.y,dx=d.x-a.x,dy=d.y-a.y,D=bx*dy-by*dx
    if(D>=-1e-8)continue
    let endX=Math.max(a.x,b.x,d.x),endY=Math.max(a.y,b.y,d.y)
    for(let y=Math.ceil(Math.min(a.y,b.y,d.y));y<=endY;y++)
    for(let x=Math.ceil(Math.min(a.x,b.x,d.x));x<=endX;x++){
     let u=((x-a.x)*dy-(y-a.y)*dx)/D,v=((y-a.y)*bx-(x-a.x)*by)/D,w=1-u-v
     if(u<0||v<0||w<0)continue
     let dep=w*a.z+u*b.z+v*d.z,i=y*N+x
     if(z[i]>=dep)continue
     z[i]=dep
     let l=235*(a.bright*w+b.bright*u+d.bright*v)
     data[4*i]=c.r*l;data[4*i+1]=c.g*l;data[4*i+2]=c.b*l;data[4*i+3]=255
    }
   }
  }
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   let out=4*((Math.floor(id/cols)*side+y)*img.width+id%cols*side+x)
   let R=0,G=0,B=0,A=0
   for(let dy=0;dy<aa;dy++)for(let dx=0;dx<aa;dx++){
    let i=((y*aa+dy)*N+x*aa+dx)*4
    R+=data[i];G+=data[i+1];B+=data[i+2];A+=data[i+3]/255
   }
   if(A){img.data[out]=R/A;img.data[out+1]=G/A;img.data[out+2]=B/A;img.data[out+3]=255*A/(aa*aa)}
  }
 }
 if(homes){
  // Piezas propias de las casas 18 en adelante y piezas para todas las casas (catálogo 100+).
  for(let k=homeBase;k<catalog.length;k++)tile(furniture([k,0,0,0,0,[]],true),k-homeBase,.25,.27)
  fs.writeFileSync('dist/homes.png',PNG.sync.write(img));return
 }
 if(friends){
  for(let j=0;j<16;j++)tile(furniture([84+j,0,0,0,0,[]],true),j,.25,.27)
  for(let j=0;j<3;j++){
   const base=root=new T.Group()
   miniature([20+j,0,0],0,0,0,1)
   tile(base,16+j,.22,.15)
  }
  fs.writeFileSync('dist/friends.png',PNG.sync.write(img));return
 }
 if(decor){
  for(let j=0;j<40;j++)tile(furniture([44+j,0,0,0,0,[]],true),j,.23,j>0&&j<4?1.21:.29)
  for(let j=0;j<8;j++){
   root=new T.Group;ornament([j,0,0,0,j<2?7:1]);tile(root,40+j,0,0)
   root=new T.Group;garment(j,dies[j]);tile(root,48+j,.23,.21)
  }
  fs.writeFileSync('dist/decor.png',PNG.sync.write(img));return
 }
 if(extra){
  for(let i=0;i<4;i++){
   const base=root=new T.Group()
   miniature([16+i,(16+i)%7,0],0,0,0,1)
   tile(base,i,.3,i===2?.64:.36)
  }
  fs.writeFileSync('dist/table.png',PNG.sync.write(img))
  return
 }
 if(interiors){
  for(let i=0;i<houseCount;i++){
   openKit(i===8?-1:i)
   rooms.forEach((g,j)=>tile(g,plan.offset+j,-.19,.29))
  }
  fs.writeFileSync('dist/rooms.png',PNG.sync.write(img))
  return
 }
 if(houses){
  for(let i=0;i<houseCount;i++){
   openKit(i===8?-1:i)
   tile(cottage,i,-.13,.14)
  }
  fs.writeFileSync('dist/houses.png',PNG.sync.write(img))
  return
 }
 openKit(0)
 for(let i=0;i<44;i++)tile(furniture([i,0,0,0,0,[]],true),i)
 for(let i=0;i<16;i++){
  const base=root=new T.Group()
  miniature([i,i%7,0],0,0,0,1)
  tile(base,44+i,.35,[1,13].includes(i)?.81:.35)
 }
 root=scene
 // Las fichas 60 a 63 son los cuatro ambientes de los «Diseños anteriores». Ese plano ya no
 // se puede armar desde cero, así que se conservan tal cual están en la lámina publicada.
 const before=fs.existsSync('dist/catalog.png')?PNG.sync.read(fs.readFileSync('dist/catalog.png')):null
 if(before&&before.width===img.width&&before.height===img.height){
  for(let id=60;id<64;id++)for(let y=0;y<side;y++){
   const from=4*((Math.floor(id/cols)*side+y)*img.width+id%cols*side)
   before.data.copy(img.data,from,from,from+side*4)
  }
 }else rooms.slice(0,4).forEach((g,i)=>tile(g,i+60,i%2?-.16:.16,.27))
 fs.writeFileSync('dist/catalog.png',PNG.sync.write(img))
}
const out=esbuild.buildSync({stdin:{contents:setup+'\n'+source+'\n;('+renderCatalog.toString()+')()',resolveDir:process.cwd()},external:['pngjs'],bundle:true,platform:'node',write:false})
new Function('require',out.outputFiles[0].text)(require)

// Cada ala define su posición, su superficie útil y su altura en la maqueta.
// El orden de los ambientes también determina el orden del catálogo.
const plans=[
 {kind:'stone',stairs:-8.3,rooms:[
  ['Gran comedor',-4.9,0,5.4,5.8],['Salón del trono',.9,0,6.2,6.2],['Cocina real',5.8,0,3.6,4.6],
  ['Galería de baile',-2.8,1,9.6,5.5],['Aposentos',4.8,1,5.6,4.8],['Torre de mapas',0,2,5,4.2]],
  tasks:[[0,41],[5,6],[4,39],[3,40]]},
 {kind:'tree',stairs:5.6,rooms:[
  ['Casa del tronco',0,0,9.6,6.6],['Nido de costura',-2.4,1,5.8,4.8],['Mirador de hojas',2.55,1,4.1,4.3,'deck']],
  tasks:[[0,2],[1,6],[2,43],[0,40]]},
 {kind:'stars',stairs:-4.3,rooms:[
  ['Sala de alquimia',0,0,7.2,5.9],['Archivo astral',0,1,6.3,5.5],['Aula de hechizos',0,2,5.6,4.9],['Observatorio',0,3,4.7,4.4]],
  tasks:[[0,41],[2,6],[3,43],[1,4]]},
 {kind:'ice',stairs:7.3,rooms:[
  ['Salón de invierno',-2.2,0,8.6,5.6],['Cámara de nieve',4.3,0,4.4,4.6],
  ['Pista de cristal',0,1,13,6.1],['Galería boreal',-3.5,2,6,4.6],['Suite polar',2.3,2,5.6,5.1]],
  tasks:[[0,2],[1,6],[4,39],[3,40]]},
 {kind:'reef',stairs:-8.8,rooms:[
  ['Gruta de coral',-5.85,0,4.5,4.3],['Salón de las mareas',0,0,7.2,6.8],['Cueva del tesoro',5.85,0,4.5,4.3],
  ['Cúpula marina',0,1,7.2,5.6]],
  tasks:[[1,41],[3,6],[0,43],[2,40]]},
 {kind:'clock',stairs:7.5,rooms:[
  ['Fábrica de juguetes',-2.1,0,9.2,6.2],['Tienda',4.6,0,4.2,5.2],
  ['Taller mecánico',-4.35,1,4.7,5.1],['Estudio',.35,1,4.7,4.9],['Azotea',4.7,1,4,4.8,'deck'],
  ['Relojería',-3.35,2,6.7,4.6]],
  tasks:[[1,41],[2,6],[4,43],[5,4]]},
 {kind:'sun',rooms:[
  ['Tienda de especias',-6.45,0,4.3,5.4],['Patio abierto',-.8,0,7,7,'deck'],['Baños',4.55,0,3.7,4.2],['Pabellón',8.55,0,4.3,5.8]],
  tasks:[[0,41],[3,6],[1,43],[2,42]]},
 {kind:'fire',stairs:-8.1,rooms:[
  ['Fragua',-5.25,0,4.1,5.4],['Sala del dragón',0,0,6.4,6.4,'vault'],['Armería',5.25,0,4.1,4.6],
  ['Torre de guardia',-5.25,1,4.1,4.5],['Tesorería',5.25,1,4.1,4.6],['Puente alto',0,2,10.6,3.8,'deck']],
  tasks:[[1,2],[0,6],[3,43],[4,4]]},
 {kind:'linen',stairs:6,rooms:[
  ['Cocina comedor',-2.15,0,6.1,5.8],['Invernadero',3.05,0,4.3,4.6],['Altillo',-2.15,1,6.1,4.8]],
  tasks:[[0,41],[2,6],[1,43],[2,4]]},
 {kind:'oak',stairs:6,rooms:[
  ['Taller de raíces',-1.6,0,6.6,5],['Porche',3.25,0,3.1,4,'deck'],
  ['Refugio de ramas',1.35,1,6.9,5.8],['Balcón del bosque',-3.6,1,3,4.2,'deck'],
  ['Mirador del búho',.1,2,4.9,4.4]],
  tasks:[[2,41],[0,6],[4,43],[2,40]]},
 {kind:'mill',stairs:6.1,rooms:[
  ['Panadería',-2.2,0,5.8,5.4],['Sala de inventos',2.9,0,4.4,5],
  ['Club de las migas',-1.1,1,8,5.2],['Cuarto del molino',-.5,2,4.6,4.2]],
  tasks:[[0,41],[1,6],[3,43],[2,40]]},
 {kind:'mint',stairs:-7.6,rooms:[
  ['Bóveda',-4.45,0,4.1,4.8],['Galería del oro',.25,0,5.3,5.6,'vault'],['Banco',4.7,0,3.6,5],
  ['Despacho',-4.45,1,4.1,4.8],['Penthouse',0,2,6,5.2]],
  tasks:[[4,41],[3,6],[0,43],[2,4]]},
 {kind:'cloud',stairs:5.1,rooms:[
  ['Cocina de nubes',0,0,8,5.8],['Costurero',-2,1,4,4.6],['Rincón de siestas',2,1,4,4.6],
  ['Estudio de colores',0,2,6.8,5],['Ático de los sueños',0,3,4.2,4.1]],
  tasks:[[0,41],[3,6],[4,43],[1,40]]},
 {kind:'palm',stairs:8,rooms:[
  ['Salón de fiestas',-3,0,8,6],['Patio tropical',4,0,6,5.8,'deck'],
  ['Pasarela',-1.4,1,11.2,4],['Vestidor',-4.8,2,4.4,4.6],['Suite rosa',.2,2,5.6,5.2]],
  tasks:[[0,41],[3,6],[4,43],[2,40]]},
 {kind:'porch',stairs:-8,rooms:[
  ['Galería',-4.9,0,4.2,5,'deck'],['Cocina familiar',0,0,5.6,5.6],['Sala de juegos',4.9,0,4.2,5.5],
  ['Cuarto compartido',1.6,1,9,5.5]],
  tasks:[[1,41],[2,6],[3,43],[3,4]]},
 {kind:'airship',stairs:7.4,rooms:[
  ['Bodega',-2.4,0,8,4.6],['Camarote',4,0,4.8,4.6],['Cubierta',-4,1,4.8,4.2,'deck'],
  ['Cabina de mando',1.2,1,5.6,4.6]],
  tasks:[[0,41],[3,6],[1,43],[3,4]]},
 {kind:'secret',stairs:5.9,rooms:[
  ['Salón de retratos',0,0,9.8,5.7],['Archivo secreto',-2.8,1,4.2,4.9],
  ['Laboratorio',2.1,1,5.6,5.5],['Torre de pistas',-2.8,2,4.2,4.5]],
  tasks:[[0,2],[2,6],[3,43],[1,4]]},
 {kind:'orbit',stairs:-6.3,rooms:[
  ['Hangar',0,0,7.6,5.4],['Jardín orbital',-2.6,1,5.2,5.1],['Cápsula',2.6,1,5.2,5.1],
  ['Centro de control',0,2,7,4.6]],
  tasks:[[0,41],[3,6],[2,43],[1,40]]},
 // Casas 18 a 23. Se agregan siempre al final para no mover los índices guardados.
 {kind:'gelato',stairs:6.4,rooms:[
  ['Mostrador',-1.9,0,6.4,5.6],['Fábrica de helado',3.4,0,4.2,5],
  ['Terraza de las copas',-2.8,1,4.6,4.4,'deck'],['Cuarto de la osa',2.4,1,5.8,5]],
  tasks:[[0,41],[2,42],[3,43],[1,40]]},
 {kind:'carousel',stairs:-7.8,rooms:[
  ['Pista del carrusel',0,0,6.6,6.2,'vault'],['Camarín',-5.1,0,3.6,4.6],['Establo de nubes',5.2,0,3.8,4.8],
  ['Taller de cintas',-5.1,1,3.6,4.6],['Mirador de la feria',5.2,1,3.8,4.6,'deck']],
  tasks:[[0,41],[1,39],[4,43],[3,6]]},
 {kind:'barn',stairs:7.9,rooms:[
  ['Huerta',-5.6,0,4.4,5,'deck'],['Cocina de campo',-.6,0,5.6,5.6],['Granero',4.6,0,4.8,5.8],
  ['Altillo del heno',1.8,1,7.2,5.2]],
  tasks:[[1,41],[2,4],[0,43],[3,40]]},
 {kind:'sub',stairs:7.7,rooms:[
  ['Sala de máquinas',-5,0,4.4,4.8],['Laboratorio marino',-.2,0,5.2,5],['Camarote',4.6,0,4.4,4.8],
  ['Puente de mando',4.6,1,4.4,4.4]],
  tasks:[[1,41],[3,6],[2,43],[0,40]]},
 {kind:'den',stairs:-5.7,rooms:[
  ['Cueva comedor',-1.6,0,6.4,5.8],['Museo de huesos',4,0,4.8,5],
  ['Nido',-2.2,1,5.2,4.8],['Mirador del volcán',2.9,1,5,4.4,'deck'],
  ['Guarida de Roco',-2.2,2,4.4,4.2]],
  tasks:[[0,41],[2,2],[4,43],[1,40]]},
 {kind:'hive',stairs:4.6,rooms:[
  ['Cocina de miel',0,0,7.4,5.8],['Jardín de flores',-6,0,4.6,5,'deck'],
  ['Taller de cera',0,1,6.2,5.2],['Celda real',0,2,4.8,4.4]],
  tasks:[[0,41],[3,39],[1,43],[2,40]]},
 // Casas 24 a 26. Cada una empieza por un mueble distinto en su primer reto.
 {kind:'lookout',stairs:3.6,rooms:[
  ['Refugio de la entrada',0,0,5.6,5.2],['Sala de mapas',0,1,5.2,5],
  ['Dormitorio del bosque',0,2,4.8,4.8],['Mirador',0,3,4.6,4.4]],
  tasks:[[1,6],[0,41],[3,43],[2,40]]},
 {kind:'thrush',stairs:-5.8,rooms:[
  ['Cocina de las tortas',-2.3,0,5.4,5.6],['Sala de canto',2.9,0,5,5.4],['Porche de las hamacas',7.7,0,4.6,5,'deck'],
  ['Cuarto de los pichones',-2.3,1,5.4,5],['Altillo de las plumas',2.9,1,5,4.8]],
  tasks:[[0,41],[4,39],[2,43],[3,40]]},
 {kind:'wool',stairs:-5.5,rooms:[
  ['Cocina del trébol',-2.4,0,4.6,5.2],['Sala de la estufa',2.3,0,4.8,5.4],['Jardín de tréboles',7,0,4.6,5,'deck'],
  ['Cuarto de los ovillos',0,1,6.4,5]],
  tasks:[[1,2],[0,41],[2,43],[3,40]]}
]
// Totales derivados del plano. El juego y las pruebas los usan en vez de números fijos.
export const houseCount=plans.length,roomCount=plans.reduce((n,p)=>n+p.rooms.length,0)
export function planFor(world){
 const plan=plans[world<0?8:world]
 if(plan.bounds)return plan
 plan.offset=plans.slice(0,world<0?8:world).reduce((n,p)=>n+p.rooms.length,0)
 plan.rooms=plan.rooms.map(([name,x,level,w,d,style='room'])=>({
  name,x,level,w,d,style,y:level*3.52,h:style==='vault'?7.04:3.52
 }))
 const left=Math.min(...plan.rooms.map(r=>r.x-r.w/2)),right=Math.max(...plan.rooms.map(r=>r.x+r.w/2))
 const floors=Math.max(...plan.rooms.map(r=>r.level))+1
 plan.bounds={left,right,center:(left+right)/2,width:right-left,floors,top:floors*3.52}
 return plan
}

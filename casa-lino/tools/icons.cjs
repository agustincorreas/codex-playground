// Regenerate with lucide-static 0.468.0. Keep the license with the deployed bundle.
const fs=require('node:fs')
const labels={
 'Decorar pared':'image-plus','Alfombras':'rectangle-horizontal','Ropa':'shirt','Placar':'columns-2','Abrir':'door-open','Cerrar':'door-closed','Textiles':'shirt','Estilo':'sparkles',
 'Árbol':'tree-deciduous','Lino':'house','Dragón':'flame','Oasis':'sun','Cobre':'cog','Mar':'waves','Hielo':'snowflake','Luna':'moon-star','Hadas':'wand-sparkles','Rosas':'flower-2',
 'Casas':'castle','Casa':'house','Ambiente':'door-open','Entrar':'door-open','Interior':'scan','Fachada':'house','Día':'sun','Noche':'moon-star','Ayuda':'circle-help',
 'Guía DIY':'book-open','Cómo jugar':'book-open','Volver a la casa':'arrow-left','Volver al ambiente':'arrow-left','Siguiente reto':'arrow-right','Siguiente misión':'arrow-right','Elegir otra casa':'castle','Todas las misiones':'map','Descargar':'download','Compartir':'share-2','Guardar foto':'camera','Misiones':'map','Misiones de una sala':'map','Deshacer':'undo-2','Rehacer':'redo-2','Huecos':'grid-2x2','Pared':'paint-roller','Piso':'layers','Repisa':'library','Diseños anteriores':'archive','Ventana':'panels-top-left','Taller':'hammer','Cocina':'cooking-pot','Fantasía':'wand-sparkles','Música':'music','Detallar':'scan-search','Ver de cerca':'zoom-in','Mover o copiar':'copy-plus','Girar':'rotate-cw','Color':'palette','Listo':'check','Retirar':'trash-2','Quitar':'trash-2','Volver':'arrow-left','Ir al escritorio':'lamp-desk',
 'Objetos':'armchair','Hogar':'sofa','Realeza':'crown','Magia':'wand-sparkles','Jardín':'flower-2','Ciencia':'telescope','Océano':'waves','Dormitorio':'bed-double','Encargo':'clipboard-list',
 'Duplicar en este ambiente':'copy-plus','Vaciar mueble':'trash-2','Vaciar este proyecto':'trash-2','Vaciar':'trash-2','Sí, vaciar':'trash-2','Evaluar':'clipboard-check','Sorpresa':'gift','Ver reto':'trophy','Cambiar reto':'shuffle','Otro reto':'shuffle','Ver las piezas':'blocks','Comprobar':'check-check','Dejar el reto':'x','Todos los mundos':'map','Ver mundos':'map','Casas de dos pisos':'castle','Elegir casa':'castle','Explorar mundos':'map','Siguiente proyecto':'arrow-right','Diseño libre':'paintbrush','Sala de té':'coffee','Biblioteca':'book-open','‹':'chevron-left','›':'chevron-right'
}
const icons={}
for(const name of new Set([...Object.values(labels),'move','star','plus','minus','x','focus','sparkles','chevron-right','circle-check','medal'])){
 let s=fs.readFileSync(require.resolve('lucide-static/icons/'+name+'.svg'),'utf8')
 icons[name]=s.slice(s.indexOf('>',s.indexOf('<svg'))+1,s.indexOf('</svg>')).trim().replace(/>\s+</g,'><')
}
fs.writeFileSync('icons.js','// Lucide 0.468.0, see dist/lucide-license.txt\nexport const labels='+JSON.stringify(labels,null,1)+'\nexport const icons='+JSON.stringify(icons,null,1)+'\n')
fs.copyFileSync(require.resolve('lucide-static/LICENSE'),'dist/lucide-license.txt')

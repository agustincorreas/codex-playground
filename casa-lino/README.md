# Casa Lino · Taller 3D

Juego de casitas en miniatura para el celular. Parte del código publicado en la revisión 5b8e644. Incluye 27 casas, 120 ambientes, 108 retos de casas, 28 misiones de una sala, 141 piezas de catálogo y 27 melodías.

Las nueve casas más nuevas son creaciones propias del proyecto, con personajes, nombres y colores originales: la Heladería de la osa Frambuesa, el Carrusel de la unicornio Alba, la Granja de la vaca Margarita, el Submarino del pulpo Tinta, la Cueva del dinosaurio Roco, el Panal de la abeja Melisa, el Mirador del bosque del tejón Nogal (con una lechuza y una eriza de vecinas), la Casa de campo de la familia Zorzal y el Taller de tejido de la oveja Lana. Cada una trae cuatro piezas exclusivas, cuatro retos y una melodía.

Además hay cinco piezas que se consiguen en todas las casas: el Sofá corazón y la Cucheta están en Casa, la Caja sorpresa y la Pileta inflable en Fantasía, y el Xilófono en Música, donde se toca igual que el piano.

## Cómo se juega

- Casas: elegís una casa, entrás a sus ambientes, colocás muebles y miniaturas y ganás hasta cuatro estrellas por casa completando sus retos. El botón Retos muestra qué miniaturas juntar y en qué mueble.
- Misiones: armás una sala con los muebles pedidos sin quedarte sin fichas y tocás Comprobar.

## Probar la versión incluida

Desde esta carpeta, con Python 3, ejecutá el siguiente comando.

    python3 -m http.server 8000 --bind 127.0.0.1 --directory dist

Abrí http://127.0.0.1:8000 en un navegador con WebGL 2. También podés servir el contenido de dist con cualquier servidor de archivos estáticos.

## Editar y compilar

Con Node.js 24 y npm, desde la raíz del proyecto, ejecutá en orden los siguientes comandos.

    npm ci
    npm test
    npm run build

La instalación de dependencias requiere conexión. Las pruebas usan geometría real de Three.js con interfaz y audio simulados. Para verificar los gráficos, gestos y sonido, probá también en un teléfono.

## Archivos

- main.js contiene el juego, las escenas 3D, los objetos, las interacciones táctiles, el audio generado por Web Audio y el guardado.
- plans.js define la distribución y los retos de cada casa, y exporta houseCount y roomCount. Los contadores de la interfaz, las filas de las láminas y las pruebas salen de esos dos totales.
- dist/index.html y dist/visual.css se editan directamente. dist/app.js se genera al compilar.
- icons.js contiene iconos generados por tools/icons.cjs. Para regenerarlos usá npm run icons antes de compilar.
- tools/catalog.cjs genera las miniaturas PNG. Usá npm run catalog al cambiar modelos o planos. Las láminas son catalog.png, table.png, decor.png, friends.png, houses.png, rooms.png y homes.png. Esta última guarda las piezas de las casas 18 en adelante y las cinco piezas para todas las casas: cada pieza del catálogo 100 en adelante ocupa la ficha de su número menos 100. El comando conserva las fichas 60 a 63 de catalog.png, que pertenecen a los diseños anteriores.
- tests/regression.cjs contiene las pruebas. Las licencias de Three.js y Lucide están en dist.
- tests/fixtures/original-save.json es una partida real jugada con el build original. Las pruebas la cargan para confirmar que cada casa, pieza, estrella y miniatura sigue en su lugar. No la edites a mano.
- tests/fixtures/save-24-houses.json es una partida jugada con el build de 24 casas, con las 24 piezas propias de las casas 18 a 23, más las huellas de las láminas de ese build. Las pruebas confirman que abre sin cambios y que ninguna ficha anterior se movió. Tampoco se edita a mano.

Las partidas se guardan en localStorage bajo la clave lino en cada navegador y origen. No se incluyen partidas ni credenciales. Para conservar la compatibilidad, mantené los índices de casas, piezas y miniaturas existentes. Agregá los elementos nuevos al final o implementá una migración.

## Agregar una casa

1. Sumá el plano al final de la lista de plans.js, con tres a cinco ambientes y cuatro retos.
2. En main.js agregá al final de cada lista una fila para la casa: storyHomes, homeSets con sus cuatro piezas, scores, motifs, sky, homeKinds y homeInk, y un par de pinturas con sus nombres. Dibujá el techo en homeRoof y las piezas en homePiece. Las piezas de las casas 18 a 26 ocupan los números 100 a 135 y las cinco piezas para todas las casas, del 136 al 140. Las de una casa nueva siguen desde el 141; la cuenta la hace ownBase.
3. Ejecutá npm run catalog. Si cambia la cantidad de filas de una lámina, actualizá background-size en dist/visual.css. Las pruebas avisan cuando no coinciden. Actualizá también los totales de este archivo, de la descripción en dist/index.html y de tests/regression.cjs.
4. Ejecutá npm test y npm run build.

Al abrir una partida, el juego revisa su forma. Repara lo que puede y, si una casa guardada no se puede armar, guarda una copia bajo la clave broken y empieza esa casa de cero.

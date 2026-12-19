# Casa Lino · Taller 3D

Copia del código publicado en la revisión 5b8e644. Incluye 18 casas, 81 ambientes, 72 retos de casas y 18 melodías.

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
- plans.js define la distribución y los retos de cada casa.
- dist/index.html y dist/visual.css se editan directamente. dist/app.js se genera al compilar.
- icons.js contiene iconos generados por tools/icons.cjs. Para regenerarlos usá npm run icons antes de compilar.
- tools/catalog.cjs genera las miniaturas PNG. Usá npm run catalog al cambiar modelos o planos.
- tests/regression.cjs contiene las pruebas. Las licencias de Three.js y Lucide están en dist.

Las partidas se guardan en localStorage bajo la clave lino en cada navegador y origen. No se incluyen partidas ni credenciales. Para conservar la compatibilidad, mantené los índices de casas, piezas y miniaturas existentes. Agregá los elementos nuevos al final o implementá una migración.

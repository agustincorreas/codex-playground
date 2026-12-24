# Match Point 3D

Recorrido 3D interactivo y georreferenciado de Match Point Country Club (Luján, Buenos Aires). Funciona en el navegador, sin registro ni instalación.

## Abrirlo

Es un sitio estático, sin paso de compilación. Desde esta carpeta: `python3 -m http.server 8000` y abrir `http://localhost:8000`.

| Parámetro | Valores |
|---|---|
| `calidad` | `baja` (teléfonos), `alta`, `ultra` (texturas de 2K y efectos completos; placa de video dedicada) |
| `ir` | `club`, `portal`, `pileta`, `tenis`, `torre`, `torre-liv`, `c01`…`c20` |
| `modo` | `pie`, `auto`, `dron`, `aerea` |
| `hora` | `amanecer`, `mediodia`, `atardecer`, `noche` |
| `cielo` | `despejado`, `parcial`, `nublado`, `lluvia` |

Sin `ir` ni `modo`, la app abre en la vista aérea del barrio; dos toques en cualquier lado bajan a caminar.
Desde ahí también se eligen los recorridos guiados (`js/recorrido.js`): casa y parque, Club House y vuelta por el barrio. Los tramos a pie se calculan con `tools/caminos.js`.

## Qué está verificado y qué es aproximado

**Verificado con fuentes públicas**
- Calles y accesos: OpenStreetMap.
- Contornos de 38 parcelas: catastro público de ARBA, sin titulares ni partidas.
- Relieve: modelo de elevación global interpolado, con error de 1 a 2 m.
- Plantas de casas, club, piletas y canchas: trazadas sobre imagen satelital, con error cercano a 1 m.
- Posición y tamaño de la arboleda: copas detectadas en imagen satelital.
- Fachada del Club House y portón: según fotos públicas.
- Casa de la torre: planta satelital, y aspecto exterior e interior según un video público.

**Aproximado**
- Casa de la torre: medidas interiores, unión entre ambientes, baños, escritorio y ubicación exacta de los muebles.
- Las otras 19 casas: alturas, fachadas, aberturas y materiales. No hay fotos públicas identificables de cada una.
- Posición exacta del portón, oculta bajo los árboles.
- Especies de árboles, mobiliario, cercos, faroles y vegetación baja.

No se encontró en fuentes públicas el plano 64-48-2023, así que no se usó. Este modelo no sirve como documento de mensura.

## Modelos descargables

`descargas/` contiene archivos GLB en metros, con Y hacia arriba y origen en -34.5297066, -59.1296496. X es este y -Z es norte. Las texturas van reducidas a 512 px.

## Organización

- `js/casa_torre.js`: casa recorrible.
- `js/edificios.js`: resto de las construcciones.
- `js/terreno.js`, `js/vegetacion.js`, `js/arboles.js`: suelo, pasto y arboleda.
- `js/clima.js`: sol, cielos, lluvia y luces.
- `js/controles.js`: movimiento y colisiones.
- `assets/t1`, `assets/t2` (`c_*`): materiales de la casa de la torre, armados con `tools/texturas_casa.py`. El canal azul de `*_n` guarda la rugosidad.
- `assets/luz/`: luz de ambiente de la casa, calculada con `tools/luz_casa.py` (trazado de rayos). Si cambian sus muros o aberturas, hay que recalcularla.
- `data/`: geometría georreferenciada. `tools/`: trazado y generación de datos.

## Licencias

- Calles: © colaboradores de OpenStreetMap, ODbL.
- Texturas, cielos y muebles: Poly Haven, CC0. El azulejo, los pliegues de tela y la lámina de la garza se generaron para este proyecto.
- three.js: MIT. N8AO: ver `vendor/`.
- Los sonidos se sintetizan en el navegador.
- Las imágenes satelitales, fotos y video se usaron sólo como referencia visual; no se redistribuyen.

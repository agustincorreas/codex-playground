/* Cajitas de Luz — datos de los 30 kits (sin DOM; se puede usar desde Node).
 *
 * Estos datos están CONGELADOS: los kits 1 a 5 están escritos a mano y el resto los generó
 * tools/gen-levels.js con semilla fija; tools/build-levels.js les aplica el curado final y todos
 * pasaron por el solver (tests/solve-levels.js). El juego no genera nada
 * mientras se juega.
 *
 * Campos de un kit:
 *   floor      filas del piso ('#' piso, '.' nada)
 *   door       tramo de pared con la puerta (la celda de adelante queda sin muebles)
 *   windows    tramos de pared con ventana
 *   batteries  pilas: tipo (calida = sol, fria = copo), celda de inicio y carretel (en celdas)
 *   lights     farolitos fijos de pared: prenden si el cable pasa por su celda
 *   pieces     muebles obligatorios, con sus instrucciones
 *   surprise   la pieza sorpresa (segunda estrella)
 *   record     cable mínimo con sorpresa, probado por el solver (tercera estrella)
 *   tol        tolerancia de la tercera estrella (+1 cuadrito en los kits 4, 5, 7, 8 y 9)
 *   tight      (opcional) con la sorpresa adentro no sobra piso: el cable no puede ser más largo que el
 *              récord, así que la tercera estrella llega junto con la segunda
 *   ref        una solución de tres estrellas: place[id] = [x, y, giro]
 */
(function (root) {
  'use strict';

  var CHAPTERS = [
    { n: 1, name: 'El Escritorio', wall: 'salvia', floor: 'parquet', accent: '#8FA88B', dark: '#5F7A5C', gift: 'gatito' },
    { n: 2, name: 'La Cocinita', wall: 'crema', floor: 'baldosa', accent: '#C9694A', dark: '#9C4A30', gift: 'mate' },
    { n: 3, name: 'El Invernadero', wall: 'botella', floor: 'piedra', accent: '#4F8068', dark: '#35604B', gift: 'maceta' },
    { n: 4, name: 'La Librería', wall: 'noche', floor: 'espiga', accent: '#E0A93B', dark: '#27324A', gift: 'libros' },
    { n: 5, name: 'El Altillo', wall: 'lavanda', floor: 'tablones', accent: '#9A86B8', dark: '#6B5A8A', gift: 'pecera' }
  ];

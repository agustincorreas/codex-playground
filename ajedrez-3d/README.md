# Imperios en jaque

Ajedrez en 3D en el que cada bando es un ejército histórico. Las miniaturas se mueven como la
pieza de ajedrez que reemplazan.

| Ejército | Peón | Caballo | Alfil | Torre | Dama | Rey |
| --- | --- | --- | --- | --- | --- | --- |
| Roma | Legionario | Équite | Aquilífero | Torre de vigía | Emperatriz | César |
| Japón | Ashigaru | Samurái | Monje guerrero | Castillo | Onna-musha | Shōgun |
| Egipto | Lancero | Carro de guerra | Sacerdote | Obelisco | Reina | Faraón |
| Vikingos | Hirdman | Jinete | Vidente | Drakkar | Escudera | Rey del mar |
| Inglaterra | Arquero | Caballero | Obispo | Torreón | Reina | Rey |
| Mongolia | Arquero | Arquero a caballo | Chamán | Yurta | Katun | Gran Kan |
| Aztecas | Guerrero | Jaguar | Sacerdote | Pirámide | Señora | Tlatoani |
| Argentina | Patricio | Granadero a caballo | Gaucho lancero | Mangrullo | Capitana | Libertador |

## Cómo se juega

- **Contra la máquina**: con blancas o negras, en cuatro niveles (Recluta, Veterano, General, Leyenda).
- **Campaña**: elegís un ejército y enfrentás a los otros siete, cada uno en su tierra y cada vez más
  difícil, alternando blancas y negras. El progreso queda guardado.
- **Dos jugadores**: en el mismo dispositivo; la cámara gira hacia quien mueve (se puede desactivar).
- Tocá una pieza para ver sus jugadas y tocá el destino, o empujala con el dedo (o el mouse): camina
  detrás del dedo y, al soltarla cerca de una casilla posible, hace la jugada. Arrastrá fuera de tus
  piezas para girar el tablero; rueda o pellizco para acercar. Con teclado: flechas y Enter; `,` y `.` repasan la partida.
- Tres vistas (botón Vista o tecla `V`): tablero, campo (a la altura de las tropas) y primera persona,
  con los ojos de la pieza elegida; arrastrá para mirar alrededor.
- Las piezas caminan, corren, galopan y saltan. Las capturas se pelean: guardia, bloqueo, respuesta y
  golpe final, con caídas distintas según el arma. Un toque durante la animación la acelera; en
  Opciones se apagan los combates, el acercamiento de cámara o la sangre.
- Reloj opcional, pista, deshacer, repaso jugada por jugada, abandono, tablas y copia en PGN.
- Reglas completas: enroque, captura al paso, coronación a elección, jaque mate, ahogado, triple
  repetición, cincuenta jugadas y material insuficiente.
- La partida se guarda en el navegador.

## Cómo correrlo

No hay build ni dependencias que instalar (Three.js r128 se carga desde cdnjs):

```bash
cd ajedrez-3d && python3 -m http.server 8000   # y abrí http://localhost:8000
```

## Archivos

- `index.html`: interfaz y estilos.
- `engine.js`: reglas y búsqueda (variante principal, tabla de transposición, poda nula, libro de
  aperturas); también corre como Web Worker.
- `detail.js`: material único de las figuras, con tela, piel, metal, malla, pelo, piedra y madera calculados
  en el sombreador. En pantallas chicas pide figuras con menos triángulos.
- `armies.js`: las miniaturas de cada ejército: caras, manos, músculos y ropa esculpidos por código, con
  esqueleto articulado.
- `actors.js`: poses y movimientos del esqueleto: marcha, guardias, golpes, defensas y caídas.
- `nature.js`: relieve, suelo, pasto con viento, árboles, rocas, restos de batalla, fuego y humo.
- `world.js`: tablero, cielo, monumentos y clima de cada tierra.
- `audio.js`: efectos y música sintetizados con Web Audio, sin archivos.
- `game.js`: cámara, interacción, animaciones y flujo de la partida.

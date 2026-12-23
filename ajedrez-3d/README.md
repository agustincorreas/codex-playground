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
- Tocá una pieza para ver sus jugadas y tocá el destino. Arrastrá para girar el tablero; rueda o
  pellizco para acercar. Con teclado: flechas y Enter; `,` y `.` repasan la partida.
- Las capturas se pelean: flechas, mosquetes, catapultas, magia o cuerpo a cuerpo según la unidad.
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
- `armies.js`: las miniaturas de cada ejército, armadas con primitivas de Three.js.
- `world.js`: tablero, cielo, terreno, vegetación y clima de cada tierra.
- `audio.js`: efectos y música sintetizados con Web Audio, sin archivos.
- `game.js`: cámara, interacción, animaciones y flujo de la partida.

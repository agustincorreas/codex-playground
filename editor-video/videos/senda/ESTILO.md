# Estilo "senda" (versión B, reel de prueba)

Medido el 31/12/2026 sobre 14 videos de TikTok de @sendaolfativa (de los más vistos y de los más nuevos). En Instagram solo se pudo ver
el perfil, sin sesión iniciada; no se comparó video por video.

| Qué | Cómo lo hace | En el editor |
|---|---|---|
| Subtítulos | Condensada tipo Bebas Neue, blanca, mayúsculas, 1 a 3 palabras, centrada debajo del mentón (62 a 66 % del alto), sombra dura corta. Sin color de acento ni recuadro. Aparece de golpe y queda hasta la siguiente (cambia cada 0,5 a 0,65 s) | `--theme senda`, `CAP_CARD = True`, `EMPH = set()` |
| Perfume que nombra | Abajo: el nombre entre dos barras blancas a la izquierda, frasco (o caja y frasco) recortado a la derecha, sin panel. El frasco aparece, el nombre se abre desde el centro, crecen las barras; sale con desenfoque | `senda_tag` |
| Planos | Cerrados, la cabeza alta. El encuadre queda casi siempre quieto y cambia **de golpe**: un cambio cada 1,2 a 3,5 s, alternando cerca, más cerca y corrido | `jump_cuts` con 2 o 3 encuadres por persona |
| Arranque | Lee un comentario en pantalla (recuadro negro, foto, usuario, texto) sin subtítulos mientras lo lee; o 3 a 5 s de frases fuertes y un glitch de 0,15 s | `comment_card` (solo comentarios reales) o `GLITCH = [corte]` |
| Humor | Errores y apartes quedan, en blanco y negro | `BW = [[t0, t1], ...]` |
| Imagen | Oscura, contrastada, piel cálida, fondo muy desenfocado. La luz de color del fondo es de su set: no se imita | `SENDA_GRADE` |
| Sonido | Voz sola; no se detectó música en los 5 audios revisados. Pocos efectos | sin música; efectos solo en fichas y glitch |
| Final | Corta en seco con la última frase, sin placa | `END_WORD = None; END_HOLD = 0.0` |

Con crudo 4K usar `src_scale=1.5` para que los planos cerrados queden nítidos. El subtítulo y la ficha no tapan la cara ni el frasco que muestra
en la mano: mover `CAP_DY` o la `y` de la ficha si pasa. Las reglas generales siguen valiendo (signos de pregunta solo de cierre, efectos por debajo de la voz).

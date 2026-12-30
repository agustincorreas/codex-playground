---
name: reel-de-prueba
description: Elige los reels de Agus que mejor funcionaron (de la semana, o de siempre) y prepara una variante de cada uno para volver a subirlo a Instagram como reel de prueba (Trial Reel) por Metricool. Usar cuando pida "republicá los más vistos como reel de prueba" o en la revisión semanal.
---

# Republicar los mejores reels como reel de prueba

Idea del dueño (15/12/2026): el video de cómo ponerse perfume, vuelto a subir como reel de prueba, sumó más de
600 mil reproducciones. Se repite la estrategia con lo que mejor funciona: una vez por semana, los mejores reels
de la semana (sobre todo los de **más de 100.000 reproducciones**), con un cambio de edición para que Instagram no
lo tome como el mismo video.

## 1. Elegir los videos (Metricool)
- Marca `6931377` (Agus Correas), zona `America/Buenos_Aires`.
- `getAnalyticsDataByMetrics` con `IGRE02` (fecha), `IGRE03` (texto), `IGRE06` (link), `IGRE23` (reproducciones),
  `IGRE11` (alcance), `IGRE21` (compartidos), `IGRE12` (guardados). El historial empieza en julio de 2026.
- Semanal: los reels publicados en los últimos 7–14 días con ≥ 100.000 reproducciones; si no hay, el mejor de la
  semana solo si se despega claramente del resto. No repetir uno que ya se subió como prueba (ver la lista de abajo).
- Conviene que la prueba salga al menos 7 días después del original, para no competir con él mientras sigue
  creciendo (decírselo al dueño al pedirle la fecha; la decide él).
- No republicar canjes o publicidades con fecha (sorteos vencidos, promos de un Cyber, códigos de descuento) sin
  preguntarle.

## 2. Conseguir el archivo final
- Lo programado por Metricool tiene el original: `getScheduledPosts` en el rango de la fecha de publicación →
  campo `media` (`https://static.metricool.com/planner/...mp4`), se baja con `curl`.
- Si no está ahí: la carpeta **Originales para republicar** de Drive
  (`https://drive.google.com/drive/folders/11M_dxKOrxiSZwjR5RtHnfp5_52jChK4S`), donde el dueño sube los que no
  están en Metricool (lo publicado antes de octubre de 2026), y los `editado*.mov` de Drive (buscar por fecha).
  Los archivos grandes se bajan con `https://drive.usercontent.google.com/download?id=ID&export=download&confirm=t`.
- Instagram no entrega el video sin sesión iniciada (la página vuelve vacía): no intentar saltearlo. Si falta un
  archivo, pedírselo al dueño: el export final de su galería o del de Meli, o desde la app (reel → ⋯ → Descargar).
- No usar copias de baja resolución (por ejemplo, el video de LinkedIn de 512×910).

## 3. Hacer la variante
**Regla del dueño (23/12/2026): título y subtítulos nuevos, con fondo sólido, encima de los viejos.** Es lo que hizo
él con "cómo ponerse perfume" (el único que funcionó, más de 600 mil) y **no hace falta el crudo**: alcanza el video
final en buena calidad. El retoque anterior (achicar sobre fondo desenfocado, velocidad y color, `trial_variant.sh`)
no funcionó: 3–5 mil reproducciones por video. No usarlo más, ni ponerle marco o borde al video.
**Confirmado por el dueño (30/12/2026): todos los reels de prueba van con esta edición nueva de acá en más.** Spider-Man
hizo 15,4 mil en 15 horas con títulos y subtítulos nuevos; el mismo video con el retoque anterior, 5,1 mil en 10 días.
1. `pip install rapidocr-onnxruntime faster-whisper opencv-python-headless pillow`; letra Poppins Bold (Google Fonts).
2. `work/trial_ocr.py <video> ocr.json 10`: dónde y cuándo está cada texto quemado (unos 2 min por minuto de video).
   `work/trial_asr.py <wav 16 k mono> asr.json [modelo]`: lo que dice, con tiempos y acentos.
   `work/trial_autoplan.py asr.json ocr.json <altura de los subtítulos> [regex de textos de envases]` propone las frases
   y lista los títulos grandes viejos con su zona y sus tiempos.
3. Escribir el plan (ejemplos: `videos/*-prueba/plan.json`; `videos/paredes-prueba/mk_plan.py` los arma desde texto): frases de 2 a 5 palabras que cambian **en el mismo
   instante** en que cambiaban las viejas, a la misma altura (`zones`); título con otro planteo del tema, sin adelantar
   el veredicto (`blocks`, con `cover` = zona del título viejo). Las etiquetas quemadas también se tapan.
   Más rápido que retocar lo automático: escribir las frases en `subtitulos.txt` (`segundo|frase|altura`, `-` = pausa) y
   armar el plan con `work/trial_plan.py` (ejemplo: `videos/caracoles-prueba/`). Con `"match":1` y `"cx":"auto"` cada caja se
   ubica y ensancha sola sobre el subtítulo viejo que dice lo mismo, aunque cambie de altura.
4. `work/trial_restyle.py <video> ocr.json plan.json salida.png --still 0,1.2,…` para mirar cuadros sueltos; después
   sin `--still` para el video entero. El ancho de cada fondo sale solo, para cubrir lo de abajo.
5. Verificar con `work/trial_check.py <video> plan.json 4` (lista textos ajenos al plan; tiene que terminar con «CUADROS
   REVISADOS») y `work/trial_edges.py <video> plan.json tiras.png`: tiras cuadro por cuadro en cada pausa y título
   (ahí es donde se escapa un cuadro). Ortografía y acentos rioplatenses.
   `work/trial_gaps.py <video> plan.json huecos.png`: mosaico de todas las pausas, para ver si quedó algún texto viejo sin tapar.
- **No espejar** (las tarjetas y las cajas quedan al revés).
- Si dice algo que ya venció ("para esta Navidad"), sacarlo con `cuts` en el plan, cortando en los cierres entre
  palabras, y comprobar con una transcripción que se entienda.
- Variar el estilo entre videos (colores del fondo, letra) y anotar cuál se usó, para comparar.

## 4. Entregar y programar
- Subir cada variante a la carpeta **Reels de prueba** de Drive
  (`https://drive.google.com/drive/folders/1A3m4KN6w0CbWyQ9gRAfDxL7aHAGk5nD_`) con `work/drive_upload.py`
  (configuración del puente como en `editar-video`, paso 9).
- Igual que en `editar-video`: **el dueño aprueba la variante antes de programarla** y **él elige fecha y hora**.
  Si pide programarlo sin dar hora, dejarlo como borrador y preguntar. Preferencia que dio (15/12/2026): uno por
  día, a la tarde; dentro de la tarde, la hora con más valor en `getBestTimeToPostByNetwork`, al menos 1 h separada de
  otro reel (desde el 28/12 los normales salen a las 12:00 y 18:00, y los de prueba quedaron a las 20:00,
  en Instagram y TikTok).
- Metricool: solo Instagram, `instagramData.type = "TRIAL_REEL"`; el archivo va por Git LFS (`entregas-video`),
  como en `editar-video`, paso 10. Texto nuevo (otro planteo del mismo tema, sin hashtags, sin adelantar el
  veredicto); mantener las etiquetas o colaboradores del original solo si el dueño lo indica.
- Portada: un cuadro distinto del que usó el original (`videoCoverMilliseconds`).

## 5. Seguimiento
A la semana siguiente, comparar en Metricool las reproducciones del reel de prueba con las del original y anotar
abajo qué receta funcionó mejor.

## Registro
| Fecha | Original (reproducciones) | Receta | Estado |
|---|---|---|---|
| 15/12/2026 | Spider-Man, 11/12 (1,03 M) | 0,93 · 1,04× · warm | publicado 18/12 17:00 (también en TikTok, agregado a mano) · 4,9 k reprod. a los 3 días |
| 15/12/2026 | Un perfume seductor (Proud of You), 3/12 (138 k) | 0,95 · 1,05× · warm | publicado 16/12 18:00 · 3,9 k reprod. a los 5 días |
| 15/12/2026 | Perfume de Paredes, 11/12 (122 k) | 0,94 · 1,03× · neutral | publicado 17/12 18:00 · 3,3 k reprod. a los 4 días |
| 21/12/2026 | L'Oval, 3 nacionales para regalar en Navidad, 16/12 (191 k) | 0,92 · 1,06× · neutral | publicado 22/12 18:00 |
| 23/12/2026 | Spider-Man, 11/12 (1,22 M), segunda versión | título rojo y subtítulos blancos con fondo, sobre los viejos · 1,04× | publicado 29/12 20:00 en Instagram (https://www.instagram.com/reel/DhjNf-VRwZG/) y TikTok · 15,4 k reprod. en Instagram a las 15 h |
| 23/12/2026 | Perfume de Paredes, 11/12, segunda versión | título amarillo, subtítulos azules (clave amarilla) · 1,04× | publicado 30/12 20:00 en Instagram (https://www.instagram.com/reel/DhlykmFMHyc/) y TikTok (en confirmación a las 20:10) |
| 23/12/2026 | Un perfume seductor, 3/12, segunda versión | título bordó, subtítulos negros (clave naranja) · 1,04× | programado 2/1 20:00 (post 482837466) · Instagram y TikTok · movido a las 20:00 el 23/12, no por esta rutina |
| 23/12/2026 | L'Oval, 16/12, segunda versión | título verde, subtítulos amarillos (clave roja) · 1,04× · sin "para esta Navidad" | programado 3/1 20:00 (post 482839290) · Instagram y TikTok · movido a las 20:00 el 23/12, no por esta rutina |
| 28/12/2026 | Aurum Summer (el de los caracoles), 21/12 (95 k) | título petróleo, subtítulos naranja rojizo (clave crema) · 1,04× | en Drive (aurum-summer-prueba-v2.mp4), aprobado · programado 4/1 20:00 (post 492474854) · Instagram y TikTok |
| 28/12/2026 | Marbella e Inferno de Mykonos (noche), 26/12 (99 k en 2 días) | título rosa, subtítulos violeta (clave rosa) · 1,04× | en Drive (mykonos-noche-prueba-v2.mp4), aprobado · programado 5/1 20:00 (post 492475106) · Instagram y TikTok |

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
`editor-video/work/trial_variant.sh <entrada> <salida.mp4> [escala] [velocidad] [tono]`
- Achica el cuadro (0,93–0,95) sobre una copia desenfocada de sí mismo, acelera 3–5 % sin cambiar el tono de la
  voz, corrige el color (warm/cool/neutral) y ecualiza la voz. Codificación nueva CRF 16.
- **No espejar** (subtítulos y tarjetas quemados quedan al revés) y **no acercar** (corta las tarjetas de los
  costados y rompe el margen de seguridad).
- Variar la receta entre videos (escala, velocidad, tono) y anotar cuál se usó, para comparar resultados.
- Mirar una hoja de contactos del resultado (un cuadro cada 4 s) y comparar duración con el original.

## 4. Entregar y programar
- Subir cada variante a la carpeta **Reels de prueba** de Drive
  (`https://drive.google.com/drive/folders/1A3m4KN6w0CbWyQ9gRAfDxL7aHAGk5nD_`) con `work/drive_upload.py`
  (configuración del puente como en `editar-video`, paso 9).
- Igual que en `editar-video`: **el dueño aprueba la variante antes de programarla** y **él elige fecha y hora**.
  Si pide programarlo sin dar hora, dejarlo como borrador y preguntar. Preferencia que dio (15/12/2026): uno por
  día, a la tarde; dentro de la tarde, la hora con más valor en `getBestTimeToPostByNetwork`.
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
| 21/12/2026 | L'Oval, 3 nacionales para regalar en Navidad, 16/12 (191 k) | 0,92 · 1,06× · neutral | en Drive, falta OK y fecha (es promo de Navidad: preguntar) |

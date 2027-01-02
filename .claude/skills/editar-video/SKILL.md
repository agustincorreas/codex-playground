---
name: editar-video
description: Edita un video crudo vertical de Agus (reseña, top, novedad, evento) con el estilo de su cuenta, usando el pipeline de editor-video/. Usar cuando pase un link de Google Drive a una carpeta con un crudo, o pida "editame este video".
---

# Editar un video crudo con el estilo de la cuenta

Entrada: un link a una carpeta de Google Drive con el crudo (un `.mov` vertical 1080×1920), o un archivo adjunto.
Salida: `editado.mov` (H.264 + AAC, mismo nombre que usa Meli, su editora) y un resumen breve de lo que se cortó.

Trabajar con el pipeline de `editor-video/` (leer su `README.md` primero). Correr `editor-video/setup.sh <carpeta>` con una
carpeta de trabajo fuera del repositorio (scratchpad) y exportar `VIDEO_EDIT_ROOT`: deja dependencias, modelos,
tipografías y efectos listos.

## Dónde está el pipeline
Los scripts viven en la carpeta `editor-video/` del repositorio `agustincorreas/codex-playground`. Si la sesión no está
abierta sobre ese repositorio, usar `~/Documents/codex-playground` (clonarlo de `https://github.com/agustincorreas/codex-playground.git`
si no existe, y hacer `git pull` si existe) y trabajar con `~/Documents/codex-playground/editor-video`. No pedirle al
dueño que lo haga: resolverlo solo.

## Cata de bebidas (whisky y similares)
No llevan el estilo de los perfumes: usar el **estilo cata**, descrito en `editor-video/videos/la-alazana/ESTILO.md`.

## Videos de música (discos, vinilos, canciones)
No llevan el estilo de los perfumes: usar el **estilo vinilo** de `editor-video/vinilo/` y seguir el criterio del dueño que
está en su `README.md`. Ahí el tema que suena en el crudo se conserva; la regla «sin música» es para no agregarla.

## Reglas del dueño (no negociables)
- Cortar silencios **sin cortar palabras**. Sacar muletillas, repeticiones y frases redundantes o prescindibles.
- Duración: en general **hasta 1:30**; solo si el video lo amerita puede pasar, y **nunca más de 3:00**.
- Estilo elegante, moderno y minimalista. No sobre-editar, pero con ritmo.
- **Preguntas solo con el signo de cierre** ("Cuál es tu favorito?", nunca "¿Cuál…?"): en pantalla, subtítulos, textos y
  títulos de todas las redes, para todos los videos (indicación del dueño, 28/12/2026).
- **Sin música.** Efectos de sonido solo los sintetizados por `work/sfx.py`, al menos 8 dB bajo la voz.
- Imágenes: Fragrantica (botellas, notas, puntaje) y stock con licencia libre. No saltear bloqueos anti-bots.
- Entender de qué perfume o tema se habla antes de editar; verificar cada dato que aparezca en pantalla.
- Resolver solo; preguntar únicamente si es imprescindible. Avisar al terminar.
- **Notas / materias primas** (Reels: estilo clásico; el dueño probó recortes sueltos y pantalla completa y pidió
  volver): cada ingrediente o familia que nombra aparece como **medallón** (`medal`) arriba a la izquierda, detrás de
  él, con su nombre. Imágenes de `https://fimgs.net/mdimg/sastojci/o.<id>.jpg` (lavanda 1, cedro 41, vainilla 74,
  bergamota 75, limón 77, lima 78, naranja 80, rosa 105, coco 138, ananá 170, caramelo 183, praliné 198…; la miniatura
  `t.<id>.jpg` sirve para ubicar un id). "Cítrico" en general = medallón "Cítricos" con varios cítricos juntos (limón,
  lima, naranja), no un limón solo. Si no conozco la pirámide, el rótulo chico es "Nota" o "Acorde", no
  Salida/Corazón/Fondo. Nunca a pantalla completa.
  En **historias** sin subtítulos sí van recortes PNG sueltos (`insert()`, `work/cutout.py`), chicos, sin recuadro.
- **Silencios**: no dejar ninguno. Además de las pausas al hablar, cortar los tramos en que cambia de frasco o mira el
  producto sin hablar (el detector no los ve si hay ruido de frascos: revisar en `edl.json` todo hueco de más de
  0,5 s entre palabras y cortarlo con `manual`). Si el piso de ruido del crudo está cerca de −45 dB, subir `thr_db`
  a −41 en el `cfg.json`.
- **Nombres de otros perfumes**: escribirlos como los dice (verificar que existan: sitio oficial o Fragrantica). Si
  dudo entre dos nombres, escuchar de nuevo antes de escribir; un nombre equivocado en el subtítulo es un error grave.
- **Marca**: cuando dice la marca va su **logotipo oficial** (bajado del sitio oficial de la marca, en blanco sobre
  transparente: `logo_title` o `brand_badge(logo=…)`), anotando el origen en `assets.json`. Si el sitio oficial no
  tiene un logo utilizable, va el nombre en letras y se le avisa al dueño. Nunca recrear un logo ni tomarlo de un
  sitio que no sea el de la marca.
- **Correcciones de un cliente** (historias con pauta): si el dato dicho quedó mal (precio, fecha, "antes de
  Navidad"), se corta la frase del audio (`drop` + `manual` en el `cfg.json`) y el dato correcto va escrito.
- **Sin frase de cierre**: nada de placas tipo "Perfumazo." al final; queda publicitario. El video termina en su
  última palabra (no usar `end_plate`).
- **Inserts filmados aparte** (close-up del frasco que él manda para meter mientras habla): `cutaway("ins1.mov", segundo_del_insert, t, t_out)`,
  a pantalla completa, sin tarjetas ni medallones en ese tramo; el nombre va encima sin pisar el frasco. El archivo va en `dl/src/`.
- **Tops con puestos**: `rank_title(t, t_out, "Puesto 7", "GREEN PHANTOM", "Bharara")`; se lee sobre camisas estampadas, donde el dorado de
  `lockup` se pierde (`dark=True` sobre pared clara). Medallón a la derecha con `medal(..., right=True)` si él se inclina a la izquierda.
- **Otros perfumes que nombra**: el frasco recortado sin fondo pasa por detrás de él (`flyby`, ~1,2 s para que se
  llegue a ver), **todos** los que nombra (inspiraciones, comparaciones), nunca fijo en pantalla. Imagen del sitio
  oficial de la marca o de Fragrantica (`fimgs.net/mdimg/perfume/375x500.<id>.jpg`), recortada con `work/cutout.py`.
- **Países**: cuando nombra el país de origen de un perfume, mostrar su bandera (`country_badge`, imagen de
  `https://flagcdn.com/w320/<código ISO>.png`, dominio público). Si nombra un país porque viaja ahí, va una foto de
  un lugar muy reconocible de ese país **arriba al medio de la pantalla**, ancha y detrás de él, con la bandera y
  el nombre encima (`place_panel`; foto de Wikimedia Commons u otro stock libre, anotada en `assets.json`). No va
  como foto chica a un costado. Verificar que el país sea el correcto.
- **Listas con checks**: un clic por cada ítem que se enciende (ya lo hacen `check_list` y `pros_cons`).
- **Siempre dos versiones, A y B, y nada más**: la A es para el feed y va primero (se edita, se verifica y se entrega antes de empezar
  la B, así el dueño la aprueba y la sube); la B es para reel de prueba. Nombres distintos en Drive
  ("editado A.mov", "editado B.mov") para que `--replace` no pise una con otra. (La C de Pazzaglia fue una excepción: solo si él la pide.)
- **Títulos de la A: ir intercalando** (pedido del dueño, 31/12/2026: que los videos no sean siempre iguales). Rotar entre los títulos de siempre
  (`hook_tag`, `hook_swap`, `big_title`, `lockup`, `logo_title`, con las tipografías de los temas) y los nuevos de abajo; ninguno es obligatorio.
  Antes de elegir, mirar qué título y qué tipografía llevaron las últimas A (`videos/*/plan.py`) y no repetir los de las dos últimas; entre las
  opciones que quedan, la que mejor vaya con el perfume y el tono del video.
- **Tipografías nuevas para sumar a esa rotación** (reel de @trainwithcharan que pasó el dueño): `font_title(t, t_out, estilo, principal, segunda)`,
  arriba de la cabeza. Un estilo por video: `"editorial"` (serif alta con mucho contraste + Raleway espaciada), `"firma"`
  (Syne ancha; la segunda línea **no va manuscrita**: al dueño no le gustó esa letra en Gucci Guilty, 1/1/2027; pasar `sub_css` con la letra de los subtítulos, como en `videos/gucci-guilty/plan.py`), `"gotica"` (Pirata One en arco + condensada pesada). Son para el **título del video**
  (pedido del dueño): no usarlas para los nombres de los perfumes, salvo algún caso puntual que lo justifique (los nombres van en las fichas
  de siempre). Textos cortos (hasta unos 14 caracteres el principal) y un color que combine con el perfume. Los subtítulos no cambian.
  Magari, Bootzy Condensed y Hopeless Romantic son pagas: van Playfair Display angostada, Archivo condensada y Whisper, que son libres.
  Si el dueño compra las originales, reemplazarlas en `font_title`. No van en la B.
- **La B copia el estilo de edición de Senda Olfativa** (@sendaolfativa; pedido del dueño, 31/12/2026, para los videos que mande desde esa
  fecha; Pazzaglia queda como está). Leer `editor-video/videos/senda/ESTILO.md` y partir de `videos/senda/plan.py`: `--theme senda`,
  `SENDA_GRADE`, `CAP_CARD = True`, `jump_cuts`, `senda_tag` por cada perfume que nombra, `comment_card` solo con un comentario real,
  `BW` para apartes graciosos, `GLITCH` entre el gancho y el video, sin placas ni tarjetas de las nuestras, sin música y sin cierre.
  Se copia la manera de editar, nunca su nombre, logo, textos ni imágenes.
- **La B es otra edición, no la A con otro arranque** (si son casi iguales, el reel de prueba no funciona bien): además del estilo,
  cambiar el arranque y, si las frases siguen teniendo sentido, el **orden de los tramos** (`work/reorder_edl.py`) y el largo.
  Para revisar el diseño antes de renderizar: `work/still.sh`.
- **Risas y equivocaciones**: en la A se sacan siempre y el video **arranca normal** (en Pazzaglia el dueño hizo sacar el error). En la B,
  si hay una graciosa que se entienda sola, puede quedar 2 a 4 segundos en **blanco y negro**, de gancho o en el medio
  (`work/insert_seg.py` agrega un tramo sin palabras al EDL).
- **Colaboraciones (varias personas)**: cuando cada uno (también el dueño) empieza a hablar, sale de **atrás de su cabeza** una
  tarjeta chica con foto de perfil, usuario, tilde de verificado y seguidores (`ig_card`; datos mirados en el perfil ese día,
  tilde solo si la cuenta lo tiene). **Zoom a quien habla** (`frame_on`; con crudo 4K, decodificar a 1620x2880 y pasar
  `--set src_scale=1.5` para que el acercamiento quede nítido) y plano entero cuando se habla de todos. Ejemplo completo:
  `videos/pazzaglia/` (`common.py` tiene el cuerpo; `plan.py` es la A; `../pazzaglia-b` es la B que sube Jere, abre con él; `../pazzaglia-c` es la C, reel de
  prueba de Agus).

## Pasos
1. **Bajar el crudo** (`https://drive.usercontent.google.com/download?id=ID&export=download&confirm=t`) a `dl/src/raw.mov`.
   Si la red lo bloquea, usar el entorno `codex-playground-video` o pedir los hosts de Drive, fimgs.net, Mixkit,
   Wikimedia y Hugging Face.
2. **Preparar**: wav a 16 k y 48 k (`audio/src_16k.wav`, `audio/src_48k.wav`). Revisar si el crudo está espejado (texto de la botella al revés) → `hflip`.
3. **Transcribir y alinear**: `transcribe.py` → corregir a mano una transcripción literal en `work/src_transcript.txt`
   (formato `mostrado|pronunciado`) → `falign.py` → `vad.py`.
4. **Decidir cortes** (`build/edl/cfg_*.json` + `edl.py`):
   - pausas: frase 0,24 s, cláusula 0,17 s, interna 0,12 s; no cortar si se quita menos de 0,24 s;
   - contenido: solo por unidades con silencio real a ambos lados (`cand_check.py`); nunca terminar en una frase de
     entonación ascendente; revisar cada empalme con `joinspec.py`;
   - apuntar a ≤ 90 s; listar para el dueño cada frase quitada.
   - arranque: si antes de la primera palabra el dueño hace un gesto de presentación del producto (lo apoya en la mesa,
     lo muestra cerrado), abrir con ~1 s de eso y después cortar a la primera frase: `"intro": {"in": s, "out": s}` en
     el `cfg.json` (tiempos del crudo). Sin subtítulos ni títulos encima durante ese segundo.
5. **Plan de la edición**: crear `videos/<nombre>/plan.py` copiando `videos/1million-black/plan.py`. Usar los bloques de
   `work/blocks.py` (no escribir HTML nuevo salvo que falte un bloque) y dejar que los subtítulos se agrupen solos;
   escribir a mano solo las frases con acentos o con texto oculto bajo un título. Mandarle al dueño el guion
   recortado en texto antes de renderizar si el recorte de contenido es grande. Convenciones:
   - subtítulos blancos pesados de 1 a 3 palabras, centro abajo (línea base ~y 1290), palabras clave en el color de
     acento; se ocultan mientras hay un título; ninguna tarjeta de menos de 0,3 s ni palabras función sueltas;
   - títulos serif grandes para el número o la idea del gancho y para el remate; nombre del producto en grande
     cuando lo dice;
   - tarjetas de datos angostas arriba a la izquierda, **detrás** del orador (matte), con `TOP ≥ 290` para entrar en
     el recorte 4:5 del feed; texto sobre fondo oscuro, nunca directo sobre la pared;
   - si el gancho arranca con algo negativo que después él mismo corrige («los más quemados… pero también los más
     vendidos… los que más gustan»), el título lo acompaña: aparece lo primero, se **tacha** y lo reemplaza lo
     siguiente (`hook_swap`). En pantalla no queda la idea negativa;
   - el gancho va como **título centrado** (`hook_tag`: serif grande en el medio del cuadro, desde el cuadro 0, encima
     de los subtítulos). **Nunca** como etiqueta o tarjeta chica arriba a la izquierda: si no da para título centrado,
     no se pone nada. El costado de arriba a la izquierda es solo para datos (listas, banderas, marcas, medallones);
   - **ningún texto sobresale del recuadro de su tarjeta**: `runtime.js` achica o parte en dos líneas lo que no entra
     y deja el detalle en `window.fitReport`; igual, escribir rótulos cortos (1–2 palabras) y mirar en `preview.py`
     cada tarjeta antes de renderizar. Si algo sigue saliéndose («STILL OVERFLOWS»), acortar el texto: no se entrega;
   - **títulos y subtítulos nunca se pisan, y nada tapa el producto**: un título/lockup no comparte zona con un
     subtítulo (se oculta la frase con `HIDE` mientras dura el título y el título sale ≥0,3 s antes del subtítulo
     siguiente). Ningún subtítulo ni título cae sobre la caja o el frasco que se está mostrando: se corren los
     subtítulos de esa oración con `CAP_DY = {oración o "texto de la tarjeta": px}` en `plan.py` (+ baja, − sube) y, si la caja llena el
     cuadro, no va texto encima (el nombre entra cuando baja, en zona libre; `lockup(..., scale=)` para achicarlo).
     Se verifica con `preview.py` en cada momento en que hay un objeto en mano o sobre la mesa.
   - **margen de seguridad**: Instagram se come una franja de cada borde al publicar. Ninguna tarjeta, foto o
     medallón queda a menos de 72 px de los costados (`LEFT`/`SAFE` en `blocks.py`; `shot` se acomoda solo) ni por
     encima de y = 285; no pasar `x`/`y` a mano que rompan ese margen y revisarlo en la hoja de `preview.py`;
   - nada cruza un corte; zooms suaves (1,07–1,13) en
     palabras clave, con vuelta solo en los cortes;
   - cierre: sin placa ni frase; termina en la última palabra con un respiro corto.
6. **Paleta según el video** (variables de `work/theme_default.css`; crear `theme_<nombre>.css` y pasar `--theme`):
   tomar el acento del frasco o de la marca y mantener blanco + vidrio oscuro para lo demás.
   - oscuro/dorado (ámbar, oud, nocturnos): acento dorado `#efab1e`;
   - frescos/cítricos/acuáticos: acento amarillo lima o celeste, vidrio azul muy oscuro;
   - florales/femeninos: rosa viejo o champagne;
   - verdes/aromáticos: verde salvia;
   - eventos, entrevistas, tops: neutro (blanco + un solo acento de la marca), menos tarjetas y más títulos.
   Comprobar siempre el contraste del acento sobre la ropa que tenga puesta.
7. **Render**: `build_project.py --video videos/<nombre>` → `preview.py` (mirar los fotogramas y corregir ahí, que
   tarda segundos) → un solo `make.sh <proyecto> 20 slow`. Si después solo cambia el sonido, rehacer
   `audio_build.py` y remuxar, sin renderizar el video otra vez.
8. **Verificar antes de entregar**: `qa_auto.py <proyecto> <edl> --asr` debe terminar sin fallas (palabras enteras,
   ganancia por palabra, efectos bajo la voz, cortes limpios, subtítulos, tarjetas tapadas, sonoridad, contenedor).
   No usar revisores automáticos (subagentes) salvo un único repaso visual final si algo queda en duda. Además:
   - mirar una hoja de contactos de todo el video (un cuadro por segundo);
   - ortografía rioplatense (aplicás, animás, ananá) y datos en pantalla correctos.
9. **Entregar**: remux a `editado.mov` y **subirlo a la carpeta del crudo en Drive** con el puente (ver
   `editor-video/drive/README.md`; probado con 1,3 GB, íntegro por MD5):
   `python3 -I work/drive_upload.py editado.mov --to "<link de la carpeta o del crudo>" --replace --config <config>`.
   El conector de Drive no sirve para esto (rechaza más de 10 MB). Configuración del puente: armar **fuera del
   repositorio** un `drive_subida.json` con `{"url": …, "key": …}`:
   - `url`: `https://script.google.com/macros/s/AKfycbxQ89ebEzCqFTwNMSxuEf1zJt7VcNRpW-ciQXYZaOSbqqAvhkRO4K9Qm6pcy91y7SYc1w/exec`
     (sola no sirve para nada);
   - `key`: la de la línea `var KEY = '…'` del archivo `codigo-para-apps-script-v2.txt`, en la raíz del Drive del
     dueño (leerlo con el conector). Si no se puede leer, pedírsela a él. Nunca escribirla en un archivo versionado
     ni mostrarla en el chat.

   Si el puente falla, enviar el archivo por el chat y avisar. Pasarle el link de Drive del editado.
   Sugerir un cuadro de portada con mirada a cámara y el título visible.
   Resumen: duración, frases quitadas (ofreciendo reponerlas), qué escuchar una vez, de dónde salió cada imagen.

10. **Preguntar por Metricool** (siempre, al entregar cada video): "¿Lo dejo programado en Metricool?". No programar
    sin que el dueño lo pida y **nunca elegir fecha ni hora por cuenta propia**: las da él.
    - **Horario fijo hasta el 31/12/2026** (indicación del dueño, 22/12/2026): los Reels ya programados salen a las
      18:00; cada video nuevo que se edite y él pida programar va al **mediodía (12:00, hora de Buenos Aires)** del
      primer día libre a esa hora, uno por día, hasta fin de año. Mirar antes el calendario (`getScheduledPosts`) para
      no pisar otra publicación de las 12:00. Pasado el 31/12/2026 esta indicación vence: volver a preguntarle.
    - **Primero el OK del dueño al video editado** (regla clave, 4/12/2026): aunque haya pedido programarlo en el
      mismo mensaje, entregar el editado, esperar a que lo vea y lo apruebe, y recién ahí programarlo. Si hay
      apuro, dejarlo como **borrador** (`draft: true`) y avisarle; nunca programado para salir solo sin su OK.
    - Redes por defecto: Instagram (Reel), TikTok y Facebook (Reel). Si las pide, también historias de Instagram o
      Facebook (`type: STORY`, van sin texto).
    - Texto: un título en línea con el tema del video, en forma de hipótesis o planteo ("Un perfume seductor no tiene
      por qué costar 300 lucas. Este cuesta 40. Te digo qué me pareció."). Sin hashtags y sin adelantar el veredicto.
      Si el video abre con una intro misteriosa, no nombrar el perfume en el texto ni en el título de TikTok.
    - Etiqueta de marca o colaboración: solo si el dueño lo indica.
    - Archivo: va **el render original, sin recomprimir**. El editado ya está en Drive (paso 9), así que si el dueño
      lo programa a mano lo elige desde Drive en Metricool. Si lo programa la sesión, usar Git LFS
      (probado el 4/12/2026: Metricool **no** toma el link de Drive de un video de 228 MB, ni el `directUrl` ni el
      link común de compartir; corta por tiempo. No hace falta subir a Drive con `--share`):
      1. remux a `.mp4` (`ffmpeg -i editado.mov -c copy -movflags +faststart <nombre>.mp4`); si se manda `.mov`,
         Metricool lo convierte por su cuenta;
      2. repositorio de entregas: `agustincorreas/entregas-video` (solo videos; se puede borrar y recrear cuando se
         llene). Agregarlo a la sesión (`add_repo`), clonarlo, `git lfs install --local`, copiar el `.mp4` a la raíz
         (su `.gitattributes` ya manda `*.mp4` a LFS), commit y push a `main`. Link para Metricool:
         `https://media.githubusercontent.com/media/agustincorreas/entregas-video/main/<nombre>.mp4`;
      3. si ese repositorio todavía es privado (el link da 404), usar la reserva: `editor-video/entregas/` de la rama
         de trabajo de `codex-playground`, link
         `https://media.githubusercontent.com/media/agustincorreas/codex-playground/<rama>/editor-video/entregas/<nombre>.mp4`,
         y recordarle al dueño que pase `entregas-video` a público;
      4. comprobar con `curl -sI` que el `content-length` del archivo en `static.metricool.com` es igual al original;
      5. borrar el video de la rama (dejar `.gitattributes`). Portada: `videoThumbnailUrl` con el cuadro sugerido.
      Si LFS rechaza la subida por cuota: **avisarle al dueño** y no recomprimir sin decírselo. Para liberar espacio
      hay que borrar `entregas-video` y crearlo de nuevo (lo hace él: Settings del repositorio → Danger Zone → Delete
      this repository; después la sesión lo vuelve a crear y él lo pasa a público). Borrar archivos no libera cuota.

## Límites conocidos
- No se puede escuchar el audio: todo control de sonido es por medición; pedir siempre una escucha.
- Instagram no es navegable desde acá; para contexto de la cuenta usar Metricool y los `editado.mov` de Drive.
- El pipeline es intensivo: usar pocos subagentes y verificar con los scripts antes que con revisores.

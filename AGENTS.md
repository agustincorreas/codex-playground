# Instrucciones para agentes

Este repositorio tiene varios proyectos independientes. Trabajar solo en la carpeta del que se pida y no tocar las demás.
Responder en español rioplatense.

## Si el dueño (Agus) pide editar un video

Las reglas ya están escritas. No empezar de cero ni armar otro pipeline. Antes de tocar nada, leer **enteros**, en este orden:

1. `.claude/skills/editar-video/SKILL.md`: reglas del dueño, pasos, verificación y entrega. Es la fuente de verdad.
2. `editor-video/README.md`: cómo funciona el pipeline.
3. Solo si pide editar en su computadora o con CapCut: `.claude/skills/editar-video-compu/SKILL.md`.
4. Si es una cata de bebidas, un video de música o la versión B, el archivo de estilo que indica el primer documento.

Son archivos Markdown comunes: aunque estén en `.claude/`, valen para cualquier agente. Seguirlos al pie de la letra.

### Si no sos Claude Code

Esos documentos nombran herramientas de Claude. Equivalencias:

- **`add_repo`**: clonar el repositorio con `git`, usando el acceso a GitHub que tengas.
- **"El conector" de Drive o Metricool, `getScheduledPosts`**: tu propia integración con ese servicio. Si no la tenés,
  hacer todo lo demás, entregar el archivo y decirle al dueño qué paso quedó pendiente.
- **Scratchpad**: cualquier carpeta de trabajo fuera del repositorio.
- **`/editar-video`, `/editar-video-compu`**: los dos `SKILL.md` de arriba.

Hace falta poder ejecutar comandos (Python 3, Node con Playwright, ffmpeg) y tener salida a internet. Si falta algo de
eso, decirlo al principio; no entregar una edición a medias ni hecha con otro método.

### Lo que no se puede pasar por alto

- No programar ni publicar nada sin que el dueño haya visto y aprobado el video. El día y la hora los da él.
- Este repositorio es público: no escribir claves acá ni mostrarlas en el chat, y no subir crudos ni modelos.
- No cambiar las reglas de edición salvo que el dueño lo pida. Si las cambia, editarlas en el `SKILL.md`, no acá.
- Antes de empezar, traer la última versión de `main`: puede haber otro agente trabajando en el mismo repositorio.

# Subir el editado a Google Drive (sin el tope de 10 MB)

El conector de Drive de la sesión rechaza cualquier archivo de más de 10 MB. Para dejar `editado.mov` en la
carpeta del crudo se usa otra vía, autorizada por la propia cuenta de Google del dueño:

1. `Code.gs` es un **puente**: una aplicación web de Apps Script publicada en su cuenta. No recibe el video; solo
   abre una sesión de subida reanudable de la API de Drive en la carpeta pedida y devuelve su dirección.
2. `work/drive_upload.py` manda los bytes **directo a Drive** por tramos de 16 MB, retoma si se corta y compara
   tamaño y MD5 al final. No hay límite práctico de tamaño (el de Drive es de 5 TB).

El puente solo crea o reemplaza archivos y puede dejar "cualquiera con el link" en los que él mismo subió.
No lee, no lista y no borra. Sin la clave compartida no hace nada.

## Instalación (una sola vez, la hace el dueño, ~3 minutos)
1. Abrir <https://script.google.com/home/projects/create>.
2. Borrar lo que aparece y pegar el código (la sesión se lo da ya con la clave puesta). Guardar.
3. **Implementar → Nueva implementación → tipo "Aplicación web"**. Ejecutar como: **Yo**. Quién tiene acceso:
   **Cualquier usuario**. Implementar y **autorizar** (como el script es propio, Google avisa que "no verificó
   esta app": Configuración avanzada → Ir a … → Permitir).
4. Copiar la **URL de la aplicación web** (termina en `/exec`) y pasársela a la sesión.

La configuración es `{"url": …, "key": …}` en un archivo fuera del repositorio. La clave **no va al
repositorio**. Para anular todo: Implementar → Gestionar implementaciones → Archivar.

Importante: el código tiene que pedir el permiso completo de Drive (por eso `autorizar()` nombra
`DriveApp.createFile`); con permiso de solo lectura la subida falla con 403. `ping` devuelve los permisos reales.

## Uso
```bash
python3 -I work/drive_upload.py editado.mov --to "<link de la carpeta o del crudo>" --replace --config drive_subida.json
```
`--share` además lo deja visible con el link y devuelve la dirección de descarga directa (para Metricool).

#!/usr/bin/env python3
"""Sube un archivo grande (el editado) a una carpeta de Google Drive, sin el tope de 10 MB del conector.

Cómo funciona: el puente de drive/Code.gs (una aplicación web de Apps Script que corre en la cuenta del dueño)
abre una sesión de subida reanudable de la API de Drive y devuelve su dirección; este script manda los bytes
directo a Drive por tramos, retoma si se corta y al final compara tamaño y MD5 con el archivo local.

    python3 -I work/drive_upload.py editado.mov --to <link o id de la carpeta, o del crudo> [--name editado.mov]
                                                [--replace] [--share] [--config drive_subida.json]

La configuración ({"url": "...", "key": "..."}) no va al repositorio: se lee de --config, de la variable
DRIVE_UPLOAD_CONFIG o de $VIDEO_EDIT_ROOT/drive_subida.json. Sale con JSON del archivo creado en la salida estándar.
"""
import argparse, hashlib, json, mimetypes, os, re, sys, time, urllib.error, urllib.request

CHUNK = 16 * 1024 * 1024          # múltiplo de 256 KiB, como pide Drive
TRIES = 6


def drive_id(text):
    """(id, es_carpeta) a partir de un link de Drive o de un id suelto."""
    m = re.search(r'/folders/([\w-]{10,})', text)
    if m: return m.group(1), True
    m = re.search(r'/d/([\w-]{10,})', text) or re.search(r'[?&]id=([\w-]{10,})', text)
    if m: return m.group(1), False
    if re.fullmatch(r'[\w-]{10,}', text): return text, None
    raise SystemExit(f'no entiendo este destino de Drive: {text}')


def bridge(cfg, **payload):
    body = json.dumps(dict(payload, key=cfg['key'])).encode()
    req = urllib.request.Request(cfg['url'], data=body, headers={'Content-Type': 'application/json'})
    last = None
    for i in range(TRIES):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:      # responde 302 y urllib lo sigue con GET
                raw = r.read().decode('utf-8', 'replace')
            try:
                return json.loads(raw)
            except ValueError:
                raise SystemExit('el puente no devolvió JSON (¿está publicado con acceso "Cualquier usuario"?): ' + raw[:200])
        except urllib.error.URLError as e:
            last = e; time.sleep(2 ** i)
    raise SystemExit(f'no pude hablar con el puente: {last}')


def put(url, data, headers):
    """Devuelve (estado, cabeceras, cuerpo); 308 = Drive pide el resto."""
    req = urllib.request.Request(url, data=data, method='PUT', headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read()


def received(url, size):
    """Cuántos bytes tiene Drive de esta sesión (o el archivo final si ya terminó)."""
    st, h, body = put(url, b'', {'Content-Range': f'bytes */{size}', 'Content-Length': '0'})
    if st in (200, 201): return size, json.loads(body)
    if st == 308:
        rng = h.get('Range')
        return (int(rng.split('-')[1]) + 1 if rng else 0), None
    raise SystemExit(f'la sesión de subida ya no sirve (HTTP {st}): {body[:200]!r}')


def upload(url, path, size, mime, log):
    offset, done, fails = 0, None, 0
    with open(path, 'rb') as f:
        while done is None:
            f.seek(offset)
            data = f.read(CHUNK)
            end = offset + len(data) - 1
            try:
                st, h, body = put(url, data, {'Content-Type': mime, 'Content-Length': str(len(data)),
                                              'Content-Range': f'bytes {offset}-{end}/{size}'})
            except (urllib.error.URLError, OSError) as e:
                st, body = -1, str(e).encode()
            if st in (200, 201):
                done = json.loads(body)
            elif st == 308:
                rng = h.get('Range')
                offset = int(rng.split('-')[1]) + 1 if rng else 0
                fails = 0
                log(f'  {offset / size:5.1%}  ({offset / 1e6:.0f} de {size / 1e6:.0f} MB)')
            elif st == -1 or st >= 500 or st == 429:
                fails += 1
                if fails > TRIES: raise SystemExit(f'Drive no responde (HTTP {st}): {body[:200]!r}')
                time.sleep(min(2 ** fails, 60))
                offset, done = received(url, size)              # retomar desde donde quedó
            else:
                raise SystemExit(f'Drive rechazó la subida (HTTP {st}): {body[:300]!r}')
    return done


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('file')
    ap.add_argument('--to', required=True, help='link o id de la carpeta de destino, o del crudo (va a su misma carpeta)')
    ap.add_argument('--name', help='nombre en Drive (por defecto, el del archivo)')
    ap.add_argument('--replace', action='store_true', help='si ya existe uno con ese nombre, subirlo como versión nueva')
    ap.add_argument('--share', action='store_true', help='dejarlo visible con el link y mostrar la dirección de descarga directa')
    ap.add_argument('--config')
    a = ap.parse_args()

    cfg_path = a.config or os.environ.get('DRIVE_UPLOAD_CONFIG') or os.path.join(
        os.environ.get('VIDEO_EDIT_ROOT', os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'drive_subida.json')
    if not os.path.exists(cfg_path): raise SystemExit(f'falta la configuración del puente: {cfg_path}')
    cfg = json.load(open(cfg_path))
    log = lambda s: print(s, file=sys.stderr, flush=True)

    size = os.path.getsize(a.file)
    name = a.name or os.path.basename(a.file)
    mime = mimetypes.guess_type(name)[0] or 'application/octet-stream'
    md5 = hashlib.md5()
    with open(a.file, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''): md5.update(block)

    target, is_folder = drive_id(a.to)
    common = dict(action='start', name=name, size=size, mimeType=mime, replace=a.replace)
    s = bridge(cfg, **common, **({'siblingOf': target} if is_folder is False else {'folderId': target}))
    if not s.get('ok') and s.get('error') != 'ya existe' and is_folder is None:   # id suelto que no era carpeta
        s = bridge(cfg, **common, siblingOf=target)
    if not s.get('ok'):
        if s.get('error') == 'ya existe':
            raise SystemExit(f'ya hay un "{name}" en esa carpeta (id {s.get("existingId")}); usar --replace o --name')
        raise SystemExit(f'el puente no abrió la subida: {s.get("error")}')

    log(f'subiendo {name} ({size / 1e6:.1f} MB) a la carpeta {s["folderId"]}…')
    t0 = time.time()
    info = upload(s['uploadUrl'], a.file, size, mime, log)
    if int(info.get('size', -1)) != size or info.get('md5Checksum') != md5.hexdigest():
        raise SystemExit(f'la copia en Drive no coincide con el original: {info}')
    info.update(seconds=round(time.time() - t0, 1), verified=True, replaced=s.get('replaced', False))
    if a.share:
        sh = bridge(cfg, action='share', fileId=info['id'])
        if not sh.get('ok'): raise SystemExit(f'subido, pero no pude compartirlo: {sh.get("error")}')
        info['directUrl'] = sh['directUrl']
    print(json.dumps(info, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()

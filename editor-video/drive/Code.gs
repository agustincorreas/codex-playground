/**
 * Puente de subida a Google Drive para el editor de video.
 *
 * Corre dentro de la cuenta de Google del dueño (Apps Script, aplicación web). No recibe el video:
 * solo abre una "sesión de subida reanudable" de la API de Drive en la carpeta pedida y devuelve su
 * dirección. Quien la recibe (work/drive_upload.py) manda los bytes directo a Drive, sin tope de 10 MB.
 *
 * Solo sabe crear (o reemplazar) archivos y, si se le pide, dejar "cualquiera con el link puede ver"
 * en los archivos que subió este mismo puente. No lee, no lista y no borra nada.
 */
var KEY = '__CLAVE__';            // la clave compartida; sin ella no hace nada
var API = 'https://www.googleapis.com/drive/v3/files';
var UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
var FIELDS = 'id,name,size,md5Checksum,mimeType,parents,webViewLink';

function doGet() {
  return out({ ok: true, servicio: 'subida-drive', version: 2 });
}

function doPost(e) {
  try {
    var p = JSON.parse(e.postData.contents);
    if (!KEY || KEY.indexOf('__') === 0 || p.key !== KEY) return out({ ok: false, error: 'clave incorrecta' });
    if (p.action === 'ping') return out({ ok: true, cuenta: Session.getEffectiveUser().getEmail(), permisos: permisos() });
    if (p.action === 'start') return out(start(p));
    if (p.action === 'share') return out(share(p));
    return out({ ok: false, error: 'accion desconocida' });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function start(p) {
  var folderId = p.folderId;
  if (!folderId && p.siblingOf) {              // "la misma carpeta que el crudo"
    var sib = call('get', API + '/' + encodeURIComponent(p.siblingOf) + '?supportsAllDrives=true&fields=parents');
    folderId = sib.parents && sib.parents[0];
  }
  if (!folderId || !p.name) return { ok: false, error: 'falta folderId (o siblingOf) o name' };

  var existing = null;
  var q = "'" + folderId + "' in parents and name = '" + String(p.name).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "' and trashed = false";
  var found = call('get', API + '?supportsAllDrives=true&includeItemsFromAllDrives=true&fields=files(id,name)&q=' + encodeURIComponent(q));
  if (found.files && found.files.length) existing = found.files[0].id;
  if (existing && !p.replace) return { ok: false, error: 'ya existe', existingId: existing };

  var url, method, meta;
  if (existing) {                               // nueva versión del mismo archivo: conserva el link
    url = UPLOAD + '/' + existing + '?uploadType=resumable&supportsAllDrives=true&fields=' + FIELDS;
    method = 'patch';
    meta = { appProperties: { subidoPor: 'editor-video' } };
  } else {
    url = UPLOAD + '?uploadType=resumable&supportsAllDrives=true&fields=' + FIELDS;
    method = 'post';
    meta = { name: p.name, parents: [folderId], appProperties: { subidoPor: 'editor-video' } };
  }
  var res = UrlFetchApp.fetch(url, {
    method: method,
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'X-Upload-Content-Type': p.mimeType || 'application/octet-stream',
      'X-Upload-Content-Length': String(p.size)
    },
    payload: JSON.stringify(meta),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) return { ok: false, error: 'Drive ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300) };
  var h = res.getHeaders();
  return { ok: true, uploadUrl: h['Location'] || h['location'], folderId: folderId, replaced: !!existing };
}

function share(p) {
  var f = call('get', API + '/' + encodeURIComponent(p.fileId) + '?supportsAllDrives=true&fields=id,appProperties');
  if (!f.appProperties || f.appProperties.subidoPor !== 'editor-video') return { ok: false, error: 'ese archivo no lo subio este puente' };
  call('post', API + '/' + f.id + '/permissions?supportsAllDrives=true', { role: 'reader', type: 'anyone' });
  return { ok: true, fileId: f.id, directUrl: 'https://drive.usercontent.google.com/download?id=' + f.id + '&export=download&confirm=t' };
}

function call(method, url, body) {
  var opt = { method: method, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
  if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  var res = UrlFetchApp.fetch(url, opt);
  if (res.getResponseCode() >= 300) throw new Error('Drive ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300));
  return JSON.parse(res.getContentText() || '{}');
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function permisos() {
  var r = UrlFetchApp.fetch('https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=' + ScriptApp.getOAuthToken(), { muteHttpExceptions: true });
  try { return JSON.parse(r.getContentText()).scope; } catch (err) { return ''; }
}

/**
 * Correr una vez desde el editor (botón Ejecutar) para dar el permiso de Drive.
 * La llamada a createFile nunca se ejecuta: está para que Google pida el permiso de escritura
 * (con solo getRootFolder pide el de lectura y la subida falla con 403).
 */
function autorizar() {
  var raiz = DriveApp.getRootFolder();
  if (raiz === null) DriveApp.createFile('nada', '');
  Logger.log('Listo: ' + Session.getEffectiveUser().getEmail());
}

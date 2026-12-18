/* Cajitas de Luz — dibujo (todo SVG generado acá; no hay imágenes externas).
 * Unidad de dibujo: una celda = 100.  Vista cenital con la pared norte "parada"
 * para que se vea el papel de pared.
 */
(function () {
  'use strict';
  var Core = window.CDLCore;
  var U = 100, T = 16, FH = 56;          // celda, grosor de pared, alto de la cara norte
  var INK = '#3A2E27';
  var DX = Core.DX, DY = Core.DY;

  /* ---------- materiales ---------- */
  // Paredes: top = color del canto de cartón; pat = contenido de un <pattern> de 50x56
  var WALLS = [
    { id: 'liso', name: 'Liso', top: '#D9C7A6', bg: '#F1E6CF', pat: '' },
    { id: 'salvia', name: 'Salvia', top: '#CDBf9c', bg: '#A9BFA3', pat: '<rect y="44" width="50" height="12" fill="#8FA88B"/><rect y="42" width="50" height="2.5" fill="#F4EBD8"/>' },
    { id: 'crema', name: 'Azulejo', top: '#D9C7A6', bg: '#F6ECD6', pat: '<path d="M0 28H50M25 0V28M0 0V56" stroke="#E2CFA8" stroke-width="2" fill="none"/><rect y="28" width="50" height="28" fill="#E8B49C"/><path d="M0 28H50M12.5 28V56M37.5 28V56" stroke="#C9694A" stroke-width="2" fill="none"/>' },
    { id: 'botella', name: 'Hojas', top: '#C5D2BC', bg: '#3F6B57', pat: '<path d="M12 40q-8-12 0-24q8 12 0 24z" fill="#6FA07F"/><path d="M38 30q-8-12 0-24q8 12 0 24z" fill="#8FBF9A"/><path d="M12 40V18M38 30V8" stroke="#2F5444" stroke-width="1.5"/>' },
    { id: 'noche', name: 'Estrellas', top: '#C9C2B4', bg: '#27324A', pat: '<path d="M12 14l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#E0A93B"/><circle cx="36" cy="40" r="2.2" fill="#E0A93B"/><circle cx="40" cy="12" r="1.6" fill="#F4EBD8"/><circle cx="20" cy="46" r="1.4" fill="#F4EBD8"/>' },
    { id: 'lavanda', name: 'Lunares', top: '#CFC4D8', bg: '#B9A8D1', pat: '<circle cx="12" cy="14" r="5" fill="#F4EBD8"/><circle cx="37" cy="40" r="5" fill="#F4EBD8"/>' },
    { id: 'rayas', name: 'Rayas', top: '#D9C7A6', bg: '#F4EBD8', pat: '<rect x="0" width="12" height="56" fill="#E79C8C"/><rect x="25" width="12" height="56" fill="#E79C8C"/>' },
    { id: 'flores', name: 'Flores', top: '#E2C9B4', bg: '#F7D9C9', pat: '<g fill="#D9605A"><circle cx="14" cy="14" r="4"/><circle cx="22" cy="20" r="4"/><circle cx="14" cy="26" r="4"/><circle cx="6" cy="20" r="4"/></g><circle cx="14" cy="20" r="3.5" fill="#F3C74B"/><g fill="#7FA96E"><ellipse cx="38" cy="42" rx="7" ry="3.5"/><ellipse cx="34" cy="36" rx="3.5" ry="6"/></g>' },
    { id: 'ladrillo', name: 'Ladrillo', top: '#D0B49C', bg: '#B8604A', pat: '<path d="M0 14H50M0 28H50M0 42H50M12 0V14M37 14V28M12 28V42M37 42V56" stroke="#EBD5BC" stroke-width="3" fill="none"/>' },
    { id: 'cuadrille', name: 'Cuadrillé', top: '#C9D3DA', bg: '#EAF2F5', pat: '<rect width="25" height="28" fill="#A9CDE0" opacity=".8"/><rect x="25" y="28" width="25" height="28" fill="#A9CDE0" opacity=".8"/><rect x="25" width="25" height="28" fill="#D3E6EF"/><rect y="28" width="25" height="28" fill="#D3E6EF"/>' },
    { id: 'ondas', name: 'Ondas', top: '#C7D6D2', bg: '#BFE0D8', pat: '<path d="M0 16q12.5-12 25 0t25 0M0 36q12.5-12 25 0t25 0M0 56q12.5-12 25 0t25 0" stroke="#4F8C82" stroke-width="3.5" fill="none"/>' },
    { id: 'rombos', name: 'Rombos', top: '#E0CFA0', bg: '#F1D58A', pat: '<path d="M25 4l16 24-16 24-16-24z" fill="#D88A3B"/><path d="M0 4l8 12-8 12zM50 4l-8 12 8 12zM0 32l8 12-8 12zM50 32l-8 12 8 12z" fill="#D88A3B" opacity=".55"/>' },
    { id: 'corazones', name: 'Corazones', top: '#E6C6CE', bg: '#FBE3E8', pat: '<path d="M13 22c-7-6-9-10-5-13 3-2 5 0 5 2 0-2 2-4 5-2 4 3 2 7-5 13z" fill="#E0708A"/><path d="M38 48c-7-6-9-10-5-13 3-2 5 0 5 2 0-2 2-4 5-2 4 3 2 7-5 13z" fill="#F3A1B4"/>' },
    { id: 'cielo', name: 'Nubes', top: '#C6D6E6', bg: '#9CC8EC', pat: '<g fill="#FFFFFF"><ellipse cx="14" cy="18" rx="10" ry="5"/><ellipse cx="18" cy="14" rx="6" ry="5"/><ellipse cx="38" cy="42" rx="9" ry="4.5"/><ellipse cx="35" cy="38" rx="5" ry="4.5"/></g>' }
  ];
  // Pisos: <pattern> de 100x100 (una celda)
  var FLOORS = [
    { id: 'parquet', name: 'Parquet', bg: '#E6C594', pat: '<path d="M25 0V100M50 0V100M75 0V100M0 62H25M25 24H50M50 80H75M75 40H100" stroke="#D2A972" stroke-width="2.5" fill="none"/><path d="M8 20q4 10 0 22M60 30q4 12 0 26M86 70q3 8 0 18M36 60q3 9 0 20" stroke="#D9B480" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    { id: 'baldosa', name: 'Baldosas', bg: '#F1E3C6', pat: '<rect width="50" height="50" fill="#E9B59C" opacity=".75"/><rect x="50" y="50" width="50" height="50" fill="#E9B59C" opacity=".75"/><path d="M0 0H100V100H0zM50 0V100M0 50H100" stroke="#D9C39A" stroke-width="2" fill="none"/>' },
    { id: 'piedra', name: 'Piedra', bg: '#C9CDBD', pat: '<g fill="#B4BAA6" stroke="#A3A995" stroke-width="2"><path d="M6 8h34l6 22-12 16H10L4 30z"/><path d="M56 6h34l6 30-22 10-14-12z"/><path d="M8 58h30l10 14-8 22H12z"/><path d="M58 56l30-2 8 26-14 16H62l-8-22z"/></g>' },
    { id: 'espiga', name: 'Espiga', bg: '#B98B5E', pat: '<path d="M0 25L25 0M0 75L75 0M25 100L100 25M75 100L100 75M0 25L75 100M25 0L100 75M0 75L25 100M75 0L100 25" stroke="#8A5A3B" stroke-width="3" fill="none" opacity=".7"/>' },
    { id: 'tablones', name: 'Tablones', bg: '#9C6B48', pat: '<path d="M33 0V100M66 0V100M0 40H33M33 75H66M66 20H100" stroke="#6E4630" stroke-width="3" fill="none"/><circle cx="16" cy="70" r="3" fill="#6E4630" opacity=".5"/>' },
    { id: 'damero', name: 'Damero', bg: '#F4EBD8', pat: '<rect width="50" height="50" fill="#3A2E27" opacity=".82"/><rect x="50" y="50" width="50" height="50" fill="#3A2E27" opacity=".82"/>' },
    { id: 'fieltro', name: 'Fieltro', bg: '#8FA88B', pat: '<g fill="#7C977A"><circle cx="20" cy="20" r="4"/><circle cx="70" cy="30" r="4"/><circle cx="40" cy="65" r="4"/><circle cx="88" cy="82" r="4"/></g>' },
    { id: 'hexagonos', name: 'Panal', bg: '#F3DDA3', pat: '<path d="M25 3l22 13v26L25 55 3 42V16zM75 53l22 13v26l-22 13-22-13V66zM75 3l22 13v26L75 55 53 42V16z" fill="none" stroke="#D9A441" stroke-width="3"/>' },
    { id: 'terrazo', name: 'Terrazo', bg: '#EFE7DC', pat: '<g><path d="M12 14l10 4-6 9z" fill="#C9694A"/><path d="M60 10l12 2-4 10-9-3z" fill="#6FA8A0"/><path d="M34 48l9-5 4 10-9 3z" fill="#E0A93B"/><path d="M78 60l10 6-9 6z" fill="#8A5A3B"/><path d="M14 76l10-2 2 10-10 3z" fill="#6FA8A0"/><path d="M52 82l8-4 4 8z" fill="#C9694A"/><circle cx="86" cy="30" r="4" fill="#E0A93B"/></g>' },
    { id: 'rayado', name: 'Alfombra', bg: '#D98A7A', pat: '<rect y="0" width="100" height="18" fill="#F4EBD8"/><rect y="50" width="100" height="18" fill="#F4EBD8"/><rect y="24" width="100" height="6" fill="#8A3F36"/><rect y="74" width="100" height="6" fill="#8A3F36"/>' },
    { id: 'corcho', name: 'Corcho', bg: '#D2A679', pat: '<g fill="#B5895E"><circle cx="15" cy="20" r="3"/><circle cx="45" cy="12" r="2"/><circle cx="72" cy="26" r="3.5"/><circle cx="30" cy="50" r="2.5"/><circle cx="60" cy="62" r="3"/><circle cx="88" cy="55" r="2"/><circle cx="18" cy="82" r="3"/><circle cx="50" cy="90" r="2"/><circle cx="80" cy="85" r="3"/></g>' },
    { id: 'pasto', name: 'Pasto', bg: '#9CC27A', pat: '<path d="M15 30l4-14 4 14M60 22l4-14 4 14M35 70l4-14 4 14M82 68l4-14 4 14M12 92l4-12 4 12" stroke="#6E9A52" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="44" r="4" fill="#F7F3E3"/><circle cx="50" cy="44" r="1.6" fill="#F3C74B"/>' },
    { id: 'mar', name: 'Mosaico', bg: '#8CC6D6', pat: '<path d="M0 0H100V100H0zM25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100" stroke="#EAF6F8" stroke-width="3" fill="none"/><rect x="25" y="25" width="25" height="25" fill="#5FA3B8"/><rect x="75" y="75" width="25" height="25" fill="#5FA3B8"/><rect x="50" y="0" width="25" height="25" fill="#B9E1EA"/><rect x="0" y="50" width="25" height="25" fill="#B9E1EA"/>' }
  ];
  var LIGHTS = [
    { id: 'calida', name: 'Cálida', c: '#FFCB6B' },
    { id: 'fria', name: 'Fría', c: '#BDE6FF' },
    { id: 'blanca', name: 'Blanca', c: '#FFF7E3' },
    { id: 'rosa', name: 'Rosa', c: '#FF9EC4' },
    { id: 'celeste', name: 'Celeste', c: '#7FCBFF' },
    { id: 'verde', name: 'Verde', c: '#A5F09A' },
    { id: 'guirnalda', name: 'Guirnalda', c: '#FFCB6B', multi: ['#FFCB6B', '#FF9EC4', '#7FCBFF', '#A5F09A'] }
  ];
  // Telas: el tapizado de sillón, cama, silla, banco y la mantita del gato. c = [tela, oscuro, claro].
  // «Surtidas» (sin c) deja cada mueble con su color de siempre.
  var TELAS = [
    { id: 'surtidas', name: 'Surtidas', c: null },
    { id: 'terracota', name: 'Terracota', c: ['#C97F6B', '#A85F4E', '#E1A08E'] },
    { id: 'mostaza', name: 'Mostaza', c: ['#E3B552', '#B98524', '#F2D796'] },
    { id: 'celeste', name: 'Celeste', c: ['#86B7DA', '#4F86B3', '#BCDAEF'] },
    { id: 'lavanda', name: 'Lavanda', c: ['#AC97CE', '#7C66A6', '#D3C6E7'] },
    { id: 'salvia', name: 'Salvia', c: ['#8FA88B', '#6B8767', '#BCCFB7'] },
    { id: 'rosa', name: 'Rosa', c: ['#E79FB2', '#BF6E86', '#F6CCD7'] },
    { id: 'tinta', name: 'Azul noche', c: ['#5B6C92', '#3B4868', '#8C9BBE'] }
  ];
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  /* Estilo en línea con las variables de la tela elegida ('' si son las surtidas). */
  function telaStyle(deco) {
    var t = deco && deco.tela ? byId(TELAS, deco.tela) : null;
    return t && t.c ? '--tela:' + t.c[0] + ';--tela-d:' + t.c[1] + ';--tela-l:' + t.c[2] : '';
  }
  /* Atributo para pintar con la tela: usa la variable si está, y si no el color de siempre. */
  function tela(v, fallback) { return 'style="fill:var(--' + v + ',' + fallback + ')"'; }
  function telaStroke(v, fallback) { return 'style="stroke:var(--' + v + ',' + fallback + ')"'; }

  /* ---------- ayudas de SVG ---------- */
  function R(x, y, w, h, rx, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function Ci(cx, cy, r, fill, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function Pa(d, fill, extra) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (extra ? ' ' + extra : '') + '/>'; }
  var LINE = 'stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  var THIN = 'stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"';

  /* Silueta de un poliominó como unión de rectángulos redondeados + puentes. */
  function silRects(cells, inset, rx) {
    var set = {}, out = [], i;
    for (i = 0; i < cells.length; i++) set[cells[i][0] + ',' + cells[i][1]] = true;
    var ov = inset + rx + 2;
    for (i = 0; i < cells.length; i++) {
      var cx = cells[i][0], cy = cells[i][1];
      out.push([cx * U + inset, cy * U + inset, U - 2 * inset, U - 2 * inset, rx]);
      var right = set[(cx + 1) + ',' + cy], down = set[cx + ',' + (cy + 1)];
      if (right) out.push([cx * U + U - ov, cy * U + inset, 2 * ov, U - 2 * inset, 0]);
      if (down) out.push([cx * U + inset, cy * U + U - ov, U - 2 * inset, 2 * ov, 0]);
      if (right && down && set[(cx + 1) + ',' + (cy + 1)]) out.push([cx * U + U - ov, cy * U + U - ov, 2 * ov, 2 * ov, 0]);
    }
    return out;
  }
  function rectsSvg(list, attrs) {
    var s = '';
    for (var i = 0; i < list.length; i++) s += '<rect x="' + list[i][0] + '" y="' + list[i][1] + '" width="' + list[i][2] + '" height="' + list[i][3] + '" rx="' + list[i][4] + '" ' + attrs + '/>';
    return s;
  }
  function body(cells, fill, inset, rx, extra) {
    var l = silRects(cells, inset === undefined ? 6 : inset, rx === undefined ? 14 : rx);
    return rectsSvg(l, 'fill="' + INK + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"') + rectsSvg(l, 'fill="' + fill + '"' + (extra ? ' ' + extra : ''));
  }

  /* Contorno de un poliominó como UN solo trazo (para selección, fantasmas y latidos): se recorren
   * los bordes exteriores en sentido horario y se redondean las esquinas. Devuelve el atributo `d`. */
  function outlinePath(cells, inset, r) {
    var set = {}, edges = [], i;
    for (i = 0; i < cells.length; i++) set[cells[i][0] + ',' + cells[i][1]] = true;
    function add(x, y, dx, dy) { edges.push({ x: x, y: y, dx: dx, dy: dy, used: false }); }
    for (i = 0; i < cells.length; i++) {
      var x = cells[i][0], y = cells[i][1];
      if (!set[x + ',' + (y - 1)]) add(x, y, 1, 0);
      if (!set[(x + 1) + ',' + y]) add(x + 1, y, 0, 1);
      if (!set[x + ',' + (y + 1)]) add(x + 1, y + 1, -1, 0);
      if (!set[(x - 1) + ',' + y]) add(x, y + 1, 0, -1);
    }
    var d = '';
    for (var s0 = 0; s0 < edges.length; s0++) {
      if (edges[s0].used) continue;
      // un lazo: lista de vértices donde cambia la dirección
      var loop = [], e = edges[s0], guard = 0;
      while (e && !e.used && guard++ < 200) {
        e.used = true;
        var ex = e.x + e.dx, ey = e.y + e.dy, next = null;
        for (var j = 0; j < edges.length; j++) {
          var c = edges[j];
          if (c.x !== ex || c.y !== ey || (c.used && c !== edges[s0])) continue;
          if (!next || (c.dx === -e.dy && c.dy === e.dx)) next = c;      // si hay dos, la que dobla hacia adentro
        }
        if (!next) break;
        if (next.dx !== e.dx || next.dy !== e.dy) loop.push({ x: ex, y: ey, d1: [e.dx, e.dy], d2: [next.dx, next.dy] });
        e = next;
      }
      if (loop.length < 4) continue;
      var pts = loop.map(function (v) {
        // normal hacia adentro de un borde horario (y hacia abajo): (-dy, dx)
        var px = v.x * U + (-v.d1[1] - v.d2[1]) * inset, py = v.y * U + (v.d1[0] + v.d2[0]) * inset;
        return { vx: px, vy: py, ax: px - v.d1[0] * r, ay: py - v.d1[1] * r, bx: px + v.d2[0] * r, by: py + v.d2[1] * r };
      });
      d += 'M' + pts[0].bx + ' ' + pts[0].by;
      for (var k = 1; k <= pts.length; k++) {
        var q = pts[k % pts.length];
        d += 'L' + q.ax + ' ' + q.ay + 'Q' + q.vx + ' ' + q.vy + ' ' + q.bx + ' ' + q.by;
      }
      d += 'Z';
    }
    return d;
  }

  /* ---------- muebles (orientación base) ---------- */
  var W1 = '#D9B98A', W2 = '#C99A66', W3 = '#8A5A3B', CREAM = '#F4EBD8', SAGE = '#8FA88B', TERRA = '#C9694A', MUST = '#E0A93B';
  function spines(x, y, w, h, n, seed) {     // lomos de libros
    var cols = ['#C9694A', '#E0A93B', '#6FA8A0', '#F4EBD8', '#8FA88B', '#7A5C99', '#D98A8A', '#4F6C8F'], s = '', bw = w / n;
    for (var i = 0; i < n; i++) s += R((x + i * bw + 1).toFixed(1), y, (bw - 2).toFixed(1), h, 2, cols[(i * 3 + seed) % cols.length], 'stroke="' + INK + '" stroke-width="1.5"');
    return s;
  }
  var PIECE_ART = {
    silla: function (c) {
      return body(c, W2) + R(8, 8, 84, 20, 8, W3) + R(20, 34, 60, 50, 12, SAGE, THIN + ' ' + tela('tela', SAGE)) + Pa('M30 46H70M30 70H70', 'none', THIN);
    },
    planta: function () {
      return Ci(50, 50, 38, INK) + Ci(50, 50, 34.5, TERRA) + Ci(50, 50, 26, '#6B4630') +
        '<g fill="#5E9A62" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"><path d="M50 50C30 44 18 26 22 14c16 2 28 16 28 36z"/><path d="M50 50C70 44 82 26 78 14c-16 2-28 16-28 36z"/><path d="M50 50C34 60 16 62 8 54c8-12 26-14 42-4z"/><path d="M50 50C66 60 84 62 92 54c-8-12-26-14-42-4z"/><path d="M50 50C42 68 44 84 52 92c10-8 10-26-2-42z" fill="#7FB37A"/></g>';
    },
    lampara: function () {
      return Ci(50, 50, 40, INK) + Ci(50, 50, 36.5, MUST) + Ci(50, 50, 27, '#F1C76B', THIN) + Ci(50, 50, 20, CREAM, THIN);
    },
    mesita: function (c) {
      return body(c, W1) + R(16, 16, 68, 68, 8, '#E8CFA6', THIN) + Pa('M16 70H84', 'none', THIN) + Ci(50, 77, 4, W3);
    },
    horno: function (c) {
      return body(c, '#E8E6E0') + R(12, 12, 76, 56, 8, '#3F3A38') +
        Ci(32, 30, 11, '#5A5552', 'stroke="#8D8782" stroke-width="3"') + Ci(68, 30, 11, '#5A5552', 'stroke="#8D8782" stroke-width="3"') +
        Ci(32, 54, 8, '#5A5552', 'stroke="#8D8782" stroke-width="3"') + Ci(68, 54, 8, '#5A5552', 'stroke="#8D8782" stroke-width="3"') +
        Ci(26, 82, 5, TERRA) + Ci(42, 82, 5, TERRA) + Ci(58, 82, 5, TERRA) + Ci(74, 82, 5, TERRA);
    },
    cama: function (c) {
      return body(c, CREAM) + R(6, 6, 88, 22, 8, W3) + R(18, 32, 64, 34, 12, '#FFFFFF', THIN) +
        R(8, 78, 84, 114, 10, SAGE, THIN + ' ' + tela('tela', SAGE)) + Pa('M8 96H92', 'none', THIN) + Pa('M20 120q30 14 60 0M20 150q30 14 60 0', 'none', 'stroke="#7C977A" stroke-width="3" stroke-linecap="round" ' + telaStroke('tela-d', '#7C977A'));
    },
    ropero: function (c) {
      return body(c, W3) + R(14, 14, 172, 72, 6, '#A46D46', THIN) + Pa('M100 14V86', 'none', LINE) +
        R(84, 62, 8, 18, 4, MUST, 'stroke="' + INK + '" stroke-width="2"') + R(108, 62, 8, 18, 4, MUST, 'stroke="' + INK + '" stroke-width="2"') +
        Pa('M24 26H86M114 26H176', 'none', THIN);
    },
    heladera: function (c) {
      return body(c, '#E4EEF0') + R(14, 14, 62, 172, 8, '#F7FBFB', THIN) + Pa('M14 78H76', 'none', THIN) +
        R(78, 26, 9, 40, 4.5, '#9AA7AB', 'stroke="' + INK + '" stroke-width="2"') + R(78, 96, 9, 70, 4.5, '#9AA7AB', 'stroke="' + INK + '" stroke-width="2"') +
        Ci(34, 40, 6, '#F3C74B') + R(26, 108, 22, 16, 3, '#D98A8A') + R(40, 138, 20, 14, 3, '#6FA8A0');
    },
    acuario: function (c) {
      return body(c, '#5F8FA3') + R(14, 14, 172, 72, 10, '#9CD3E6') + Pa('M14 30q20-10 40 0t40 0t40 0t52 0', 'none', 'stroke="#D8F1F7" stroke-width="3" stroke-linecap="round"') +
        Pa('M120 52c10-12 26-12 34 0c-8 12-24 12-34 0zM154 52l12-9v18z', '#F08A3C', 'stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"') +
        Pa('M96 66c6-7 15-7 20 0c-5 7-14 7-20 0zM116 66l7-5v10z', '#F3C74B', 'stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"') +
        Pa('M168 84c-6-14 6-20 0-34M178 84c-4-10 4-16 0-24', 'none', 'stroke="#3F8F6B" stroke-width="4" stroke-linecap="round"') +
        Ci(84, 40, 4, '#EAF8FB') + Ci(92, 28, 2.5, '#EAF8FB');
    },
    gato: function (c) {
      return body(c, '#D9C1DA', 8, 30, tela('tela-l', '#D9C1DA')) + Pa('M26 150c-6-40 6-66 24-66s30 26 24 66c-4 22-44 22-48 0z', '#E9A45B', LINE) +
        Pa('M74 150c16 6 14 30-8 28', 'none', 'stroke="' + INK + '" stroke-width="13" stroke-linecap="round"') + Pa('M74 150c16 6 14 30-8 28', 'none', 'stroke="#E9A45B" stroke-width="7.5" stroke-linecap="round"') +
        Pa('M30 44l-2-24 18 10M70 44l2-24-18 10', '#E9A45B', LINE) + Ci(50, 56, 26, '#E9A45B', LINE) +
        Pa('M38 54q5-5 10 0M52 54q5-5 10 0', 'none', LINE) + Pa('M47 64h6l-3 4z', '#C9694A') +
        Pa('M36 110q14 8 28 0M34 128q16 8 32 0', 'none', 'stroke="#C9803A" stroke-width="4" stroke-linecap="round"');
    },
    estante: function (c) {
      return body(c, W2) + R(6, 6, 288, 18, 6, W3) + spines(18, 32, 110, 52, 6, 0) + spines(140, 32, 80, 52, 4, 3) +
        Ci(252, 58, 20, TERRA, 'stroke="' + INK + '" stroke-width="2.5"') + Ci(252, 58, 11, '#5E9A62', 'stroke="' + INK + '" stroke-width="2"');
    },
    escritorio: function (c) {
      return body(c, W1) + Pa('M20 20H180', 'none', THIN) + R(104, 28, 62, 46, 4, '#FFFFFF', 'stroke="' + INK + '" stroke-width="2" transform="rotate(-6 135 51)"') +
        Pa('M116 44h36M116 54h36M116 64h22', 'none', 'stroke="#9AA7AB" stroke-width="3" stroke-linecap="round" transform="rotate(-6 135 51)"') +
        Pa('M60 30l34 30', 'none', 'stroke="' + INK + '" stroke-width="9" stroke-linecap="round"') + Pa('M60 30l34 30', 'none', 'stroke="#F3C74B" stroke-width="5" stroke-linecap="round"') +
        R(22, 110, 56, 60, 8, '#E8CFA6', THIN);
    },
    sillon: function (c) {
      var arm = tela('tela-d', '#A85F4E'), cush = THIN + ' ' + tela('tela-l', '#E1A08E');
      return body(c, '#C97F6B', undefined, undefined, tela('tela', '#C97F6B')) + R(6, 6, 24, 188, 10, '#A85F4E', arm) + R(6, 170, 188, 24, 10, '#A85F4E', arm) +
        R(36, 14, 52, 74, 12, '#E1A08E', cush) + R(36, 94, 52, 72, 12, '#E1A08E', cush) + R(104, 110, 82, 56, 12, '#E1A08E', cush) +
        R(44, 26, 30, 30, 8, MUST, 'stroke="' + INK + '" stroke-width="2" transform="rotate(12 59 41)"');
    },
    mesa: function (c) {
      return body(c, W1, 10, 26) + R(64, 10, 72, 180, 4, '#F4EBD8', THIN) + Pa('M64 30H136M64 170H136', 'none', 'stroke="' + TERRA + '" stroke-width="4"') +
        Ci(100, 100, 30, '#FFFFFF', 'stroke="' + INK + '" stroke-width="2.5"') + Ci(100, 100, 18, '#F3C74B', THIN) +
        Ci(36, 60, 15, '#FFFFFF', THIN) + Ci(164, 140, 15, '#FFFFFF', THIN);
    },
    biblioteca: function (c) {
      return body(c, W3) + R(6, 6, 388, 18, 6, '#6B4630') + spines(64, 32, 96, 54, 6, 1) + spines(168, 32, 70, 54, 4, 5) + spines(246, 32, 90, 54, 5, 2) +
        R(14, 32, 44, 54, 6, '#A46D46', THIN) + R(342, 32, 44, 54, 6, '#A46D46', THIN);
    },
    mesada: function (c) {
      return body(c, '#D8D3C8') + R(16, 16, 68, 80, 10, '#B9C4C8', 'stroke="' + INK + '" stroke-width="2.5"') + R(24, 24, 52, 64, 8, '#E9F1F2') + Ci(50, 56, 5, '#8D9A9E') +
        Pa('M50 110v-14', 'none', 'stroke="' + INK + '" stroke-width="9" stroke-linecap="round"') + Pa('M50 110v-14', 'none', 'stroke="#9AA7AB" stroke-width="5" stroke-linecap="round"') +
        R(20, 132, 56, 44, 6, W2, 'stroke="' + INK + '" stroke-width="2.5" transform="rotate(-8 48 154)"') + Ci(40, 150, 9, '#D9605A', THIN) + Ci(58, 160, 7, '#7FB37A', THIN) +
        Pa('M16 206H184', 'none', THIN);
    },
    banco: function (c) {
      return body(c, W2) + Pa('M112 30H288M112 50H288M112 70H288M12 130H188M12 150H188M12 170H188', 'none', 'stroke="#A9794B" stroke-width="3"') +
        R(118, 22, 64, 56, 12, SAGE, THIN + ' ' + tela('tela', SAGE)) + R(218, 22, 64, 56, 12, '#E79C8C', THIN + ' ' + tela('tela-l', '#E79C8C')) + R(18, 122, 64, 56, 12, MUST, THIN);
    },
    mostrador: function (c) {
      return body(c, '#C9A77A') + R(14, 14, 272, 22, 6, W3) + R(22, 44, 50, 40, 6, '#F4EBD8', THIN) + Pa('M30 56h34M30 66h34M30 76h20', 'none', 'stroke="#9AA7AB" stroke-width="3" stroke-linecap="round"') +
        R(222, 44, 56, 40, 8, '#6FA8A0', 'stroke="' + INK + '" stroke-width="2.5"') + R(230, 50, 40, 14, 3, '#D8F1F7') +
        R(118, 110, 64, 70, 8, '#3F3A38', 'stroke="' + INK + '" stroke-width="2.5"') + R(126, 118, 48, 22, 4, '#A5F09A') + Pa('M128 152h44M128 166h44', 'none', 'stroke="#8D8782" stroke-width="5" stroke-linecap="round"');
    },
    vitrina: function (c) {
      return body(c, W3) + R(16, 16, 168, 168, 10, '#BFE3EC', 'stroke="' + INK + '" stroke-width="2.5"') + Pa('M100 16V184M16 100H184', 'none', 'stroke="' + INK + '" stroke-width="2.5"') +
        Ci(58, 58, 20, '#F4EBD8', THIN) + Ci(58, 58, 9, TERRA) + R(124, 40, 36, 40, 6, MUST, THIN) + Pa('M40 150l18-34 18 34z', SAGE, THIN) + Ci(142, 142, 18, '#D98A8A', THIN) +
        Pa('M30 30l30 0M30 30l0 30', 'none', 'stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"') +
        R(16, 208, 68, 76, 8, '#A46D46', THIN);
    },
    baul: function (c) {
      return body(c, '#9C6B48') + R(40, 6, 16, 88, 3, '#5A3A26') + R(144, 6, 16, 88, 3, '#5A3A26') + Pa('M10 34H190', 'none', THIN) +
        R(88, 66, 24, 24, 5, MUST, 'stroke="' + INK + '" stroke-width="2.5"') + Ci(100, 78, 4, INK) + Ci(48, 20, 4, MUST) + Ci(152, 20, 4, MUST);
    }
  };

  /* Transformación para girar el dibujo base `rot` cuartos y llevarlo a la celda (x,y). */
  function pieceTransform(type, x, y, rot) {
    var o0 = Core.orient(type, 0), bw = o0.w * U, bh = o0.h * U;
    var t = 'translate(' + (x * U) + ' ' + (y * U) + ')';
    if (rot === 1) t += ' translate(' + bh + ' 0) rotate(90)';
    else if (rot === 2) t += ' translate(' + bw + ' ' + bh + ') rotate(180)';
    else if (rot === 3) t += ' translate(0 ' + bw + ') rotate(270)';
    return t;
  }
  function pieceUse(type, x, y, rot, extra) {
    return '<use href="#pc-' + type + '" transform="' + pieceTransform(type, x, y, rot) + '"' + (extra ? ' ' + extra : '') + '/>';
  }
  /* Silueta (para sombra, selección y fantasma) de un mueble ya girado. */
  function pieceSil(type, x, y, rot, attrs, inset) {
    var o = Core.orient(type, rot);
    var isRound = type === 'planta' || type === 'lampara';
    return '<g transform="translate(' + (x * U) + ' ' + (y * U) + ')">' + rectsSvg(silRects(o.cells, inset === undefined ? 6 : inset, isRound ? 44 : 14), attrs) + '</g>';
  }

  /* Contorno de un mueble ya girado, en un solo trazo (ver outlinePath). */
  function pieceOutline(type, x, y, rot, attrs, inset) {
    var o = Core.orient(type, rot);
    inset = inset === undefined ? 6 : inset;
    var g = '<g transform="translate(' + (x * U) + ' ' + (y * U) + ')">';
    if (type === 'planta' || type === 'lampara') return g + '<circle cx="50" cy="50" r="' + (50 - inset) + '" ' + attrs + '/></g>';
    return g + '<path d="' + outlinePath(o.cells, inset, 16) + '" ' + attrs + '/></g>';
  }
  var GREEN = '#3E8E5A', ORANGE = '#D9822B';
  /* Marcas de «respaldo» (barrita) y «frente» (flechita) de un mueble puesto en (x, y). */
  function ruleMarks(type, x, y, rot, key, col) {
    var o = Core.orient(type, rot), s = '';
    (key === 'respaldo' ? o.back : o.front).forEach(function (e) {
      var cx = (x + e[0]) * U + 50, cy = (y + e[1]) * U + 50, dx = DX[e[2]], dy = DY[e[2]];
      if (key === 'respaldo') {
        var bx = cx + dx * 44 - (dx ? 4 : 34), by = cy + dy * 44 - (dy ? 4 : 34);
        s += R(bx, by, dx ? 8 : 68, dy ? 8 : 68, 4, col, 'stroke="#FBF7EE" stroke-width="2"');
      } else {
        var ax = cx + dx * 64, ay = cy + dy * 64, a = e[2] === 'S' ? 0 : e[2] === 'O' ? 90 : e[2] === 'N' ? 180 : 270;
        s += '<g class="front-mark" transform="translate(' + ax + ' ' + ay + ') rotate(' + a + ')">' + Pa('M-15 -9L0 8L15 -9', 'none', 'stroke="#FBF7EE" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"') +
          Pa('M-15 -9L0 8L15 -9', 'none', 'stroke="' + col + '" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"') + '</g>';
      }
    });
    return s;
  }

  /* SVG suelto de un mueble (plancha, tarjetitas del pedido). cellPx = px por celda.
   * marks (opcional) = ['respaldo', 'frente']: dibuja esas marcas, como en el tablero. */
  function pieceIcon(type, rot, cellPx, cls, marks) {
    var o = Core.orient(type, rot || 0), m = marks && marks.indexOf('frente') >= 0 ? 30 : 6, extra = '';
    (marks || []).forEach(function (k) { extra += ruleMarks(type, 0, 0, rot || 0, k, ORANGE); });
    return '<svg class="' + (cls || 'pc-icon') + '" viewBox="' + (-m) + ' ' + (-m) + ' ' + (o.w * U + 2 * m) + ' ' + (o.h * U + 2 * m + 4) + '" width="' + Math.round((o.w * U + 2 * m) * cellPx / U) + '" height="' + Math.round((o.h * U + 2 * m + 4) * cellPx / U) + '" aria-hidden="true">' +
      pieceSil(type, 0, 0, rot || 0, 'fill="rgba(58,46,39,.22)" transform="translate(4 7)"') + pieceUse(type, 0, 0, rot || 0) + extra + '</svg>';
  }

  /* ---------- íconos ---------- */
  var ICONS = {
    pared: '<rect x="3" y="4" width="18" height="5" rx="1.5" fill="currentColor"/><rect x="7" y="11" width="10" height="9" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    respaldo: '<path d="M4 20V5h16v15" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><rect x="9" y="11" width="6" height="9" rx="1.5" fill="currentColor"/>',
    ventana: '<rect x="4" y="4" width="16" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.2"/>',
    junto: '<rect x="2.5" y="7" width="9" height="10" rx="2.5" fill="currentColor"/><rect x="12.5" y="7" width="9" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    lejos: '<rect x="2" y="8" width="7" height="8" rx="2" fill="currentColor"/><rect x="15" y="8" width="7" height="8" rx="2" fill="currentColor"/><path d="M12 4v16" stroke="currentColor" stroke-width="2.4" stroke-dasharray="2.5 2.5" stroke-linecap="round"/>',
    frente: '<rect x="3" y="4" width="18" height="7" rx="2" fill="currentColor"/><path d="M12 13v7M8 17l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    pasar: '<path d="M3 9h15M14 5l4 4-4 4M21 16H6M10 12l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    calida: '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2v3.4M12 18.6V22M2 12h3.4M18.6 12H22M5 5l2.4 2.4M16.6 16.6L19 19M19 5l-2.4 2.4M7.4 16.6L5 19" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
    fria: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
    espera: '<path d="M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    estrella: '<path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z" fill="currentColor"/>',
    atras: '<path d="M14.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    deshacer: '<path d="M8 6L3.5 10.5 8 15M4 10.5h10a6 6 0 010 12h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -3)"/>',
    rehacer: '<path d="M16 6l4.5 4.5L16 15M20 10.5H10a6 6 0 000 12h3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -3)"/>',
    reiniciar: '<path d="M5 5v5h5M5.5 10A8 8 0 114 13.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    pista: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    luna: '<path d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z" fill="currentColor"/>',
    sonido: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.7 7.7 0 010 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    mudo: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    girar: '<path d="M19.5 12a7.5 7.5 0 11-2.4-5.5M17.5 2.5v4.3h-4.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    guardar: '<path d="M12 4v10M7.5 10l4.5 4.5 4.5-4.5M4 16.5V20h16v-3.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    candado: '<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    ajustes: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    regalo: '<rect x="4" y="10" width="16" height="10.5" rx="2" fill="currentColor"/><rect x="3" y="6.5" width="18" height="4" rx="1.5" fill="currentColor"/><path d="M12 6.5c-4-5-8-1-4 0M12 6.5c4-5 8-1 4 0" fill="none" stroke="currentColor" stroke-width="2"/>',
    sello: '<circle cx="12" cy="10" r="6.5" fill="currentColor"/><path d="M8 15l-1.5 6.5L12 19l5.5 2.5L16 15" fill="currentColor"/>',
    lapiz: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    tacho: '<path d="M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    mas: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    mano: '<path d="M9 11V4.8a1.8 1.8 0 013.6 0V10l5 1.2a2.6 2.6 0 012 2.9l-.7 4.6A3.8 3.8 0 0115.1 22h-3.5a4 4 0 01-3.2-1.6l-4-5.3a1.7 1.7 0 012.5-2.2z" fill="#FBF7EE" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    taller: '<path d="M4 20l9-9M14.5 3.5a4.2 4.2 0 005.9 5.9l-2.9.6-3.6-3.6z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(name, size, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function iconG(name, cx, cy, size, color) {         // el mismo ícono, dentro de un SVG de tablero
    return '<g transform="translate(' + (cx - size / 2) + ' ' + (cy - size / 2) + ') scale(' + (size / 24) + ')" color="' + color + '" style="color:' + color + '">' + ICONS[name] + '</g>';
  }

  /* ---------- definiciones compartidas (se insertan una vez en la página) ---------- */
  function defs() {
    var s = '<svg id="cdl-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    WALLS.forEach(function (w) {
      s += '<pattern id="wall-' + w.id + '" width="50" height="56" patternUnits="userSpaceOnUse"><rect width="50" height="56" fill="' + w.bg + '"/>' + w.pat + '</pattern>';
    });
    FLOORS.forEach(function (f) {
      s += '<pattern id="floor-' + f.id + '" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="' + f.bg + '"/>' + f.pat + '</pattern>';
    });
    s += '<radialGradient id="g-amb"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset=".62" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';
    s += '<radialGradient id="g-hole"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset=".45" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';
    LIGHTS.forEach(function (l) {
      s += '<radialGradient id="g-' + l.id + '"><stop offset="0" stop-color="' + l.c + '" stop-opacity=".85"/><stop offset=".4" stop-color="' + l.c + '" stop-opacity=".34"/><stop offset="1" stop-color="' + l.c + '" stop-opacity="0"/></radialGradient>';
    });
    s += '<linearGradient id="g-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3A2E27" stop-opacity=".22"/></linearGradient>';
    s += '<linearGradient id="g-wallsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2E27" stop-opacity=".26"/><stop offset="1" stop-color="#3A2E27" stop-opacity="0"/></linearGradient>';
    s += '<pattern id="p-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="12" fill="#3A2E27" opacity=".28"/></pattern>';
    Object.keys(PIECE_ART).forEach(function (type) {
      s += '<g id="pc-' + type + '">' + PIECE_ART[type](Core.orient(type, 0).cells) + '</g>';
    });
    s += '</defs></svg>';
    return s;
  }

  /* ---------- tablero ---------- */
  function edgeMid(e) {       // punto medio del borde de pared de la celda (x,y) hacia dir
    return { x: e.x * U + 50 + DX[e.dir] * 50, y: e.y * U + 50 + DY[e.dir] * 50 };
  }
  /* Marco (viewBox) de un nivel: deja lugar para la cara norte y para las pilas. */
  function frame(level) {
    var C = Core.compile(level);
    var m = { l: 30, r: 30, t: FH + T + 14, b: 34 };
    (level.batteries || []).forEach(function (b) {
      if (b.dir === 'O' && b.x === 0) m.l = 84;
      if (b.dir === 'E' && b.x === C.w - 1) m.r = 84;
      if (b.dir === 'S' && b.y === C.h - 1) m.b = 88;
    });
    // la hoja de la puerta abre hacia afuera: que no quede cortada
    if (level.door) {
      if (level.door.dir === 'O') m.l = Math.max(m.l, 58);
      if (level.door.dir === 'E') m.r = Math.max(m.r, 58);
      if (level.door.dir === 'S') m.b = Math.max(m.b, 62);
    }
    return { x: -m.l, y: -m.t, w: C.w * U + m.l + m.r, h: C.h * U + m.t + m.b };
  }

  function decoFor(level, deco) {
    var ch = (window.CDLLevels && window.CDLLevels.CHAPTERS[(level.ch || 1) - 1]) || { wall: 'liso', floor: 'parquet' };
    deco = deco || {};
    return { wall: byId(WALLS, deco.wall || ch.wall), floor: byId(FLOORS, deco.floor || ch.floor), lights: deco.lights || {}, extra: deco.extra || null };
  }

  /* Capa del cuarto: sombra, paredes, piso, puerta, ventanas, pilas y farolitos. */
  function roomLayer(level, deco) {
    var C = Core.compile(level), d = decoFor(level, deco), s = '', x, y, k;
    var top = d.wall.top, shell = [], faces = '', floor = '', grid = '', shade = '';
    for (y = 0; y < C.h; y++) for (x = 0; x < C.w; x++) {
      if (!C.isFloor(x, y)) continue;
      var north = C.isWall(x, y, 'N');
      var up = north ? (C.isFloor(x, y - 2) ? U : FH + T) : T;
      shell.push([x * U - T, y * U - up, U + 2 * T, U + up + T, 3]);
      floor += '<rect x="' + (x * U - 0.5) + '" y="' + (y * U - 0.5) + '" width="' + (U + 1) + '" height="' + (U + 1) + '"/>';
      if (north) {
        faces += '<rect x="' + (x * U - 0.5) + '" y="' + (y * U - FH) + '" width="' + (U + 1) + '" height="' + FH + '"/>';
        shade += '<rect x="' + (x * U) + '" y="' + (y * U) + '" width="' + U + '" height="22" fill="url(#g-wallsh)"/>';
      }
      if (C.isFloor(x + 1, y)) grid += 'M' + ((x + 1) * U) + ' ' + (y * U + 8) + 'v' + (U - 16);
      if (C.isFloor(x, y + 1)) grid += 'M' + (x * U + 8) + ' ' + ((y + 1) * U) + 'h' + (U - 16);
    }
    // sombra sobre la mesa + cartón de las paredes (contorno de tinta y relleno)
    s += '<g transform="translate(10 14)" opacity=".22">' + rectsSvg(shell, 'fill="' + INK + '"') + '</g>';
    s += rectsSvg(shell, 'fill="' + INK + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"') + rectsSvg(shell, 'fill="' + top + '"');
    s += '<g fill="url(#wall-' + d.wall.id + ')">' + faces + '</g><g fill="url(#g-face)" opacity=".5">' + faces + '</g>';
    s += '<g fill="url(#floor-' + d.floor.id + ')">' + floor + '</g>' + shade;
    s += '<path d="' + grid + '" stroke="' + INK + '" stroke-opacity=".16" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>';
    // borde de tinta entre piso y pared
    var edge = '';
    for (y = 0; y < C.h; y++) for (x = 0; x < C.w; x++) {
      if (!C.isFloor(x, y)) continue;
      if (C.isWall(x, y, 'N')) edge += 'M' + (x * U) + ' ' + (y * U) + 'h' + U + 'M' + (x * U) + ' ' + (y * U - FH) + 'h' + U;
      if (C.isWall(x, y, 'S')) edge += 'M' + (x * U) + ' ' + ((y + 1) * U) + 'h' + U;
      if (C.isWall(x, y, 'O')) edge += 'M' + (x * U) + ' ' + (y * U - (C.isWall(x, y, 'N') ? FH : 0)) + 'V' + ((y + 1) * U);
      if (C.isWall(x, y, 'E')) edge += 'M' + ((x + 1) * U) + ' ' + (y * U - (C.isWall(x, y, 'N') ? FH : 0)) + 'V' + ((y + 1) * U);
    }
    s += '<path d="' + edge + '" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" fill="none"/>';

    if (!(level.batteries || []).length && !level.free) s += garlandDay(level);
    // celdas reservadas (puerta, pila, farolito): no llevan muebles
    function reserved(cx, cy) {
      return '<rect x="' + (cx * U + 9) + '" y="' + (cy * U + 9) + '" width="82" height="82" rx="16" fill="url(#p-hatch)" opacity=".55"/>';
    }
    if (level.door) s += reserved(level.door.x, level.door.y);
    (level.batteries || []).forEach(function (b) { s += reserved(b.x, b.y); });
    (level.lights || []).forEach(function (l) { s += reserved(l.x, l.y); });

    // ventanas
    (level.windows || []).forEach(function (w) {
      var m = edgeMid(w);
      if (w.dir === 'N') {
        s += '<g transform="translate(' + (m.x - 34) + ' ' + (m.y - FH + 7) + ')">' + R(0, 0, 68, 40, 5, '#FBF7EE', 'stroke="' + INK + '" stroke-width="3"') +
          R(6, 6, 56, 28, 2, '#BFE6F2') + Pa('M34 6V34M6 20H62', 'none', 'stroke="#FBF7EE" stroke-width="4"') + Pa('M12 28L26 10', 'none', 'stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"') +
          R(-4, 40, 76, 7, 2, '#FBF7EE', 'stroke="' + INK + '" stroke-width="2.5"') + '</g>';
      } else {
        var horiz = w.dir === 'S';
        var gx = horiz ? m.x - 36 : m.x + (w.dir === 'E' ? 1 : -T - 1), gy = horiz ? m.y + 1 : m.y - 36;
        s += R(gx, gy, horiz ? 72 : T, horiz ? T : 72, 3, '#BFE6F2', 'stroke="' + INK + '" stroke-width="3"') +
          (horiz ? Pa('M' + (gx + 36) + ' ' + gy + 'v' + T, 'none', 'stroke="' + INK + '" stroke-width="2.5"') : Pa('M' + gx + ' ' + (gy + 36) + 'h' + T, 'none', 'stroke="' + INK + '" stroke-width="2.5"'));
      }
    });
    // puerta
    if (level.door) {
      var dm = edgeMid(level.door), dd = level.door.dir;
      if (dd === 'N') {
        s += '<g transform="translate(' + (dm.x - 26) + ' ' + (dm.y - FH + 4) + ')">' + R(0, 0, 52, FH - 4, 5, '#8A5A3B', 'stroke="' + INK + '" stroke-width="3"') + R(8, 8, 36, 16, 3, '#A46D46') + R(8, 30, 36, 16, 3, '#A46D46') + Ci(42, 28, 4, MUST, 'stroke="' + INK + '" stroke-width="1.5"') + '</g>';
      } else {
        var hz = dd === 'S';
        var ox = hz ? dm.x - 34 : dm.x + (dd === 'E' ? -1 : -T - 3), oy = hz ? dm.y - 1 : dm.y - 34;
        s += R(ox, oy, hz ? 68 : T + 4, hz ? T + 4 : 68, 0, d.floor.bg) +
          Pa(hz ? 'M' + ox + ' ' + oy + 'v' + (T + 4) + 'M' + (ox + 68) + ' ' + oy + 'v' + (T + 4) : 'M' + ox + ' ' + oy + 'h' + (T + 4) + 'M' + ox + ' ' + (oy + 68) + 'h' + (T + 4), 'none', 'stroke="' + INK + '" stroke-width="3" stroke-linecap="round"');
        // hoja de la puerta entreabierta, hacia afuera
        var hx = hz ? ox : (dd === 'E' ? ox + T + 4 : ox), hy = hz ? oy + T + 4 : oy;
        var ang = dd === 'S' ? 38 : (dd === 'E' ? -52 : 232);
        s += '<g transform="translate(' + hx + ' ' + hy + ') rotate(' + ang + ')">' + R(0, -5, 64, 10, 4, '#8A5A3B', 'stroke="' + INK + '" stroke-width="3"') + Ci(54, 0, 3.5, MUST) + '</g>';
      }
    }
    // farolitos (apagados; el brillo lo pone la capa de luces)
    (level.lights || []).forEach(function (l, i) {
      var m2 = edgeMid(l), p = lightPos(l);
      if (l.dir === 'N') s += R(m2.x - 16, m2.y - FH + 6, 32, 9, 3, '#5A4A40', 'stroke="' + INK + '" stroke-width="2"') + Pa('M' + m2.x + ' ' + (m2.y - FH + 14) + 'V' + (p.y - 12), 'none', 'stroke="' + INK + '" stroke-width="3"');
      else s += '<g transform="translate(' + m2.x + ' ' + m2.y + ') rotate(' + (l.dir === 'E' ? 90 : l.dir === 'S' ? 180 : 270) + ')">' + R(-18, -T + 2, 36, 12, 4, '#5A4A40', 'stroke="' + INK + '" stroke-width="2"') + '</g>';
    });
    // pilas
    (level.batteries || []).forEach(function (b) {
      var p = batteryPos(b), warm = b.kind !== 'fria';
      s += '<g transform="translate(' + p.x + ' ' + p.y + ')">' +
        R(-22, -25, 44, 50, 8, INK) + R(-18.5, -21.5, 37, 43, 5.5, warm ? '#E0A93B' : '#7FB2D9') + R(-18.5, -21.5, 37, 13, 5.5, '#3A2E27', 'opacity=".85"') +
        R(-7, -30, 14, 7, 2.5, '#8D8782', 'stroke="' + INK + '" stroke-width="2.5"') +
        iconG(warm ? 'calida' : 'fria', 0, 6, 24, INK) + '</g>';
    });
    return s;
  }
  function batteryPos(b) {
    var m = edgeMid(b);
    if (b.dir === 'N') return { x: m.x, y: m.y - FH / 2 - 2 };
    return { x: m.x + DX[b.dir] * (T + 30), y: m.y + DY[b.dir] * (T + 32) };
  }
  function lightPos(l) {
    var m = edgeMid(l);
    if (l.dir === 'N') return { x: m.x, y: m.y - 20 };
    return { x: m.x - DX[l.dir] * 6, y: m.y - DY[l.dir] * 6 };
  }

  /* Capa de cables. */
  var CABLE = { calida: ['#C4472F', '#F08A5C'], fria: ['#2F6FA8', '#8CC3EE'] };
  function cablePath(level, b, path) {
    var p0 = batteryPos(b), d = 'M' + p0.x + ' ' + p0.y;
    for (var i = 0; i < path.length; i++) d += 'L' + (path[i][0] * U + 50) + ' ' + (path[i][1] * U + 50);
    return d;
  }
  function cablesLayer(level, state, opts) {
    var s = '';
    opts = opts || {};
    (level.batteries || []).forEach(function (b, i) {
      var path = (state.cables && state.cables[i]) || [];
      if (!path.length) return;
      var col = CABLE[b.kind] || CABLE.calida, d = cablePath(level, b, path), cold = b.kind === 'fria';
      s += Pa(d, 'none', 'stroke="' + INK + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"');
      s += Pa(d, 'none', 'stroke="' + col[0] + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"');
      s += Pa(d, 'none', 'stroke="' + (cold ? '#FFFFFF' : col[1]) + '" stroke-width="' + (cold ? 5 : 3.5) + '" stroke-linecap="round" stroke-linejoin="round"' + (cold ? ' stroke-dasharray="1 15"' : ' opacity=".9" transform="translate(-1.5 -2)"'));
      var tip = path[path.length - 1], tx = tip[0] * U + 50, ty = tip[1] * U + 50;
      if (!opts.plain) {
        s += '<g class="tip' + (opts.active === i ? ' active' : '') + '" transform="translate(' + tx + ' ' + ty + ')">' +
          (opts.active === i ? '<circle class="tip-ring" r="27" fill="none" stroke="' + col[0] + '" stroke-width="4" opacity=".5"/>' : '') +
          Ci(0, 0, 15, '#FBF7EE', 'stroke="' + INK + '" stroke-width="4"') + Ci(0, 0, 6.5, col[0]) + '</g>';
      } else s += Ci(tx, ty, 8, col[0], 'stroke="' + INK + '" stroke-width="3"');
    });
    return s;
  }

  /* Capa de muebles (sombra + dibujo). opts.hide = id que no se dibuja (se está arrastrando). */
  function piecesLayer(level, state, opts) {
    opts = opts || {};
    var list = Core.pieceList(level), sh = '', s = '';
    list.forEach(function (p) {
      var pl = state.place[p.id];
      if (!pl || p.id === opts.hide) return;
      var up = opts.lift === p.id;
      sh += pieceSil(p.type, pl[0], pl[1], pl[2], 'fill="rgba(58,46,39,' + (up ? '.2' : '.26') + ')"' + (up ? ' transform="translate(5 9)"' : ''));
      s += '<g class="pc' + (opts.bump === p.id ? ' bump' : '') + (opts.shake === p.id ? ' shake' : '') + (up ? ' lift' : '') + '" data-id="' + p.id + '" style="transform-origin:' + ((pl[0] + Core.orient(p.type, pl[2]).w / 2) * U) + 'px ' + ((pl[1] + Core.orient(p.type, pl[2]).h / 2) * U) + 'px">' +
        pieceUse(p.type, pl[0], pl[1], pl[2]) + '</g>';
    });
    return '<g transform="translate(5 8)">' + sh + '</g>' + s;
  }

  function lightColor(level, deco, led) {
    var key = led.piece ? led.piece + ':' + led.i : 'w' + led.wall;
    var id = (deco && deco.lights && (deco.lights[key] || deco.lights['*'])) || (led.kind === 'fria' ? 'fria' : 'calida');
    return byId(LIGHTS, id);
  }
  function ledPoint(led) {
    if (led.cell) return { x: led.cell[0] * U + 50, y: led.cell[1] * U + 50 };
    return lightPos({ x: led.contact[0], y: led.contact[1], dir: led.dir });
  }

  /* Capa de señales sobre los muebles: lucecitas, fichas, marcas de respaldo y frente,
   * insignias de estado, selección. `v` = resultado de Core.validate. */
  function overLayer(level, state, v, opts) {
    opts = opts || {};
    var s = '', deco = opts.deco;
    // marcas de respaldo y de frente, solo si ese mueble tiene esa instrucción
    if (!opts.plain) v.rules.forEach(function (r) {
      var pl = state.place[r.piece];
      if (!pl || r.piece === opts.hide || (r.key !== 'respaldo' && r.key !== 'frente')) return;
      s += ruleMarks(Core.pieceInfo(level, r.piece).type, pl[0], pl[1], pl[2], r.key, r.ok ? GREEN : ORANGE);
    });
    // lucecitas
    v.leds.forEach(function (led, li) {
      if ((!led.cell && !led.contact) || (led.piece && led.piece === opts.hide)) return;
      var p = ledPoint(led), lc = lightColor(level, deco, led), lit = led.lit && opts.lit !== false;
      var kc = (CABLE[led.kind] || CABLE.calida)[0];
      if (led.cell) {
        // ficha: del domo al borde del mueble
        var ex = p.x + DX[led.dir] * 46, ey = p.y + DY[led.dir] * 46;
        s += Pa('M' + p.x + ' ' + p.y + 'L' + ex + ' ' + ey, 'none', 'stroke="' + INK + '" stroke-width="8" stroke-linecap="round"') +
          Pa('M' + p.x + ' ' + p.y + 'L' + ex + ' ' + ey, 'none', 'stroke="' + kc + '" stroke-width="3.5" stroke-linecap="round"');
        s += '<g transform="translate(' + ex + ' ' + ey + ') rotate(' + (DX[led.dir] ? 90 : 0) + ')">' + R(-13, -8, 26, 16, 5, '#FBF7EE', 'stroke="' + INK + '" stroke-width="3"') + Ci(-5, 0, 2.6, INK) + Ci(5, 0, 2.6, INK) + '</g>';
        if (led.lit) {
          var qx = led.contact[0] * U + 50, qy = led.contact[1] * U + 50;
          s += Pa('M' + ex + ' ' + ey + 'L' + qx + ' ' + qy, 'none', 'stroke="' + INK + '" stroke-width="10" stroke-linecap="round"') + Pa('M' + ex + ' ' + ey + 'L' + qx + ' ' + qy, 'none', 'stroke="' + kc + '" stroke-width="5" stroke-linecap="round"');
        } else if (!opts.plain && led.contact && (led.why === 'sinCable' || led.why === 'otroCable')) {
          s += '<circle class="socket" cx="' + (led.contact[0] * U + 50) + '" cy="' + (led.contact[1] * U + 50) + '" r="17" fill="none" stroke="' + kc + '" stroke-width="5" stroke-dasharray="7 7"/>';
        } else if (!opts.plain && (led.why === 'fichaPared' || led.why === 'fichaTapada')) {
          s += '<g transform="translate(' + (ex + DX[led.dir] * 4) + ' ' + (ey + DY[led.dir] * 4) + ')">' + Ci(0, 0, 13, ORANGE, 'stroke="#FBF7EE" stroke-width="3"') + Pa('M-5 -5L5 5M5 -5L-5 5', 'none', 'stroke="#FBF7EE" stroke-width="3.5" stroke-linecap="round"') + '</g>';
        }
      } else if (!led.lit && !opts.plain) {
        s += '<circle class="socket" cx="' + (led.contact[0] * U + 50) + '" cy="' + (led.contact[1] * U + 50) + '" r="17" fill="none" stroke="' + kc + '" stroke-width="5" stroke-dasharray="7 7"/>';
      }
      var sel = opts.selLed === li ? '<circle cx="' + p.x + '" cy="' + p.y + '" r="30" fill="none" stroke="#FBF7EE" stroke-width="5" stroke-dasharray="9 7"/>' : '';
      s += '<g class="led' + (lit ? ' lit' : '') + '" data-led="' + li + '">' + sel +
        (lit ? Ci(p.x, p.y, 30, lc.c, 'opacity=".45"') : '') +
        Ci(p.x, p.y, 19, lit ? lc.c : '#E9E1D0', 'stroke="' + INK + '" stroke-width="4"') +
        (lit ? Ci(p.x - 5, p.y - 6, 5, '#FFFFFF', 'opacity=".9"') : '') +
        iconG(led.kind === 'fria' ? 'fria' : 'calida', p.x, p.y, 22, lit ? 'rgba(58,46,39,.55)' : kc) + '</g>';
    });
    // insignias: tilde verde / reloj naranja en la esquina del mueble
    if (!opts.plain) {
      var byPiece = {};
      v.rules.forEach(function (r) { if (!state.place[r.piece] || r.piece === opts.hide) return; byPiece[r.piece] = byPiece[r.piece] === false ? false : r.ok; });
      Object.keys(byPiece).forEach(function (id) {
        var pl = state.place[id], info = Core.pieceInfo(level, id), o = Core.orient(info.type, pl[2]);
        // esquina superior derecha de la celda más alta y más a la derecha
        var best = o.cells[0];
        o.cells.forEach(function (c) { if (c[1] < best[1] || (c[1] === best[1] && c[0] > best[0])) best = c; });
        var bx = (pl[0] + best[0]) * U + 80, by = (pl[1] + best[1]) * U + 20, ok = byPiece[id];
        s += '<g class="badge' + (opts.pulse && opts.pulse.indexOf(id) >= 0 ? ' pulse' : '') + '" transform="translate(' + bx + ' ' + by + ')">' + Ci(0, 0, 16, ok ? GREEN : ORANGE, 'stroke="#FBF7EE" stroke-width="3.5"') +
          iconG(ok ? 'ok' : 'espera', 0, 0, 20, '#FBF7EE') + '</g>';
      });
    }
    // latido de los muebles nombrados por una ficha del pedido
    if (opts.pulse) opts.pulse.forEach(function (id) {
      var pl = state.place[id];
      if (!pl) return;
      s += '<g class="pulse-ring">' + pieceOutline(Core.pieceInfo(level, id).type, pl[0], pl[1], pl[2], 'fill="none" stroke="#FBF7EE" stroke-width="13" stroke-linejoin="round"', 1) +
        pieceOutline(Core.pieceInfo(level, id).type, pl[0], pl[1], pl[2], 'fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-linejoin="round"', 1) + '</g>';
    });
    if (opts.selected && state.place[opts.selected]) {
      var sp = state.place[opts.selected], st = Core.pieceInfo(level, opts.selected).type;
      // un solo contorno alrededor de todo el mueble (no celda por celda)
      s += '<g class="sel-ring">' + pieceOutline(st, sp[0], sp[1], sp[2], 'fill="none" stroke="#FBF7EE" stroke-width="15" stroke-linejoin="round"', 1) +
        pieceOutline(st, sp[0], sp[1], sp[2], 'fill="none" stroke="' + INK + '" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="15 11" class="sel-dash"', 1) + '</g>';
    }
    return s;
  }

  /* Fantasma de un mueble: lleno + tilde si entra, punteado + cruz si no. */
  function ghost(type, x, y, rot, ok, label) {
    var o = Core.orient(type, rot), cx = (x + o.w / 2) * U, cy = (y + o.h / 2) * U;
    var c0 = o.cells[0], mx = (x + c0[0]) * U + 50, my = (y + c0[1]) * U + 50;
    var s = ok ? pieceOutline(type, x, y, rot, 'fill="#3E8E5A" fill-opacity=".38" stroke="#2E6E45" stroke-width="5" stroke-linejoin="round"', 4)
      : pieceOutline(type, x, y, rot, 'fill="#C9453A" fill-opacity=".10" stroke="#C9453A" stroke-width="5" stroke-dasharray="12 9" stroke-linejoin="round"', 4);
    s += '<g transform="translate(' + mx + ' ' + my + ')">' + Ci(0, 0, 20, ok ? '#2E6E45' : '#C9453A', 'stroke="#FBF7EE" stroke-width="3.5"') + iconG(ok ? 'ok' : 'cerrar', 0, 0, 22, '#FBF7EE') + '</g>';
    if (label) s += '<text x="' + cx + '" y="' + (cy + 6) + '" text-anchor="middle" class="ghost-label">' + label + '</text>';
    return s;
  }

  /* Guirnalda de bienvenida: lucecitas sobre el borde de la pared del fondo. La llevan los kits
   * sin cable (para que también tengan su momento de luz) y cualquier cuartito que llegue a la noche
   * sin ninguna luz conectada. */
  function garlandPoints(level) {
    var C = Core.compile(level), pts = [], x, y;
    for (y = 0; y < C.h; y++) for (x = 0; x < C.w; x++) {
      if (!C.isFloor(x, y) || !C.isWall(x, y, 'N')) continue;
      pts.push({ x: x * U + 25, y: y * U - FH - T / 2 }, { x: x * U + 75, y: y * U - FH - T / 2 });
    }
    return pts;
  }
  function garlandDay(level) {
    var s = '';
    garlandPoints(level).forEach(function (p) { s += Ci(p.x, p.y, 6.5, '#F4EBD8', 'stroke="' + INK + '" stroke-width="2.5"'); });
    return s;
  }
  /* Puntos de luz de la noche, en el orden en que prenden. */
  function nightPoints(level, state, v, deco) {
    var order = litOrder(level, state, v), pts = [];
    order.forEach(function (li, i) {
      var led = v.leds[li], p = ledPoint(led), lc = lightColor(level, deco, led);
      pts.push({ x: p.x, y: p.y, c: lc.multi ? lc.multi[i % lc.multi.length] : lc.c, gid: lc.multi ? LIGHTS[[0, 3, 4, 5][i % 4]].id : lc.id, tw: !!lc.multi, hole: 215, glow: 170, bulb: 15 });
    });
    if (!pts.length && (!(level.batteries || []).length || level.free)) {
      var lc = byId(LIGHTS, (deco && deco.lights && deco.lights['*']) || 'calida');
      garlandPoints(level).forEach(function (p, i) {
        pts.push({ x: p.x, y: p.y, c: lc.multi ? lc.multi[i % lc.multi.length] : lc.c, gid: lc.multi ? LIGHTS[[0, 3, 4, 5][i % 4]].id : lc.id, tw: true, hole: 420, glow: 120, bulb: 8, garland: true });
      });
    }
    return pts;
  }

  /* Capa de noche: oscuridad con agujeros de luz + halos de color + luz en las ventanas.
   * uid = sufijo único para la máscara; count = cuántas luces prendidas mostrar (en orden). */
  function nightLayer(level, state, v, deco, uid, pts, count) {
    var f = frame(level), s = '', holes = '', glows = '', i;
    var big = { x: f.x - 400, y: f.y - 400, w: f.w + 800, h: f.h + 800 };
    pts = pts || nightPoints(level, state, v, deco);
    if (count === undefined) count = pts.length;
    for (i = 0; i < pts.length && i < count; i++) {
      var p = pts[i];
      holes += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + p.hole + '" fill="url(#g-hole)"' + (p.garland ? ' opacity=".5"' : '') + '/>';
      glows += '<circle class="glow' + (p.tw ? ' twinkle' : '') + '" style="animation-delay:' + (i * 0.37).toFixed(2) + 's" cx="' + p.x + '" cy="' + p.y + '" r="' + p.glow + '" fill="url(#g-' + p.gid + ')"/>' +
        Ci(p.x, p.y, p.bulb, p.c, 'stroke="#FFFFFF" stroke-width="' + (p.garland ? 2 : 3) + '" class="bulb"') + (p.garland ? '' : Ci(p.x - 4, p.y - 5, 4.5, '#FFFFFF'));
    }
    // luz ambiente: con algo prendido, todo el cuartito se adivina en la penumbra (más todavía si
    // la única luz es la guirnalda, que si no deja a oscuras los kits sin cable)
    if (count > 0 && pts.length) {
      var C = Core.compile(level), onlyGarland = !!pts[0].garland;
      var amb = onlyGarland ? Math.min(1, count / pts.length) * 0.62 : Math.min(1, count / Math.max(2, pts.length)) * 0.26;
      holes += '<ellipse cx="' + (C.w * U / 2) + '" cy="' + (C.h * U / 2 - 10) + '" rx="' + (C.w * U * 0.86) + '" ry="' + (C.h * U * 0.86) + '" fill="url(#g-amb)" opacity="' + amb.toFixed(2) + '"/>';
      if (onlyGarland) glows += '<ellipse class="glow amb" cx="' + (C.w * U / 2) + '" cy="' + (C.h * U / 2 - 30) + '" rx="' + (C.w * U * 0.7) + '" ry="' + (C.h * U * 0.7) + '" fill="url(#g-' + pts[0].gid + ')" opacity="' + (0.42 * Math.min(1, count / pts.length)).toFixed(2) + '"/>';
    }
    s += '<mask id="nm' + uid + '" maskUnits="userSpaceOnUse" x="' + big.x + '" y="' + big.y + '" width="' + big.w + '" height="' + big.h + '"><rect x="' + big.x + '" y="' + big.y + '" width="' + big.w + '" height="' + big.h + '" fill="#fff"/>' + holes + '</mask>';
    s += '<rect class="dark" x="' + big.x + '" y="' + big.y + '" width="' + big.w + '" height="' + big.h + '" fill="#1B2438" fill-opacity=".84" mask="url(#nm' + uid + ')"/>';
    // con alguna luz prendida, las ventanas dejan salir un poco de luz hacia la mesa
    if (count > 0 && pts.length) {
      var first = pts[0];
      (level.windows || []).forEach(function (w) {
        var m = edgeMid(w);
        if (w.dir === 'N') s += R(m.x - 28, m.y - FH + 13, 56, 28, 2, first.c, 'opacity=".9" class="winlit"');
        else {
          var a = w.dir === 'E' ? 0 : w.dir === 'S' ? 90 : 180;
          s += '<g transform="translate(' + (m.x + DX[w.dir] * (T / 2 + 1)) + ' ' + (m.y + DY[w.dir] * (T / 2 + 1)) + ') rotate(' + a + ')">' + R(-T / 2, -34, T, 68, 3, first.c, 'opacity=".9" class="winlit"') + Pa('M' + (T / 2) + ' -34l70 -26v120l-70 -26z', first.c, 'opacity=".3"') + '</g>';
        }
      });
    }
    s += '<g class="glows">' + glows + '</g>';
    return s;
  }
  /* Orden en que prenden las luces: siguiendo el cable, desde la pila. */
  function litOrder(level, state, v) {
    var C = Core.compile(level), pos = {}, out = [];
    (state.cables || []).forEach(function (path, k) { path.forEach(function (c, i) { pos[c[1] * C.w + c[0]] = k * 1000 + i; }); });
    v.leds.forEach(function (led, i) { if (led.lit) out.push({ i: i, t: pos[led.contact[1] * C.w + led.contact[0]] || 0 }); });
    out.sort(function (a, b) { return a.t - b.t || a.i - b.i; });
    return out.map(function (o) { return o.i; });
  }

  /* Adornos de regalo (sellos de capítulo): se apoyan sobre la mesa, al lado del cuartito. */
  var EXTRAS = {
    gatito: { name: 'Gatito dormido', art: '<ellipse cx="0" cy="6" rx="30" ry="20" fill="#3A2E27"/><ellipse cx="0" cy="6" rx="26.5" ry="16.5" fill="#B9B3A8"/><circle cx="-20" cy="-4" r="13" fill="#B9B3A8" stroke="#3A2E27" stroke-width="3"/><path d="M-30 -10l-2-12 10 6M-12 -12l4-11 5 11" fill="#B9B3A8" stroke="#3A2E27" stroke-width="3" stroke-linejoin="round"/><path d="M-26 -3q3 3 6 0M-18 -3q3 3 6 0" fill="none" stroke="#3A2E27" stroke-width="2.2" stroke-linecap="round"/><path d="M24 10q14 2 8 16" fill="none" stroke="#3A2E27" stroke-width="9" stroke-linecap="round"/><path d="M24 10q14 2 8 16" fill="none" stroke="#B9B3A8" stroke-width="4.5" stroke-linecap="round"/>' },
    mate: { name: 'Mate', art: '<circle r="22" fill="#3A2E27"/><circle r="18.5" fill="#8A5A3B"/><circle r="12" fill="#6E9A52"/><path d="M4 -4L30 -30" stroke="#3A2E27" stroke-width="8" stroke-linecap="round"/><path d="M4 -4L30 -30" stroke="#C9C2B4" stroke-width="4" stroke-linecap="round"/>' },
    maceta: { name: 'Maceta colgante', art: '<circle r="22" fill="#3A2E27"/><circle r="18.5" fill="#C9694A"/><g fill="#5E9A62" stroke="#3A2E27" stroke-width="2.5"><path d="M0 0C-18 -6 -30 -22 -26 -34c14 4 24 16 26 34z"/><path d="M0 0C18 -6 30 -22 26 -34c-14 4-24 16-26 34z"/><path d="M0 0C-8 18 -4 32 6 38c8-10 6-26-6-38z"/></g>' },
    libros: { name: 'Pila de libros', art: '<g stroke="#3A2E27" stroke-width="3" stroke-linejoin="round"><rect x="-26" y="-20" width="50" height="38" rx="4" fill="#4F6C8F" transform="rotate(-8)"/><rect x="-22" y="-18" width="46" height="34" rx="4" fill="#C9694A" transform="rotate(10)"/><rect x="-18" y="-14" width="40" height="28" rx="4" fill="#E0A93B" transform="rotate(-3)"/></g>' },
    pecera: { name: 'Pecera redonda', art: '<circle r="26" fill="#3A2E27"/><circle r="22.5" fill="#9CD3E6"/><path d="M-10 2c6-8 16-8 22 0c-6 8-16 8-22 0zM12 2l8-6v12z" fill="#F08A3C" stroke="#3A2E27" stroke-width="2" stroke-linejoin="round"/><circle cx="-8" cy="-10" r="3" fill="#EAF8FB"/>' }
  };
  function extraLayer(level, deco) {
    var e = deco && deco.extra && EXTRAS[deco.extra];
    if (!e) return '';
    var C = Core.compile(level);
    return '<g transform="translate(' + (C.w * U - 34) + ' ' + (C.h * U + 26) + ') scale(.82)">' + e.art + '</g>';
  }

  /* Tablero completo y estático (miniaturas de la estantería, tapa de la caja). */
  var uidSeq = 0;
  function boardSvg(level, state, opts) {
    opts = opts || {};
    var f = frame(level), v = Core.validate(level, state), uid = 't' + (++uidSeq);
    var ts = telaStyle(opts.deco);
    var s = '<svg class="board-svg ' + (opts.cls || '') + '"' + (ts ? ' style="' + ts + '"' : '') + ' viewBox="' + f.x + ' ' + f.y + ' ' + f.w + ' ' + f.h + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    s += roomLayer(level, opts.deco) + extraLayer(level, opts.deco) + cablesLayer(level, state, { plain: true }) + piecesLayer(level, state) +
      overLayer(level, state, v, { plain: true, deco: opts.deco, lit: !!opts.night || !!opts.lit });
    if (opts.night) s += nightLayer(level, state, v, opts.deco, uid);
    return s + '</svg>';
  }

  window.CDLArt = {
    U: U, T: T, FH: FH, INK: INK, WALLS: WALLS, FLOORS: FLOORS, LIGHTS: LIGHTS, EXTRAS: EXTRAS, CABLE: CABLE,
    TELAS: TELAS, telaStyle: telaStyle, pieceOutline: pieceOutline, ruleMarks: ruleMarks,
    byId: byId, defs: defs, icon: icon, iconG: iconG, pieceIcon: pieceIcon, pieceUse: pieceUse, pieceSil: pieceSil,
    frame: frame, roomLayer: roomLayer, extraLayer: extraLayer, cablesLayer: cablesLayer, piecesLayer: piecesLayer,
    overLayer: overLayer, nightLayer: nightLayer, nightPoints: nightPoints, litOrder: litOrder, ghost: ghost, boardSvg: boardSvg,
    batteryPos: batteryPos, lightPos: lightPos, ledPoint: ledPoint, lightColor: lightColor
  };
})();

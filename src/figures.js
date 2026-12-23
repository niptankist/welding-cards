(function () {
  'use strict';

  var INK = '#1b2a33', STEEL = '#0d6685', WELD = '#d9e8f0', ACC = '#c0392b';
  var uid = 0;

  function r1(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function hatchDef(id) {
    return '<defs><pattern id="' + id + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#f5f7f8"/><line x1="0" y1="0" x2="0" y2="7" stroke="#8a959c" stroke-width="1.1"/></pattern></defs>';
  }
  function hatch(id) { return 'url(#' + id + ')'; }

  function seg(x1, y1, x2, y2, o) {
    o = o || {};
    return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w || 1.5) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function rect(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w || 1.6) + '"' + (o.rx ? ' rx="' + o.rx + '"' : '') + '/>';
  }
  function poly(pts, o) {
    o = o || {};
    return '<polygon points="' + pts.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w || 1.6) + '" stroke-linejoin="round"/>';
  }
  function path(d, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w || 1.6) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function circ(cx, cy, r, o) {
    o = o || {};
    return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w || 1.5) + '"/>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-family="Arial, Helvetica, sans-serif" font-size="' + (o.size || 13) + '"' + (o.bold ? ' font-weight="700"' : '') + (o.italic ? ' font-style="italic"' : '') + ' fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || 'middle') + '">' + esc(s) + '</text>';
  }
  function arrow(x1, y1, x2, y2, o) {
    o = o || {};
    var ang = Math.atan2(y2 - y1, x2 - x1), L = o.head || 9;
    var s = seg(x1, y1, x2 - Math.cos(ang) * (L - 2), y2 - Math.sin(ang) * (L - 2), { w: o.w || 1.4, stroke: o.stroke || INK, dash: o.dash });
    var a1 = ang + Math.PI - 0.36, a2 = ang + Math.PI + 0.36;
    return s + poly([[x2, y2], [x2 + L * Math.cos(a1), y2 + L * Math.sin(a1)], [x2 + L * Math.cos(a2), y2 + L * Math.sin(a2)]], { fill: o.stroke || INK, stroke: o.stroke || INK, w: 0.5 });
  }
  function dimH(x1, x2, y, label, o) {
    o = o || {};
    var mid = (x1 + x2) / 2, out = '';
    out += seg(x1, y - 5, x1, y + 5, { w: 1 });
    out += seg(x2, y - 5, x2, y + 5, { w: 1 });
    out += arrow(mid, y, x1, y, { w: 1.2 });
    out += arrow(mid, y, x2, y, { w: 1.2 });
    if (label) out += txt(mid, y - 8, label, { size: o.size || 14, italic: true });
    return out;
  }
  function dimV(x, y1, y2, label, o) {
    o = o || {};
    var mid = (y1 + y2) / 2, out = '';
    out += seg(x - 5, y1, x + 5, y1, { w: 1 });
    out += seg(x - 5, y2, x + 5, y2, { w: 1 });
    out += arrow(x, mid, x, y1, { w: 1.2 });
    out += arrow(x, mid, x, y2, { w: 1.2 });
    if (label) out += txt(x + (o.side === 'left' ? -8 : 8), mid + 5, label, { size: o.size || 14, italic: true, anchor: o.side === 'left' ? 'end' : 'start' });
    return out;
  }
  function wrap(w, h, body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>';
  }

  function angleMark(px, py, r, a1, a2, label) {
    var x1 = px + r * Math.cos(a1), y1 = py + r * Math.sin(a1);
    var x2 = px + r * Math.cos(a2), y2 = py + r * Math.sin(a2);
    var am = (a1 + a2) / 2;
    var out = path('M ' + r1(x1) + ' ' + r1(y1) + ' A ' + r + ' ' + r + ' 0 0 1 ' + r1(x2) + ' ' + r1(y2), { w: 1.2, stroke: STEEL });
    out += txt(px + (r + 12) * Math.cos(am), py + (r + 12) * Math.sin(am) + 4, label, { size: 13, italic: true, fill: STEEL });
    return out;
  }

  /* ---------- сечение стыкового соединения ---------- */

  function buttPanel(d, m, hid, pipe) {
    var out = '', top = 116, thick = 62, bot = top + thick, cx = 360, left = 70, right = 650;
    var bevel = m.bevel || 'v60';
    var b = isFinite(+m.b) ? +m.b : 0, c = isFinite(+m.c) ? +m.c : 0;
    var gv = Math.max(2, Math.min(7, b * 2 || 2));
    var hw = bevel === 'none' ? 0 : Math.min(46, Math.max(26, thick * 0.55));
    var cv = bevel === 'none' ? 0 : Math.max(4, Math.min(10, (c || 2) * 2.2));
    var xl = cx - gv / 2, xr = cx + gv / 2, leftPts, rightPts, weldPts, rootY = bot - cv;
    if (bevel === 'none') {
      leftPts = [[left, top], [xl, top], [xl, bot], [left, bot]];
      rightPts = [[xr, top], [right, top], [right, bot], [xr, bot]];
      weldPts = [[xl, top], [xr, top], [xr, bot], [xl, bot]];
    } else if (bevel === 'x60') {
      var midy = top + thick / 2, rf = 5;
      leftPts = [[left, top], [cx - hw, top], [xl, midy - rf], [xl, midy + rf], [cx - hw, bot], [left, bot]];
      rightPts = [[cx + hw, top], [right, top], [right, bot], [cx + hw, bot], [xr, midy + rf], [xr, midy - rf]];
      weldPts = [[cx - hw, top], [cx + hw, top], [xr, midy - rf], [xr, midy + rf], [cx + hw, bot], [cx - hw, bot], [xl, midy + rf], [xl, midy - rf]];
    } else {
      leftPts = [[left, top], [cx - hw, top], [xl, rootY], [xl, bot], [left, bot]];
      rightPts = [[cx + hw, top], [right, top], [right, bot], [xr, bot], [xr, rootY]];
      weldPts = [[cx - hw, top], [cx + hw, top], [xr, rootY], [xr, bot], [xl, bot], [xl, rootY]];
    }
    out += poly(leftPts, { fill: hatch(hid) });
    out += poly(rightPts, { fill: hatch(hid) });
    out += poly(weldPts, { fill: WELD, stroke: STEEL });
    if (bevel !== 'none') {
      var cw = hw + gv / 2 + 5;
      out += path('M ' + r1(cx - cw) + ' ' + top + ' Q ' + cx + ' ' + (top - 11) + ' ' + r1(cx + cw) + ' ' + top, { stroke: STEEL, w: 1.8 });
      out += seg(xl, top - 2, xl, top - 30, { w: 0.8, dash: '3 3', stroke: '#6a7780' });
      out += seg(xr, top - 2, xr, top - 30, { w: 0.8, dash: '3 3', stroke: '#6a7780' });
      out += arrow(xl - 16, top - 26, xl, top - 26, { w: 1.2 });
      out += arrow(xr + 16, top - 26, xr, top - 26, { w: 1.2 });
      out += txt(xr + 24, top - 22, 'b', { italic: true, anchor: 'start', size: 14 });
    }
    out += dimV(left + 36, top, bot, 's', { side: 'left' });
    if (bevel === 'v60') {
      out += dimV(cx + hw + 28, rootY, bot, 'c', { side: 'right' });
      var a1 = Math.atan2(rootY - top, xl - (cx - hw));
      out += angleMark(cx - hw, top, 34, 0, a1, 'α');
    } else if (bevel === 'x60') {
      out += seg(cx + hw + 18, bot - 4, cx + hw + 18, bot + 18, { w: 1 });
      out += txt(cx + hw + 24, bot + 30, 'c', { italic: true, anchor: 'start', size: 14 });
      var a2 = Math.atan2(top + thick / 2 - 5 - top, xl - (cx - hw));
      out += angleMark(cx - hw, top, 34, 0, a2, 'α');
    } else {
      out += txt(cx, top - 26, 'без скоса кромок', { size: 12, fill: STEEL });
    }
    out += arrow(cx + hw + 104, top - 12, cx + hw + 12, top - 2, { w: 1, stroke: STEEL });
    out += txt(cx + hw + 110, top - 6, 'шов', { size: 12, anchor: 'start', fill: STEEL });
    if (pipe) {
      var py = 250, ph = 48;
      out += rect(140, py, 440, ph, { fill: '#f5f7f8' });
      out += '<ellipse cx="140" cy="' + (py + ph / 2) + '" rx="8" ry="' + (ph / 2) + '" fill="#f5f7f8" stroke="' + INK + '" stroke-width="1.6"/>';
      out += '<ellipse cx="360" cy="' + (py + ph / 2) + '" rx="7" ry="' + (ph / 2) + '" fill="none" stroke="' + STEEL + '" stroke-width="1.8"/>';
      out += '<ellipse cx="366" cy="' + (py + ph / 2) + '" rx="7" ry="' + (ph / 2) + '" fill="none" stroke="' + STEEL + '" stroke-width="1.2"/>';
      out += dimV(116, py, py + ph, 'D', { side: 'left' });
      out += txt(360, py - 10, 'стык труб', { size: 12, fill: STEEL });
    }
    return out;
  }

  /* ---------- тавровое соединение ---------- */

  function teePanel(d, m, hid) {
    var out = '', baseTop = 212, baseBot = 274, webL = 318, webR = 384, webTop = 72, k = 34;
    out += rect(96, baseTop, 528, baseBot - baseTop, { fill: hatch(hid) });
    out += rect(webL, webTop, webR - webL, baseTop - webTop, { fill: hatch(hid) });
    out += path('M ' + webL + ' ' + (baseTop - k) + ' Q ' + (webL - k * 0.5) + ' ' + (baseTop - k * 0.5) + ' ' + (webL - k) + ' ' + baseTop + ' L ' + webL + ' ' + baseTop + ' Z', { fill: WELD, stroke: STEEL });
    out += path('M ' + webR + ' ' + (baseTop - k) + ' Q ' + (webR + k * 0.5) + ' ' + (baseTop - k * 0.5) + ' ' + (webR + k) + ' ' + baseTop + ' L ' + webR + ' ' + baseTop + ' Z', { fill: WELD, stroke: STEEL });
    out += dimV(652, baseTop, baseBot, 's', { side: 'right' });
    out += dimH(webL, webR, webTop - 28, 's');
    out += txt(webL - k - 20, baseTop - k - 6, 'k', { italic: true, size: 14 });
    out += arrow(webL - k - 14, baseTop - k + 2, webL - k * 0.5, baseTop - k * 0.5, { w: 1, stroke: STEEL });
    out += txt(webR + k + 24, baseTop - k - 6, 'k', { italic: true, size: 14 });
    out += arrow(webR + k + 16, baseTop - k + 2, webR + k * 0.5, baseTop - k * 0.5, { w: 1, stroke: STEEL });
    out += txt(500, 150, 'шов', { size: 12, fill: STEEL });
    out += arrow(506, 156, webR + k * 0.5, baseTop - k * 0.5, { w: 1, stroke: STEEL });
    return out;
  }

  /* ---------- угловое соединение ---------- */

  function cornerPanel(d, m, hid) {
    var out = '', baseTop = 212, baseBot = 274, vertR = 162, vertTop = 70, k = 34;
    out += rect(96, baseTop, 528, baseBot - baseTop, { fill: hatch(hid) });
    out += rect(96, vertTop, vertR - 96, baseTop - vertTop, { fill: hatch(hid) });
    out += path('M ' + vertR + ' ' + (baseTop - k) + ' Q ' + (vertR + k * 0.5) + ' ' + (baseTop - k * 0.5) + ' ' + (vertR + k) + ' ' + baseTop + ' L ' + vertR + ' ' + baseTop + ' Z', { fill: WELD, stroke: STEEL });
    out += dimH(96, vertR, vertTop - 28, 's');
    out += dimV(652, baseTop, baseBot, 's', { side: 'right' });
    out += txt(vertR + k + 26, baseTop - k - 6, 'k', { italic: true, size: 14 });
    out += arrow(vertR + k + 18, baseTop - k + 2, vertR + k * 0.5, baseTop - k * 0.5, { w: 1, stroke: STEEL });
    out += txt(vertR + k + 70, baseTop - 14, 'шов', { size: 12, fill: STEEL });
    out += arrow(vertR + k + 64, baseTop - 16, vertR + k * 0.7, baseTop - k * 0.35, { w: 1, stroke: STEEL });
    return out;
  }

  /* ---------- нахлёсточное соединение ---------- */

  function lapPanel(d, m, hid) {
    var out = '', k = 32, t1 = 148, t2 = 206, t3 = 264, r1x = 452, l2x = 320;
    out += rect(100, t1, 352, t2 - t1, { fill: hatch(hid) });
    out += rect(l2x, t2, 300, t3 - t2, { fill: hatch(hid) });
    out += path('M ' + r1x + ' ' + (t2 - k) + ' Q ' + (r1x + k * 0.5) + ' ' + (t2 - k * 0.5) + ' ' + (r1x + k) + ' ' + t2 + ' L ' + r1x + ' ' + t2 + ' Z', { fill: WELD, stroke: STEEL });
    out += path('M ' + l2x + ' ' + (t2 + k) + ' Q ' + (l2x - k * 0.5) + ' ' + (t2 + k * 0.5) + ' ' + (l2x - k) + ' ' + t2 + ' L ' + l2x + ' ' + t2 + ' Z', { fill: WELD, stroke: STEEL });
    out += dimV(652, t1, t2, 's', { side: 'right' });
    out += dimV(80, t2, t3, 's', { side: 'left' });
    out += txt(r1x + k + 26, t2 - k - 4, 'k', { italic: true, size: 14 });
    out += arrow(r1x + k + 18, t2 - k + 2, r1x + k * 0.5, t2 - k * 0.5, { w: 1, stroke: STEEL });
    out += txt(l2x - k - 24, t2 + k - 2, 'k', { italic: true, size: 14 });
    out += arrow(l2x - k - 16, t2 + k - 6, l2x - k * 0.5, t2 + k * 0.5, { w: 1, stroke: STEEL });
    return out;
  }

  function jointSvg(d, m) {
    uid++;
    var hid = 'h' + uid, W = 720, H = 320, body = '';
    var j = d.joint || 'butt';
    if (j === 'tee') body = teePanel(d, m, hid);
    else if (j === 'corner') body = cornerPanel(d, m, hid);
    else if (j === 'lap') body = lapPanel(d, m, hid);
    else body = buttPanel(d, m, hid, d.construction === 'pipe');
    return { svg: wrap(W, H, hatchDef(hid) + body), w: W, h: H };
  }

  /* ---------- положение шва при сварке ---------- */

  function positionSvg(pos) {
    var W = 720, H = 192, out = '';
    var labels = { lower: 'Н — нижнее', horizontal: 'Г — горизонтальное', vertical: 'В — вертикальное', overhead: 'П — потолочное' };
    ['lower', 'horizontal', 'vertical', 'overhead'].forEach(function (k, i) {
      var x0 = 14 + i * 176, y0 = 12, w = 162, h = 136;
      var active = k === pos, cx = x0 + w / 2, cy = y0 + 62;
      out += rect(x0, y0, w, h, { rx: 8, fill: active ? '#eef5f8' : '#ffffff', stroke: active ? STEEL : '#c9d2d8', w: active ? 2.2 : 1.2 });
      if (k === 'lower') {
        out += rect(cx - 56, cy + 14, 112, 14, { fill: '#f5f7f8', w: 1.2 });
        out += poly([[cx - 7, cy + 14], [cx + 7, cy + 14], [cx + 4, cy + 5], [cx - 4, cy + 5]], { fill: WELD, stroke: STEEL, w: 1.2 });
        out += arrow(cx, cy - 26, cx, cy - 2, { stroke: STEEL, w: 1.6 });
      } else if (k === 'horizontal') {
        out += rect(cx + 8, cy - 46, 14, 108, { fill: '#f5f7f8', w: 1.2 });
        out += poly([[cx + 8, cy - 8], [cx + 8, cy + 8], [cx + 1, cy + 5], [cx + 1, cy - 5]], { fill: WELD, stroke: STEEL, w: 1.2 });
        out += arrow(cx - 34, cy, cx - 4, cy, { stroke: STEEL, w: 1.6 });
      } else if (k === 'vertical') {
        out += rect(cx - 8, cy - 50, 16, 112, { fill: '#f5f7f8', w: 1.2 });
        out += poly([[cx - 8, cy - 8], [cx + 8, cy - 8], [cx + 5, cy + 2], [cx - 5, cy + 2]], { fill: WELD, stroke: STEEL, w: 1.2 });
        out += arrow(cx, cy - 44, cx, cy - 12, { stroke: STEEL, w: 1.6 });
      } else {
        out += rect(cx - 56, cy - 6, 112, 14, { fill: '#f5f7f8', w: 1.2 });
        out += poly([[cx - 7, cy - 6], [cx + 7, cy - 6], [cx + 4, cy + 3], [cx - 4, cy + 3]], { fill: WELD, stroke: STEEL, w: 1.2 });
        out += arrow(cx, cy + 30, cx, cy + 6, { stroke: STEEL, w: 1.6 });
      }
      out += txt(cx, y0 + h + 24, labels[k], { size: 13, bold: active, fill: active ? STEEL : INK });
    });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  /* ---------- схемы контроля ---------- */

  function lens(cx, cy) {
    return poly([[cx - 13, cy - 7], [cx + 13, cy - 7], [cx, cy + 11]], { fill: '#ffffff', stroke: INK, w: 1.4 });
  }

  function vikSvg(hatchId) {
    var W = 720, H = 268, out = '';
    out += rect(30, 74, 320, 118, { fill: '#f5f7f8' });
    out += rect(30, 114, 320, 38, { fill: WELD, stroke: STEEL });
    out += seg(30, 133, 350, 133, { dash: '6 4', w: 1, stroke: STEEL });
    out += txt(310, 104, 'шов', { size: 12, fill: STEEL });
    out += arrow(96, 92, 96, 112, { w: 1.2, stroke: STEEL });
    out += arrow(96, 176, 96, 154, { w: 1.2, stroke: STEEL });
    out += txt(176, 224, 'зона осмотра: шов и прилегающие зоны', { size: 12 });
    out += txt(190, 36, 'Внешний осмотр и измерения', { size: 13, bold: true });
    var cxx = 548, surf = 216;
    out += seg(404, surf, 700, surf, { w: 2 });
    for (var x = 410; x < 700; x += 12) out += seg(x, surf, x - 8, surf + 11, { w: 1 });
    var r = 86, dx = r * Math.cos(Math.PI / 6), dy = r * Math.sin(Math.PI / 6);
    out += path('M ' + r1(cxx - dx) + ' ' + r1(surf - dy) + ' A ' + r + ' ' + r + ' 0 0 1 ' + r1(cxx + dx) + ' ' + r1(surf - dy), { w: 1.8, stroke: STEEL });
    out += seg(cxx, surf, cxx - dx, surf - dy, { w: 1.2, stroke: STEEL });
    out += seg(cxx, surf, cxx + dx, surf - dy, { w: 1.2, stroke: STEEL });
    out += txt(cxx, 92, 'Угол обзора', { size: 13, bold: true });
    out += txt(cxx - dx - 12, surf - dy + 18, '30°', { size: 13 });
    out += txt(cxx + dx + 12, surf - dy + 18, '30°', { size: 13 });
    out += lens(444, 124) + lens(652, 124);
    out += txt(cxx, 252, 'схема наблюдения (лупа, угол наблюдения)', { size: 12, fill: STEEL });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  function ukSvg(hatchId) {
    var W = 720, H = 262, out = '';
    out += txt(360, 26, 'зона сканирования (вдоль шва)', { size: 12, fill: STEEL });
    out += rect(30, 38, 660, 72, { fill: '#f5f7f8' });
    out += rect(30, 60, 660, 28, { fill: WELD, stroke: STEEL });
    var pts = [], up = true;
    for (var x = 56; x <= 652; x += 22) { pts.push(r1(x) + ' ' + (up ? 62 : 86)); up = !up; }
    out += path('M ' + pts.join(' L '), { w: 1.8, stroke: STEEL });
    out += arrow(660, 74, 678, 74, { stroke: STEEL, w: 1.6 });
    out += txt(84, 50, 'шов', { size: 12, fill: STEEL, anchor: 'start' });
    out += rect(70, 186, 370, 56, { fill: hatch(hatchId) });
    out += rect(244, 186, 20, 56, { fill: WELD, stroke: STEEL });
    out += rect(128, 154, 76, 32, { rx: 3, fill: '#dfeaf0', stroke: STEEL });
    out += txt(166, 146, 'преобразователь', { size: 12 });
    out += arrow(194, 186, 250, 232, { stroke: STEEL, w: 1.6 });
    out += txt(160, 222, 'УЗ-луч', { size: 12, anchor: 'end', fill: STEEL });
    out += txt(330, 236, 'шов', { size: 12, anchor: 'start', fill: STEEL });
    out += arrow(322, 230, 270, 220, { w: 1, stroke: STEEL });
    out += txt(360, 158, 'поперечное сечение', { size: 12, fill: '#5a6670' });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  function rkSvg(hatchId) {
    var W = 720, H = 262, out = '';
    out += rect(90, 150, 540, 60, { fill: hatch(hatchId) });
    out += rect(346, 150, 28, 60, { fill: WELD, stroke: STEEL });
    out += circ(360, 58, 20, { fill: '#fdf3d7', stroke: INK });
    out += txt(360, 24, 'источник ионизирующего излучения', { size: 13, bold: true });
    out += seg(360, 78, 296, 150, { dash: '4 3', stroke: STEEL, w: 1.3 });
    out += seg(360, 78, 424, 150, { dash: '4 3', stroke: STEEL, w: 1.3 });
    out += arrow(360, 80, 360, 146, { stroke: STEEL, w: 1.5 });
    out += rect(300, 210, 120, 16, { fill: '#dfeaf0', stroke: STEEL });
    out += txt(360, 246, 'кассета с плёнкой (детектор)', { size: 12, fill: STEEL });
    out += txt(470, 132, 'контролируемый шов', { size: 12, anchor: 'start', fill: STEEL });
    out += arrow(464, 136, 380, 158, { w: 1, stroke: STEEL });
    out += txt(120, 142, 'направление просвечивания', { size: 12, anchor: 'start', fill: '#5a6670' });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  function mkSvg(hatchId) {
    var W = 720, H = 268, out = '';
    out += rect(90, 184, 540, 56, { fill: hatch(hatchId) });
    out += rect(352, 184, 16, 56, { fill: WELD, stroke: STEEL });
    out += rect(272, 40, 176, 30, { fill: '#dfeaf0', stroke: STEEL });
    out += rect(272, 70, 30, 106, { fill: '#dfeaf0', stroke: STEEL });
    out += rect(418, 70, 30, 106, { fill: '#dfeaf0', stroke: STEEL });
    out += path('M 302 178 C 302 226, 418 226, 418 178', { dash: '5 4', stroke: STEEL, w: 1.4 });
    out += path('M 302 154 C 332 200, 388 200, 418 154', { dash: '5 4', stroke: STEEL, w: 1.4 });
    for (var i = 0; i < 9; i++) out += circ(350 + (i % 5) * 5 + (i > 4 ? 2 : 0), 180 + Math.floor(i / 5) * 3, 1.8, { fill: INK, stroke: INK, w: 0.3 });
    out += txt(360, 26, 'электромагнит', { size: 13, bold: true });
    out += txt(360, 258, 'магнитный поток в изделии', { size: 12, fill: STEEL });
    out += txt(480, 150, 'индикаторная взвесь', { size: 12, anchor: 'start' });
    out += arrow(474, 152, 372, 178, { w: 1, stroke: STEEL });
    out += txt(120, 172, 'полюса', { size: 12, anchor: 'start', fill: '#5a6670' });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  function pkSvg(hatchId) {
    var W = 720, H = 268, out = '';
    out += rect(90, 184, 540, 56, { fill: hatch(hatchId) });
    out += rect(352, 184, 16, 56, { fill: WELD, stroke: STEEL });
    out += rect(338, 164, 44, 20, { fill: '#ffffff', stroke: INK, w: 1.3 });
    out += circ(354, 172, 2.2, { fill: ACC, stroke: ACC, w: 0.3 });
    out += circ(362, 176, 2.2, { fill: ACC, stroke: ACC, w: 0.3 });
    out += circ(368, 170, 2.0, { fill: ACC, stroke: ACC, w: 0.3 });
    out += circ(340, 148, 3.2, { fill: ACC, stroke: ACC, w: 0.3 });
    out += circ(360, 140, 3.2, { fill: ACC, stroke: ACC, w: 0.3 });
    out += circ(380, 148, 3.2, { fill: ACC, stroke: ACC, w: 0.3 });
    out += txt(470, 130, 'пенетрант', { size: 12, anchor: 'start' });
    out += arrow(464, 134, 384, 148, { w: 1, stroke: STEEL });
    out += txt(470, 172, 'проявитель', { size: 12, anchor: 'start' });
    out += arrow(464, 174, 384, 174, { w: 1, stroke: STEEL });
    out += txt(470, 208, 'индикаторные следы', { size: 12, anchor: 'start', fill: ACC });
    out += arrow(464, 210, 372, 186, { w: 1, stroke: STEEL });
    out += txt(360, 40, '1 — пенетрант · 2 — удаление излишков · 3 — проявитель · 4 — осмотр', { size: 12.5, bold: true });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  function pvSvg(hatchId) {
    var W = 720, H = 268, out = '';
    out += rect(100, 112, 520, 70, { rx: 30, fill: '#e6f0f5', stroke: INK });
    out += rect(84, 100, 16, 94, { fill: hatch(hatchId) });
    out += rect(620, 100, 16, 94, { fill: hatch(hatchId) });
    out += seg(360, 112, 360, 80, { w: 2 });
    out += circ(360, 62, 20, { fill: '#ffffff', stroke: INK });
    out += arrow(360, 62, 373, 48, { stroke: ACC, w: 2 });
    out += rect(556, 38, 84, 44, { fill: '#dfeaf0', stroke: STEEL });
    out += seg(598, 82, 598, 112, { w: 2 });
    out += arrow(330, 147, 190, 147, { stroke: STEEL, w: 1.8 });
    out += arrow(390, 147, 530, 147, { stroke: STEEL, w: 1.8 });
    out += txt(360, 172, 'испытательное давление', { size: 12, fill: STEEL });
    out += txt(598, 28, 'насос (пресс)', { size: 12 });
    out += txt(300, 46, 'манометр', { size: 12, anchor: 'end' });
    out += arrow(306, 50, 340, 60, { w: 1, stroke: STEEL });
    out += txt(150, 226, 'заглушка', { size: 12, anchor: 'start' });
    out += arrow(150, 214, 96, 196, { w: 1, stroke: STEEL });
    out += txt(430, 238, 'трубопровод', { size: 12, anchor: 'start', fill: '#5a6670' });
    return { svg: wrap(W, H, out), w: W, h: H };
  }

  function controlSvg(kind, d, m) {
    uid++;
    var hid = 'h' + uid, res;
    if (kind === 'vik') res = vikSvg(hid);
    else if (kind === 'uk') res = ukSvg(hid);
    else if (kind === 'rk') res = rkSvg(hid);
    else if (kind === 'mk') res = mkSvg(hid);
    else if (kind === 'pk') res = pkSvg(hid);
    else if (kind === 'pv') res = pvSvg(hid);
    else res = vikSvg(hid);
    return res;
  }

  window.TEHFIG = { jointSvg: jointSvg, positionSvg: positionSvg, controlSvg: controlSvg };

})();

(function () {
  'use strict';

  var DOCS = window.GK_DOCS, GROUPS = window.GK_GROUPS, FORMS = window.GK_FORMS || {};
  var state = { D: '', S: '', doc: 'vik-003' };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function docById(id) { for (var i = 0; i < DOCS.length; i++) if (DOCS[i].id === id) return DOCS[i]; return DOCS[0]; }

  function fmtLike(orig, val) {
    var o = String(orig || '').trim();
    var dec = 0;
    var m = o.match(/[.,](\d+)$/);
    if (m) dec = m[1].length;
    var n = Number(String(val).replace(',', '.'));
    if (!isFinite(n) || n <= 0) return null;
    var s = n.toFixed(dec);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  }

  function ensurePageStyle() {
    var st = $('gk-page-style');
    if (!st) {
      st = document.createElement('style');
      st.id = 'gk-page-style';
      document.head.appendChild(st);
    }
    return st;
  }

  function renderList() {
    var box = $('docList'); if (!box) return;
    var h = '';
    GROUPS.forEach(function (g) {
      var arr = DOCS.filter(function (d) { return d.group === g.key; });
      if (!arr.length) return;
      h += '<div class="grp"><div class="grp__t">' + esc(g.label) + ' <span>' + arr.length + '</span></div>';
      arr.forEach(function (d) {
        h += '<button type="button" class="docbtn' + (d.id === state.doc ? ' is-on' : '') + '" data-doc="' + d.id + '"><span class="docbtn__code">' + esc(d.code) + '</span><span class="docbtn__obj">' + esc(d.object) + '</span></button>';
      });
      h += '</div>';
    });
    box.innerHTML = h;
  }

  function applyBinds(root) {
    var nodes = root.querySelectorAll('.gk-D, .gk-S');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.getAttribute('data-orig')) el.setAttribute('data-orig', el.textContent);
      var orig = el.getAttribute('data-orig');
      var isD = el.classList.contains('gk-D');
      var val = isD ? state.D : state.S;
      var out = val === '' ? null : fmtLike(orig, val);
      el.textContent = out || orig;
    }
  }

  function fitSheet(sheet, f) {
    var out = $('out'); if (!out) return;
    var avail = out.clientWidth - 12;
    var wpx = f.page.w * 96 / 25.4;
    var z = Math.min(1, Math.max(0.25, avail / wpx));
    sheet.style.zoom = z;
  }

  function render() {
    var doc = docById(state.doc);
    var f = FORMS[state.doc];
    var out = $('out'); if (!out) return;
    if (!f) { out.innerHTML = '<div class="err">Нет формы для документа ' + esc(state.doc) + '</div>'; return; }

    var page = f.page || { w: 210, h: 297, mt: 10, mr: 10, mb: 10, ml: 10 };

    out.innerHTML = '';
    var sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.style.width = page.w + 'mm';
    sheet.style.minHeight = page.h + 'mm';
    sheet.style.padding = page.mt + 'mm ' + page.mr + 'mm ' + page.mb + 'mm ' + page.ml + 'mm';

    var host = document.createElement('div');
    host.className = 'doc-host';
    sheet.appendChild(host);
    out.appendChild(sheet);

    if (f.pages && f.pages.length) {
      /* Документы, у которых часть схем была векторной (VML) — постраничные изображения из Word-PDF */
      sheet.style.padding = '0';
      sheet.classList.add('sheet--pages');
      host.innerHTML = '<style>.page-img { display: block; width: 100%; height: auto; }</style>' +
        f.pages.map(function (u) { return '<img class="page-img" src="' + u + '" alt="">'; }).join('');
    } else {
      var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
      root.innerHTML = '<style>' + f.css + '</style>' + f.body;
      applyBinds(root);
    }

    try {
      var st = ensurePageStyle();
      st.textContent = '@page { size: ' + page.w + 'mm ' + page.h + 'mm; margin: ' + page.mt + 'mm ' + page.mr + 'mm ' + page.mb + 'mm ' + page.ml + 'mm; }';
    } catch (e) { /* ignore */ }

    fitSheet(sheet, f);

    var nm = $('docName'); if (nm) nm.textContent = doc.code + ' — ' + doc.object;
    var btns = document.querySelectorAll('.docbtn');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-on', btns[i].getAttribute('data-doc') === state.doc);
  }

  function init() {
    var iD = $('in-D'), iS = $('in-S');
    if (iD) { iD.value = state.D; iD.addEventListener('input', function () { state.D = String(this.value == null ? '' : this.value).trim(); refreshBinds(); }); }
    if (iS) { iS.value = state.S; iS.addEventListener('input', function () { state.S = String(this.value == null ? '' : this.value).trim(); refreshBinds(); }); }

    function refreshBinds() {
      var host = document.querySelector('#out .doc-host');
      if (!host) return;
      var root = host.shadowRoot || host;
      applyBinds(root);
    }

    var list = $('docList');
    if (list) list.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.docbtn') : null; if (!b) return;
      state.doc = b.getAttribute('data-doc'); render();
    });
    var pr = $('btnPrint'); if (pr) pr.addEventListener('click', function () { window.print(); });

    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var sheet = document.querySelector('#out .sheet');
        var f = FORMS[state.doc];
        if (sheet && f) fitSheet(sheet, f);
      }, 120);
    });

    renderList();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

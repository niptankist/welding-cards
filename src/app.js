(function () {
  'use strict';

  var DATA = window.TEHKARTA_DATA;
  if (!DATA) { return; }

  var DOCS = DATA.docs, EXTRACTS = DATA.extracts, METHODS = DATA.methods, CM = DATA.controlMethods;
  var DOC = {}; DOCS.forEach(function (d) { DOC[d.id] = d; });
  var METHOD = {}; METHODS.forEach(function (m) { METHOD[m.id] = m; });
  var CMAP = {}; CM.forEach(function (m) { CMAP[m.key] = m; });
  var GRADE = {}; DATA.electrodeGrades.forEach(function (g) { GRADE[g.name] = g; });

  var STORAGE_KEY = 'tehkarta-svarki:draft:v1';
  var STEPS = ['input', 'norms', 'modes', 'control', 'card', 'refs'];
  var STEP_TITLES = { input: 'Исходные данные', norms: 'Нормативы', modes: 'Материалы и режимы', control: 'Контроль', card: 'Техкарта', refs: 'Справочники' };
  var TOPICS = { scope: 'область применения', requirements: 'технология', materials: 'материалы', control: 'контроль', reference: 'справочно' };
  var KIND_INFO = {
    tks: { code: 'СВ', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА СВАРКИ', short: 'ТК сварки' },
    vik: { code: 'ВИК', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА ВИК', short: 'ТК ВИК' },
    uk: { code: 'УЗК', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА УЗК', short: 'ТК УЗК' },
    rk: { code: 'РК', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА РК', short: 'ТК РК' },
    mk: { code: 'МК', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА МК', short: 'ТК МК' },
    pk: { code: 'ПВК', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА ПВК', short: 'ТК ПВК' },
    pv: { code: 'ПВ', title: 'ТЕХНОЛОГИЧЕСКАЯ КАРТА ПВ', short: 'ТК ПВ' }
  };
  var STAFF_RE = /сварщик|термист|аттестац|удостоверен|персонал|квалификац|ИТР|инженерно-техническ/i;
  var SURF_RE = /поверхност|зачист|кромк|очист|окалин|брызг|шлак|ржавч|Rz/i;
  var METHOD_CARD = {
    vik: {
      prep: ['Проверить документы, маркировку и допуск персонала; убедиться в завершении предыдущих операций.', 'Очистить поверхность шва и прилегающие зоны по обе стороны от шва.', 'Проверить исправность и комплектность средств контроля и измерений.'],
      seq: ['Внешний осмотр сварного соединения и прилегающих зон.', 'Измерение геометрических параметров шва и допустимых отклонений.', 'Оценка результатов по нормам раздела 14 и оформление результатов контроля.']
    },
    uk: {
      prep: ['Проверить документы, маркировку и допуск персонала.', 'Очистить поверхность шва и прилегающие зоны; обеспечить доступ преобразователя.', 'Настроить аппаратуру по контрольному образцу.'],
      seq: ['Настройка аппаратуры и проверка параметров контроля.', 'Сканирование сварного шва по методике; регистрация сигналов.', 'Оценка выявленных несплошностей по нормам раздела 14; оформление результатов.']
    },
    rk: {
      prep: ['Проверить документы, маркировку и допуск персонала.', 'Очистить и замаркировать сварное соединение для привязки результатов контроля.', 'Выбрать режим просвечивания и подготовить кассету/плёнку по методике.'],
      seq: ['Установка кассеты и маркировка; просвечивание сварного шва.', 'Контроль чувствительности снимков (класс по НД и проекту).', 'Расшифровка снимков; оценка по нормам раздела 14; оформление результатов.']
    },
    mk: {
      prep: ['Проверить документы, маркировку и допуск персонала.', 'Очистить поверхность контролируемого участка; удалить покрытие, мешающее контролю.', 'Проверить готовность дефектоскопических материалов и аппаратуры.'],
      seq: ['Намагничивание контролируемого участка; нанесение индикаторной среды.', 'Осмотр и регистрация индикаций; размагничивание при необходимости.', 'Оценка результатов по нормам раздела 14; оформление.']
    },
    pk: {
      prep: ['Проверить документы, маркировку и допуск персонала.', 'Очистить и обезжирить поверхность контролируемого участка.', 'Проверить сроки годности и комплектность наборов пенетранта, очистителя и проявителя.'],
      seq: ['Нанесение пенетранта, выдержка, удаление излишков, нанесение проявителя.', 'Осмотр и регистрация индикаторных следов.', 'Очистка поверхности; оценка по нормам раздела 14; оформление.']
    },
    pv: {
      prep: ['Проверить документы, допуск персонала и готовность трубопровода к испытаниям.', 'Проверить заглушки, временные линии, средства измерений давления и температуры (по программе испытаний).', 'Убедиться в завершении неразрушающего контроля и оформлении документов.'],
      seq: ['Заполнение полости и подъём давления до испытательного (по программе испытаний).', 'Выдержка под давлением; осмотр и регистрация признаков утечек.', 'Снижение давления; оценка результатов и оформление акта.']
    }
  };

  var CTRL_SUBS = {
    vik: 'визуального и измерительного контроля сварных соединений',
    uk: 'ультразвукового контроля сварных соединений',
    rk: 'радиографического контроля сварных соединений',
    mk: 'магнитопорошкового контроля сварных соединений',
    pk: 'капиллярного (цветного) контроля сварных соединений',
    pv: 'испытаний на прочность и плотность'
  };
  var CTRL_SECTION2 = {
    vik: 'Требования к условиям и подготовке поверхности',
    uk: 'Материалы и режимы ультразвукового контроля',
    rk: 'Материалы для радиографического контроля и режимы просвечивания',
    mk: 'Материалы и режимы магнитопорошкового контроля',
    pk: 'Материалы и режимы капиллярного контроля',
    pv: 'Условия и режимы испытаний'
  };
  var CTRL_PARAMS = {
    vik: [
      { id: 'light', label: 'Освещённость, лк', ph: 'не менее 500' },
      { id: 'rough', label: 'Шероховатость поверхности', ph: 'не более Ra 12,5 (Rz 80)' },
      { id: 'zone', label: 'Ширина зачистки зоны контроля', ph: '20 мм в обе стороны от шва, но не менее S' },
      { id: 'tools', label: 'Средства измерений', ph: 'набор ВИК, УШС, штангенциркуль, лупа…' }
    ],
    uk: [
      { id: 'device', label: 'Дефектоскоп', ph: 'марка, зав. №' },
      { id: 'probe', label: 'Тип ПЭП', ph: 'например, П121' },
      { id: 'freq', label: 'Рабочая частота, МГц', ph: 'например, 5,0' },
      { id: 'angle', label: 'Угол ввода, град', ph: 'например, 0 / 65' },
      { id: 'sens', label: 'Чувствительность (уровень)', ph: 'по ГОСТ Р 55724-2013 / проекту' },
      { id: 'step', label: 'Шаг сканирования, мм', ph: 'например, не более 50' }
    ],
    rk: [
      { id: 'source', label: 'Источник излучения (аппарат)', ph: 'например, «Арина-9»' },
      { id: 'focus', label: 'Размер фокусного пятна, мм', ph: 'например, 2,0' },
      { id: 'film', label: 'Тип радиографической плёнки', ph: 'например, AGFA F8' },
      { id: 'screen', label: 'Тип экрана', ph: 'например, флуоресцирующие / Pb' },
      { id: 'voltage', label: 'Напряжение на трубке, кВ', ph: 'например, 180–250' },
      { id: 'current', label: 'Ток, мА', ph: '—' },
      { id: 'time', label: 'Время экспозиции, с', ph: 'уточняется пробным просвечиванием' },
      { id: 'sens', label: 'Требуемая чувствительность (класс)', ph: 'II класс / III класс по ГОСТ 7512-82' },
      { id: 'dist', label: 'Расстояние от поверхности до плёнки, мм', ph: 'до 2' },
      { id: 'frd', label: 'Фокусное расстояние F, мм', ph: '—' },
      { id: 'format', label: 'Формат плёнки, мм', ph: '300×100' }
    ],
    mk: [
      { id: 'device', label: 'Дефектоскоп / электромагнит', ph: 'марка' },
      { id: 'medium', label: 'Индикаторная среда', ph: 'суспензия, порошок' },
      { id: 'magnet', label: 'Намагничивание (способ, ток)', ph: '—' },
      { id: 'light', label: 'Освещённость, лк', ph: '—' }
    ],
    pk: [
      { id: 'penetrant', label: 'Пенетрант', ph: 'марка' },
      { id: 'cleaner', label: 'Очиститель', ph: 'марка' },
      { id: 'developer', label: 'Проявитель', ph: 'марка' },
      { id: 'light', label: 'Освещённость, лк', ph: '—' },
      { id: 'temp', label: 'Температура поверхности / воздуха', ph: '—' }
    ],
    pv: [
      { id: 'medium', label: 'Испытательная среда', ph: 'вода, воздух, газ' },
      { id: 'pressure', label: 'Испытательное давление, МПа', ph: '—' },
      { id: 'hold', label: 'Время выдержки, ч', ph: '—' },
      { id: 'gauge', label: 'Средства измерений давления', ph: 'манометр, класс точности' }
    ]
  };
  function cp(key, field) {
    var c = state.control[key];
    if (!c || !c.p) return '';
    return String(c.p[field] || '').trim();
  }

  /* ================= UTILS ================= */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dashDate(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '')); return m ? m[3] + '.' + m[2] + '.' + m[1] : (iso || ''); }
  function num(v) { if (v === '' || v == null) return NaN; var n = Number(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; }
  function round(x, d) { return Number(Number(x).toFixed(d)); }
  function nf(x, d) {
    if (x == null || !isFinite(x)) return '—';
    var s = Number(x).toFixed(d == null ? 1 : d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    return s.replace('.', ',');
  }
  function numEq(a, b) {
    var x = num(a), y = num(b);
    if (!isFinite(x) && !isFinite(y)) return true;
    if (!isFinite(x) || !isFinite(y)) return false;
    return Math.abs(x - y) < 1e-6;
  }
  function getPath(obj, path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj); }
  function setPath(obj, path, value) {
    var keys = path.split('.'), o = obj;
    for (var i = 0; i < keys.length - 1; i++) { var k = keys[i]; if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
    o[keys[keys.length - 1]] = value;
  }
  function clauseLabel(c) {
    c = String(c || '').trim();
    if (!c) return '';
    if (/^\d/.test(c)) return 'п. ' + c;
    return c;
  }
  function jointLabel(j) { return { butt: 'Стыковое', tee: 'Тавровое', corner: 'Угловое', lap: 'Нахлёсточное' }[j] || ''; }
  function positionLabel(p) { return { lower: 'Нижнее (Н)', horizontal: 'Горизонтальное на вертикальной плоскости (Г)', vertical: 'Вертикальное (В)', overhead: 'Потолочное (П)' }[p] || ''; }
  function constructionLabel(c) { return c === 'pipe' ? 'Трубопровод' : 'Металлоконструкции'; }
  function findGrade(name) { return GRADE[String(name || '').trim()] || null; }

  /* ================= STATE ================= */

  function defaultModes() {
    return { d: '', j: '', I: '', U: '', v: '', F: '', alpha: '', bevel: '', b: '', c: '', k: '',
      kEl: '', kp: '', psi: '', gasFlow: '', calculated: false, snapshot: null, lines: [], warnings: [] };
  }
  function defaultControl() {
    var c = {};
    CM.forEach(function (m) { c[m.key] = { on: !!m.defaultOn, volume: m.defaultOn ? (m.defaultVolumeMk || '') : '', note: '', p: {} }; });
    return c;
  }
  function defaultState() {
    return {
      v: 1,
      meta: { cardNo: '', date: todayISO(), object: '', drawing: '', node: '', org: '', executor: '', checker: '', approver: '',
        orgPrefix: 'СТК', unitNo: '1', docSeq: '001', revision: '1', activity: 'Строительство',
        executorCert: '', checkerCert: '', approverCert: '', conditions: '', means: '',
        naksShifr: '', naksTechCert: '', naksTechCenter: '', naksEqName: '', naksEqCert: '', naksMatCert: '',
        naksWelder: '', naksWelderStamp: '', naksWelderCert: '', naksSpec: '', naksSpecCert: '', nkLab: '', nkSpec: '' },
      design: { construction: 'mk', steel: '', thickness: '', diameter: '', joint: 'butt', method: 'rds', position: 'lower', side: 'one', responsibility: 'normal', special: '', pipeGroup: '', pipeCategory: '' },
      materials: { electrodeType: '', electrodeGrade: '', wireGrade: '', gas: '', flux: '' },
      modes: defaultModes(),
      control: defaultControl(),
      extraControl: [],
      extraDocs: [],
      docsExclude: [],
      ui: { step: 'input', refTab: 'norms', refDoc: 'all', refQuery: '', cardDoc: 'tks' }
    };
  }
  function mergeState(base, src) {
    if (Array.isArray(base)) return Array.isArray(src) ? clone(src) : clone(base);
    if (base && typeof base === 'object') {
      var out = {};
      Object.keys(base).forEach(function (k) {
        var has = src && typeof src === 'object' && Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined;
        out[k] = has ? mergeState(base[k], src[k]) : clone(base[k]);
      });
      return out;
    }
    if (base === null) return (src && typeof src === 'object') ? clone(src) : null;
    return (src === undefined || src === null) ? base : src;
  }

  var state = defaultState();
  var saveTimer = null, toastTimer = null, storageOk = true;

  function setSaveState(text, warn) {
    var el = $('#saveState'); if (!el) return;
    el.textContent = text; el.classList.toggle('save-state--warn', !!warn);
  }
  function saveLocalNow() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, savedAt: new Date().toISOString(), state: state }));
      storageOk = true;
      var t = new Date();
      setSaveState('Сохранено локально ' + pad2(t.getHours()) + ':' + pad2(t.getMinutes()));
    } catch (err) {
      storageOk = false;
      setSaveState('Автосохранение недоступно — сохраните черновик в файл', true);
    }
  }
  function saveLocalSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveLocalNow, 300); }
  function loadLocal() {
    var raw;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (err) { storageOk = false; return null; }
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.state || !parsed.state.meta || !parsed.state.design) return null;
      state = mergeState(defaultState(), parsed.state);
      if (STEPS.indexOf(state.ui && state.ui.step) < 0) state.ui.step = 'input';
      return { savedAt: parsed.savedAt || null };
    } catch (err2) { return null; }
  }
  function toast(msg, isErr) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg;
    el.classList.toggle('toast--err', !!isErr);
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 4200);
  }
  function download(name, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  function fileBase() {
    var raw = String(state.meta.cardNo || '').trim() || 'chernovik';
    var s = raw.replace(/[^\wа-яёА-ЯЁ-]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
    return 'tehkarta-' + (s || 'chernovik') + '-' + todayISO();
  }

  /* ================= DOMAIN COMPUTATIONS ================= */

  function enabledControlKeys(s) {
    return CM.filter(function (m) { return s.control[m.key] && s.control[m.key].on; }).map(function (m) { return m.key; });
  }
  function defaultVolume(key, construction) {
    var m = CMAP[key]; if (!m) return '';
    if (construction === 'mk') return m.defaultVolumeMk || '';
    return key === 'vik' ? '100' : '';
  }
  function defaultControlNote(key, construction) {
    var m = CMAP[key]; if (!m) return '';
    return construction === 'mk' ? (m.defaultNoteMk || '') : '';
  }
  function controlSummary(s) {
    var on = [], missing = [];
    CM.forEach(function (m) {
      var c = s.control[m.key]; if (!c || !c.on) return;
      on.push(m.key);
      var v = num(c.volume);
      if (!isFinite(v) || v <= 0 || v > 100) missing.push(m.abbr);
    });
    return { on: on, onCount: on.length, missing: missing, missingVolume: missing.length };
  }
  function materialSummary(s) {
    var d = s.design, mat = s.materials, rows = [], complete = false, label = '';
    if (d.method === 'rds') {
      var grade = (mat.electrodeGrade || '').trim(), type = (mat.electrodeType || '').trim();
      if (type) rows.push(['Тип электрода (ГОСТ 9467-75)', type]);
      if (grade) rows.push(['Марка электрода', grade]);
      complete = !!(grade || type);
      label = 'Сварочные материалы: марка (или тип) электрода';
    } else if (d.method === 'mig') {
      var wire = (mat.wireGrade || '').trim(), gas = (mat.gas || '').trim();
      if (wire) rows.push(['Сварочная проволока (ГОСТ 2246-70)', wire]);
      if (gas) rows.push(['Защитный газ', gas]);
      complete = !!(wire && gas);
      label = 'Сварочные материалы: проволока и защитный газ';
    } else if (d.method === 'tig') {
      var w2 = (mat.wireGrade || '').trim(), g2 = (mat.gas || '').trim();
      if (w2) rows.push(['Присадочная проволока', w2]);
      else rows.push(['Присадочная проволока', 'не указана (сварка без присадки — ИН)']);
      if (g2) rows.push(['Защитный газ', g2]);
      complete = !!g2;
      label = 'Сварочные материалы: защитный газ';
    } else if (d.method === 'af') {
      var w3 = (mat.wireGrade || '').trim(), f3 = (mat.flux || '').trim();
      if (w3) rows.push(['Сварочная проволока (ГОСТ 2246-70)', w3]);
      if (f3) rows.push(['Флюс', f3]);
      complete = !!(w3 && f3);
      label = 'Сварочные материалы: проволока и флюс';
    }
    return { rows: rows, complete: complete, label: label };
  }
  function extractMatches(e, s, enabled) {
    var d = s.design;
    if (e.constructions && e.constructions.indexOf(d.construction) < 0) return false;
    if (e.methods && e.methods.indexOf(d.method) < 0) return false;
    if (e.joints && e.joints.indexOf(d.joint) < 0) return false;
    if (e.sides && e.sides.indexOf(d.side) < 0) return false;
    if (e.control && !e.control.some(function (k) { return enabled.indexOf(k) >= 0; })) return false;
    var t = num(d.thickness);
    if (isFinite(t)) {
      if (e.tMin != null && !(t > e.tMin)) return false;
      if (e.tMax != null && !(t < e.tMax)) return false;
    }
    return true;
  }
  function computeApplicable(s) {
    var enabled = enabledControlKeys(s);
    var autoDocs = DOCS.filter(function (d) {
      if (!d.auto) return false;
      if (d.control && !d.control.some(function (k) { return enabled.indexOf(k) >= 0; })) return false;
      if (d.methods && d.methods.indexOf(s.design.method) < 0) return false;
      if (d.constructions && d.constructions.indexOf(s.design.construction) < 0) return false;
      return true;
    });
    var excluded = s.docsExclude || [];
    var included = autoDocs.filter(function (d) { return excluded.indexOf(d.id) < 0; });
    var ids = included.map(function (d) { return d.id; });
    var cardExtracts = EXTRACTS.filter(function (e) {
      if (ids.indexOf(e.doc) < 0 || !e.card || e.verified === false) return false;
      if (e.topic === 'reference' || e.topic === 'scope') return false;
      return extractMatches(e, s, enabled);
    });
    return { enabled: enabled, autoDocs: autoDocs, included: included, includedIds: ids, cardExtracts: cardExtracts };
  }
  function controlBasis(key, s, app) {
    var list = app.cardExtracts.filter(function (e) { return e.control && e.control.indexOf(key) >= 0; });
    var seen = {}, items = [], labels = [];
    list.forEach(function (e) {
      var k = e.doc + '|' + e.clause; if (seen[k]) return; seen[k] = 1;
      items.push(e); labels.push(DOC[e.doc].code + ', ' + clauseLabel(e.clause));
    });
    return { text: labels.length ? labels.join('; ') : 'по проекту', items: items };
  }

  /* ================= CHECKS ================= */

  function modesFilled(s) {
    var m = s.modes;
    return isFinite(num(m.d)) && num(m.d) > 0 && isFinite(num(m.I)) && num(m.I) > 0 && isFinite(num(m.U)) && num(m.U) > 0 && isFinite(num(m.v)) && num(m.v) > 0 && isFinite(num(m.F)) && num(m.F) > 0;
  }
  function requiredChecks() {
    var s = state, d = s.design, checks = [];
    checks.push({ ok: !!s.meta.cardNo.trim(), label: 'Номер карты', step: 'input', focus: '#f-cardNo' });
    checks.push({ ok: !!s.meta.object.trim(), label: 'Объект / заказчик', step: 'input', focus: '#f-object' });
    checks.push({ ok: !!d.steel.trim(), label: 'Марка стали', step: 'input', focus: '#f-steel' });
    checks.push({ ok: isFinite(num(d.thickness)) && num(d.thickness) > 0, label: 'Толщина s, мм', step: 'input', focus: '#f-thickness' });
    if (d.construction === 'pipe') checks.push({ ok: isFinite(num(d.diameter)) && num(d.diameter) > 0, label: 'Наружный диаметр D, мм (для трубопровода)', step: 'input', focus: '#f-diameter' });
    checks.push({ ok: !!(d.method && d.joint && d.position), label: 'Способ сварки, тип соединения, положение шва', step: 'input', focus: '#f-method' });
    var mat = materialSummary(s);
    checks.push({ ok: mat.complete, label: mat.label || 'Сварочные материалы', step: 'modes', focus: '#materialsFields' });
    checks.push({ ok: modesFilled(s) && !modesStale(s), label: modesStale(s) ? 'Режимы сварки устарели — пересчитайте (шаг 03)' : 'Режимы сварки: d, I, U, v, Fн', step: 'modes', focus: '#btnCalc' });
    var cs = controlSummary(s);
    checks.push({ ok: cs.onCount > 0 && cs.missingVolume === 0, label: cs.onCount === 0 ? 'Не выбран ни один метод контроля' : (cs.missingVolume ? 'Не указан объём контроля: ' + cs.missing.join(', ') : 'Методы контроля и объём'), step: 'control', focus: '#methodsList' });
    return checks;
  }
  function stepState(step) {
    if (step === 'refs') return 'idle';
    var checks = requiredChecks(), s = state, d = s.design;
    if (step === 'input') {
      var own = checks.filter(function (c) { return c.step === 'input'; });
      if (own.every(function (c) { return c.ok; })) return 'ok';
      return (s.meta.cardNo || s.meta.object || d.steel || d.thickness || s.meta.node) ? 'warn' : 'todo';
    }
    if (step === 'norms') {
      var app = computeApplicable(s), diag = normsDiagnostics(s, app);
      return (app.included.length && !diag.warnings.length) ? 'ok' : 'warn';
    }
    if (step === 'modes') {
      var om = checks.filter(function (c) { return c.step === 'modes'; });
      if (om.every(function (c) { return c.ok; })) return 'ok';
      return (num(s.modes.d) > 0 || num(s.modes.I) > 0 || num(d.thickness) > 0) ? 'warn' : 'todo';
    }
    if (step === 'control') {
      var cs = controlSummary(s);
      return (cs.onCount > 0 && cs.missingVolume === 0) ? 'ok' : 'warn';
    }
    if (step === 'card') return checks.every(function (c) { return c.ok; }) ? 'ok' : 'warn';
    return 'idle';
  }
  function normsDiagnostics(s, app) {
    var d = s.design, warnings = [], hints = [];
    if (d.construction === 'pipe') {
      hints.push('Трубопровод: основной документ — ГОСТ 32569-2013 (разделы 12.1 «Сварка», 12.2 «Термическая обработка», 12.3 «Контроль качества сварных соединений»). Объёмы контроля зависят от категории трубопровода (I–V) и требований проекта; укажите группу среды и категорию на шаге 01.');
    }
    if (!app.included.length) warnings.push('Для выбранных параметров не подобрано ни одного нормативного документа — уточните состав НД по проекту.');
    if (d.construction === 'mk') {
      var base = ['gost5264', 'gost14771', 'gost8713'];
      var hasBase = app.autoDocs.some(function (doc) { return base.indexOf(doc.id) >= 0 && doc.methods && doc.methods.indexOf(d.method) >= 0; });
      if (!hasBase) warnings.push('Для способа сварки в базе не подобрано стандарта на типы соединений — уточните по проекту.');
    }
    if (d.method && d.joint) {
      var req = app.cardExtracts.filter(function (e) { return e.topic === 'requirements' || e.topic === 'materials' || e.topic === 'control'; });
      if (!req.length) warnings.push('В базе нет требований, подобранных под сочетание «' + METHOD[d.method].label + ' + ' + jointLabel(d.joint).toLowerCase() + ' + ' + constructionLabel(d.construction).toLowerCase() + '». Уточните требования по проекту и первоисточникам.');
    }
    if (d.responsibility === 'resp' && d.construction === 'mk') {
      hints.push('Отмечена ответственная конструкция: если проект требует проверять соединения физическими методами, СП 70.13330.2012 (п. 4.12.3) устанавливает 5 % при ручной или механизированной сварке и 2 % при автоматизированной (РК или УЗК); остальные соединения — по разделу 10. Объём и места контроля — по проекту.');
    }
    return { warnings: warnings, hints: hints };
  }

  /* ================= RECALC / STALE ================= */

  function modesSnapshotDiff(s) {
    var m = s.modes; if (!m.calculated || !m.snapshot) return [];
    var sn = m.snapshot, d = s.design, diffs = [];
    if (sn.method !== d.method) diffs.push('способ сварки');
    if (sn.joint !== d.joint) diffs.push('тип соединения');
    if (sn.side !== d.side) diffs.push('характер шва');
    if (Number(sn.thickness) !== Number(d.thickness)) diffs.push('толщина s');
    if (!numEq(sn.d, m.d)) diffs.push('диаметр d');
    if (d.joint === 'butt') {
      if (sn.bevel !== m.bevel) diffs.push('разделка кромок');
      if (!numEq(sn.b, m.b)) diffs.push('зазор b');
      if (!numEq(sn.c, m.c)) diffs.push('притупление c');
    } else if (!numEq(sn.k, m.k)) diffs.push('катет k');
    if ((d.method === 'mig' || d.method === 'af') && !numEq(sn.j, m.j)) diffs.push('плотность тока j');
    return diffs;
  }
  function modesStale(s) { return modesSnapshotDiff(s).length > 0; }
  function modesOverrides(s) {
    var m = s.modes; if (!m.calculated || !m.snapshot) return [];
    var sn = m.snapshot, out = [];
    ['I', 'U', 'v', 'F', 'alpha'].forEach(function (k) { if (!numEq(sn[k], m[k])) out.push(k); });
    return out;
  }
  function derivedFigures(s) {
    var m = s.modes, method = s.design.method;
    var I = num(m.I), U = num(m.U), v = num(m.v), F = num(m.F), alpha = num(m.alpha);
    var out = { I: I, U: U, v: v, F: F, alpha: alpha, q: NaN, Gn: NaN, Gcons: NaN, flux: NaN, T: NaN, t0: NaN, gas: NaN };
    if (isFinite(F) && F > 0) out.Gn = 785 * F;
    if (isFinite(I) && isFinite(U) && isFinite(v) && v > 0) out.q = 0.036 * I * U / v;
    if (out.Gn > 0 && isFinite(I) && I > 0 && isFinite(alpha) && alpha > 0) out.t0 = out.Gn / (alpha * I);
    var psi = isFinite(num(m.psi)) ? num(m.psi) : (method === 'mig' ? 0.07 : method === 'af' ? 0.025 : 0);
    var kp = num(m.kp);
    if (method === 'rds') {
      if (out.Gn > 0) out.Gcons = out.Gn * (num(m.kEl) || 1.65);
      if (isFinite(out.t0) && kp > 0) out.T = out.t0 / kp * 60;
    } else if (method === 'mig') {
      if (out.Gn > 0) out.Gcons = out.Gn * (1 + psi);
      if (isFinite(out.t0) && kp > 0) out.T = out.t0 / kp * 60;
      if (isFinite(out.t0) && num(m.gasFlow) > 0) out.gas = num(m.gasFlow) * out.t0 * 60;
    } else if (method === 'tig') {
      if (out.Gn > 0) out.Gcons = out.Gn * 1.015;
      if (isFinite(out.t0) && num(m.gasFlow) > 0) out.gas = num(m.gasFlow) * out.t0 * 60;
    } else if (method === 'af') {
      if (out.Gn > 0) { out.Gcons = out.Gn * (1 + psi); out.flux = out.Gn * 1.2; }
    }
    return out;
  }

  /* ================= MODE CALCULATION ================= */

  function suggestD(method, t, joint, k) {
    if (!isFinite(t) || t <= 0) return '';
    if (method === 'rds') {
      if ((joint === 'tee' || joint === 'corner') && k > 0) {
        if (k <= 3) return '3'; if (k <= 5) return '4'; if (k <= 9) return '5'; return '6';
      }
      if (t <= 2) return '2'; if (t <= 5) return '3'; if (t <= 10) return '4'; if (t <= 15) return '5'; return '6';
    }
    if (method === 'mig') {
      if (t <= 2) return '0.8'; if (t <= 4) return '1'; if (t <= 8) return '1.4'; return '2';
    }
    if (method === 'tig') {
      if (t <= 0.75) return '1'; if (t <= 1.25) return '1.5'; if (t <= 2.5) return '2'; if (t <= 3.5) return '3'; if (t <= 4.5) return '4'; return '6';
    }
    if (method === 'af') {
      if (t <= 5) return '2'; if (t <= 10) return '3'; if (t <= 16) return '4'; if (t <= 25) return '5'; return '6';
    }
    return '';
  }
  function suggestText(method, t, joint, k) {
    if (!isFinite(t) || t <= 0) return '';
    if (method === 'rds') {
      if ((joint === 'tee' || joint === 'corner') && k > 0) {
        if (k <= 3) return 'd = 3 мм (S3, табл. 2: катет 3 мм)';
        if (k <= 5) return 'd = 4 мм (S3, табл. 2: катет 4–5 мм)';
        if (k <= 9) return 'd = 5 мм (S3, табл. 2: катет 6–9 мм)';
        return 'd = 6 мм — ориентир (S3, табл. 2: катет > 9 мм; уточните)';
      }
      if (t <= 2) return 'd = 2,0 мм (S1, табл. 1: толщина 1–2 мм)';
      if (t <= 5) return 'd = 3,0 мм (S1, табл. 1: 4–5 мм → 3,0–4,0 мм)';
      if (t <= 10) return 'd = 4,0 мм (S1, табл. 1: 6–10 мм → 4,0–5,0 мм)';
      if (t <= 15) return 'd = 5,0 мм (S1, табл. 1: 10–15 мм → 5,0 мм)';
      return 'd = 6,0 мм — ориентир (S1, табл. 1: толщина > 15 мм → d > 5 мм)';
    }
    if (method === 'mig') {
      if (t <= 1) return 'd = 0,8 мм (S1, табл. 9: 0,5–1 мм → 0,5–0,8 мм)';
      if (t <= 2) return 'd = 0,8–1,0 мм (S1, табл. 9)';
      if (t <= 4) return 'd = 1,0–1,2 мм (S1, табл. 9)';
      if (t <= 8) return 'd = 1,4–2,0 мм (S1, табл. 9)';
      if (t <= 12) return 'd = 2,0 мм (S1, табл. 9: 8–12 мм → 2,0 мм)';
      return 'd = 2,0–2,5 мм (S1, табл. 9: 12–18 мм)';
    }
    if (method === 'tig') {
      if (t <= 0.75) return 'd = 1 мм (S1, табл. 5: толщина 0,5 мм)';
      if (t <= 1.25) return 'd = 1,5 мм (S1, табл. 5: толщина 1 мм)';
      if (t <= 2.5) return 'd = 2 мм (S1, табл. 5: толщина 2 мм)';
      if (t <= 3.5) return 'd = 3 мм (S1, табл. 5: толщина 3 мм)';
      if (t <= 4.5) return 'd = 4 мм (S1, табл. 5: толщина 4 мм)';
      return 'd = 6 мм (S1, табл. 5: толщина ≥ 5 мм)';
    }
    if (method === 'af') {
      if (t <= 5) return 'd = 2 мм — ориентир по S4 (угловые швы: k 3–4 мм → d 2 мм); уточните по ППР';
      if (t <= 10) return 'd = 3–4 мм — ориентир (S1: 1–6 мм); уточните по ППР';
      if (t <= 16) return 'd = 4–5 мм — ориентир (S1: 1–6 мм); уточните по ППР';
      return 'd = 5–6 мм — ориентир (S1: 1–6 мм); уточните по ППР';
    }
    return '';
  }
  function jMigDefault(d) {
    var t = { 0.5: 200, 0.8: 180, 1: 150, 1.2: 150, 1.4: 145, 1.6: 135, 2: 110 };
    if (t[d] != null) return t[d];
    var best = 1.4, diff = 1e9;
    Object.keys(t).forEach(function (k) { var dd = Math.abs(Number(k) - d); if (dd < diff) { diff = dd; best = Number(k); } });
    return t[best];
  }
  function jAfDefault(d) {
    if (d <= 2) return 105; if (d <= 3) return 72; if (d <= 4) return 47; if (d <= 5) return 35; return 60;
  }
  function jHint(method, d) {
    if (method === 'mig') {
      var r = { 0.8: '120–240', 1: '100–200', 1.2: '100–200', 1.4: '100–190', 1.6: '90–180', 2: '70–150', 0.5: '150–250' }[d];
      return 'По табл. 10 S1' + (r ? ' для d = ' + nf(d, 2) + ' мм: ' + r + ' А/мм²' : ' (50–250; форсированный 250–450)') + '; по умолчанию — середина диапазона.';
    }
    if (method === 'af') {
      if (d > 5) return 'Для d > 5 мм табличного значения S4 нет — принято 60 А/мм²; уточните по справочнику.';
      return 'По табл. 2.8 S4 (d 2–5 мм: 60–150, 50–95, 35–60, 30–40 А/мм²); по умолчанию — середина диапазона.';
    }
    return '';
  }
  function alphaHint(method) {
    if (method === 'rds') return 'По марке электрода (S1, табл. 3: 8,0–10,0). Если марка не из списка — введите вручную, ориентир 8–10.';
    if (method === 'mig') return 'Рассчитывается: αр = 3,0 + 0,08·Iсв/d; αн = αр·(1 − ψ), ψ = 0,07 (S1).';
    if (method === 'tig') return 'Ориентир 4,2–10 г/(А·ч) (S1); по умолчанию 8,0 — уточните по справочнику.';
    if (method === 'af') return 'В проверенных источниках надёжно не распознан; по умолчанию 12,0 — уточните по справочнику.';
    return '';
  }
  function ensureModeDefaults() {
    var d = state.design, m = state.modes, t = num(d.thickness);
    if (!isFinite(t) || t <= 0) return;
    if (m.d === '' || m.d == null) { var sd = suggestD(d.method, t, d.joint, num(m.k)); if (sd !== '') m.d = sd; }
    if (d.joint === 'butt') {
      if (!m.bevel) m.bevel = t <= 3 ? 'none' : 'v60';
      if (m.b === '' || m.b == null) m.b = '1';
      if (m.c === '' || m.c == null) m.c = (m.bevel === 'none') ? '0' : '2';
    }
  }
  var MIG_ROWS = [
    { lo: 50, hi: 90, u: 17.5, gas: 6.5, range: '50–90 А', uRange: '17–18 В' },
    { lo: 80, hi: 120, u: 19.0, gas: 8.0, range: '80–120 А', uRange: '18–20 В' },
    { lo: 100, hi: 180, u: 20.5, gas: 9.0, range: '100–180 А', uRange: '19–22 В' },
    { lo: 160, hi: 220, u: 23.5, gas: 11.0, range: '160–220 А', uRange: '21–26 В' },
    { lo: 200, hi: 280, u: 26.5, gas: 13.5, range: '200–280 А', uRange: '25–28 В' },
    { lo: 250, hi: 320, u: 28.5, gas: 15.0, range: '250–320 А', uRange: '27–30 В' },
    { lo: 300, hi: 450, u: 33.0, gas: 17.5, range: '300–450 А', uRange: '30–36 В' }
  ];
  function migRowForCurrent(I) {
    var r;
    if (I < 80) { r = MIG_ROWS[0]; return { u: r.u, gas: r.gas, range: r.range, uRange: r.uRange, approx: I < 50 }; }
    if (I <= 100) r = MIG_ROWS[1];
    else if (I <= 160) r = MIG_ROWS[2];
    else if (I <= 200) r = MIG_ROWS[3];
    else if (I <= 250) r = MIG_ROWS[4];
    else if (I <= 300) r = MIG_ROWS[5];
    else { r = MIG_ROWS[6]; }
    return { u: r.u, gas: r.gas, range: r.range, uRange: r.uRange, approx: I > 450 };
  }
  function tigRow(dm) {
    if (dm <= 2) return { mid: 112, range: '65–160 А', exact: true };
    if (Math.abs(dm - 3) < 1e-6) return { mid: 160, range: '140–180 А', exact: true };
    if (Math.abs(dm - 4) < 1e-6) return { mid: 295, range: '250–340 А', exact: true };
    if (Math.abs(dm - 5) < 1e-6) return { mid: 350, range: '300–400 А', exact: true };
    if (Math.abs(dm - 6) < 1e-6) return { mid: 400, range: '350–450 А', exact: true };
    if (dm < 3.5) return { mid: 160, range: '140–180 А', exact: false };
    if (dm < 4.5) return { mid: 295, range: '250–340 А', exact: false };
    if (dm < 5.5) return { mid: 350, range: '300–400 А', exact: false };
    return { mid: 400, range: '350–450 А', exact: false };
  }

  function calcFail(missing) {
    var text = missing.map(function (x) { return x.label; }).join('; ');
    var el = $('#calcPanel');
    if (el) {
      el.innerHTML = '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Расчёт не выполнен</h2><p class="panel__desc">Не хватает исходных данных.</p></div></div><div class="panel__body"><div class="note note--warn"><strong>Укажите:</strong> ' + esc(text) + '.</div><div class="form-actions" style="margin-top:12px"><button class="btn btn--sm" type="button" data-goto="input">Перейти к исходным данным</button></div></div></div>';
    }
    var first = missing.filter(function (x) { return x.id; })[0];
    if (first) { var f = document.getElementById(first.id); if (f) { f.focus(); if (f.scrollIntoView) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    toast('Расчёт не выполнен: ' + text, true);
  }

  function applyCalc(opts) {
    opts = opts || {};
    ensureModeDefaults();
    var s = state, d = s.design, m = s.modes, mat = s.materials;
    var method = d.method, joint = d.joint, side = d.side;
    var t = num(d.thickness);
    var missing = [];
    if (!isFinite(t) || t <= 0) missing.push({ label: 'толщина s, мм (шаг 01)' });
    var dm = num(m.d);
    if (!isFinite(dm) || dm <= 0) missing.push({ label: 'диаметр d, мм', id: 'm-d' });
    var Fmm = NaN;
    if (isFinite(t) && t > 0) {
      if (joint === 'butt') {
        var b = num(m.b), c = num(m.c);
        if (!isFinite(b) || b < 0) missing.push({ label: 'зазор b, мм', id: 'm-b' });
        else if (m.bevel === 'none') {
          if (b === 0) missing.push({ label: 'зазор b > 0 для стыка без разделки', id: 'm-b' });
          else Fmm = b * t;
        } else {
          if (!isFinite(c) || c < 0) missing.push({ label: 'притупление c, мм', id: 'm-c' });
          else if (m.bevel === 'v60' && t <= c) missing.push({ label: 'притупление c < толщины s (V-разделка)', id: 'm-c' });
          else if (m.bevel === 'x60' && t <= 2 * c) missing.push({ label: 'притупление c < s/2 (X-разделка)', id: 'm-c' });
          else if (m.bevel === 'v60') Fmm = Math.pow(t - c, 2) * Math.tan(Math.PI / 6) + b * t;
          else Fmm = 2 * Math.pow(t / 2 - c, 2) * Math.tan(Math.PI / 6) + b * t;
        }
      } else {
        var kk = num(m.k);
        if (!isFinite(kk) || kk <= 0) missing.push({ label: 'катет шва k, мм', id: 'm-k' });
        else Fmm = kk * kk / 2;
      }
    }
    if (missing.length) { if (!opts.silent) calcFail(missing); return false; }

    var Fcm = Fmm / 100;
    var lines = [], warnings = [];
    var w = function (txt) { warnings.push(txt); };
    var I, U, v, alpha, j = NaN, kEl = NaN, kp = NaN, psi = NaN, gasFlow = NaN;
    var tg30 = nf(Math.tan(Math.PI / 6), 4);
    var geomLine;
    if (joint === 'butt') {
      var bv = num(m.b), cv = num(m.c);
      var gf;
      if (m.bevel === 'v60') gf = 'Fн = (s − c)²·tg30° + b·s = (' + nf(t, 2) + ' − ' + nf(cv, 2) + ')²·' + tg30 + ' + ' + nf(bv, 2) + '·' + nf(t, 2);
      else if (m.bevel === 'x60') gf = 'Fн = 2·(s/2 − c)²·tg30° + b·s = 2·(' + nf(t, 2) + '/2 − ' + nf(cv, 2) + ')²·' + tg30 + ' + ' + nf(bv, 2) + '·' + nf(t, 2);
      else gf = 'Fн = b·s = ' + nf(bv, 2) + '·' + nf(t, 2);
      geomLine = { t: 'Площадь наплавленного металла', f: gf, r: nf(Fmm, 2) + ' мм² = ' + nf(Fcm, 4) + ' см²' };
    } else {
      geomLine = { t: 'Площадь наплавленного металла', f: 'Fн = k²/2 = ' + nf(num(m.k), 2) + '²/2', r: nf(Fmm, 2) + ' мм² = ' + nf(Fcm, 4) + ' см²' };
    }

    if (method === 'rds') {
      var g = findGrade(mat.electrodeGrade);
      if (g) { alpha = g.alpha; kEl = g.kEl; }
      else {
        alpha = isFinite(num(m.alpha)) && num(m.alpha) > 0 ? num(m.alpha) : 9.0;
        kEl = 1.65;
        w('Марка электрода не найдена в табл. 3 S1 — αн принят ' + nf(alpha, 1) + ' г/(А·ч), kэл = 1,65. Уточните по паспорту электрода.');
      }
      I = (20 + 6 * dm) * dm;
      U = 12 + 0.36 * I / dm;
      kp = 0.52;
      v = alpha * I / (7.85 * Fcm * 100);
      var Gn = 785 * Fcm, t0 = Gn / (alpha * I), T = t0 / kp * 60;
      lines.push({ t: 'Ток сварки', f: 'Iсв = (20 + 6·d)·d = (20 + 6·' + nf(dm, 2) + ')·' + nf(dm, 2), r: nf(I, 0) + ' А' });
      lines.push({ t: 'Напряжение дуги', f: 'Uд = 12 + 0,36·Iсв/d = 12 + 0,36·' + nf(I, 0) + '/' + nf(dm, 2), r: nf(U, 1) + ' В' });
      lines.push(geomLine);
      lines.push({ t: 'Скорость сварки', f: 'vсв = αн·Iсв/(γ·Fн·100) = ' + nf(alpha, 1) + '·' + nf(I, 0) + '/(7,85·' + nf(Fcm, 4) + '·100)', r: nf(v, 2) + ' м/ч' });
      lines.push({ t: 'Масса наплавленного металла', f: 'Gн = Fн·100·γ = ' + nf(Fcm, 4) + '·100·7,85', r: nf(Gn, 1) + ' г/м' });
      lines.push({ t: 'Расход электродов', f: 'Gэл = Gн·kэл = ' + nf(Gn, 1) + '·' + nf(kEl, 2), r: nf(Gn * kEl, 1) + ' г/м' });
      lines.push({ t: 'Время сварки 1 м шва', f: 't0 = Gн/(αн·Iсв) = ' + nf(t0 * 60, 1) + ' мин; T = t0/kп, kп = ' + nf(kp, 2), r: 'T = ' + nf(T, 1) + ' мин' });
      if (U < 20 || U > 36) w('Расчётное напряжение Uд = ' + nf(U, 1) + ' В вне справочного диапазона 20–36 В (S1) — проверьте диаметр и тип покрытия электрода.');
      if (t > 3 * dm) w('s > 3d: по S1/S2 ток допускается увеличить на 10–15 % (в расчёте не применено).');
      if (t < 1.5 * dm) w('s < 1,5d: по S1/S2 ток допускается уменьшить на 10–15 % (в расчёте не применено).');
      if (joint === 'tee' || joint === 'corner') w('Для угловых/тавровых швов S1/S2 допускают увеличение тока на 10–15 % (в расчёте не применено).');
      if (d.position !== 'lower') w('Сварка в положении, отличном от нижнего: по S1/S2 ток рекомендуется уменьшить на 10–15 % (по S3/S4 — до 15–25 % для потолочного). При необходимости скорректируйте I вручную.');
      if (g) w('αн и kэл приняты по марке «' + g.name + '» (S1, табл. 3): αн = ' + nf(g.alpha, 1) + ' г/(А·ч), kэл = ' + nf(g.kEl, 2) + '.');
    } else if (method === 'mig') {
      var area = Math.PI * dm * dm / 4;
      j = num(m.j);
      if (!isFinite(j) || j <= 0) j = jMigDefault(dm);
      I = area * j;
      var row = migRowForCurrent(I);
      U = row.u; gasFlow = row.gas; psi = 0.07; kp = 0.585;
      var aR = 3.0 + 0.08 * I / dm;
      alpha = aR * (1 - psi);
      v = alpha * I / (7.85 * Fcm * 100);
      var Gn2 = 785 * Fcm, t02 = Gn2 / (alpha * I), T2 = t02 / kp * 60, gas2 = gasFlow * t02 * 60;
      lines.push({ t: 'Ток сварки', f: 'Iсв = (π·d²/4)·j = (3,1416·' + nf(dm, 2) + '²/4)·' + nf(j, 0), r: nf(I, 0) + ' А' });
      lines.push({ t: 'Напряжение дуги', f: 'Uд — по табл. 11 S1 для тока ' + nf(I, 0) + ' А (диапазон ' + row.range + ' → ' + row.uRange + ')', r: nf(U, 1) + ' В (середина диапазона)' });
      lines.push({ t: 'Коэффициент наплавки', f: 'αр = 3,0 + 0,08·Iсв/d = 3,0 + 0,08·' + nf(I, 0) + '/' + nf(dm, 2) + ' = ' + nf(aR, 2) + '; αн = αр·(1 − ψ), ψ = 0,07', r: nf(alpha, 2) + ' г/(А·ч)' });
      lines.push(geomLine);
      lines.push({ t: 'Скорость сварки', f: 'vсв = αн·Iсв/(γ·Fн·100) = ' + nf(alpha, 2) + '·' + nf(I, 0) + '/(7,85·' + nf(Fcm, 4) + '·100)', r: nf(v, 2) + ' м/ч' });
      lines.push({ t: 'Масса наплавленного металла', f: 'Gн = Fн·100·γ = ' + nf(Fcm, 4) + '·100·7,85', r: nf(Gn2, 1) + ' г/м' });
      lines.push({ t: 'Расход проволоки', f: 'Gпров = Gн·(1 + ψ) = ' + nf(Gn2, 1) + '·1,07', r: nf(Gn2 * 1.07, 1) + ' г/м' });
      lines.push({ t: 'Время сварки 1 м шва', f: 't0 = Gн/(αн·Iсв) = ' + nf(t02 * 60, 1) + ' мин; T = t0/kп, kп = 0,585', r: 'T = ' + nf(T2, 1) + ' мин' });
      lines.push({ t: 'Расход защитного газа', f: 'Vгаз = qгаз·t0 = ' + nf(gasFlow, 1) + ' л/мин · ' + nf(t02 * 60, 1) + ' мин', r: nf(gas2, 0) + ' л/м' });
      if (j < 30 || j > 450) w('Плотность тока j = ' + nf(j, 0) + ' А/мм² вне справочного диапазона S1 (50–250; форсированный 250–450).');
      if (row.approx) w('Ток ' + nf(I, 0) + ' А вне табличных диапазонов табл. 11 S1 — Uд и расход газа приняты по ближайшему диапазону.');
    } else if (method === 'tig') {
      var trow = tigRow(dm);
      I = trow.mid; U = 12.5;
      alpha = isFinite(num(m.alpha)) && num(m.alpha) > 0 ? num(m.alpha) : 8.0;
      gasFlow = t <= 2 ? 9 : 11;
      v = alpha * I / (7.85 * Fcm * 100);
      var Gn3 = 785 * Fcm, t03 = Gn3 / (alpha * I), gas3 = gasFlow * t03 * 60;
      lines.push({ t: 'Ток сварки', f: 'Iсв — по табл. 6 S1 (пост. прямая, d = ' + nf(dm, 2) + ' мм: ' + trow.range + ')', r: nf(I, 0) + ' А (середина диапазона)' });
      lines.push({ t: 'Напряжение дуги', f: 'Uд — S1: 11–14 В при длине дуги 1,5–3 мм', r: '12,5 В (принято)' });
      lines.push(geomLine);
      lines.push({ t: 'Скорость сварки', f: 'vсв = αн·Iсв/(γ·Fн·100) = ' + nf(alpha, 1) + '·' + nf(I, 0) + '/(7,85·' + nf(Fcm, 4) + '·100)', r: nf(v, 2) + ' м/ч' });
      lines.push({ t: 'Масса наплавленного металла', f: 'Gн = Fн·100·γ = ' + nf(Fcm, 4) + '·100·7,85', r: nf(Gn3, 1) + ' г/м' });
      lines.push({ t: 'Расход присадочной проволоки', f: 'Gпр = Gн·kпр.п. = ' + nf(Gn3, 1) + '·1,015', r: nf(Gn3 * 1.015, 1) + ' г/м' });
      lines.push({ t: 'Время горения дуги 1 м шва', f: 't0 = Gн/(αн·Iсв) = ' + nf(Gn3, 1) + '/(' + nf(alpha, 1) + '·' + nf(I, 0) + ')', r: nf(t03 * 60, 1) + ' мин' });
      lines.push({ t: 'Расход защитного газа', f: 'Vгаз = qгаз·t0, qгаз = ' + nf(gasFlow, 0) + ' л/мин (S1, табл. 8: ' + (t <= 2 ? '8–10' : '10–12') + ' л/мин)', r: nf(gas3, 0) + ' л/м' });
      if (!trow.exact) w('Диаметр ' + nf(dm, 2) + ' мм не входит в строки табл. 6 S1 — ток принят по ближайшей строке; проверьте по таблице.');
      if (alpha < 4.2 || alpha > 10) w('αн = ' + nf(alpha, 1) + ' г/(А·ч) вне ориентира 4,2–10 (S1) — уточните по справочнику.');
    } else if (method === 'af') {
      var area2 = Math.PI * dm * dm / 4;
      j = num(m.j);
      if (!isFinite(j) || j <= 0) j = jAfDefault(dm);
      I = area2 * j;
      U = 20 + (0.05 / Math.sqrt(dm)) * I;
      psi = 0.025;
      alpha = isFinite(num(m.alpha)) && num(m.alpha) > 0 ? num(m.alpha) : 12.0;
      v = alpha * I / (7.85 * Fcm * 100);
      var Gn4 = 785 * Fcm, t04 = Gn4 / (alpha * I);
      lines.push({ t: 'Ток сварки', f: 'Iсв = (π·d²/4)·j = (3,1416·' + nf(dm, 2) + '²/4)·' + nf(j, 0), r: nf(I, 0) + ' А' });
      lines.push({ t: 'Напряжение дуги', f: 'Uд = 20 + (0,05/√d)·Iсв = 20 + (0,05/√' + nf(dm, 2) + ')·' + nf(I, 0), r: nf(U, 1) + ' В' });
      lines.push(geomLine);
      lines.push({ t: 'Скорость сварки', f: 'vсв = αн·Iсв/(γ·Fн·100) = ' + nf(alpha, 1) + '·' + nf(I, 0) + '/(7,85·' + nf(Fcm, 4) + '·100)', r: nf(v, 2) + ' м/ч' });
      lines.push({ t: 'Масса наплавленного металла', f: 'Gн = Fн·100·γ = ' + nf(Fcm, 4) + '·100·7,85', r: nf(Gn4, 1) + ' г/м' });
      lines.push({ t: 'Расход проволоки и флюса', f: 'Gпр = Gн·1,025; Gф = Gн·1,2 = ' + nf(Gn4, 1) + '·1,2', r: 'проволока ' + nf(Gn4 * 1.025, 1) + '; флюс ' + nf(Gn4 * 1.2, 1) + ' г/м' });
      lines.push({ t: 'Время горения дуги 1 м шва', f: 't0 = Gн/(αн·Iсв) = ' + nf(Gn4, 1) + '/(' + nf(alpha, 1) + '·' + nf(I, 0) + ')', r: nf(t04 * 60, 1) + ' мин' });
      if (U < 22 || U > 55) w('Uд = ' + nf(U, 1) + ' В вне табличных диапазонов S1 (табл. 17: 22–55 В) — проверьте j и d.');
      w('Для АФ коэффициент наплавки αн в проверенных источниках надёжно не распознан; принято ' + nf(alpha, 1) + ' г/(А·ч) — уточните по справочнику. Плотность тока j принята по табл. 2.8 S4 (для d = 4–5 мм).');
    } else {
      return false;
    }

    m.d = dm;
    m.j = (method === 'mig' || method === 'af') ? round(j, 0) : '';
    m.alpha = round(alpha, 2);
    m.F = round(Fcm, 4);
    m.I = round(I, 1);
    m.U = round(U, 1);
    m.v = round(v, 2);
    m.kEl = isFinite(kEl) ? round(kEl, 2) : '';
    m.kp = isFinite(kp) ? round(kp, 3) : '';
    m.psi = isFinite(psi) ? round(psi, 3) : '';
    m.gasFlow = isFinite(gasFlow) ? round(gasFlow, 1) : '';
    m.lines = lines;
    m.warnings = warnings;
    m.snapshot = { method: method, joint: joint, side: side, thickness: t, d: m.d, bevel: m.bevel, b: m.b, c: m.c, k: m.k, j: m.j, alpha: m.alpha, I: m.I, U: m.U, v: m.v, F: m.F };
    m.calculated = true;
    if (!opts.silent) {
      saveLocalSoon();
      if (state.ui.step === 'modes') renderModes();
      renderChrome();
    }
    return true;
  }

  /* ================= CHROME ================= */

  function renderChrome() {
    STEPS.forEach(function (st) {
      var btn = document.getElementById('stepBtn-' + st);
      if (btn) btn.setAttribute('data-state', stepState(st));
    });
    var pipe = state.design.construction === 'pipe';
    $$('.pipe-only').forEach(function (el) { el.hidden = !pipe; });
    var tEl = $('#f-thickness');
    if (tEl) tEl.setAttribute('aria-invalid', (state.design.thickness !== '' && state.design.thickness != null && !(num(state.design.thickness) > 0)) ? 'true' : 'false');
    var dEl = $('#f-diameter');
    if (dEl) dEl.setAttribute('aria-invalid', (pipe && state.design.diameter !== '' && state.design.diameter != null && !(num(state.design.diameter) > 0)) ? 'true' : 'false');
    renderStepNav();
  }
  function renderStepNav() {
    var nav = $('#stepNav'); if (!nav) return;
    var cur = state.ui.step || 'input', idx = STEPS.indexOf(cur), h = '';
    if (idx > 0) h += '<button class="btn" type="button" data-step="' + STEPS[idx - 1] + '">← ' + esc(STEP_TITLES[STEPS[idx - 1]]) + '</button>';
    if (idx >= 0 && idx < STEPS.length - 1) h += '<button class="btn btn--primary" type="button" data-step="' + STEPS[idx + 1] + '">' + esc(STEP_TITLES[STEPS[idx + 1]]) + ' →</button>';
    nav.innerHTML = h;
  }
  function syncFormFromState() {
    $$('#view-input [data-bind]').forEach(function (el) {
      var path = el.getAttribute('data-bind'), val = getPath(state, path);
      if (el.type === 'checkbox') el.checked = !!val;
      else el.value = (val == null ? '' : val);
    });
    var dl = $('#steelList');
    if (dl) dl.innerHTML = DATA.steels.map(function (x) { return '<option value="' + esc(x) + '"></option>'; }).join('');
    $$('.pipe-only').forEach(function (el) { el.hidden = state.design.construction !== 'pipe'; });
  }
  function go(step) {
    if (STEPS.indexOf(step) < 0) step = 'input';
    state.ui.step = step;
    STEPS.forEach(function (s) {
      var v = document.getElementById('view-' + s);
      if (v) v.hidden = (s !== step);
      var b = document.getElementById('stepBtn-' + s);
      if (b) { if (s === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }
    });
    if (step === 'input') syncFormFromState();
    renderView(step);
    renderChrome();
    saveLocalSoon();
    try { window.scrollTo(0, 0); } catch (err) {}
  }
  function renderView(step) {
    if (step === 'input') { /* статическая форма уже синхронизирована */ }
    else if (step === 'norms') renderNorms();
    else if (step === 'modes') renderModes();
    else if (step === 'control') renderControl();
    else if (step === 'card') renderCard();
    else if (step === 'refs') renderRefs();
  }

  /* ================= FORM HELPERS ================= */

  function fieldNumber(id, label, bind, value, opts) {
    opts = opts || {};
    var v = (value === '' || value == null) ? '' : value;
    var h = '<div class="field"><label for="' + id + '">' + esc(label) + '</label><input id="' + id + '" type="number" inputmode="decimal" data-bind="' + bind + '" value="' + esc(v) + '"';
    if (opts.min != null) h += ' min="' + opts.min + '"';
    if (opts.max != null) h += ' max="' + opts.max + '"';
    if (opts.step != null) h += ' step="' + opts.step + '"';
    h += '>';
    if (opts.hint) h += '<span class="hint">' + esc(opts.hint) + '</span>';
    h += '</div>';
    return h;
  }
  function fieldSelect(id, label, bind, options, value) {
    var h = '<div class="field"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '" data-bind="' + bind + '">';
    options.forEach(function (o) { h += '<option value="' + esc(o[0]) + '"' + (String(value) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; });
    return h + '</select></div>';
  }
  function datalist(id, arr) {
    return '<datalist id="' + id + '">' + arr.map(function (v) { return '<option value="' + esc(v) + '"></option>'; }).join('') + '</datalist>';
  }

  /* ================= NORMS VIEW ================= */

  function extractHtml(e) {
    var doc = DOC[e.doc] || {};
    var badges = [];
    if (e.topic === 'scope') badges.push('<span class="badge">область применения — справочно</span>');
    else if (!e.card) badges.push('<span class="badge">справочно — в карту не войдёт</span>');
    if (e.topic === 'requirements' || e.topic === 'materials') badges.push('<span class="badge badge--steel">технология</span>');
    if (e.topic === 'control') badges.push('<span class="badge badge--weld">контроль</span>');
    if (e.topic === 'reference') badges.push('<span class="badge">справочник</span>');
    if (e.verified === false) badges.push('<span class="badge badge--warn">требует сверки</span>');
    if (e.control) e.control.forEach(function (k) { if (CMAP[k]) badges.push('<span class="badge">' + esc(CMAP[k].abbr) + '</span>'); });
    var h = '<div class="extract" data-extract="' + esc(e.id) + '"><div class="extract__clause">' + esc(clauseLabel(e.clause)) + '</div><div>';
    h += '<p class="extract__quote">' + esc(e.quote) + '</p>';
    if (e.meaning) h += '<p class="extract__meaning">' + esc(e.meaning) + '</p>';
    if (e.footnote) h += '<p class="extract__meaning"><em>' + esc(e.footnote) + '</em></p>';
    h += '<div class="extract__foot">' + badges.join('');
    if (doc.code) h += '<span>' + esc(doc.code) + '</span>';
    if (e.url) h += '<a href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">источник ↗</a>';
    h += '</div></div></div>';
    return h;
  }

  function renderNorms() {
    var s = state, app = computeApplicable(s), diag = normsDiagnostics(s, app);
    var nh = '';
    diag.hints.forEach(function (txt) { nh += '<div class="note' + (s.design.construction === 'pipe' && txt.indexOf('Трубопровод') === 0 ? ' note--warn' : '') + '">' + esc(txt) + '</div>'; });
    diag.warnings.forEach(function (txt) { nh += '<div class="note note--warn">' + esc(txt) + '</div>'; });
    if (!nh) nh = '<div class="note">Документы подобраны по способу сварки, типу соединения и виду конструкции; выдержки приведены дословно с указанием пунктов и источников. Состав можно изменить флажками.</div>';
    $('#normsNotice').innerHTML = nh;

    var excluded = s.docsExclude || [];
    $('#normsCount').textContent = 'Включено ' + app.included.length + ' из ' + app.autoDocs.length + ' · выдержек в карте: ' + app.cardExtracts.length;

    var h = '';
    app.autoDocs.forEach(function (doc) {
      var on = excluded.indexOf(doc.id) < 0;
      var hasAny = EXTRACTS.some(function (e) { return e.doc === doc.id; });
      var docExtracts = EXTRACTS.filter(function (e) {
        if (e.doc !== doc.id) return false;
        if (e.verified === false || e.topic === 'reference') return false;
        if (e.topic === 'scope') return true;
        if (!on) return false;
        return extractMatches(e, s, app.enabled);
      });
      h += '<article class="doc-card' + (on ? '' : ' doc-card--excluded') + '" data-doc-card="' + esc(doc.id) + '">';
      h += '<div class="doc-card__head"><input type="checkbox" id="doc-' + esc(doc.id) + '" data-doc-toggle="' + esc(doc.id) + '"' + (on ? ' checked' : '') + ' aria-label="Включить ' + esc(doc.code) + ' в карту"><div class="doc-card__main">';
      h += '<div class="doc-card__code">' + esc(doc.code) + '</div><div class="doc-card__title">' + esc(doc.title) + '</div>';
      h += '<div class="doc-card__meta">' + esc(doc.role) + '. ' + esc(doc.scope) + '</div>';
      h += '<div class="extract__foot" style="margin-top:7px">';
      h += '<span class="badge badge--steel">' + esc(doc.kind) + '</span>';
      h += on ? '<span class="badge badge--ok">включён в карту</span>' : '<span class="badge">исключён</span>';
      if (!hasAny) h += '<span class="badge badge--warn">реквизиты, цитаты не проверялись</span>';
      h += '<span>' + esc(doc.statusNote || '') + '</span>';
      if (doc.url) h += '<a href="' + esc(doc.url) + '" target="_blank" rel="noopener noreferrer">источник ↗</a>';
      if (doc.altUrl) h += '<a href="' + esc(doc.altUrl) + '" target="_blank" rel="noopener noreferrer">вторая публикация ↗</a>';
      h += '</div></div></div>';
      h += '<div class="doc-card__body">';
      if (!docExtracts.length) {
        h += '<div class="doc-empty">Выдержки по документу в базе не цитировались: документ включён как норматив на метод контроля или как реквизиты. Требования — по проекту и первоисточнику.</div>';
      } else {
        docExtracts.forEach(function (e) { h += extractHtml(e); });
      }
      h += '</div></article>';
    });
    $('#normsList').innerHTML = h;
    renderExtraDocs();
  }

  function renderExtraDocs() {
    var wrap = $('#extraDocs'); if (!wrap) return;
    var list = state.extraDocs || [];
    var empty = $('#extraDocsEmpty'); if (empty) empty.hidden = list.length > 0;
    var h = '';
    list.forEach(function (x, i) {
      h += '<div class="row-edit"><div class="field"><label class="sr-only" for="ed-designation-' + i + '">Обозначение документа ' + (i + 1) + '</label><input id="ed-designation-' + i + '" type="text" data-bind="extraDocs.' + i + '.designation" value="' + esc(x.designation || '') + '" placeholder="СТО, РД, ТУ (обозначение)" autocomplete="off"></div>';
      h += '<div class="field"><label class="sr-only" for="ed-title-' + i + '">Наименование документа ' + (i + 1) + '</label><input id="ed-title-' + i + '" type="text" data-bind="extraDocs.' + i + '.title" value="' + esc(x.title || '') + '" placeholder="Наименование документа" autocomplete="off"></div>';
      h += '<button class="btn btn--sm btn--danger" type="button" data-remove-doc="' + i + '" aria-label="Удалить документ ' + (i + 1) + '">Удалить</button></div>';
    });
    wrap.innerHTML = h;
  }

  /* ================= MODES VIEW ================= */

  function materialsFieldsHtml() {
    var s = state, method = s.design.method, mat = s.materials, h = '';
    if (method === 'rds') {
      var opts = '<option value="">— не выбран —</option>';
      DATA.electrodeTypes.forEach(function (txt) { opts += '<option value="' + esc(txt) + '"' + (mat.electrodeType === txt ? ' selected' : '') + '>' + esc(txt) + '</option>'; });
      h += '<div class="field span-2"><label for="m-electrodeType">Тип электрода по ГОСТ 9467-75</label><select id="m-electrodeType" data-bind="materials.electrodeType">' + opts + '</select></div>';
      h += '<div class="field span-2"><label for="m-electrodeGrade">Марка электрода</label><input id="m-electrodeGrade" type="text" list="electrodeGradeList" data-bind="materials.electrodeGrade" value="' + esc(mat.electrodeGrade || '') + '" placeholder="например, УОНИ 13/55" autocomplete="off">' + datalist('electrodeGradeList', DATA.electrodeGrades.map(function (g) { return g.name; })) + '<span class="hint">Марки из табл. 3 S1 (αн, kэл): ' + esc(DATA.electrodeGrades.map(function (g) { return g.name + ' — αн ' + nf(g.alpha, 1) + ', kэл ' + nf(g.kEl, 2); }).join('; ')) + '.</span></div>';
    } else if (method === 'mig') {
      h += '<div class="field"><label for="m-wireGrade">Сварочная проволока (ГОСТ 2246-70)</label><input id="m-wireGrade" type="text" list="wireGradeList" data-bind="materials.wireGrade" value="' + esc(mat.wireGrade || '') + '" placeholder="например, Св-08Г2С" autocomplete="off">' + datalist('wireGradeList', DATA.wireGrades) + '</div>';
      h += fieldSelect('m-gas', 'Защитный газ', 'materials.gas', [['', '— не выбран —']].concat(DATA.gases.mig.map(function (g) { return [g, g]; })), mat.gas);
    } else if (method === 'tig') {
      h += '<div class="field"><label for="m-wireGrade">Присадочная проволока</label><input id="m-wireGrade" type="text" list="wireGradeList" data-bind="materials.wireGrade" value="' + esc(mat.wireGrade || '') + '" placeholder="для сварки без присадки (ИН) оставьте пустым" autocomplete="off">' + datalist('wireGradeList', DATA.wireGrades) + '<span class="hint">При сварке с присадочным металлом — код ИНп (ГОСТ 14771-76, п. 2).</span></div>';
      h += fieldSelect('m-gas', 'Защитный газ', 'materials.gas', [['', '— не выбран —']].concat(DATA.gases.tig.map(function (g) { return [g, g]; })), mat.gas);
    } else if (method === 'af') {
      h += '<div class="field"><label for="m-wireGrade">Сварочная проволока (ГОСТ 2246-70)</label><input id="m-wireGrade" type="text" list="wireGradeList" data-bind="materials.wireGrade" value="' + esc(mat.wireGrade || '') + '" placeholder="например, Св-08А" autocomplete="off">' + datalist('wireGradeList', DATA.wireGrades) + '</div>';
      h += '<div class="field"><label for="m-flux">Флюс</label><input id="m-flux" type="text" list="fluxList" data-bind="materials.flux" value="' + esc(mat.flux || '') + '" placeholder="например, ОСЦ-45" autocomplete="off">' + datalist('fluxList', DATA.fluxes) + '<span class="hint">Марки флюса — примеры; конкретную марку принимайте по паспорту и проекту.</span></div>';
    }
    return h;
  }

  function modesFieldsHtml() {
    var s = state, d = s.design, m = s.modes, method = d.method, h = '';
    if (d.joint === 'butt') {
      h += fieldSelect('m-bevel', 'Разделка кромок', 'modes.bevel', [['v60', 'V-образная 60°'], ['x60', 'X-образная 60°'], ['none', 'Без скоса кромок']], m.bevel);
      h += fieldNumber('m-b', 'Зазор b, мм', 'modes.b', m.b, { min: 0, max: 30, step: 0.5, hint: 'Зазор между кромками после прихватки.' });
      h += fieldNumber('m-c', 'Притупление c, мм', 'modes.c', m.c, { min: 0, max: 30, step: 0.5, hint: 'Для разделки со скосом; для стыка без разделки не используется.' });
    } else {
      var kh = 'Fн = k²/2 (S4, ф. 2.35) — нормальный угловой шов.';
      if (d.joint === 'lap') kh = 'Для нахлёсточного соединения площадь принята как для одного углового шва (Fн = k²/2); при двух швах удвойте Fн вручную.';
      h += fieldNumber('m-k', 'Катет шва k, мм', 'modes.k', m.k, { min: 1, max: 40, step: 0.5, hint: kh });
    }
    h += fieldNumber('m-d', method === 'rds' ? 'Диаметр электрода d, мм' : 'Диаметр проволоки d, мм', 'modes.d', m.d, { min: 0.3, max: 12, step: 0.1, hint: suggestText(method, num(d.thickness), d.joint, num(m.k)) });
    if (method === 'mig' || method === 'af') h += fieldNumber('m-j', 'Плотность тока j, А/мм²', 'modes.j', m.j, { min: 10, max: 500, step: 1, hint: jHint(method, num(m.d)) });
    h += fieldNumber('m-alpha', 'Коэффициент наплавки αн, г/(А·ч)', 'modes.alpha', m.alpha, { min: 1, max: 40, step: 0.1, hint: alphaHint(method) });
    h += fieldNumber('m-F', 'Площадь наплавленного металла Fн, см²', 'modes.F', m.F, { min: 0.0001, max: 200, step: 0.0001, hint: 'Рассчитывается по геометрии кнопкой «Рассчитать по формулам»; можно исправить вручную.' });
    h += fieldNumber('m-I', 'Сварочный ток Iсв, А', 'modes.I', m.I, { min: 1, max: 5000, step: 1 });
    h += fieldNumber('m-U', 'Напряжение дуги Uд, В', 'modes.U', m.U, { min: 5, max: 100, step: 0.1 });
    h += fieldNumber('m-v', 'Скорость сварки vсв, м/ч', 'modes.v', m.v, { min: 0.01, max: 200, step: 0.1 });
    return h;
  }

  function methodFoldHtml() {
    var h = '<p class="extract__meaning">Справочная инженерная методика для предварительного расчёта; не является требованием ГОСТ/СП. Проверьте результат по ППР и паспортам материалов.</p>';
    h += '<ul class="src-list">' + DATA.calcSources.map(function (s) { return '<li><strong>' + esc(s.id) + '</strong> — ' + esc(s.title) + ' <a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">PDF ↗</a></li>'; }).join('') + '</ul>';
    h += '<p class="extract__meaning">' + DATA.calcNotes.map(function (n) { return esc(n); }).join(' ') + '</p>';
    return h;
  }

  function renderCalcPanel() {
    var el = $('#calcPanel'); if (!el) return;
    var s = state, d = s.design, m = s.modes, der = derivedFigures(s);
    var h = '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Результат расчёта</h2><p class="panel__desc">Предварительные значения; итоговые показатели пересчитываются по текущим полям.</p></div><span class="badge badge--weld">справочно</span></div><div class="panel__body">';
    if (modesStale(s)) h += '<div class="note note--warn" style="margin-bottom:12px"><strong>Расчёт устарел:</strong> изменены ' + esc(modesSnapshotDiff(s).join(', ')) + '. Нажмите «Рассчитать по формулам».</div>';
    if (modesOverrides(s).length) h += '<div class="note note--warn" style="margin-bottom:12px"><strong>Ручная корректировка:</strong> поля ' + esc(modesOverrides(s).join(', ')) + ' отличаются от последнего расчёта; показатели справа пересчитаны по текущим значениям, а выкладки по формулам — по последнему расчёту.</div>';
    if (!m.calculated) {
      h += '<div class="note">Режимы ещё не рассчитаны. Заполните геометрию и диаметр слева и нажмите «Рассчитать по формулам» — приложение подставит I, U, v, Fн и покажет выкладки.</div></div></div>';
      el.innerHTML = h; return;
    }
    var met = [];
    met.push(['Ток Iсв', der.I, 'А', 0]);
    met.push(['Напряжение Uд', der.U, 'В', 1]);
    met.push(['Скорость vсв', der.v, 'м/ч', 2]);
    if (d.method === 'rds') met.push(['Площадь Fн', der.F, 'см²', 4]);
    met.push(['Погонная энергия qп', der.q, 'кДж/см', 1]);
    met.push(['Наплавлено Gн', der.Gn, 'г/м', 1]);
    if (d.method === 'rds') met.push(['Электроды Gэл', der.Gcons, 'г/м', 1]);
    if (d.method === 'mig') met.push(['Проволока Gпров', der.Gcons, 'г/м', 1]);
    if (d.method === 'tig') met.push(['Присадка Gпр', der.Gcons, 'г/м', 1]);
    if (d.method === 'af') { met.push(['Проволока Gпр', der.Gcons, 'г/м', 1]); met.push(['Флюс Gф', der.flux, 'г/м', 1]); }
    if (d.method === 'rds' || d.method === 'mig') met.push(['Время T (1 м)', der.T, 'мин', 1]);
    else met.push(['Дуга t0 (1 м)', isFinite(der.t0) ? der.t0 * 60 : NaN, 'мин', 1]);
    if (d.method === 'mig' || d.method === 'tig') met.push(['Газ', der.gas, 'л/м', 0]);
    if (met.length % 2 === 1) met.push(['Плотность тока j', d.method === 'mig' || d.method === 'af' ? num(m.j) : NaN, 'А/мм²', 0]);
    var mh = met.map(function (x) {
      return '<div class="metric"><div class="metric__label">' + esc(x[0]) + '</div><div class="metric__value">' + nf(x[1], x[3]) + '<span class="metric__unit">' + esc(x[2]) + '</span></div></div>';
    }).join('');
    h += '<div class="metrics">' + mh + '</div>';
    if (m.warnings && m.warnings.length) h += '<div style="margin-top:12px">' + m.warnings.map(function (w) { return '<div class="note note--warn">' + esc(w) + '</div>'; }).join('') + '</div>';
    if (m.lines && m.lines.length) {
      h += '<div style="margin-top:14px"><h3 class="panel__title" style="font-size:14px">Как считалось</h3><div class="calc-lines">';
      m.lines.forEach(function (l) { h += '<div class="calc-line"><div class="calc-line__label">' + esc(l.t) + '</div><div class="calc-line__formula">' + esc(l.f) + '</div><div class="calc-line__value">' + esc(l.r) + '</div></div>'; });
      h += '</div></div>';
    }
    h += '<details class="fold"><summary>Методика, ограничения и источники</summary>' + methodFoldHtml() + '</details>';
    h += '</div></div>';
    el.innerHTML = h;
  }

  function renderModes() {
    ensureModeDefaults();
    var s = state, d = s.design, m = s.modes, method = d.method;
    var notes = [];
    var stale = m.calculated && modesStale(s);
    if (!isFinite(num(d.thickness)) || num(d.thickness) <= 0) notes.push({ w: false, t: 'Сначала укажите толщину s на шаге 01 — от неё зависят рекомендации по диаметру и геометрии шва.' });
    notes.push({ w: false, t: 'Расчёт предварительный, по справочной инженерной методике (S1–S4): нормативных формул режимов в СП 70.13330.2012 и ГОСТах на соединения нет. Значения можно и нужно скорректировать по ППР и опыту технолога.' });
    if (stale) notes.push({ w: true, t: 'Исходные параметры изменились после расчёта (' + modesSnapshotDiff(s).join(', ') + '). Нажмите «Рассчитать по формулам», чтобы обновить режимы.' });
    $('#modesNotice').innerHTML = notes.map(function (n) { return '<div class="note' + (n.w ? ' note--warn' : '') + '">' + esc(n.t) + '</div>'; }).join('');

    var matDesc = {
      rds: 'Тип электрода — по ГОСТ 9467-75; марка — по паспорту и проекту. αн и kэл подставляются из табл. 3 S1, если марка есть в списке.',
      mig: 'Проволока — по ГОСТ 2246-70; газ — по принятому способу (ГОСТ 14771-76: ИП или УП).',
      tig: 'Присадочная проволока (при сварке с присадкой — ИНп) и защитный газ (аргон). Для сварки без присадки (ИН) проволоку не указывают.',
      af: 'Проволока — по ГОСТ 2246-70, флюс — по паспорту и проекту; марка флюса в базе не нормируется.'
    };
    $('#materialsDesc').textContent = matDesc[method] || '';
    $('#materialsFields').innerHTML = materialsFieldsHtml();
    $('#modesFields').innerHTML = modesFieldsHtml();
    renderCalcPanel();
    $('#calcState').textContent = m.calculated ? ('Последний расчёт: d = ' + nf(num(m.d), 2) + ' мм; I = ' + nf(num(m.I), 0) + ' А; U = ' + nf(num(m.U), 1) + ' В') : 'Расчёт ещё не выполнялся';
  }

  /* ================= CONTROL VIEW ================= */

  function renderControl() {
    var s = state, d = s.design, app = computeApplicable(s), cs = controlSummary(s);
    var notes = [];
    if (d.construction === 'mk') notes.push({ w: false, t: 'Для стальных строительных конструкций базовые методы и объёмы установлены СП 70.13330.2012 (табл. 10.6): ВИК — 100 %; УЗК/РК/МК — не менее 0,5 % длины швов и более по указаниям проекта. Окончательно — по проектной документации и ППСР (п. 10.4.3).' });
    else notes.push({ w: true, t: 'Трубопровод: объёмы и нормы контроля по СП 70.13330.2012 не устанавливаются. Проценты объёма и места контроля укажите по проекту и отраслевым НД; в графе «Основание» карты будет указано «по проекту» (или стандарт метода).' });
    if (d.responsibility === 'resp' && d.construction === 'mk') notes.push({ w: false, t: 'Ответственная конструкция: если проект требует проверять соединения физическими методами, СП 70.13330.2012 (п. 4.12.3) устанавливает 5 % (ручная/механизированная сварка) или 2 % (автоматизированная); остальные соединения — по разделу 10.' });
    if (cs.missingVolume) notes.push({ w: true, t: 'Не указан объём для методов: ' + cs.missing.join(', ') + '. Заполните поле «Объём, %» — без него карта не считается готовой.' });
    if (cs.onCount === 0) notes.push({ w: true, t: 'Не выбран ни один метод контроля. Для сварных соединений обычно назначают ВИК; остальные методы — по проекту.' });
    $('#controlNotice').innerHTML = notes.map(function (n) { return '<div class="note' + (n.w ? ' note--warn' : '') + '">' + esc(n.t) + '</div>'; }).join('');
    $('#controlCount').textContent = 'Включено: ' + cs.onCount + ' из ' + CM.length;

    var h = '';
    CM.forEach(function (m) {
      var c = s.control[m.key] || { on: false, volume: '', note: '' };
      var basis = controlBasis(m.key, s, app);
      var hint = d.construction === 'mk' ? m.hintMk : m.hintPipe;
      h += '<div class="method' + (c.on ? ' method--on' : '') + '" data-method="' + m.key + '">';
      h += '<div class="method__head"><input type="checkbox" id="c-' + m.key + '-on" data-method-toggle="' + m.key + '"' + (c.on ? ' checked' : '') + '><label class="method__name" for="c-' + m.key + '-on"><span class="method__abbr">' + esc(m.abbr) + '</span>' + esc(m.name) + '</label></div>';
      h += '<p class="method__about">' + esc(m.about) + '</p>';
      h += '<div class="method__fields"><div class="field"><label for="c-' + m.key + '-volume">Объём, %</label><input id="c-' + m.key + '-volume" type="number" inputmode="decimal" min="0" max="100" step="0.1" data-bind="control.' + m.key + '.volume" value="' + esc(c.volume) + '" placeholder="—"><span class="hint">' + esc(hint) + '</span></div>';
      h += '<div class="field"><label for="c-' + m.key + '-note">Примечание</label><input id="c-' + m.key + '-note" type="text" data-bind="control.' + m.key + '.note" value="' + esc(c.note || '') + '" placeholder="' + esc(defaultControlNote(m.key, d.construction) || 'по проекту') + '"></div></div>';
      var prm = CTRL_PARAMS[m.key] || [];
      if (prm.length) {
        h += '<div class="method__params">' + prm.map(function (x) {
          var v = c.p ? (c.p[x.id] || '') : '';
          return '<div class="field"><label for="c-' + m.key + '-p-' + x.id + '">' + esc(x.label) + '</label><input id="c-' + m.key + '-p-' + x.id + '" type="text" data-bind="control.' + m.key + '.p.' + x.id + '" value="' + esc(v) + '" placeholder="' + esc(x.ph || '') + '" autocomplete="off"></div>';
        }).join('') + '</div>';
      }
      if (basis.items.length) {
        h += '<div class="method__basis"><strong>Основание:</strong>' + basis.items.map(function (e) { return '<div>' + esc(DOC[e.doc].code) + ', ' + esc(clauseLabel(e.clause)) + ' — ' + esc(e.meaning) + '</div>'; }).join('') + '</div>';
      } else {
        h += '<div class="method__basis"><strong>Основание:</strong> по проекту (выдержка в базе не подобрана).</div>';
      }
      h += '</div>';
    });
    $('#methodsList').innerHTML = h;
    renderExtraControl();
  }

  function renderExtraControl() {
    var wrap = $('#extraControl'); if (!wrap) return;
    var list = state.extraControl || [];
    var empty = $('#extraControlEmpty'); if (empty) empty.hidden = list.length > 0;
    var h = '';
    list.forEach(function (x, i) {
      h += '<div class="row-edit row-edit--control">';
      h += '<div class="field"><label class="sr-only" for="ec-name-' + i + '">Наименование операции ' + (i + 1) + '</label><input id="ec-name-' + i + '" type="text" data-bind="extraControl.' + i + '.name" value="' + esc(x.name || '') + '" placeholder="Например, испытание на герметичность" autocomplete="off"></div>';
      h += '<div class="field"><label class="sr-only" for="ec-vol-' + i + '">Объём операции ' + (i + 1) + '</label><input id="ec-vol-' + i + '" type="number" inputmode="decimal" min="0" max="100" step="0.1" data-bind="extraControl.' + i + '.volume" value="' + esc(x.volume || '') + '" placeholder="Объём, %"></div>';
      h += '<div class="field"><label class="sr-only" for="ec-note-' + i + '">Примечание операции ' + (i + 1) + '</label><input id="ec-note-' + i + '" type="text" data-bind="extraControl.' + i + '.note" value="' + esc(x.note || '') + '" placeholder="Основание: проект / НД" autocomplete="off"></div>';
      h += '<button class="btn btn--sm btn--danger" type="button" data-remove-control="' + i + '" aria-label="Удалить операцию ' + (i + 1) + '">Удалить</button></div>';
    });
    wrap.innerHTML = h;
  }

  /* ================= CARD MODEL ================= */

  function buildModesCard(s, der) {
    var d = s.design, m = s.modes;
    var out = { hasData: false, row: null, consLabel: 'Расход', extra: '', note: '' };
    if (!(isFinite(der.I) && isFinite(der.U) && isFinite(der.v) && isFinite(der.F) && der.I > 0 && der.U > 0 && der.v > 0 && der.F > 0)) return out;
    out.hasData = true;
    out.consLabel = d.method === 'rds' ? 'Электроды' : (d.method === 'tig' ? 'Присадка' : 'Проволока');
    out.row = { d: nf(num(m.d), 2), I: nf(der.I, 0), U: nf(der.U, 1), v: nf(der.v, 2), q: nf(der.q, 1), Gn: nf(der.Gn, 1), Gcons: nf(der.Gcons, 1) };
    var bits = [];
    if ((d.method === 'rds' || d.method === 'mig') && isFinite(der.T)) bits.push('полное время сварки 1 м шва T = ' + nf(der.T, 1) + ' мин');
    if (isFinite(der.t0)) bits.push('время горения дуги t0 = ' + nf(der.t0 * 60, 1) + ' мин');
    if (isFinite(der.gas)) bits.push('расход газа ' + nf(der.gas, 0) + ' л/м');
    if (isFinite(der.flux)) bits.push('расход флюса ' + nf(der.flux, 1) + ' г/м');
    out.extra = bits.join('; ');
    out.note = 'Режимы рассчитаны по справочной инженерной методике (S1–S4) и требуют проверки технологом; погонная энергия qп = I·U/v — расчётная величина без КПД дуги.';
    if (modesStale(s)) out.note += ' Внимание: исходные данные изменились после расчёта — требуется пересчёт.';
    if (modesOverrides(s).length) out.note += ' Часть значений изменена вручную: ' + modesOverrides(s).join(', ') + '.';
    return out;
  }

  function jointCaption() {
    var d = state.design, m = state.modes, bits = [];
    if (isFinite(num(d.thickness))) bits.push('s = ' + nf(num(d.thickness), 2) + ' мм');
    if (d.construction === 'pipe' && isFinite(num(d.diameter))) bits.push('D = ' + nf(num(d.diameter), 1) + ' мм');
    if (d.joint === 'butt') {
      if (m.bevel === 'v60' || m.bevel === 'x60') bits.push('α = 60°');
      else if (m.bevel === 'none') bits.push('без скоса кромок');
      if (isFinite(num(m.b))) bits.push('b = ' + nf(num(m.b), 1) + ' мм');
      if (isFinite(num(m.c)) && m.bevel !== 'none') bits.push('c = ' + nf(num(m.c), 1) + ' мм');
    } else if (isFinite(num(m.k))) bits.push('k = ' + nf(num(m.k), 1) + ' мм');
    return 'Схема сварного соединения и размеры разделки' + (bits.length ? ' (' + bits.join('; ') + ')' : '');
  }
  function jointFigureBlocks() {
    var blocks = [];
    if (window.TEHFIG) {
      var d = state.design, m = state.modes;
      var f1 = window.TEHFIG.jointSvg(d, m);
      blocks.push({ t: 'fig', svg: f1.svg, w: f1.w, h: f1.h, caption: 'Рис. 1. ' + jointCaption() + '.' });
      var f2 = window.TEHFIG.positionSvg(d.position);
      blocks.push({ t: 'fig', svg: f2.svg, w: f2.w, h: f2.h, caption: 'Рис. 2. Положение шва при сварке: ' + (positionLabel(d.position) || '—') + '.' });
    }
    return blocks;
  }
  function controlFigureBlock(kind) {
    if (!window.TEHFIG) return { t: 'empty', text: 'Схема контроля недоступна.' };
    var f = window.TEHFIG.controlSvg(kind, state.design, state.modes);
    var title = { vik: 'Схема внешнего осмотра и измерений (ВИК)', uk: 'Схема ультразвукового контроля', rk: 'Схема радиографического контроля', mk: 'Схема магнитопорошкового контроля', pk: 'Схема капиллярного (цветного) контроля', pv: 'Схема испытания на прочность и плотность' }[kind] || 'Схема контроля';
    return { t: 'fig', svg: f.svg, w: f.w, h: f.h, caption: 'Рис. 3. ' + title + '.' };
  }

  var NAKS_DOCS = ['sto_naks_2_6', 'rd0349502', 'rd0361503'];
  function naksExtracts(app) {
    return app.cardExtracts.filter(function (e) { return NAKS_DOCS.indexOf(e.doc) >= 0; });
  }

  function buildTksSections(app) {
    var s = state, d = s.design, meta = s.meta;
    var secs = [sectionConnection(app)];
    secs.push({ num: 2, title: 'Схема сварного соединения', blocks: jointFigureBlocks() });
    var objRows = [
      ['Шифр карты по СТО НАКС 2.6–2026', meta.naksShifr.trim() || '—'],
      ['Вид деятельности', meta.activity.trim() || '—'],
      ['Объект / заказчик', meta.object.trim() || '—'],
      ['Чертёж (обозначение)', meta.drawing.trim() || '—'],
      ['Узел / позиция', meta.node.trim() || '—']
    ];
    if (meta.org.trim()) objRows.push(['Организация-исполнитель', meta.org.trim()]);
    if (d.special.trim()) objRows.push(['Особые условия', d.special.trim()]);
    secs.push({ num: 3, title: 'Объект и исходные данные', blocks: [{ t: 'kv', rows: objRows }] });
    secs.push({ num: 4, title: 'Нормативная документация', blocks: [docsListBlock(app)] });
    secs.push({ num: 5, title: 'Требования НАКС к технологической карте', blocks: [bulletsOrEmpty(naksExtracts(app), 'Требования НАКС в базе не подобраны — уточните по СТО НАКС 2.6–2026 и РД 03-495-02.')] });
    var mat = materialSummary(s);
    var matBlocks = mat.rows.length ? [{ t: 'kv', rows: mat.rows }] : [{ t: 'empty', text: 'Сварочные материалы не указаны — заполните шаг 03.' }];
    if ((meta.naksMatCert || '').trim()) matBlocks.push({ t: 'kv', rows: [['Свидетельство об аттестации сварочных материалов', meta.naksMatCert.trim()]] });
    var matExt = app.cardExtracts.filter(function (e) { return e.topic === 'materials'; });
    if (matExt.length) matBlocks.push(bulletsOrEmpty(matExt, ''));
    secs.push({ num: 6, title: 'Сварочные материалы', blocks: matBlocks });
    var eqRows = [
      ['Сварочное оборудование (тип, марка)', meta.naksEqName.trim() || '—'],
      ['Свидетельство об аттестации сварочного оборудования', meta.naksEqCert.trim() || '—'],
      ['Аттестация технологии сварки (заключение/свидетельство)', meta.naksTechCert.trim() || '—'],
      ['Аттестационный центр', meta.naksTechCenter.trim() || '—']
    ];
    secs.push({ num: 7, title: 'Сварочное оборудование и аттестация (НАКС)', blocks: [{ t: 'kv', rows: eqRows }] });
    var mc = buildModesCard(s, derivedFigures(s));
    var modeBlocks = [];
    if (mc.hasData) {
      modeBlocks.push({ t: 'table', head: ['d, мм', 'Iсв, А', 'Uд, В', 'vсв, м/ч', 'qп, кДж/см', 'Gн, г/м', mc.consLabel + ', г/м'], rows: [[mc.row.d, mc.row.I, mc.row.U, mc.row.v, mc.row.q, mc.row.Gn, mc.row.Gcons]], center: [0, 1, 2, 3, 4, 5, 6] });
      if (mc.extra) modeBlocks.push({ t: 'p', text: mc.extra.charAt(0).toUpperCase() + mc.extra.slice(1) + '.' });
      modeBlocks.push({ t: 'note', text: mc.note });
    } else modeBlocks.push({ t: 'empty', text: 'Режимы сварки не рассчитаны — заполните шаг 03 приложения.' });
    secs.push({ num: 8, title: 'Режимы сварки', blocks: modeBlocks });
    var reqs = app.cardExtracts.filter(function (e) { return e.topic === 'requirements' && NAKS_DOCS.indexOf(e.doc) < 0; });
    secs.push({ num: 9, title: 'Подготовка и технология сварки', blocks: [bulletsOrEmpty(reqs, 'Требования в базе не подобраны — уточните по проекту и ППР.')] });
    var staff = app.cardExtracts.filter(function (e) { return (e.topic === 'requirements' || e.topic === 'control') && NAKS_DOCS.indexOf(e.doc) < 0 && STAFF_RE.test(e.quote + ' ' + e.meaning); });
    var staffRows = [
      ['Сварщик', meta.naksWelder.trim() || '—'],
      ['Шифр клейма сварщика', meta.naksWelderStamp.trim() || '—'],
      ['Удостоверение сварщика (НАКС)', meta.naksWelderCert.trim() || '—'],
      ['Специалист сварочного производства', meta.naksSpec.trim() || '—'],
      ['Удостоверение специалиста сварочного производства', meta.naksSpecCert.trim() || '—']
    ];
    secs.push({ num: 10, title: 'Требования к персоналу', blocks: [{ t: 'kv', rows: staffRows }, bulletsOrEmpty(staff, 'Требования к персоналу — по проекту и НД (в проверенной базе не подобраны).')] });
    var ctrlNames = (app.enabled || []).map(function (k) { return KIND_INFO[k] ? KIND_INFO[k].short : k; });
    var ctrlNote = ctrlNames.length
      ? ('Контроль качества выполняется по отдельным картам контроля: ' + ctrlNames.join(', ') + '. Каждая карта контроля — самостоятельный документ со своим кодом, схемой контроля, нормами и подписями.')
      : 'Методы контроля не назначены — карты контроля не формируются (заполните шаг 04).';
    secs.push({ num: 11, title: 'Последовательность выполнения работ', blocks: [{ t: 'list', ordered: true, items: [
      { text: 'Проверить комплектность документов, сертификаты и паспорта материалов, допуск сварщика и исправность оборудования.' },
      { text: 'Подготовить кромки и прилегающие поверхности к сварке; собрать соединение в соответствии с чертежом и требованиями раздела 9.' },
      { text: 'Выполнить прихватки (если предусмотрены ППР/ППСР) и проверить геометрию собранного соединения.' },
      { text: 'Выполнить сварку по режимам раздела 8 с соблюдением технологических требований раздела 9.' },
      { text: 'Зачистить шов и прилегающую зону, удалить шлак и брызги.' },
      { text: 'Предъявить соединение на контроль по отдельным картам контроля и оформить результаты протоколами (актами).' }
    ] }, { t: 'p', text: ctrlNote }] });
    secs.push({ num: 12, title: 'Документация', blocks: docBlocks(app) });
    var wRow = ['1', meta.naksWelder.trim() || '', meta.naksWelderStamp.trim() || '', meta.naksWelderCert.trim() || '', '«___» ________ 20__ г.', ''];
    secs.push({ num: 13, title: 'Лист ознакомления сварщиков с технологической картой', blocks: [
      { t: 'p', text: 'Сварщики ознакомлены с требованиями настоящей технологической карты (включая изменения) до начала работ; ознакомление подтверждается подписью в настоящем листе.' },
      { t: 'table', head: ['№', 'ФИО сварщика', 'Шифр клейма', 'Удостоверение НАКС №', 'Дата ознакомления', 'Подпись'], rows: [wRow, ['2', '', '', '', '«___» ________ 20__ г.', ''], ['3', '', '', '', '«___» ________ 20__ г.', '']], center: [0, 4] },
      { t: 'note', text: 'Ознакомление сварщиков с технологической картой под подпись — п. 31 ФНП, утв. приказом Ростехнадзора от 11.12.2020 № 519 (документ не действует с 01.03.2026, приведено справочно). В системе НАКС технологическая карта предъявляется при аттестации персонала и проверке готовности технологии.' }
    ] });
    return secs;
  }

  function controlObjectName() {
    var d = state.design, meta = state.meta, extra = [];
    if (d.steel.trim()) extra.push('сталь ' + d.steel.trim());
    if (d.construction === 'pipe' && isFinite(num(d.diameter)) && isFinite(num(d.thickness))) extra.push('D ' + nf(num(d.diameter), 1) + ' × s ' + nf(num(d.thickness), 2) + ' мм');
    var out = jointLabel(d.joint).toLowerCase() + ' сварное соединение' + (extra.length ? ' (' + extra.join(', ') + ')' : '');
    out = out.charAt(0).toUpperCase() + out.slice(1);
    if (meta.node.trim()) out += '; ' + meta.node.trim();
    return out;
  }

  function ctrlEquipment(kind) {
    var parts = [];
    if (kind === 'vik') parts = [cp('vik', 'tools')];
    else if (kind === 'uk') parts = [cp('uk', 'device'), cp('uk', 'probe') ? 'ПЭП ' + cp('uk', 'probe') : ''];
    else if (kind === 'rk') parts = [cp('rk', 'source'), cp('rk', 'film') ? 'плёнка ' + cp('rk', 'film') : ''];
    else if (kind === 'mk') parts = [cp('mk', 'device'), cp('mk', 'medium')];
    else if (kind === 'pk') parts = [
      cp('pk', 'penetrant') ? 'пенетрант ' + cp('pk', 'penetrant') : '',
      cp('pk', 'cleaner') ? 'очиститель ' + cp('pk', 'cleaner') : '',
      cp('pk', 'developer') ? 'проявитель ' + cp('pk', 'developer') : ''
    ];
    else if (kind === 'pv') parts = [cp('pv', 'gauge')];
    var t = parts.filter(function (x) { return !!x; }).join('; ');
    if (!t) t = (state.meta.means || '').trim();
    return t || 'по проекту и ППР';
  }

  function ctrlOpsTable(kind) {
    var mc = METHOD_CARD[kind] || { prep: [], seq: [] }, eq = ctrlEquipment(kind), rows = [];
    mc.prep.forEach(function (t, i) { rows.push(['4.1.' + (i + 1), 'Подготовка к контролю', t, eq]); });
    mc.seq.forEach(function (t, i) { rows.push(['4.2.' + (i + 1), 'Проведение контроля', t, eq]); });
    rows.push(['4.3', 'Оформление результатов', 'Заполнить заключение (акт) по результатам контроля и внести результаты в журнал контроля сварных соединений.', 'Журнал контроля, заключение (протокол)']);
    return { t: 'table', head: ['№', 'Наименование операции', 'Содержание операции, основные требования', 'Оборудование и инструмент'], rows: rows, center: [0] };
  }

  function ctrlSection2Blocks(kind) {
    function g(f) { return cp(kind, f) || '—'; }
    if (kind === 'rk') {
      return [
        { t: 'table', head: ['Источник излучения', 'Фокусное пятно, мм', 'Тип плёнки', 'Тип экрана', 'Напряжение, кВ', 'Ток, мА', 'Время экспозиции, с'],
          rows: [[g('source'), g('focus'), g('film'), g('screen'), g('voltage'), g('current'), g('time')]], center: [1, 4, 5, 6] },
        { t: 'note', text: 'Время экспозиции уточняется пробным просвечиванием для каждой партии плёнки.' }
      ];
    }
    if (kind === 'uk') {
      return [{ t: 'table', head: ['Дефектоскоп', 'Тип ПЭП', 'Рабочая частота, МГц', 'Угол ввода, град'], rows: [[g('device'), g('probe'), g('freq'), g('angle')]], center: [2, 3] }];
    }
    var rows;
    if (kind === 'vik') rows = [['Освещённость, лк', g('light')], ['Шероховатость поверхности', g('rough')], ['Ширина зачистки зоны контроля', g('zone')], ['Средства измерений', g('tools')]];
    else if (kind === 'mk') rows = [['Дефектоскоп / электромагнит', g('device')], ['Индикаторная среда', g('medium')], ['Намагничивание (способ, ток)', g('magnet')], ['Освещённость, лк', g('light')]];
    else if (kind === 'pk') rows = [['Пенетрант', g('penetrant')], ['Очиститель', g('cleaner')], ['Проявитель', g('developer')], ['Освещённость, лк', g('light')], ['Температура поверхности / воздуха', g('temp')]];
    else rows = [['Испытательная среда', g('medium')], ['Испытательное давление, МПа', g('pressure')], ['Время выдержки, ч', g('hold')], ['Средства измерений давления', g('gauge')]];
    return [{ t: 'kv', rows: rows }];
  }

  function ctrlParams3Rows(kind, volText, basisText) {
    function g(f) { return cp(kind, f) || '—'; }
    var rows;
    if (kind === 'rk') rows = [['Требуемая чувствительность (класс)', g('sens')], ['Расстояние от поверхности до плёнки, мм', g('dist')], ['Фокусное расстояние F, мм', g('frd')], ['Формат плёнки, мм', g('format')]];
    else if (kind === 'uk') rows = [['Чувствительность (уровень)', g('sens')], ['Шаг сканирования, мм', g('step')]];
    else rows = [];
    rows.push(['Объём контроля', volText]);
    rows.push(['Основание объёма', basisText]);
    return rows;
  }

  function buildControlSections(kind, app) {
    var s = state, d = s.design, meta = s.meta, c = s.control[kind] || { on: true, volume: '', note: '' };
    var reqs = app.cardExtracts.filter(function (e) { return e.topic === 'requirements' && NAKS_DOCS.indexOf(e.doc) < 0; });
    var surf = reqs.filter(function (e) { return SURF_RE.test(e.quote + ' ' + e.meaning); });
    var otherReq = reqs.filter(function (e) { return surf.indexOf(e) < 0; });
    var ctrlExt = app.cardExtracts.filter(function (e) { return e.topic === 'control' && (!e.control || e.control.indexOf(kind) >= 0); });
    var staff = app.cardExtracts.filter(function (e) { return (e.topic === 'requirements' || e.topic === 'control') && NAKS_DOCS.indexOf(e.doc) < 0 && STAFF_RE.test(e.quote + ' ' + e.meaning); });
    var basis = controlBasis(kind, s, app);
    var volText = (c.volume !== '' && c.volume != null && isFinite(num(c.volume))) ? nf(num(c.volume), 2) + ' %' : '—';
    var th = isFinite(num(d.thickness)) ? nf(num(d.thickness), 2) : '—';
    var dm = (d.construction === 'pipe' && isFinite(num(d.diameter))) ? nf(num(d.diameter), 1) : '—';
    var docCodes = app.included.map(function (doc) { return doc.code; }).join(', ');
    var scheme = { vik: 'внешний осмотр и измерения', uk: 'сканирование вдоль шва', rk: 'просвечивание стыка', mk: 'намагничивание и осмотр', pk: 'нанесение пенетранта и проявителя', pv: 'гидравлическое / пневматическое испытание' }[kind] || 'по схеме контроля';
    var secs = [];
    secs.push({ num: null, title: null, blocks: [{ t: 'kv', rows: [
      ['НАИМЕНОВАНИЕ ПРЕДПРИЯТИЯ', meta.org.trim() || '—'],
      ['НАИМЕНОВАНИЕ ОБЪЕКТА', (meta.object.trim() || '—') + (meta.node.trim() ? '; ' + meta.node.trim() : '')],
      ['НОРМАТИВНЫЕ ДОКУМЕНТЫ', docCodes || '—'],
      ['ШИФР КАРТЫ (СТО НАКС 2.6–2026)', meta.naksShifr.trim() || '—']
    ] }] });
    var objRows = [
      ['ОБЪЕКТ КОНТРОЛЯ', controlObjectName()],
      ['Номинальный диаметр d, мм', dm],
      ['Номинальная толщина стенки S, мм', th],
      ['Тип сварного соединения', jointLabel(d.joint) + (d.joint === 'butt' ? ', кольцевое/стыковое' : '')],
      ['Вид сварки (способ)', METHOD[d.method] ? METHOD[d.method].label + ' — ' + METHOD[d.method].title : '—'],
      ['Материал объекта контроля', d.steel.trim() || '—'],
      ['Оборудование (средство контроля)', ctrlEquipment(kind)],
      ['Схема контроля', scheme]
    ];
    secs.push({ num: 1, title: 'Исходные данные', blocks: [{ t: 'kv', rows: objRows }].concat(jointFigureBlocks()) });
    var s2 = ctrlSection2Blocks(kind);
    if (surf.length) s2.push(bulletsOrEmpty(surf, ''));
    secs.push({ num: 2, title: CTRL_SECTION2[kind] || 'Материалы и режимы контроля', blocks: s2 });
    var p3 = [{ t: 'kv', rows: ctrlParams3Rows(kind, volText, basis.text) }];
    if ((c.note || '').trim()) p3.push({ t: 'p', text: 'Примечание: ' + c.note.trim() });
    secs.push({ num: 3, title: 'Основные параметры контроля', blocks: p3 });
    secs.push({ num: 4, title: 'Перечень операций контроля', blocks: [ctrlOpsTable(kind)] });
    secs.push({ num: 5, title: 'Нормы оценки качества', blocks: [bulletsOrEmpty(ctrlExt, 'Нормы и оценки качества в базе не подобраны — уточните по проекту и НД.')] });
    var persRows = [
      ['Специалист сварочного производства', (meta.naksSpec.trim() || '—') + (meta.naksSpecCert.trim() ? '; удостоверение № ' + meta.naksSpecCert.trim() : '')],
      ['Специалист НК (ФИО, удостоверение)', meta.nkSpec.trim() || '—'],
      ['Лаборатория НК (свидетельство об аттестации)', meta.nkLab.trim() || '—'],
      ['Аттестация технологии сварки', meta.naksTechCert.trim() || '—']
    ];
    secs.push({ num: 6, title: 'Требования к персоналу (НАКС)', blocks: [{ t: 'kv', rows: persRows }, bulletsOrEmpty(staff, 'Требования к персоналу — по проекту и НД (в проверенной базе не подобраны).')] });
    var cond = (meta.conditions || '').trim() || (d.special || '').trim();
    secs.push({ num: 7, title: 'Условия и средства контроля', blocks: [{ t: 'kv', rows: [
      ['Условия контроля', cond || 'по проекту и ППР'],
      ['Средства контроля и измерений', (meta.means || '').trim() || 'по проекту и ППР']
    ] }] });
    secs.push({ num: 8, title: 'Схема контроля', blocks: [controlFigureBlock(kind), { t: 'p', text: 'Схема отражает принципиальную зону контроля и направление воздействия при объёме ' + volText + '; конкретные параметры контроля — по проекту и ППР (методике лаборатории).' }] });
    secs.push({ num: 9, title: 'Требования к сварному соединению и подготовленным кромкам', blocks: [bulletsOrEmpty(otherReq, 'Требования к соединению и кромкам в базе не подобраны — уточните по проекту.')] });
    secs.push({ num: 10, title: 'Нормативные требования НАКС', blocks: [bulletsOrEmpty(naksExtracts(app), 'Требования НАКС в базе не подобраны.')] });
    secs.push({ num: 11, title: 'Документация', blocks: docBlocks(app) });
    return secs;
  }

  function signSection(isControl) {
    var m = state.meta;
    function sig(name, cert) {
      name = String(name || '').trim() || '________________________';
      cert = String(cert || '').trim();
      return cert ? name + '\nуд. № ' + cert : name;
    }
    var labels = isControl
      ? ['Ред.', 'Дата выпуска', 'Составил', 'Проверил', 'Согласовал']
      : ['Ред.', 'Дата выпуска', 'Разработал', 'Проверил', 'Согласовал'];
    return { num: null, title: 'Подписи', blocks: [{ t: 'sign', labels: labels, cells: [String(m.revision || '1').trim() || '1', dashDate(m.date) || '—', sig(m.executor, m.executorCert), sig(m.checker, m.checkerCert), sig(m.approver, m.approverCert)] }] };
  }

  function cardWarnings() {
    var s = state, m = s.modes, w = [];
    if (!m.calculated) w.push('Режимы сварки не рассчитаны по формулам — заполните их на шаге 03.');
    else {
      if (modesStale(s)) w.push('Исходные параметры изменились после расчёта режимов (' + modesSnapshotDiff(s).join(', ') + ') — пересчитайте режимы на шаге 03.');
      if (modesOverrides(s).length) w.push('Часть режимов изменена вручную после расчёта (' + modesOverrides(s).join(', ') + ') — проверьте значения.');
    }
    var cs = controlSummary(s);
    if (cs.missingVolume) w.push('Не указан объём контроля для методов: ' + cs.missing.join(', ') + '.');
    var app = computeApplicable(s);
    if (!app.cardExtracts.length) w.push('В базе не подобрано ни одной нормативной выдержки для текущих параметров — проверьте шаг 02.');
    if (!s.meta.org.trim()) w.push('В шапке карты не указана организация — впишите её на шаге 01.');
    if (s.design.construction === 'pipe' && (!s.design.pipeGroup || !s.design.pipeCategory)) w.push('Для трубопровода не указана группа среды или категория (ГОСТ 32569-2013, п. 5.1) — выберите их на шаге 01.');
    if (!s.meta.naksTechCert.trim() || !s.meta.naksWelder.trim() || !s.meta.naksWelderStamp.trim() || !s.meta.naksWelderCert.trim()) {
      w.push('Не заполнены сведения НАКС: аттестация технологии сварки, сварщик, шифр клейма, удостоверение (шаг 01, блок «Аттестация и персонал (НАКС)»).');
    }
    if (!s.meta.naksShifr.trim()) w.push('Не указан шифр карты по СТО НАКС 2.6–2026 (п. 8.1.2) — заполните его на шаге 01.');
    return w;
  }

  function buildBlankModel(kind) {
    kind = (kind === 'tks' || KIND_INFO[kind]) ? kind : selectedCardKind();
    var s = state, d = s.design, meta = s.meta;
    var app = computeApplicable(s);
    var info = KIND_INFO[kind] || KIND_INFO.tks;
    var isPipe = d.construction === 'pipe';
    var checks = requiredChecks();
    var sections = kind === 'tks' ? buildTksSections(app) : buildControlSections(kind, app);
    sections.push(signSection(kind !== 'tks'));
    var notes = [
      kind === 'tks'
        ? 'Карта подготовлена на бланке по образцу СТК в приложении «Техкарта сварки». Нормативные выдержки проверены 21.12.2026; перед применением проверьте актуальность редакций НД и согласуйте карту в установленном порядке.'
        : 'Операционная технологическая карта подготовлена по образцам операционных карт лаборатории НК: разделы 1 «Исходные данные» — 5 «Нормы оценки качества», подписи «Составил / Проверил». Нормативные выдержки проверены 21.12.2026; перед применением проверьте актуальность редакций НД.',
      'Значения «по проекту/ППР» заполняет технолог — в проверенной базе приложения они не подобраны.'
    ];
    if (isPipe) notes.push('Для трубопроводов основной документ — ГОСТ 32569-2013; для металлоконструкций — СП 70.13330.2012 и стандарты на соединения.');
    notes.push('Оформление — по стандартам НАКС: СТО НАКС 2.6–2026 (п. 8.1.2 — шифр и состав технологической карты), РД 03-495-02 (п. 1.12.2 — карта технологического процесса), РД 03-615-03 (аттестация технологий сварки). Сведения об аттестации технологии, оборудования, материалов и персонала внесены в разделы карты; ФНП (приказ Ростехнадзора от 11.12.2020 № 519) не действует с 01.03.2026 и приведено справочно.');
    if (kind === 'tks' && !buildModesCard(s, derivedFigures(s)).hasData) notes.push('Режимы сварки не рассчитаны — раздел 8 требует заполнения.');
    sections.push({ num: null, title: null, blocks: [{ t: 'note', text: notes.join(' ') }] });
    return {
      kind: kind, isControl: kind !== 'tks', kindCode: info.code,
      code: cardCode(kind), revision: String(meta.revision || '1').trim() || '1',
      titleMain: kind === 'tks' ? info.title : 'ОПЕРАЦИОННАЯ ТЕХНОЛОГИЧЕСКАЯ КАРТА',
      titleSub: kind === 'tks' ? (isPipe ? 'трубопроводов' : 'металлоконструкций') : (CTRL_SUBS[kind] || 'контроля сварных соединений'),
      org: meta.org.trim() || 'Организация: ______________________________',
      dateHuman: dashDate(meta.date),
      sections: sections, checks: checks, warnings: cardWarnings(), ready: checks.every(function (c) { return c.ok; }),
      pageCount: 0
    };
  }

  /* ================= BLANK RENDER ================= */

  function blockEl(b, attr) {
    attr = attr || '';
    if (b.t === 'kv') {
      return '<table class="b-table"' + attr + '>' + b.rows.map(function (r) { return '<tr><td class="lbl">' + esc(r[0]) + '</td><td>' + esc(r[1] == null || r[1] === '' ? '—' : r[1]) + '</td></tr>'; }).join('') + '</table>';
    }
    if (b.t === 'table') {
      var h = '<table class="b-table"' + attr + '><thead><tr>';
      (b.head || []).forEach(function (x) { h += '<th>' + esc(x) + '</th>'; });
      h += '</tr></thead><tbody>';
      (b.rows || []).forEach(function (r) {
        h += '<tr>' + r.map(function (c, ci) { return '<td' + ((b.center && b.center.indexOf(ci) >= 0) ? ' class="c"' : '') + '>' + esc(c == null || c === '' ? '—' : c) + '</td>'; }).join('') + '</tr>';
      });
      return h + '</tbody></table>';
    }
    if (b.t === 'p') return '<p class="b-p"' + attr + '>' + esc(b.text) + '</p>';
    if (b.t === 'empty') return '<p class="b-empty"' + attr + '>' + esc(b.text) + '</p>';
    if (b.t === 'note') return '<div class="b-note"' + attr + '><p>' + esc(b.text) + '</p></div>';
    if (b.t === 'fig') return '<figure class="b-fig"' + attr + '>' + b.svg + '<figcaption>' + esc(b.caption) + '</figcaption></figure>';
    if (b.t === 'sign') {
      var labs = b.labels || ['Ред.', 'Дата выпуска', 'Разработал', 'Проверил', 'Согласовал'];
      var hc = '<table class="b-sign"' + attr + '><thead><tr>';
      labs.forEach(function (l, i) { hc += '<th' + (i === 0 ? ' style="width:8%"' : i === 1 ? ' style="width:15%"' : '') + '>' + esc(l) + '</th>'; });
      hc += '</tr></thead><tbody><tr>';
      b.cells.forEach(function (c, i) { hc += '<td' + (i < 2 ? ' class="c"' : '') + '>' + esc(c).replace(/\n/g, '<br>') + '</td>'; });
      return hc + '</tr></tbody></table>';
    }
    return '';
  }

  function headingHtml(it, attr) {
    return '<h2 class="b-h2"' + (attr || '') + '>' + (it.num != null ? '<span class="b-num">' + esc(it.num) + '</span> ' : '') + esc(it.title) + '</h2>';
  }
  function liInner(x) {
    var h = esc(x.text);
    if (x.ref) h += ' <span class="b-ref">(' + esc(x.ref) + ')</span>';
    if (x.foot) h += '<br><span class="b-ref">' + esc(x.foot) + '</span>';
    return h;
  }
  function itemHtml(it, attr) {
    if (it.k === 'h') return headingHtml(it, attr);
    return blockEl(it.b, attr);
  }

  function flattenSections(model) {
    var items = [];
    model.sections.forEach(function (sec) {
      if (sec.title) items.push({ k: 'h', num: sec.num, title: sec.title });
      (sec.blocks || []).forEach(function (b) {
        if (b.t === 'list') {
          var lid = 'L' + items.length;
          (b.items || []).forEach(function (x, xi) {
            items.push({ k: 'li', listId: lid, ordered: !!b.ordered, index: b.ordered ? xi + 1 : 0, inner: liInner(x) });
          });
          return;
        }
        items.push({ k: 'b', b: b });
      });
      if (sec.pageBreakAfter && items.length) items[items.length - 1].breakAfter = true;
    });
    return items;
  }

  function measureFlow(items, probe) {
    var mm = $('#cardMeasure'); if (!mm) return null;
    mm.innerHTML = '<div class="sheet">' + probe.head + '<div class="b-sheet-body"><div class="b-flow"></div></div>' + probe.foot + '</div>';
    var body = mm.querySelector('.b-sheet-body'), flow = mm.querySelector('.b-flow');
    var avail = body.clientHeight;
    if (!avail) { mm.innerHTML = ''; return null; }
    var html = '', i = 0;
    while (i < items.length) {
      var it = items[i];
      if (it.k === 'li') {
        var j = i, lis = '';
        while (j < items.length && items[j].k === 'li' && items[j].listId === it.listId) { lis += '<li data-mi="' + j + '">' + items[j].inner + '</li>'; j++; }
        var tag = it.ordered ? 'ol' : 'ul';
        html += '<' + tag + ' class="b-list">' + lis + '</' + tag + '>';
        i = j;
      } else { html += itemHtml(it, ' data-mi="' + i + '"'); i++; }
    }
    flow.innerHTML = html;
    var met = new Array(items.length), els = flow.querySelectorAll('[data-mi]');
    for (var k = 0; k < els.length; k++) {
      var el = els[k], r = el.getBoundingClientRect(), cs = window.getComputedStyle(el);
      var h = r.height, mt = parseFloat(cs.marginTop) || 0, mb = parseFloat(cs.marginBottom) || 0;
      var idx = Number(el.getAttribute('data-mi'));
      if (el.tagName === 'LI') met[idx] = { h: h + mb, mt: 0, mb: 0 };
      else met[idx] = { h: h, mt: mt, mb: mb };
    }
    mm.innerHTML = '';
    return { met: met, avail: avail };
  }

  function paginate(items, met, avail) {
    var pages = [], cur = [], used = 0, cap = avail - 16;
    function cost(first, prevIt, prevMet, it, m) {
      var gap;
      if (it.k === 'h') { gap = first ? 0 : Math.max(prevMet.mb, m.mt); return gap + m.h; }
      if (it.k === 'li') {
        var start = first || prevIt.k !== 'li' || prevIt.listId !== it.listId;
        gap = start ? (first ? 0 : Math.max(prevMet.mb, 3)) + 3 : 0;
        return gap + m.h;
      }
      gap = first ? m.mt : Math.max(prevMet.mb, m.mt);
      return gap + m.h;
    }
    for (var i = 0; i < items.length; i++) {
      var it = items[i], m = met[i] || { h: 0, mt: 0, mb: 0 };
      var first = cur.length === 0;
      var prevIt = first ? null : items[cur[cur.length - 1]], prevMet = first ? null : (met[cur[cur.length - 1]] || { h: 0, mt: 0, mb: 0 });
      var add = cost(first, prevIt, prevMet, it, m);
      if (it.k === 'h' && !first && used + add <= cap && i + 1 < items.length && items[i + 1].k !== 'h') {
        var nm = met[i + 1] || { h: 0, mt: 0, mb: 0 };
        var nadd = cost(false, it, m, items[i + 1], nm);
        if (used + add + nadd > cap) {
          pages.push(cur); cur = []; used = 0; first = true;
          add = cost(true, null, null, it, m);
        }
      }
      if (!first && cur.length && used + add > cap) {
        pages.push(cur); cur = []; used = 0;
        add = cost(true, null, null, it, m);
      }
      cur.push(i); used += add;
      if (it.k === 'li' && (i + 1 >= items.length || items[i + 1].k !== 'li' || items[i + 1].listId !== it.listId)) used += 8;
      if (it.breakAfter) { pages.push(cur); cur = []; used = 0; }
    }
    if (cur.length) pages.push(cur);
    return pages;
  }

  function pageFlowHtml(items, page) {
    var h = '', i = 0;
    while (i < page.length) {
      var it = items[page[i]];
      if (it.k === 'li') {
        var j = i, inner = '', startIdx = it.index;
        while (j < page.length && items[page[j]].k === 'li' && items[page[j]].listId === it.listId) {
          inner += '<li>' + items[page[j]].inner + '</li>';
          j++;
        }
        var tag = it.ordered ? 'ol' : 'ul';
        var start = (it.ordered && startIdx > 1) ? ' start="' + startIdx + '"' : '';
        h += '<' + tag + ' class="b-list"' + start + '>' + inner + '</' + tag + '>';
        i = j;
      } else {
        h += itemHtml(it, '');
        i++;
      }
    }
    return h;
  }

  function sheetChrome(model, pageNo, total) {
    var head = '<div class="b-sheet-head"><table class="b-head"><tr>';
    head += '<td class="b-head__org" rowspan="3">' + esc(model.org) + '</td>';
    head += '<td class="b-head__title">' + esc(model.titleMain) + '<span class="b-head__sub">' + esc(model.titleSub) + '</span></td></tr>';
    head += '<tr><td class="b-head__meta"><div class="b-head__meta-row"><span class="b-head__rev">Ред. ' + esc(model.revision) + '</span><span class="b-head__code">' + esc(model.code) + '</span></div></td></tr>';
    head += '<tr><td class="b-head__meta"><div class="b-head__meta-row"><span class="b-head__pages">Лист ' + pageNo + ' из ' + total + '</span><span>' + (model.dateHuman ? 'Дата выпуска ' + esc(model.dateHuman) : 'Дата выпуска «___» __________ 20___ г.') + '</span></div></td></tr>';
    head += '</table></div>';
    var foot = '<div class="b-sheet-foot"><span>' + esc(model.code) + '</span><span>Ред. ' + esc(model.revision) + ' · Лист ' + pageNo + ' из ' + total + '</span></div>';
    return { head: head, foot: foot };
  }
  function sheetHtml(model, flowHtml, pageNo, total) {
    var ch = sheetChrome(model, pageNo, total);
    var h = '<div class="sheet">' + ch.head;
    h += '<div class="b-sheet-body"><div class="b-flow">' + (flowHtml || '<p class="b-empty">Данных для карты пока нет — заполните шаги 01–04.</p>') + '</div></div>';
    h += ch.foot + '</div>';
    return h;
  }

  function cardHtml(model) {
    var items = flattenSections(model);
    var pages;
    try {
      var mm = measureFlow(items, sheetChrome(model, 1, 99));
      pages = mm ? paginate(items, mm.met, mm.avail) : null;
    } catch (err) { pages = null; }
    if (!pages || !pages.length) pages = [items.map(function (_, i) { return i; })];
    model.pageCount = pages.length;
    var total = pages.length, h = '<div class="b-doc">';
    for (var pi = 0; pi < pages.length; pi++) h += sheetHtml(model, pageFlowHtml(items, pages[pi]), pi + 1, total);
    return h + '</div>';
  }
  /* ================= CARD READINESS ================= */

  function readinessHtml(model) {
    var total = model.checks.length, okN = model.checks.filter(function (c) { return c.ok; }).length;
    var pct = total ? Math.round(okN / total * 100) : 0;
    var h = '<div class="ready"><span class="ready__text"><strong>Готовность карты:</strong> ' + okN + ' из ' + total + ' обязательных пунктов</span><div class="ready__bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + okN + '" aria-label="Готовность карты"><div class="ready__fill" style="width:' + pct + '%"></div></div><span class="badge ' + (model.ready ? 'badge--ok' : 'badge--warn') + '">' + (model.ready ? 'можно печатать' : 'есть пробелы') + '</span></div>';
    var notes = [];
    model.checks.filter(function (c) { return !c.ok; }).forEach(function (c) {
      notes.push('<li><span class="mk mk--bad">!</span><span>' + esc(c.label) + ' — <button type="button" class="linklike" data-goto="' + c.step + '" data-focus="' + esc(c.focus || '') + '">заполнить</button></span></li>');
    });
    (model.warnings || []).forEach(function (w) { notes.push('<li><span class="mk mk--bad">!</span><span>' + esc(w) + '</span></li>'); });
    if (notes.length) h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title" style="font-size:15px">Что поправить перед печатью</h2></div></div><div class="panel__body"><ul class="checklist">' + notes.join('') + '</ul></div></div>';
    else h += '<div class="note note--ok" style="margin-bottom:14px">Все обязательные пункты заполнены — карту можно печатать и выгружать в RTF.</div>';
    return h;
  }

  function renderCard() {
    var tabs = cardKindsAvailable();
    var kind = selectedCardKind();
    if (tabs.indexOf(kind) < 0) kind = 'tks';
    state.ui.cardDoc = kind;
    var tabsEl = $('#cardTabs');
    if (tabsEl) {
      tabsEl.innerHTML = tabs.map(function (k) {
        var info = KIND_INFO[k] || KIND_INFO.tks;
        return '<button type="button" class="card-tab" role="tab" data-card-kind="' + k + '" aria-selected="' + (k === kind ? 'true' : 'false') + '">' + esc(info.short) + ' <span class="card-tab__code">' + esc(cardCode(k)) + '</span></button>';
      }).join('');
    }
    var model = buildBlankModel(kind);
    var html = cardHtml(model);
    var prev = $('#cardPreview'); if (prev) prev.innerHTML = html;
    var pr = $('#printRoot'); if (pr) pr.innerHTML = html;
    var stamp = $('#cardStamp');
    if (stamp) {
      var okN = model.checks.filter(function (c) { return c.ok; }).length;
      var info = KIND_INFO[kind] || KIND_INFO.tks;
      stamp.textContent = (model.ready ? 'готова к печати' : ('черновик: ' + okN + ' из ' + model.checks.length)) + ' · ' + info.short + ' · ' + model.pageCount + ' л.';
      stamp.className = 'badge ' + (model.ready ? 'badge--ok' : 'badge--warn');
    }
    var rd = $('#cardReadiness'); if (rd) rd.innerHTML = readinessHtml(model);
  }

  /* ================= RTF EXPORT ================= */

  function rtfEsc(text) {
    var s = String(text == null ? '' : text), out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i), code = s.charCodeAt(i);
      if (ch === '\\' || ch === '{' || ch === '}') out += '\\' + ch;
      else if (ch === '\n') out += '\\line ';
      else if (code < 128) out += ch;
      else out += '\\u' + (code > 32767 ? code - 65536 : code) + '?';
    }
    return out;
  }
  function rPar(text, opts) {
    opts = opts || {};
    var p = '\\pard' + (opts.align === 'c' ? '\\qc' : opts.align === 'r' ? '\\qr' : '\\ql') + '\\sa' + (opts.sa == null ? 60 : opts.sa) + '\\sb' + (opts.sb || 0) + '\\fs' + (opts.fs || 20) + ' ';
    if (opts.b) p += '\\b ' + rtfEsc(text) + '\\b0';
    else p += rtfEsc(text);
    return p + '\\par\n';
  }
  function rHead(text) { return '\\pard\\keepn\\sb220\\sa80\\fs22 \\b ' + rtfEsc(text) + '\\b0\\par\n'; }
  function rSubHead(text) { return '\\pard\\keepn\\sb120\\sa40\\fs20 \\b ' + rtfEsc(text) + '\\b0\\par\n'; }
  function rtfTable(widths, rows, opts) {
    opts = opts || {};
    var out = '';
    rows.forEach(function (cells, ri) {
      var isHead = opts.header && ri === 0;
      var def = '\\trowd\\trgaph80\\trleft0\\trpaddl80\\trpaddr80\\trpaddfl3\\trpaddfr3\\trpaddt35\\trpaddb35\\trpaddft3\\trpaddfb3';
      var x = 0;
      widths.forEach(function (w) {
        x += w;
        if (isHead) def += '\\clcbpat4';
        def += '\\clbrdrt\\brdrs\\brdrw10\\clbrdrl\\brdrs\\brdrw10\\clbrdrb\\brdrs\\brdrw10\\clbrdrr\\brdrs\\brdrw10\\cellx' + x;
      });
      out += def + '\n';
      cells.forEach(function (cell, ci) {
        var c = (cell && typeof cell === 'object') ? cell : { text: cell };
        var bold = c.bold != null ? c.bold : isHead;
        var align = c.align || ((opts.centerCols && opts.centerCols.indexOf(ci) >= 0) ? 'c' : 'l');
        out += '\\pard\\intbl' + (align === 'c' ? '\\qc' : '\\ql') + '\\fs' + (opts.fs || 18) + (bold ? ' \\b ' : ' ') + rtfEsc(c.text == null ? '' : c.text) + (bold ? '\\b0' : '') + '\\cell\n';
      });
      out += '\\row\n';
    });
    out += '\\pard\\sa60\\fs2 \\par\n';
    return out;
  }

  function fitWidths(n, W) {
    var out = [], base = Math.floor(W / n);
    for (var i = 0; i < n - 1; i++) out.push(base);
    out.push(W - base * (n - 1));
    return out;
  }

  function buildBlankRtf(model, imgs) {
    var W = 9864, r = '', figIdx = 0;
    r += '{\\rtf1\\ansi\\ansicpg1251\\deff0\\uc1\n';
    r += '{\\fonttbl{\\f0\\fnil\\fcharset204 Arial;}}\n';
    r += '{\\colortbl;\\red13\\green102\\blue133;\\red58\\green70\\blue77;\\red246\\green244\\blue238;\\red233\\green239\\blue241;}\n';
    r += '\\paperw11906\\paperh16838\\margl1021\\margr1021\\margt1021\\margb1021\n';
    var wl = 3400, wr = W - wl;
    r += rtfTable([wl, wr], [
      [{ text: model.org, bold: true }, { text: model.titleMain + '\n' + model.titleSub, bold: true, align: 'c' }],
      [{ text: 'Код: ' + model.code, align: 'c' }, { text: 'Ред. ' + model.revision, align: 'c' }],
      [{ text: 'Дата выпуска: ' + (model.dateHuman || '«___» __________ 20___ г.'), align: 'c' }, { text: model.kindCode, align: 'c' }]
    ], { fs: 18, centerCols: [0, 1] });

    model.sections.forEach(function (sec) {
      if (sec.title) r += rHead((sec.num != null ? sec.num + '. ' : '') + sec.title);
      (sec.blocks || []).forEach(function (b) {
        if (b.t === 'kv') {
          var w1 = Math.round(W * 0.31);
          r += rtfTable([w1, W - w1], b.rows.map(function (x) { return [{ text: x[0], bold: true }, x[1] == null || x[1] === '' ? '—' : String(x[1])]; }), { fs: 18 });
        } else if (b.t === 'table') {
          var rows = [b.head || []];
          (b.rows || []).forEach(function (x) { rows.push(x.map(function (c) { return c == null || c === '' ? '—' : String(c); })); });
          r += rtfTable(fitWidths(rows[0].length, W), rows, { header: true, fs: 17, centerCols: b.center || [] });
        } else if (b.t === 'p') {
          r += rPar(b.text, { fs: 19, sa: 60 });
        } else if (b.t === 'empty') {
          r += '\\pard\\i\\fs18 ' + rtfEsc(b.text) + '\\i0\\par\n';
        } else if (b.t === 'note') {
          r += rPar(b.text, { fs: 16, sa: 80 });
        } else if (b.t === 'list') {
          (b.items || []).forEach(function (x, i) {
            var t = (b.ordered ? (i + 1) + '. ' : '– ') + x.text + (x.ref ? ' (' + x.ref + ')' : '') + (x.foot ? ' — ' + x.foot : '');
            r += rPar(t, { fs: 18, sa: 40 });
          });
        } else if (b.t === 'fig') {
          var im = imgs && imgs[figIdx];
          figIdx++;
          if (im) {
            r += '\\pard\\qc\\sb40\\sa30 {\\pict\\pngblip\\picw' + im.w + '\\pich' + im.h + '\\picwgoal' + im.wgoal + '\\pichgoal' + im.hgoal + '\n' + im.hex + '}\\par\n';
          }
          r += rPar(b.caption + (im ? '' : ' (схема приведена в печатной/PDF-версии карты)'), { align: 'c', fs: 15, sa: 80 });
        } else if (b.t === 'sign') {
          var srows = [(b.labels || ['Ред.', 'Дата выпуска', 'Разработал', 'Проверил', 'Согласовал']).slice()];
          srows.push(b.cells.map(function (c) { return String(c); }));
          r += rtfTable([900, 1500, 2488, 2488, W - 7376], srows, { header: true, fs: 17, centerCols: [0, 1] });
        }
      });
    });
    r += '{\\footer\\pard\\qc\\fs14 ' + rtfEsc(model.code) + ' · Ред. ' + rtfEsc(model.revision) + ' · Стр. {\\field{\\*\\fldinst PAGE}} из {\\field{\\*\\fldinst NUMPAGES}}\\par}\n';
    r += '}';
    return r;
  }

  /* ---------- схемы в RTF (SVG → PNG через canvas) ---------- */

  function figuresOfModel(model) {
    var out = [];
    model.sections.forEach(function (sec) {
      (sec.blocks || []).forEach(function (b) { if (b.t === 'fig') out.push(b); });
    });
    return out;
  }
  function dataUrlToHex(durl) {
    var b64 = String(durl || '').split(',')[1] || '';
    var bin = atob(b64), out = '';
    for (var i = 0; i < bin.length; i++) {
      var h = bin.charCodeAt(i).toString(16);
      out += h.length < 2 ? '0' + h : h;
    }
    return out;
  }
  function svgToPng(svg, w, h, scale) {
    return new Promise(function (resolve) {
      try {
        var img = new Image(), sc = scale || 2;
        img.onload = function () {
          try {
            var c = document.createElement('canvas');
            c.width = Math.round(w * sc); c.height = Math.round(h * sc);
            var ctx = c.getContext('2d');
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0, c.width, c.height);
            resolve({ dataUrl: c.toDataURL('image/png'), w: c.width, h: c.height });
          } catch (err) { resolve(null); }
        };
        img.onerror = function () { resolve(null); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      } catch (err) { resolve(null); }
    });
  }
  function rtfImages(model) {
    var figs = figuresOfModel(model);
    return Promise.all(figs.map(function (b) { return svgToPng(b.svg, b.w, b.h, 2); })).then(function (res) {
      return res.map(function (x) {
        if (!x) return null;
        var wgoal = 5100;
        return { w: x.w, h: x.h, hex: dataUrlToHex(x.dataUrl), wgoal: wgoal, hgoal: Math.round(wgoal * x.h / x.w) };
      });
    });
  }

  /* ================= REFS VIEW ================= */

  function renderRefs() {
    var tabs = ['norms', 'materials', 'method', 'about'];
    var tab = tabs.indexOf(state.ui.refTab) >= 0 ? state.ui.refTab : 'norms';
    $$('.pill[data-ref]').forEach(function (p) { p.setAttribute('aria-pressed', p.getAttribute('data-ref') === tab ? 'true' : 'false'); });
    var el = $('#refContent'); if (!el) return;
    if (tab === 'norms') { el.innerHTML = normsRefShell(); renderRefList(); }
    else if (tab === 'materials') el.innerHTML = materialsRefHtml();
    else if (tab === 'method') el.innerHTML = methodRefHtml();
    else el.innerHTML = aboutRefHtml();
  }

  function normsRefShell() {
    var docOpts = '<option value="all">Все документы (' + EXTRACTS.length + ')</option>' + DOCS.map(function (d) {
      var n = EXTRACTS.filter(function (e) { return e.doc === d.id; }).length;
      return '<option value="' + esc(d.id) + '"' + (state.ui.refDoc === d.id ? ' selected' : '') + '>' + esc(d.code) + ' (' + n + ')</option>';
    }).join('');
    return '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Нормативная база приложения</h2><p class="panel__desc">' + EXTRACTS.length + ' записей по ' + DOCS.length + ' документам. Каждая цитата снабжена пунктом, смыслом и ссылкой на публикацию, по которой она сверена 21.12.2026.</p></div></div><div class="panel__body">' +
      '<div class="filter-row"><div class="field"><label for="refSearch">Поиск по цитатам, пунктам и документам</label><input id="refSearch" type="search" data-ref-query value="' + esc(state.ui.refQuery || '') + '" placeholder="например, 10.4.3, 0,5 %, трещины"></div>' +
      '<div class="field field--narrow"><label for="refDoc">Документ</label><select id="refDoc" data-ref-doc>' + docOpts + '</select></div></div>' +
      '<div id="refList"></div></div></div>';
  }

  function renderRefList() {
    var box = $('#refList'); if (!box) return;
    var q = String(state.ui.refQuery || '').trim().toLowerCase();
    var docId = state.ui.refDoc || 'all';
    var list = EXTRACTS.filter(function (e) {
      if (docId !== 'all' && e.doc !== docId) return false;
      if (!q) return true;
      var doc = DOC[e.doc] || {};
      var hay = [e.id, e.clause, e.quote, e.meaning, doc.code, doc.title, e.footnote || ''].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    if (!list.length) { box.innerHTML = '<div class="doc-empty">Ничего не найдено. Измените запрос или выберите другой документ.</div>'; return; }
    var groups = {};
    list.forEach(function (e) { (groups[e.doc] = groups[e.doc] || []).push(e); });
    var h = '<p class="extract__meaning" style="margin-bottom:10px">Показано записей: ' + list.length + ' из ' + EXTRACTS.length + '.</p>';
    DOCS.forEach(function (doc) {
      var arr = groups[doc.id]; if (!arr) return;
      h += '<article class="doc-card" style="margin-bottom:12px"><div class="doc-card__head"><div class="doc-card__main"><div class="doc-card__code">' + esc(doc.code) + '</div><div class="doc-card__title">' + esc(doc.title) + '</div><div class="doc-card__meta">' + esc(doc.statusNote || '');
      if (doc.url) h += ' <a href="' + esc(doc.url) + '" target="_blank" rel="noopener noreferrer">источник ↗</a>';
      if (doc.altUrl) h += ' <a href="' + esc(doc.altUrl) + '" target="_blank" rel="noopener noreferrer">вторая публикация ↗</a>';
      h += '</div></div></div><div class="doc-card__body">' + arr.map(extractHtml).join('') + '</div></article>';
    });
    box.innerHTML = h;
  }

  function materialsRefHtml() {
    var h = '<div class="note" style="margin-bottom:16px">Справочник не предписывает марку материала: выбор — по проекту, ГОСТ 9467-75 / ГОСТ 2246-70 и паспортам. Значения αн и kэл — из табл. 3 S1 (справочная методика расчёта).</div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Электроды для РДС (ГОСТ 9467-75)</h2><p class="panel__desc">Типы электродов по п. 2 ГОСТ 9467-75.</p></div></div><div class="panel__body"><ul class="src-list" style="font-size:13.5px">' + DATA.electrodeTypes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="extract__meaning">Цитата — «Нормативная база», запись 9467-02.</p></div></div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Марки электродов: αн и kэл</h2><p class="panel__desc">S1, табл. 3 (справочно). Для остальных марок задайте αн вручную.</p></div></div><div class="panel__body"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Марка</th><th>αн, г/(А·ч)</th><th>kэл</th><th>Примечание</th></tr></thead><tbody>' + DATA.electrodeGrades.map(function (g) { return '<tr><td><strong>' + esc(g.name) + '</strong></td><td class="num">' + nf(g.alpha, 1) + '</td><td class="num">' + nf(g.kEl, 2) + '</td><td>' + esc(g.note) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Сварочная проволока (ГОСТ 2246-70)</h2><p class="panel__desc">Марки по п. 1.1; сортамент диаметров 0,3–12,0 мм (табл. 1).</p></div></div><div class="panel__body"><p style="font-size:13.5px">Низкоуглеродистые и легированные марки: ' + esc(DATA.wireGrades.join(', ')) + '.</p><p class="extract__meaning">Назначение проволоки (сварка/наплавка или изготовление электродов — «Э») и омеднение «(О)» — п. 1.2, 1.3 ГОСТ 2246-70.</p></div></div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Защитные газы и флюсы</h2><p class="panel__desc">Коды способов — ГОСТ 14771-76, п. 2: ИН, ИНп, ИП, УП.</p></div></div><div class="panel__body"><div class="kv"><dt>МИГ/МАГ</dt><dd>' + esc(DATA.gases.mig.join('; ')) + '</dd><dt>ТИГ</dt><dd>' + esc(DATA.gases.tig.join('; ')) + '</dd><dt>Флюсы (примеры марок)</dt><dd>' + esc(DATA.fluxes.join(', ')) + '</dd></div><p class="extract__meaning" style="margin-top:8px">Марка газа и флюса принимается по проекту и паспорту; конкретные марки флюса в нормативной базе приложения не нормируются.</p></div></div>';
    return h;
  }

  function methodRefHtml() {
    var h = '<div class="note" style="margin-bottom:16px"><strong>Это справочная инженерная методика</strong> для предварительного расчёта режимов, а не требования ГОСТ/СП. Нормативных формул режимов и допустимых значений погонной энергии в проверенных СП 70.13330.2012 и ГОСТах на соединения нет.</div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Что применяется в расчёте</h2><p class="panel__desc">Диапазоны коэффициентов и поправки — по источникам S1–S4; приложение использует середины диапазонов и не применяет поправки автоматически.</p></div></div><div class="panel__body"><div class="kv">';
    var rows = [
      ['Общее', 'Fн — по геометрии шва (V/X-разделка 60°, без скоса, угловой шов Fн = k²/2). Gн = Fн·100·γ, γ = 7,85 г/см³. vсв = αн·Iсв/(γ·Fн·100). qп = I·U/v (кДж/см, без КПД дуги).'],
      ['РДС', 'd — по толщине (S1, табл. 1) или катету (S3, табл. 2). Iсв = (20 + 6·d)·d. Uд = 12 + 0,36·Iсв/d. αн — по марке электрода (S1, табл. 3: 8,0–10,0), kэл = 1,6–1,8. t0 = Gн/(αн·Iсв); T = t0/kп, kп = 0,50–0,55. Поправки к току: S > 3d +10–15 %; S < 1,5d −10–15 %; угловые +10–15 %; вертикаль/потолок −10–15 %.'],
      ['МИГ/МАГ', 'd — по толщине (S1, табл. 9). Iсв = (π·d²/4)·j; j — табл. 10 S1 (50–250; форсированный 250–450 А/мм²). Uд и расход газа — табл. 11 S1. αр = 3,0 + 0,08·Iсв/d; αн = αр·(1 − ψ), ψ = 0,05–0,08. Gпров = Gн·(1 + ψ). T = t0/kп, kп = 0,57–0,60. Вылет 8–15 мм, дуга 1,5–4 мм, обратная полярность.'],
      ['ТИГ', 'd — табл. 5 S1. Iсв — табл. 6 S1 (пост. прямая). Uд = 11–14 В. αн = 4,2–10 г/(А·ч) (уточняется). Gпр = Gн·1,01–1,02. Расход аргона — табл. 8 S1: 8–10 л/мин при S = 0,8–2 мм, 10–12 л/мин при S = 4–6 мм.'],
      ['АФ', 'd = 0,8–6 мм (автомат 1–6). j = 35–300 А/мм²; для угловых швов — табл. 2.8 S4. Iсв = (π·d²/4)·j. Uд = 20 + (0,05/√d)·Iсв (S1). αн в проверенных источниках не распознан — задаётся справочно. Gпр = Gн·1,02–1,05; Gф = Gн·1,1–1,3.']
    ];
    rows.forEach(function (x) { h += '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; });
    h += '</div></div></div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Ограничения и расхождения источников</h2></div></div><div class="panel__body"><ul class="src-list" style="font-size:13.5px">' + DATA.calcNotes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div></div>';
    h += '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">Источники методики</h2><p class="panel__desc">PDF сверены постранично; формулы-изображения просмотрены по рендерам страниц.</p></div></div><div class="panel__body"><ul class="src-list" style="font-size:13.5px">' + DATA.calcSources.map(function (s) { return '<li><strong>' + esc(s.id) + '</strong> — ' + esc(s.title) + ' <a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">PDF ↗</a><br><span class="extract__meaning">' + esc(s.note) + '</span></li>'; }).join('') + '</ul></div></div>';
    return h;
  }

  function aboutRefHtml() {
    var nCard = EXTRACTS.filter(function (e) { return e.card; }).length;
    var h = '<div class="panel"><div class="panel__head"><div><h2 class="panel__title">О приложении</h2><p class="panel__desc">Локальный конструктор технологических карт сварки и раздела контроля по нормативным документам РФ.</p></div></div><div class="panel__body">';
    h += '<p style="font-size:14px">Приложение работает полностью в браузере: данные не отправляются в сеть, черновик хранится в localStorage (если браузер разрешает хранилище) и может быть сохранён в JSON-файл.</p>';
    h += '<h3 class="panel__title" style="font-size:15px;margin-top:14px">Как устроен рабочий процесс</h3><ol class="src-list" style="font-size:13.5px;padding-left:20px"><li>Шаг 01 — исходные данные соединения.</li><li>Шаг 02 — применимые нормативные документы и дословные выдержки; состав можно скорректировать.</li><li>Шаг 03 — материалы и предварительный расчёт режимов по справочной методике.</li><li>Шаг 04 — методы и объём контроля.</li><li>Шаг 05 — печатная форма карты, печать/PDF и RTF для Word.</li></ol>';
    h += '<h3 class="panel__title" style="font-size:15px;margin-top:14px">Что в базе</h3><ul class="src-list" style="font-size:13.5px"><li>' + DOCS.length + ' документов и ' + EXTRACTS.length + ' записей; ' + nCard + ' записей включаются в карту по правилам отбора.</li><li>Цитаты и пункты сверены 21.12.2026 по публикациям, ссылки на которые указаны в разделе «Нормативная база».</li><li>Расчёт режимов: 4 источника S1–S4 (раздел «Методика расчёта»).</li></ul>';
    h += '<h3 class="panel__title" style="font-size:15px;margin-top:14px">Существенные ограничения</h3><ul class="src-list" style="font-size:13.5px"><li>Приложение не является официальным источником нормативных требований и не заменяет проект, ППР (ППСР), аттестацию сварщиков и утверждённые методики.</li><li>Актуальность редакций НД проверяйте по официальным источникам: статус в реестре Росстандарта и изменения после 21.12.2026 не отслеживались.</li><li>Отраслевые требования к трубопроводам (СП, СТО, РД) в базу не входят: объёмы и нормы контроля для трубопроводов указываются по проекту.</li><li>Требования для железобетонных конструкций, разрушающие испытания и специальные стали (теплоустойчивые, высоколегированные) автоматически не подбираются — уточняйте по проекту.</li><li>Методика расчёта режимов — справочная (учебные пособия), не НД; коэффициенты и поправки требуют проверки технологом.</li><li>Печать/PDF зависит от параметров диалога печати браузера; RTF открывается в Word/LibreOffice.</li></ul>';
    h += '</div></div>';
    return h;
  }

  /* ================= BLANK CARDS (образец СТК, ГОСТ 32569 для трубопроводов) ================= */

  function selectedCardKind() {
    var k = state.ui.cardDoc || 'tks';
    if (k === 'tks') return 'tks';
    if (!CMAP[k] || !state.control[k] || !state.control[k].on) return 'tks';
    return k;
  }
  function cardKindsAvailable() {
    var out = ['tks'];
    CM.forEach(function (m) { if (state.control[m.key] && state.control[m.key].on) out.push(m.key); });
    return out;
  }
  function cardCode(kind) {
    var info = KIND_INFO[kind] || KIND_INFO.tks, m = state.meta;
    function part(v, dflt) { v = String(v == null ? '' : v).trim(); return v || dflt; }
    return [part(m.orgPrefix, 'СТК'), part(m.unitNo, '1'), info.code, part(m.docSeq, '001'), 'ТК'].join('-').replace(/\s+/g, '-');
  }
  function refOf(e) { return DOC[e.doc].code + ', ' + clauseLabel(e.clause); }
  function pipeClassText() {
    var d = state.design, g = String(d.pipeGroup || '').trim(), c = String(d.pipeCategory || '').trim();
    if (!g && !c) return '— (не указаны)';
    var parts = [];
    if (g) parts.push('группа среды ' + g);
    if (c) parts.push('категория ' + c);
    return parts.join(', ');
  }
  function geometryRows() {
    var d = state.design, m = state.modes;
    var head = ['s, мм'], row = [isFinite(num(d.thickness)) ? nf(num(d.thickness), 2) : '—'];
    if (d.construction === 'pipe') { head.push('D, мм'); row.push(isFinite(num(d.diameter)) ? nf(num(d.diameter), 1) : '—'); }
    if (d.joint === 'butt') {
      head.push('Разделка кромок'); row.push(m.bevel === 'v60' ? 'V 60°' : m.bevel === 'x60' ? 'X 60°' : m.bevel === 'none' ? 'без скоса' : '—');
      head.push('b, мм'); row.push(m.b !== '' && m.b != null && isFinite(num(m.b)) ? nf(num(m.b), 1) : '—');
      head.push('c, мм'); row.push(m.c !== '' && m.c != null && isFinite(num(m.c)) ? nf(num(m.c), 1) : '—');
    } else {
      head.push('Катет k, мм'); row.push(m.k !== '' && m.k != null && isFinite(num(m.k)) ? nf(num(m.k), 1) : '—');
    }
    head.push('Fн, см²'); row.push(m.F !== '' && m.F != null && isFinite(num(m.F)) ? nf(num(m.F), 4) : '—');
    head.push('d, мм'); row.push(m.d !== '' && m.d != null && isFinite(num(m.d)) ? nf(num(m.d), 2) : '—');
    return { t: 'table', head: head, rows: [row], center: head.map(function (_, i) { return i; }) };
  }
  function docsListBlock(app) {
    var items = app.included.map(function (doc) { return { text: doc.code + ' — ' + doc.title }; });
    (state.extraDocs || []).forEach(function (x) {
      var a = (x.designation || '').trim(), b = (x.title || '').trim();
      if (a || b) items.push({ text: (a && b) ? a + ' — ' + b : (a || b) });
    });
    if (!items.length) return { t: 'empty', text: 'Нормативные документы не включены.' };
    return { t: 'list', ordered: true, items: items };
  }
  function bulletsOrEmpty(extracts, emptyText) {
    if (!extracts.length) return { t: 'empty', text: emptyText };
    return { t: 'list', ordered: false, items: extracts.map(function (e) { return { text: e.quote, ref: refOf(e), foot: e.footnote || null }; }) };
  }
  function sectionConnection(app) {
    var d = state.design;
    var rows = [
      ['Вид конструкции', constructionLabel(d.construction)],
      ['Тип соединения', jointLabel(d.joint)],
      ['Марка стали', d.steel.trim() || '—'],
      ['Толщина s, мм', isFinite(num(d.thickness)) ? nf(num(d.thickness), 2) : '—']
    ];
    if (d.construction === 'pipe') {
      rows.push(['Наружный диаметр D, мм', isFinite(num(d.diameter)) ? nf(num(d.diameter), 1) : '—']);
      rows.push(['Группа среды / категория (ГОСТ 32569-2013)', pipeClassText()]);
    }
    rows.push(['Способ сварки', METHOD[d.method] ? METHOD[d.method].label + ' — ' + METHOD[d.method].title : '—']);
    rows.push(['Положение шва при сварке', positionLabel(d.position) || '—']);
    rows.push(['Характер шва', d.side === 'two' ? 'Двусторонний' : 'Односторонний']);
    var stds = app.included.filter(function (doc) { return doc.id === 'gost16037' || doc.id === 'gost5264' || doc.id === 'gost14771' || doc.id === 'gost8713'; }).map(function (doc) { return doc.code; });
    return {
      num: 1, title: 'Соединение и размеры шва', pageBreakAfter: true,
      blocks: [
        { t: 'kv', rows: rows },
        geometryRows(),
        { t: 'p', text: 'Тип и конструктивные элементы сварного соединения — по ' + (stds.length ? stds.join(', ') : 'рабочему чертежу') + '; допустимые отклонения размеров шва — по рабочему чертежу и указанным стандартам.' }
      ]
    };
  }
  function docBlocks(app) {
    var docs = app.cardExtracts.filter(function (e) { return e.topic === 'control' && /документ|журнал|акт|протокол|заключен|паспорт/i.test(e.quote + ' ' + e.meaning); });
    var blocks = [bulletsOrEmpty(docs, 'Требования к документации в базе не подобраны — уточните по проекту и НД.')];
    blocks.push({ t: 'p', text: state.design.construction === 'pipe'
      ? 'Типовой состав: журнал по сварке трубопроводов, журнал учёта и проверки качества контрольных сварных соединений, заключение о качестве сварных стыков, паспорт трубопровода (ГОСТ 32569-2013, приложения М, П), акты испытаний.'
      : 'Типовой состав: журнал сварочных работ, акт (заключение) по результатам контроля, протоколы измерений, дефектограмма (при необходимости).' });
    return blocks;
  }
  function controlRowsForCard(app) {
    var rows = [], s = state;
    CM.forEach(function (cm) {
      var c = s.control[cm.key]; if (!c || !c.on) return;
      var basis = controlBasis(cm.key, s, app);
      rows.push([cm.abbr + ' — ' + cm.name, (c.volume !== '' && c.volume != null && isFinite(num(c.volume))) ? nf(num(c.volume), 2) + ' %' : '—', basis.text]);
    });
    (s.extraControl || []).forEach(function (x) {
      if (!x.name || !x.name.trim()) return;
      rows.push([x.name.trim(), (x.volume !== '' && x.volume != null && isFinite(num(x.volume))) ? nf(num(x.volume), 2) + ' %' : '—', 'по проекту']);
    });
    return rows;
  }

  /* ================= ACTIONS ================= */

  function applyBinding(el) {
    var path = el.getAttribute('data-bind'), val;
    if (el.type === 'checkbox') val = el.checked;
    else if (el.type === 'number') val = el.value === '' ? '' : Number(el.value);
    else val = el.value;
    setPath(state, path, val);
  }
  function focusField(sel) {
    setTimeout(function () {
      var el = $(sel); if (!el) return;
      try { el.focus({ preventScroll: true }); } catch (err) { try { el.focus(); } catch (e2) {} }
      if (el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 0);
  }
  function clearModes() {
    state.modes = defaultModes();
    ensureModeDefaults();
    saveLocalSoon();
    renderModes(); renderChrome();
    toast('Расчёт режимов очищен.');
  }
  function fillExample() {
    var ex = DATA.example, next = defaultState();
    next.meta = Object.assign({}, next.meta, ex.meta);
    next.meta.date = todayISO();
    next.design = Object.assign({}, next.design, ex.design);
    next.materials = Object.assign({}, next.materials, ex.materials);
    CM.forEach(function (m) {
      var src = ex.control[m.key];
      next.control[m.key] = { on: !!(src && src.on), volume: src ? (src.volume || '') : '', note: src ? (src.note || '') : '', p: src && src.p ? clone(src.p) : {} };
    });
    state = next;
    ensureModeDefaults();
    applyCalc({ silent: true });
    saveLocalNow();
    syncFormFromState();
    go('input');
    toast('Подставлен учебный пример — замените данные фактическими значениями объекта.');
  }
  function newCard() {
    if (!window.confirm('Начать новую карту? Текущий черновик будет заменён (сохранённый локально — тоже).')) return;
    state = defaultState();
    saveLocalNow();
    syncFormFromState();
    go('input');
    toast('Создана новая карта.');
  }
  function downloadDraft() {
    var payload = { app: 'tehkarta-svarki', version: 1, savedAt: new Date().toISOString(), state: state };
    var name = fileBase() + '.json';
    download(name, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    toast('Черновик сохранён в файл ' + name);
  }
  function doPrint() {
    renderCard();
    toast('Открываю диалог печати — выберите «Сохранить как PDF» или принтер.');
    setTimeout(function () { window.print(); }, 80);
  }
  function doRtf() {
    var kind = selectedCardKind();
    var model = buildBlankModel(kind);
    var name = fileBase() + '-' + (KIND_INFO[kind] || KIND_INFO.tks).code + '.rtf';
    toast('Формирую RTF со схемами…');
    rtfImages(model).then(function (imgs) {
      var rtf = buildBlankRtf(model, imgs);
      download(name, rtf, 'application/rtf;charset=utf-8');
      toast('Файл RTF сформирован: ' + name + '. Откройте его в Word или LibreOffice.');
    }).catch(function () {
      try {
        var rtf = buildBlankRtf(model, null);
        download(name, rtf, 'application/rtf;charset=utf-8');
        toast('Файл RTF сформирован без схем: ' + name + '. Схемы доступны в PDF/печатной версии.');
      } catch (err) { toast('Не удалось сформировать RTF: ' + err.message, true); }
    });
  }
  function onFileChosen(e) {
    var input = e.target, f = input.files && input.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var src = parsed && parsed.state ? parsed.state : parsed;
        if (!(src && src.meta && src.design)) throw new Error('это не черновик «Техкарты сварки»');
        state = mergeState(defaultState(), src);
        state.ui.step = 'input';
        ensureModeDefaults();
        syncFormFromState();
        saveLocalNow();
        go('input');
        toast('Черновик загружен из файла: ' + f.name);
      } catch (err) { toast('Не удалось загрузить черновик: ' + err.message, true); }
      input.value = '';
    };
    reader.onerror = function () { toast('Не удалось прочитать файл: ' + f.name, true); input.value = ''; };
    reader.readAsText(f, 'utf-8');
  }

  /* ================= EVENTS ================= */

  function onInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.hasAttribute('data-ref-query')) { state.ui.refQuery = t.value; renderRefList(); saveLocalSoon(); return; }
    if (t.hasAttribute('data-bind')) {
      applyBinding(t);
      saveLocalSoon();
      if (t.closest('#view-input')) renderChrome();
      else if (t.closest('#view-modes') && state.ui.step === 'modes') renderCalcPanel();
    }
  }
  function onChange(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.hasAttribute('data-ref-doc')) { state.ui.refDoc = t.value; renderRefList(); saveLocalSoon(); return; }
    if (t.hasAttribute('data-doc-toggle')) {
      var id = t.getAttribute('data-doc-toggle');
      var ex = state.docsExclude || (state.docsExclude = []);
      var i = ex.indexOf(id);
      if (t.checked) { if (i >= 0) ex.splice(i, 1); }
      else if (i < 0) ex.push(id);
      saveLocalSoon();
      if (state.ui.step === 'norms') renderNorms();
      renderChrome();
      return;
    }
    if (t.hasAttribute('data-method-toggle')) {
      var key = t.getAttribute('data-method-toggle');
      var c = state.control[key] || (state.control[key] = { on: false, volume: '', note: '' });
      c.on = !!t.checked;
      if (c.on && (c.volume === '' || c.volume == null)) {
        var dv = defaultVolume(key, state.design.construction);
        if (dv !== '') c.volume = dv;
      }
      saveLocalSoon();
      if (state.ui.step === 'control') renderControl();
      renderChrome();
      return;
    }
    if (t.hasAttribute('data-bind')) {
      var path = t.getAttribute('data-bind');
      var inInput = !!t.closest('#view-input');
      var prev = getPath(state, path);
      applyBinding(t);
      saveLocalSoon();
      if (inInput) {
        if (path === 'design.method' && prev !== state.design.method) state.modes = defaultModes();
        renderChrome();
      } else if (t.tagName === 'SELECT' || t.type === 'checkbox') {
        renderView(state.ui.step);
        renderChrome();
      }
    }
  }
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var stepBtn = t.closest('[data-step]');
    if (stepBtn) { go(stepBtn.getAttribute('data-step')); return; }
    var gotoBtn = t.closest('[data-goto]');
    if (gotoBtn) {
      go(gotoBtn.getAttribute('data-goto'));
      var focusSel = gotoBtn.getAttribute('data-focus');
      if (focusSel) {
        var el = $(focusSel);
        if (el) {
          try { el.focus({ preventScroll: true }); } catch (err) { try { el.focus(); } catch (e2) {} }
          if (el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }
      return;
    }
    if (t.closest('#btnExample')) { fillExample(); return; }
    if (t.closest('#btnNew')) { newCard(); return; }
    if (t.closest('#btnSave') || t.closest('#btnSaveJson2')) { downloadDraft(); return; }
    if (t.closest('#btnLoad')) { var fi = $('#fileInput'); if (fi) fi.click(); return; }
    if (t.closest('#btnPrint')) { doPrint(); return; }
    if (t.closest('#btnRtf')) { doRtf(); return; }
    if (t.closest('#btnCalc')) { applyCalc(); return; }
    if (t.closest('#btnClearModes')) { clearModes(); return; }
    if (t.closest('#btnAddDoc')) { state.extraDocs.push({ designation: '', title: '' }); saveLocalSoon(); renderNorms(); renderChrome(); focusField('#ed-designation-' + (state.extraDocs.length - 1)); return; }
    if (t.closest('#btnAddControl')) { state.extraControl.push({ name: '', volume: '', note: '' }); saveLocalSoon(); renderControl(); renderChrome(); focusField('#ec-name-' + (state.extraControl.length - 1)); return; }
    var rmDoc = t.closest('[data-remove-doc]');
    if (rmDoc) { state.extraDocs.splice(Number(rmDoc.getAttribute('data-remove-doc')), 1); saveLocalSoon(); renderNorms(); renderChrome(); return; }
    var rmCtl = t.closest('[data-remove-control]');
    if (rmCtl) { state.extraControl.splice(Number(rmCtl.getAttribute('data-remove-control')), 1); saveLocalSoon(); renderControl(); renderChrome(); return; }
    var pill = t.closest('.pill[data-ref]');
    if (pill) { state.ui.refTab = pill.getAttribute('data-ref'); saveLocalSoon(); renderRefs(); return; }
    var cardTab = t.closest('[data-card-kind]');
    if (cardTab) { state.ui.cardDoc = cardTab.getAttribute('data-card-kind'); saveLocalSoon(); renderCard(); return; }
  }

  /* ================= INIT ================= */

  function init() {
    var loaded = loadLocal();
    syncFormFromState();
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('click', onClick);
    var fi = $('#fileInput');
    if (fi) fi.addEventListener('change', onFileChosen);
    window.addEventListener('beforeprint', function () { try { renderCard(); } catch (err) {} });
    go(loaded ? state.ui.step : 'input');
    renderChrome();
    if (loaded) {
      var t = loaded.savedAt ? new Date(loaded.savedAt) : null;
      var txt = t ? (' от ' + pad2(t.getDate()) + '.' + pad2(t.getMonth() + 1) + ' ' + pad2(t.getHours()) + ':' + pad2(t.getMinutes())) : '';
      setSaveState('Черновик загружен' + txt);
      if (state.meta.cardNo || state.meta.object || state.design.steel) toast('Загружен сохранённый черновик' + txt + '.');
    } else {
      setSaveState(storageOk ? 'Автосохранение включено' : 'Автосохранение недоступно');
    }
    window.TehkartaDebug = {
      getState: function () { return state; },
      buildBlankModel: buildBlankModel,
      buildRtf: function (kind) { return buildBlankRtf(buildBlankModel(kind || selectedCardKind())); },
      buildRtfAsync: function (kind) {
        var model = buildBlankModel(kind || selectedCardKind());
        return rtfImages(model).then(function (imgs) { return buildBlankRtf(model, imgs); });
      },
      buildCardHtml: function (kind) { return cardHtml(buildBlankModel(kind || selectedCardKind())); },
      applyCalc: applyCalc,
      go: go,
      computeApplicable: computeApplicable
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

'use strict';

/*
 * Сборка src/data.js из research/*.md.
 * Цитаты переносятся из исследовательских файлов без ручного переписывания;
 * классификация (методы, соединения, раздел карты) задаётся в METADATA ниже.
 */

const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

const svText = fs.readFileSync(path.join(root, 'research', 'normativnaya-baza-svarka.md'), 'utf8');
const ktText = fs.readFileSync(path.join(root, 'research', 'normativnaya-baza-kontrol.md'), 'utf8');

const URLS = {
  sp70: 'https://meganorm.ru/mega_doc/norm/akt_forma/0/sp_70_13330_2012_svod_pravil_nesushchie_i_ograzhdayushchie.html',
  sp70alt: 'https://www.kontur-extern.ru/info/normativ/document/9/500238-svod-pravil-aktualizirovannaya-redaktsiya-snip-3-03-01-87-nesushchie-i-ograzhdayushchie',
  gost5264: 'https://files.stroyinf.ru/Data2/1/4294852/4294852769.pdf',
  gost14771: 'https://sptg.ru/upload/iblock/695/psk5mu5zey79k2o4t1hpqivyvvwv0l7l.pdf',
  gost16037: 'https://gktgs.ru/assets/files/gost/gost-16037-80-soedineniya-svarnye-stalnyh-truboprovodov-osnovnye-tipy-konstruktivnye-ehlementy-i-razmery.pdf',
  gost8713: 'https://files.stroyinf.ru/Data2/1/4294852/4294852725.pdf',
  gost9467: 'https://sychzavod.ru/wp-content/uploads/2024/02/gost_9467-75.pdf',
  gost2246: 'https://almet.ru/images/docs/gosts/gost-2246-70.pdf',
  gost3242: 'https://files.stroyinf.ru/Data2/1/4294852/4294852787.pdf',
  gost14782: 'https://a3-eng.com/assets/files/6783/gost-14782-86.pdf',
  gost7512: 'https://meganorm.ru/Data2/1/4294852/4294852744.htm',
  gost30242: 'https://ohranatruda.ru/upload/iblock/7e9/4294847363.pdf',
  gost6996: 'https://files.stroyinf.ru/Data/1/183.pdf',
  gost23055: 'https://files.stroyinf.ru/Data2/1/4294848/4294848338.pdf'
};

const SV_URL = { '[S]': URLS.sp70, '[G1]': URLS.gost5264, '[G2]': URLS.gost14771, '[G3]': URLS.gost16037, '[G4]': URLS.gost8713, '[G5]': URLS.gost9467, '[G6]': URLS.gost2246 };
const KT_URL = { SP: URLS.sp70, G3242: URLS.gost3242, G14782: URLS.gost14782, G7512: URLS.gost7512, G30242: URLS.gost30242, G6996: URLS.gost6996, G23055: URLS.gost23055 };

/* ---------- разбор research-файлов ---------- */

function splitPipeRow(line) {
  return line.replace(/^\|\s?/, '').replace(/\s?\|$/, '').split(/\s\|\s/).map(s => s.trim());
}
const svRows = svText.split(/\r?\n/)
  .filter(l => /^\|\s/.test(l))
  .map(splitPipeRow)
  .filter(c => c.length === 8 && /^(SP|5264|14771|16037|8713|9467|2246)-\d+$/.test(c[0]));

const ktRows = ktText.split(/\r?\n/)
  .filter(l => /^K-\d+\s\|/.test(l))
  .map(l => l.split(/\s\|\s/).map(s => s.trim()))
  .filter(c => c.length === 9);

if (svRows.length !== 42) throw new Error('Ожидалось 42 записи по сварке, получено ' + svRows.length);
if (ktRows.length !== 25) throw new Error('Ожидалось 25 записей по контролю, получено ' + ktRows.length);

const g325Text = fs.readFileSync(path.join(root, 'research', 'gost-32569.md'), 'utf8');
const g325Rows = g325Text.split(/\r?\n/)
  .filter(l => /^\|/.test(l))
  .map(l => l.replace(/^\|/, '').replace(/\|$/, '').split('|').map(x => x.trim()))
  .filter(c => c.length === 8 && /^(A|W|T|C|D|P)\d+$/.test(c[0]));
if (g325Rows.length !== 38) throw new Error('Ожидалось 38 записей ГОСТ 32569, получено ' + g325Rows.length);
const G325_URL = 'https://files.stroyinf.ru/Data2/1/4293771/4293771088.pdf';

const naksText = fs.readFileSync(path.join(root, 'research', 'nakc-standarty.md'), 'utf8');
const naksRows = naksText.split(/\r?\n/)
  .filter(l => /^\|/.test(l))
  .map(l => l.replace(/^\|/, '').replace(/\|$/, '').split('|').map(x => x.trim()))
  .filter(c => c.length === 5 && /^(N26|R495|R615|F519)-\d+$/.test(c[0]));
if (naksRows.length !== 11) throw new Error('Ожидалось 11 записей НАКС, получено ' + naksRows.length);
const NAKS_URL = {
  sto_naks_2_6: 'https://naks.ru/media/uploads/STO_2.6_27.04.2026.pdf',
  rd0349502: 'https://nakspk.ru/assets/files/ntd/rd-03-495-02.pdf',
  rd0361503: 'https://naks-simbirsk.ru/assets/files/docs/07-rd-03-615-03-poryadok-primeneniya-svarochnyix-texnologij-dlya-opasnyix-proizvodstvennyix-obektov.pdf',
  fnp519: 'https://sudact.ru/law/prikaz-rostekhnadzora-ot-11122020-n-519-ob/'
};

const DOC_BY_SV_PREFIX = {
  SP: 'sp70', '5264': 'gost5264', '14771': 'gost14771', '16037': 'gost16037', '8713': 'gost8713', '9467': 'gost9467', '2246': 'gost2246'
};
const DEFAULT_CONSTR = {
  sp70: ['mk'], gost5264: ['mk'], gost14771: ['mk'], gost8713: ['mk'], gost16037: ['pipe'], gost9467: null, gost2246: null
};

/* ---------- классификация записей по сварке (финальные id) ---------- */

const M = (o) => Object.assign({ topic: 'requirements', card: false, methods: null, joints: null, sides: null, tMin: null, tMax: null, control: null, verified: true }, o);

const META_SV = {
  'SP-01': M({ card: true }),                                                           // 10.1.2 ППСР/техкарты
  'SP-02': M({ card: true }),                                                           // 10.1.3 допуск сварщиков
  'SP-03': M({ card: true }),                                                           // 10.1.4 допускные образцы
  'SP-04': M({ topic: 'materials', card: true, methods: ['rds', 'mig', 'af'] }),        // 10.1.9 материалы
  'SP-05': M({ topic: 'materials', card: true, methods: ['rds', 'mig', 'af'] }),        // 10.1.13 прокалка
  'SP-06': M({ card: true }),                                                           // 10.1.14 паспортизация оборудования
  'SP-07': M({ card: true, methods: ['rds', 'mig', 'tig', 'af'] }),                     // 10.2.5 зачистка кромок
  'SP-08': M({ card: true, methods: ['rds', 'mig'] }),                                  // 10.2.7 подогрев
  'SP-09': M({ card: true, methods: ['af'] }),                                          // 10.2.8 АФ подогрев
  'SP-10': M({ card: true, methods: ['rds', 'mig'], joints: ['butt', 'tee', 'corner'], sides: ['two'] }), // 10.2.14 корень шва
  'SP-12': M({ topic: 'control', card: false }),                                        // 10.4.3 + табл. 10.6 (заменено K-04/K-05a-d)
  'SP-13': M({ topic: 'control', card: true }),                                         // 10.4.6 отклонения геометрии швов
  'SP-14': M({ topic: 'control', card: false }),                                        // 10.4.7 (в K-08)

  '5264-01': M({ topic: 'scope' }),
  '5264-02': M({ card: true }),
  '5264-03': M({ card: true, joints: ['butt'] }),
  '5264-04': M({ card: false, verified: false }),                                       // OCR-дефект формулы
  '5264-05': M({ card: true, joints: ['butt', 'tee', 'corner'], tMin: 16 }),
  '5264-07': M({ card: true, joints: ['tee', 'corner'] }),
  '5264-09': M({ topic: 'reference', card: false }),

  '14771-01': M({ topic: 'scope' }),
  '14771-02': M({ topic: 'scope' }),
  '14771-03': M({ card: true }),
  '14771-05': M({ card: true, methods: ['mig'], joints: ['butt', 'tee', 'corner'] }),
  '14771-06': M({ card: true, methods: ['mig', 'tig'], joints: ['butt'] }),
  '14771-07': M({ card: false }),                                                       // сокращённая цитата — только справочник
  '14771-09': M({ card: true, methods: ['mig', 'tig'], tMin: 16 }),

  '16037-01': M({ topic: 'scope' }),
  '16037-02': M({ topic: 'scope' }),
  '16037-03': M({ card: true }),
  '16037-04': M({ card: true }),
  '16037-05': M({ card: false }),                                                       // подкладки/муфты — справочно
  '16037-06': M({ card: true, joints: ['tee', 'corner'] }),
  '16037-07': M({ card: true }),                                                        // будет разбита на 07a/07b

  '8713-01': M({ topic: 'scope' }),
  '8713-02': M({ topic: 'scope' }),
  '8713-03': M({ card: true }),
  '8713-05': M({ card: true }),

  '9467-01': M({ topic: 'scope' }),
  '9467-02': M({ topic: 'reference' }),
  '9467-03': M({ topic: 'reference' }),
  '2246-01': M({ topic: 'reference' })
};

/* ---------- классификация записей по контролю ---------- */

const mkC = (o) => Object.assign({ doc: 'sp70', constructions: ['mk'], card: true, control: null, topic: 'control', verified: true }, o);

const META_KT = {
  'K-01': mkC({}),
  'K-02': mkC({}),
  'K-03': mkC({}),
  'K-04': mkC({}),
  'K-05': null, // разбивается на K-05a..d ниже
  'K-08': mkC({}),
  'K-09': mkC({ control: ['vik'] }),
  'K-10': mkC({ control: ['rk'] }),
  'K-11': mkC({ control: ['rk'] }),
  'K-12': mkC({ control: ['uk'] }),
  'K-13': mkC({ control: ['uk'] }),
  'K-14': mkC({ control: ['vik', 'rk', 'uk'] }),
  'K-15': mkC({}),
  'K-16': mkC({ control: ['pv'] }),
  'K-18': mkC({}),
  'K-19': mkC({ control: ['rk', 'uk'] }),
  'K-20': mkC({ card: false, control: ['rk', 'uk'], topic: 'reference' }),
  'K-21': null, // ЖБК — не входит в область приложения
  'K-22': null,
  'K-24': { doc: 'gost3242', constructions: null, card: true, control: null, topic: 'control', verified: true },
  'K-25': { doc: 'gost14782', constructions: null, card: false, control: ['uk'], topic: 'reference', verified: true },
  'K-27': { doc: 'gost7512', constructions: null, card: true, control: ['rk'], topic: 'control', verified: true },
  'K-29': { doc: 'gost30242', constructions: null, card: false, control: null, topic: 'reference', verified: true },
  'K-30': { doc: 'gost6996', constructions: null, card: false, control: null, topic: 'reference', verified: true },
  'K-31': { doc: 'gost23055', constructions: null, card: false, control: null, topic: 'reference', verified: true }
};

/* ---------- сборка записей ---------- */

const extracts = [];

for (const c of svRows) {
  const [id, , clause, quote, meaning, , urlHint, status] = c;
  const doc = DOC_BY_SV_PREFIX[id.split('-')[0]];
  const meta = META_SV[id];
  if (!meta) throw new Error('Нет метаданных для ' + id);

  if (id === '16037-07') {
    const parts = quote.split(/;\s*«/);
    if (parts.length !== 2) throw new Error('Не удалось разбить 16037-07: ' + quote);
    const q1 = parts[0];
    const q2 = '«' + parts[1];
    extracts.push({
      id: '16037-07a', doc, clause, quote: q1,
      meaning: 'Допуски формы углового шва: выпуклость/вогнутость (для угловых и тавровых соединений)',
      verified: true, topic: 'requirements', card: true,
      methods: null, joints: ['tee', 'corner'], constructions: ['pipe'], sides: null, tMin: null, tMax: null, control: null,
      url: SV_URL[urlHint] || URLS[doc], group: '16037-07'
    });
    extracts.push({
      id: '16037-07b', doc, clause, quote: q2,
      meaning: 'При толщине стенки трубы более 4 мм корень шва допускается варить способом, отличным от основного',
      verified: true, topic: 'requirements', card: true,
      methods: null, joints: null, constructions: ['pipe'], sides: null, tMin: 4, tMax: null, control: null,
      url: SV_URL[urlHint] || URLS[doc], group: '16037-07'
    });
    continue;
  }

  extracts.push({
    id, doc, clause, quote, meaning,
    verified: meta.verified !== false && !/OCR/.test(status),
    topic: meta.topic, card: !!meta.card,
    methods: meta.methods, joints: meta.joints,
    constructions: Object.prototype.hasOwnProperty.call(meta, 'constructions') ? meta.constructions : (DEFAULT_CONSTR[doc] || null),
    sides: meta.sides, tMin: meta.tMin, tMax: meta.tMax, control: meta.control,
    url: SV_URL[urlHint] || URLS[doc],
    footnote: /OCR/.test(status) ? 'Цитата содержит дефект распознавания исходной публикации — сверьте по официальному тексту.' : null
  });
}

const MEANING_FIX = {
  'K-09': 'Нормы допустимых наружных дефектов по результатам внешнего осмотра и измерений — табл. 10.7',
  'K-10': 'Нормы оценки качества по результатам РК — табл. 10.8 и 10.9; чувствительность контроля — 3-й класс по ГОСТ 7512',
  'K-12': 'Нормы оценки качества по результатам УЗК — табл. 10.10; контрольный уровень чувствительности 6 дБ, поисковый 12 дБ выше браковочного',
  'K-27': 'Радиографический контроль применяют для выявления трещин, непроваров, пор, шлаковых, вольфрамовых и окисных включений'
};

for (const c of ktRows) {
  const [id, , clause, quote, meaning, , , urlHint] = c;
  const mFix = MEANING_FIX[id] || meaning;

  if (id === 'K-05') {
    const mainEnd = quote.indexOf('»; сноска');
    if (mainEnd < 0) throw new Error('Неожиданный формат K-05: ' + quote);
    const main = quote.slice(1, mainEnd);
    const i2 = main.indexOf('2 Неразрушающий');
    const i3 = main.indexOf('3 Радиографический');
    const i4 = main.indexOf('4 Испытания');
    if (i2 < 0 || i3 < 0 || i4 < 0) throw new Error('Не удалось разбить строки табл. 10.6: ' + main);
    const footMatch = quote.match(/сноска:\s*«([^»]+)»/);
    const footnote = footMatch ? footMatch[1] : '';
    const rows = [
      { suffix: 'a', clause: 'табл. 10.6, п. 1', quote: '«' + main.slice(0, i2).trim() + '»', meaning: 'Внешний осмотр и измерения — все типы швов конструкций в объёме 100 %', control: ['vik'], footnote: '' },
      { suffix: 'b', clause: 'табл. 10.6, п. 2', quote: '«' + main.slice(i2, i3).trim() + '»', meaning: 'Неразрушающий ультразвуковой контроль — не менее 0,5 % длины швов и более по указаниям в проекте', control: ['uk'], footnote },
      { suffix: 'c', clause: 'табл. 10.6, п. 3', quote: '«' + main.slice(i3, i4).trim() + '»', meaning: 'Радиографический, магнитопорошковый и другие виды контроля — тот же объём, что для УЗК', control: ['rk', 'mk'], footnote },
      { suffix: 'd', clause: 'табл. 10.6, п. 4', quote: '«' + main.slice(i4).trim() + '»', meaning: 'Испытания на непроницаемость и герметичность — объём и необходимость по проекту', control: ['pv'], footnote }
    ];
    for (const r of rows) {
      extracts.push({
        id: 'K-05' + r.suffix, doc: 'sp70', clause: r.clause, quote: r.quote, meaning: r.meaning,
        verified: true, topic: 'control', card: true, methods: null, joints: null, constructions: ['mk'], sides: null, tMin: null, tMax: null,
        control: r.control, url: URLS.sp70, footnote: r.footnote || null, group: 'K-05'
      });
    }
    continue;
  }

  const meta = META_KT[id];
  if (!meta) continue;

  extracts.push({
    id, doc: meta.doc, clause, quote, meaning: mFix,
    verified: true, topic: meta.topic, card: !!meta.card,
    methods: null, joints: null, constructions: meta.constructions, sides: null, tMin: null, tMax: null,
    control: meta.control, url: KT_URL[urlHint] || URLS[meta.doc],
    footnote: /отменён/.test(c[8]) ? 'Документ утратил силу в РФ с 01.07.2015 (заменён ГОСТ Р 55724-2013) — приведён для справки.' : null
  });
}

/* ---------- ГОСТ 32569-2013 (технологические стальные трубопроводы) ---------- */

const M325 = {
  A01: ['scope', 0], A02: ['scope', 0], A03: ['scope', 0], A04: ['reference', 0],
  W01: ['requirements', 1], W02: ['requirements', 1], W03: ['requirements', 1], W04: ['materials', 1], W05: ['reference', 0],
  W06: ['requirements', 1], W07: ['requirements', 1], W08: ['requirements', 1], W09: ['requirements', 1], W10: ['requirements', 1],
  T01: ['requirements', 1], T02: ['requirements', 1], T03: ['requirements', 1],
  C01: ['control', 1, ['vik', 'uk', 'rk', 'mk', 'pk']], C02: ['control', 1, ['vik']], C03: ['control', 1, ['vik', 'uk', 'rk']], C04: ['control', 1, ['vik', 'uk', 'rk']],
  C05: ['control', 1, ['vik', 'uk', 'rk', 'mk', 'pk']], C06: ['control', 1, ['vik', 'uk', 'rk']],
  C07: ['control', 1, ['rk']], C08: ['control', 1, ['uk']], C09: ['control', 1, ['pk', 'mk']],
  C10: ['reference', 0], C11: ['reference', 0], C12: ['reference', 0],
  C13: ['control', 1, ['vik', 'uk', 'rk', 'mk', 'pk']], C14: ['control', 1, ['vik', 'uk', 'rk', 'mk', 'pk']], C15: ['control', 1, null], C16: ['reference', 0],
  D01: ['control', 1, ['pv']], D02: ['control', 1, ['pv']], D03: ['control', 1, null], D04: ['control', 1, null],
  P01: ['reference', 0]
};
const F325 = {
  A03: 'Числовые значения табл. 5.1 в текстовом слое источников частично деградированы — сверьте по официальному изданию.',
  C07: 'Числовые нормы табл. 12.4 требуют сверки по официальному изданию — см. ГОСТ 32569-2013, табл. 12.4.',
  C08: 'Часть табличных значений (табл. 12.5) восстановлена из OCR — сверьте по официальному изданию.',
  C14: 'Числовые значения табл. 12.7 требуют сверки по официальному изданию — в карте не приводятся.',
  C15: 'Значения табл. 12.8 приведены по публикации; сверьте по официальному изданию.'
};
for (const c of g325Rows) {
  const [id, clause, quote, meaning] = c;
  const m = M325[id];
  if (!m) throw new Error('Нет метаданных 32569 для ' + id);
  extracts.push({ id, doc: 'gost32569', clause, quote, meaning, verified: true, topic: m[0], card: !!m[1],
    methods: null, joints: null, constructions: ['pipe'], sides: null, tMin: null, tMax: null, control: m[2] || null,
    url: G325_URL, footnote: F325[id] || null });
}

/* ---------- НАКС: требования к технологическим картам и аттестации ---------- */

const META_NAKS = {
  'N26-01': ['requirements', 1],
  'R495-01': ['requirements', 1],
  'R495-02': ['requirements', 0],
  'R615-01': ['requirements', 1],
  'R615-02': ['requirements', 1],
  'F519-01': ['requirements', 1],
  'F519-02': ['requirements', 1],
  'F519-03': ['requirements', 1],
  'F519-04': ['requirements', 1],
  'F519-05': ['requirements', 1],
  'F519-06': ['requirements', 1]
};
const NAKS_DOC = { N26: 'sto_naks_2_6', R495: 'rd0349502', R615: 'rd0361503', F519: 'fnp519' };
for (const c of naksRows) {
  const [id, clause, quote, meaning] = c;
  const doc = NAKS_DOC[id.split('-')[0]];
  const m = META_NAKS[id];
  if (!m) throw new Error('Нет метаданных НАКС для ' + id);
  extracts.push({ id, doc, clause, quote, meaning, verified: true, topic: m[0], card: !!m[1],
    methods: null, joints: null, constructions: null, sides: null, tMin: null, tMax: null, control: null,
    url: NAKS_URL[doc], footnote: null });
}

/* ---------- документы ---------- */

const docs = [
  {
    id: 'gost32569', code: 'ГОСТ 32569-2013', kind: 'ГОСТ', status: 'active',
    title: 'Трубопроводы технологические стальные. Требования к устройству и эксплуатации на взрывопожароопасных и химически опасных производствах',
    role: 'Требования к изготовлению, монтажу, сварке и контролю технологических стальных трубопроводов',
    scope: 'Технологические стальные трубопроводы на взрывопожароопасных и химически опасных производствах (п. 1.1). Разделы 12.1 «Сварка», 12.2 «Термическая обработка», 12.3 «Контроль качества сварных соединений», 13 «Испытания». Классификация: группы среды А, Б, В и категории I–V (п. 5.1).',
    url: G325_URL,
    altUrl: 'https://www.kontur-extern.ru/info/normativ/document/9/500123-truboprovody-tekhnologicheskie-stalnye-trebovaniya-k-ustroystvu-i-ekspluatatsii-na',
    statusNote: 'Проверено 21.12.2026 по официальному изданию (stroyinf), тексту с поправками (sptg.ru) и редакции с Изм. № 1 (Контур.Экстерн, ред. от 31.08.2023, действует с 01.01.2024). Часть таблиц в текстовом слое деградирована — отмечено в записях.',
    constructions: ['pipe'], methods: null, control: null, auto: true
  },
  {
    id: 'sto_naks_2_6', code: 'СТО НАКС 2.6–2026', kind: 'СТО', status: 'active',
    title: 'Система аттестации сварочного производства. Порядок проведения и оформления процедур аттестации персонала сварочного производства',
    role: 'Требования НАКС к технологической карте сборки и сварки контрольного сварного соединения',
    scope: 'Раздел 8.1 — технологические карты сборки и сварки КСС; приложение 9 — форма технологической карты КСС. Утверждён решением Президиума СРО Ассоциация «НАКС» от 27.04.2026, протокол № 96.',
    url: NAKS_URL.sto_naks_2_6,
    statusNote: 'Проверено 21.12.2026 по официальной публикации на naks.ru. Стандарт системы аттестации сварочного производства НАКС.',
    constructions: null, methods: null, control: null, auto: true
  },
  {
    id: 'rd0349502', code: 'РД 03-495-02', kind: 'РД', status: 'active',
    title: 'Технологический регламент проведения аттестации сварщиков и специалистов сварочного производства',
    role: 'Требования к карте технологического процесса на сварку контрольного соединения',
    scope: 'Пункт 1.12.2 — содержание карты технологического процесса на сварку (наплавку) контрольного соединения; допускается разработка на группу однотипных соединений или на конкретное соединение.',
    url: NAKS_URL.rd0349502,
    statusNote: 'Утверждён постановлением Госгортехнадзора России; проверено 21.12.2026 по публикации nakspk.ru.',
    constructions: null, methods: null, control: null, auto: true
  },
  {
    id: 'rd0361503', code: 'РД 03-615-03', kind: 'РД', status: 'active',
    title: 'Порядок применения сварочных технологий при изготовлении, монтаже, ремонте и реконструкции технических устройств для опасных производственных объектов',
    role: 'Аттестация технологий сварки: аттестации подлежат применяемые технологии; неаттестованные технологии не допускаются',
    scope: 'Пункты 1.4, 1.5 — аттестация технологий сварки и наплавки; производственная и исследовательская аттестация (п. 1.6–1.9).',
    url: NAKS_URL.rd0361503,
    statusNote: 'Утверждён постановлением Госгортехнадзора России от 19.06.2003 № 103 (зарег. Минюстом России 20.06.2003 № 4811); проверено 21.12.2026.',
    constructions: null, methods: null, control: null, auto: true
  },
  {
    id: 'fnp519', code: 'ФНП (приказ Ростехнадзора № 519)', kind: 'ФНП', status: 'repealed',
    title: 'Требования к производству сварочных работ на опасных производственных объектах (утв. приказом Ростехнадзора от 11.12.2020 № 519)',
    role: 'Справочно: состав ПТД и технологических карт сварки, аттестация персонала, шифры клейм, ознакомление сварщиков',
    scope: 'Пункты 9, 11, 20, 21, 27, 31. Приказ действовал до 01.03.2026 (п. 2 приказа в ред. от 14.01.2025); на 21.12.2026 документ не действует — приведён справочно.',
    url: NAKS_URL.fnp519,
    statusNote: 'Не действует с 01.03.2026 (п. 2 приказа; по данным справочных систем). В базе — справочно: структура ПТД и технологических карт сварки. Проверено 21.12.2026.',
    constructions: null, methods: null, control: null, auto: false
  },
  {
    id: 'sp70', code: 'СП 70.13330.2012', kind: 'СП', status: 'active',
    title: 'Несущие и ограждающие конструкции. Актуализированная редакция СНиП 3.03.01-87',
    role: 'Производство и контроль монтажных сварных соединений стальных конструкций',
    scope: 'Раздел 10 «Сварка монтажных соединений строительных конструкций»: общие положения (10.1), сварка стальных конструкций (10.2), контроль качества (10.4). Для трубопроводов не является основным документом — отраслевые требования и объёмы контроля принимаются по проекту.',
    url: URLS.sp70, altUrl: URLS.sp70alt,
    statusNote: 'Проверено 21.12.2026 по публикациям: meganorm (ред. 11.12.2023, Изм. 1, 3–6) и Контур.Экстерн (ред. 03.06.2026, Изм. 8). Актуальную редакцию сверяйте перед применением.',
    constructions: ['mk'], methods: null, control: null, auto: true
  },
  {
    id: 'gost5264', code: 'ГОСТ 5264-80', kind: 'ГОСТ', status: 'active',
    title: 'Ручная дуговая сварка. Соединения сварные. Основные типы, конструктивные элементы и размеры',
    role: 'Типы, конструктивные элементы и размеры соединений ручной дуговой сварки',
    scope: 'Соединения из сталей и сплавов на железоникелевой и никелевой основах, выполняемые РДС. Не распространяется на трубопроводы по ГОСТ 16037-80 (п. 1).',
    url: URLS.gost5264, statusNote: 'Издание ноябрь 2009 г. с Изм. № 1 и поправкой (публикация stroyinf); проверено 21.12.2026.',
    constructions: ['mk'], methods: ['rds'], control: null, auto: true
  },
  {
    id: 'gost14771', code: 'ГОСТ 14771-76', kind: 'ГОСТ', status: 'active',
    title: 'Дуговая сварка в защитном газе. Соединения сварные. Основные типы, конструктивные элементы и размеры',
    role: 'Типы, конструктивные элементы и размеры соединений сваркой в защитном газе',
    scope: 'Стали и сплавы на железоникелевой и никелевой основах; трубопроводы — по ГОСТ 16037-80 (п. 1). Коды способов: ИН, ИНп, ИП, УП (п. 2).',
    url: URLS.gost14771, statusNote: 'Издание декабрь 2006 г. с Изм. № 1–3 (публикация sptg.ru); проверено 21.12.2026.',
    constructions: ['mk'], methods: ['mig', 'tig'], control: null, auto: true
  },
  {
    id: 'gost16037', code: 'ГОСТ 16037-80', kind: 'ГОСТ', status: 'active',
    title: 'Соединения сварные стальных трубопроводов. Основные типы, конструктивные элементы и размеры',
    role: 'Типы, конструктивные элементы и размеры сварных соединений стальных трубопроводов',
    scope: 'Соединения труб с трубами и арматурой из сталей; способы: ЗП, ЗН, Р, Ф, Г (п. 2). Не распространяется на изготовление самих труб из листового или полосового материала (п. 1).',
    url: URLS.gost16037, statusNote: 'Переиздание май 1999 г. с Изм. № 1 (публикация gktgs.ru); проверено 21.12.2026.',
    constructions: ['pipe'], methods: null, control: null, auto: true
  },
  {
    id: 'gost8713', code: 'ГОСТ 8713-79', kind: 'ГОСТ', status: 'active',
    title: 'Сварка под флюсом. Соединения сварные. Основные типы, конструктивные элементы и размеры',
    role: 'Типы, конструктивные элементы и размеры соединений сваркой под флюсом',
    scope: 'Стали и сплавы на железоникелевой и никелевой основах; трубопроводы — по ГОСТ 16037 (п. 1). Коды способов: АФ, АФф, АФм…, МФ, МФо… (п. 2).',
    url: URLS.gost8713, statusNote: 'Издание сентябрь 2005 г. с Изм. № 1–3 (публикация stroyinf); проверено 21.12.2026.',
    constructions: ['mk'], methods: ['af'], control: null, auto: true
  },
  {
    id: 'gost9467', code: 'ГОСТ 9467-75', kind: 'ГОСТ', status: 'active',
    title: 'Электроды покрытые металлические для ручной дуговой сварки конструкционных и теплоустойчивых сталей. Типы',
    role: 'Типы покрытых электродов для РДС и нормы механических свойств',
    scope: 'Типы электродов по группам сталей (п. 2); механические свойства металла шва — табл. 1.',
    url: URLS.gost9467, statusNote: 'Переиздание на май 2008 г. с Изм. № 1 (публикация sychzavod.ru); проверено 21.12.2026.',
    constructions: null, methods: ['rds'], control: null, auto: true
  },
  {
    id: 'gost2246', code: 'ГОСТ 2246-70', kind: 'ГОСТ', status: 'active',
    title: 'Проволока стальная сварочная. Технические условия',
    role: 'Марки и диаметры сварочной проволоки',
    scope: 'Марки проволоки по группам (п. 1.1), назначение (п. 1.2), сортамент диаметров 0,3–12,0 мм (табл. 1).',
    url: URLS.gost2246, statusNote: 'Изменения № 1–5 (публикация almet.ru); проверено 21.12.2026.',
    constructions: null, methods: ['mig', 'tig', 'af'], control: null, auto: true
  },
  {
    id: 'gost3242', code: 'ГОСТ 3242-79', kind: 'ГОСТ', status: 'active',
    title: 'Соединения сварные. Методы контроля качества',
    role: 'Методы контроля качества и область их применения',
    scope: 'Устанавливает методы контроля и область применения; выбор методов зависит от требований к соединениям в технической документации на конструкцию. Норм допусков не содержит (п. 1–2).',
    url: URLS.gost3242, statusNote: 'Проверено 21.12.2026 по публикации stroyinf.',
    constructions: null, methods: null, control: null, auto: true
  },
  {
    id: 'gost7512', code: 'ГОСТ 7512-82', kind: 'ГОСТ', status: 'active',
    title: 'Контроль неразрушающий. Соединения сварные. Радиографический метод',
    role: 'Радиографический метод контроля',
    scope: 'Выявление трещин, непроваров, пор, шлаковых, вольфрамовых, окисных и других включений; конкретные нормы и чувствительность устанавливаются документацией на изделие.',
    url: URLS.gost7512, statusNote: 'Проверено 21.12.2026 по публикации meganorm.',
    constructions: null, methods: null, control: ['rk'], auto: true
  },
  {
    id: 'gostr55724', code: 'ГОСТ Р 55724-2013', kind: 'ГОСТ Р', status: 'active',
    title: 'Контроль неразрушающий. Соединения сварные. Методы ультразвуковые',
    role: 'Ультразвуковой метод контроля (действующая замена ГОСТ 14782-86)',
    scope: 'Заменил ГОСТ 14782-86 с 01.07.2015 (по данным справочных систем). Указан в перечне производственного контроля СП 70.13330.2012, п. 10.4.1.',
    url: '', statusNote: 'Текст стандарта в базе приложения не цитировался; приведены только реквизиты и ссылка СП 70.13330.2012.',
    constructions: null, methods: null, control: ['uk'], auto: true
  },
  {
    id: 'gost18442', code: 'ГОСТ 18442-80', kind: 'ГОСТ', status: 'active',
    title: 'Контроль неразрушающий. Капиллярные методы. Общие требования',
    role: 'Капиллярный (проникающий) контроль',
    scope: 'Упомянут в перечне производственного контроля СП 70.13330.2012, п. 10.4.1. Конкретные нормы и объём — по проекту.',
    url: '', statusNote: 'Текст стандарта в базе приложения не цитировался; приведены только реквизиты и ссылка СП 70.13330.2012.',
    constructions: null, methods: null, control: ['pk'], auto: true
  },
  {
    id: 'gost14782', code: 'ГОСТ 14782-86', kind: 'ГОСТ', status: 'replaced',
    title: 'Контроль неразрушающий. Соединения сварные. Методы ультразвуковые',
    role: 'Архивная справка: утратил силу в РФ с 01.07.2015, заменён ГОСТ Р 55724-2013',
    scope: 'В карту не включается. Приведён для справки: на него ссылались старые проекты и редакции НД.',
    url: URLS.gost14782, statusNote: 'Утратил силу в РФ с 01.07.2015 (по данным справочных систем); проверено 21.12.2026.',
    constructions: null, methods: null, control: null, auto: false
  },
  {
    id: 'gost30242', code: 'ГОСТ 30242-97', kind: 'ГОСТ', status: 'active',
    title: 'Дефекты соединений при сварке металлов плавлением. Классификация, обозначение и определения',
    role: 'Классификация дефектов (справочно)',
    scope: 'Шесть групп дефектов: трещины; полости, поры; твёрдые включения; несплавления и непровары; нарушение формы шва; прочие дефекты. Норм допусков не содержит.',
    url: URLS.gost30242, statusNote: 'Проверено 21.12.2026 по публикации ohranatruda.ru; статус в официальном реестре не проверялся.',
    constructions: null, methods: null, control: null, auto: false
  },
  {
    id: 'gost6996', code: 'ГОСТ 6996-66', kind: 'ГОСТ', status: 'active',
    title: 'Сварные соединения. Методы определения механических свойств',
    role: 'Методы механических испытаний (справочно)',
    scope: 'Виды испытаний: растяжение, ударный изгиб, твёрдость, статический изгиб и др. Виды испытаний и типы образцов предусматриваются стандартами и ТУ на продукцию.',
    url: URLS.gost6996, statusNote: 'Проверено 21.12.2026 по публикации stroyinf; статус в официальном реестре не проверялся.',
    constructions: null, methods: null, control: null, auto: false
  },
  {
    id: 'gost23055', code: 'ГОСТ 23055-78', kind: 'ГОСТ', status: 'active',
    title: 'Контроль неразрушающий. Сварка металлов плавлением. Классификация сварных соединений по результатам радиографического контроля',
    role: 'Классы сварных соединений по результатам РК (справочно)',
    scope: 'Семь классов по максимальным допустимым размерам пор и включений; непровары в классах 1–3 и трещины не допускаются. В СП 70.13330.2012 напрямую не применён.',
    url: URLS.gost23055, statusNote: 'Проверено 21.12.2026 по публикации stroyinf; статус в официальном реестре не проверялся.',
    constructions: null, methods: null, control: null, auto: false
  }
];

const docOrder = docs.map(d => d.id);
extracts.sort((a, b) => {
  const da = docOrder.indexOf(a.doc), db = docOrder.indexOf(b.doc);
  if (da !== db) return da - db;
  return 0;
});

/* ---------- справочники и константы ---------- */

const steels = ['Ст3сп', 'Ст3пс', 'Ст3кп', 'С245', 'С255', 'С345', '10', '20', '09Г2С', '09Г2', '17ГС', '17Г1С', '10Г2С1', '10ХСНД', '15ХСНД', '12Х18Н10Т'];

const electrodeTypes = [
  'Э38, Э42, Э46, Э50 — углеродистые и низколегированные конструкционные стали (σв до 50 кгс/мм²)',
  'Э42А, Э46А, Э50А — то же, при повышенных требованиях к пластичности и ударной вязкости',
  'Э55, Э60 — стали с σв свыше 50 до 60 кгс/мм²',
  'Э70, Э85, Э100, Э125, Э150 — стали с σв свыше 60 кгс/мм²',
  'Э-09М, Э-09МХ, Э-09Х1М, Э-05Х2М, Э-09Х2М1, Э-09Х1МФ, Э-10Х1М1НФБ, Э-10ХЗМ1БФ, Э-10Х5МФ — легированные теплоустойчивые стали'
];

const electrodeGrades = [
  { name: 'УОНИ 13/45', alpha: 9.5, kEl: 1.65, note: 'основное покрытие (S1, табл. 3)' },
  { name: 'УОНИ 13/55', alpha: 9.0, kEl: 1.65, note: 'основное покрытие (S1, табл. 3)' },
  { name: 'МР-3', alpha: 8.5, kEl: 1.7, note: 'рутиловое покрытие (S1, табл. 3)' },
  { name: 'ОЗС-4', alpha: 9.0, kEl: 1.65, note: 'S1, табл. 3' },
  { name: 'АНО-3', alpha: 9.0, kEl: 1.65, note: 'S1, табл. 3' },
  { name: 'СМ-11', alpha: 10.0, kEl: 1.65, note: 'S1, табл. 3' },
  { name: 'ВСФ-50', alpha: 8.0, kEl: 1.65, note: 'ВСФС-50 (S1, табл. 3)' },
  { name: 'ВСФ-60', alpha: 8.0, kEl: 1.65, note: 'S1, табл. 3' },
  { name: 'ВСФ-75', alpha: 8.0, kEl: 1.6, note: 'S1, табл. 3' }
];

const wireGrades = ['Св-08', 'Св-08А', 'Св-08АА', 'Св-08ГА', 'Св-10ГА', 'Св-08ГС', 'Св-12ГС', 'Св-08Г2С', 'Св-10ГН', 'Св-18ХГС', 'Св-12Х13', 'Св-08ХН2ГМТ'];

const gases = {
  mig: ['Двуокись углерода (СО₂) — УП', 'Смесь Ar + СО₂ — ИП', 'Смесь Ar + О₂ — ИП', 'Аргон (Ar) — ИП'],
  tig: ['Аргон (Ar) — ИН / ИНп', 'Смесь Ar + He — ИН']
};

const fluxes = ['ОСЦ-45', 'АН-348А', 'АН-47', 'АН-67', 'ФЦ-16'];

const methods = [
  { id: 'rds', label: 'РДС', title: 'Ручная дуговая сварка покрытыми электродами', code: 'Обозначение способа: ГОСТ 5264-80 — Р; ГОСТ 16037-80 — Р' },
  { id: 'mig', label: 'МИГ/МАГ', title: 'Механизированная дуговая сварка плавящимся электродом в защитном газе', code: 'ГОСТ 14771-76: ИП (инертные газы и смеси), УП (углекислый газ и смеси); ГОСТ 16037-80: ЗП' },
  { id: 'tig', label: 'ТИГ', title: 'Ручная аргонодуговая сварка неплавящимся электродом', code: 'ГОСТ 14771-76: ИН (без присадки), ИНп (с присадкой); ГОСТ 16037-80: ЗН' },
  { id: 'af', label: 'АФ', title: 'Автоматическая сварка под флюсом', code: 'ГОСТ 8713-79: АФ, АФф, АФм, АФо, АФп, АФш, АФк и др.; ГОСТ 16037-80: Ф' }
];

const controlMethods = [
  { key: 'vik', abbr: 'ВИК', name: 'Внешний осмотр и измерения', about: 'Проверка формы, размеров и наружных дефектов шва. Неразрушающий контроль проводят после приёмки швов внешним осмотром.', defaultOn: true, defaultVolumeMk: '100', defaultNoteMk: 'все типы швов, 100 % (табл. 10.6, п. 1)', hintMk: 'СП 70.13330.2012, табл. 10.6, п. 1 — все типы швов конструкций в объёме 100 %', hintPipe: 'ГОСТ 32569-2013, п. 12.3.3 — внешнему осмотру и измерениям подлежат все сварные соединения (100 %)' },
  { key: 'uk', abbr: 'УЗК', name: 'Ультразвуковой контроль', about: 'Выявление внутренних дефектов. Стандарт методов — ГОСТ Р 55724-2013; нормы оценки — по НД и проекту.', defaultOn: false, defaultVolumeMk: '0.5', defaultNoteMk: 'не менее 0,5 % длины швов; места контроля — по проекту (табл. 10.6, п. 2)', hintMk: 'СП 70.13330.2012, табл. 10.6, п. 2 — не менее 0,5 % длины швов и более по указаниям проекта', hintPipe: 'ГОСТ 32569-2013, п. 12.3.1, 12.3.5, 12.3.11 — УЗК или РК; объём — по категории и проекту' },
  { key: 'rk', abbr: 'РК', name: 'Радиографический контроль', about: 'Просвечивание сварных швов: выявление трещин, непроваров, пор и включений (ГОСТ 7512-82).', defaultOn: false, defaultVolumeMk: '0.5', defaultNoteMk: 'то же, что для УЗК (табл. 10.6, п. 3); чувствительность — 3-й класс по ГОСТ 7512', hintMk: 'СП 70.13330.2012, табл. 10.6, п. 3 — то же, что для УЗК', hintPipe: 'ГОСТ 32569-2013, п. 12.3.1, 12.3.9–12.3.10 — РД (РК); чувствительность: класс 2 (PN > 100, I–II кат.), класс 3 (III–V кат.)' },
  { key: 'mk', abbr: 'МК', name: 'Магнитопорошковый контроль', about: 'Выявление поверхностных и подповерхностных дефектов в ферромагнитных сталях.', defaultOn: false, defaultVolumeMk: '0.5', defaultNoteMk: 'то же, что для УЗК (табл. 10.6, п. 3)', hintMk: 'СП 70.13330.2012, табл. 10.6, п. 3 — то же, что для УЗК', hintPipe: 'ГОСТ 32569-2013, п. 12.3.1, 12.3.6, 12.3.13 — МПК; для I кат., А(а), t < −70 °C — до РД/УЗК' },
  { key: 'pk', abbr: 'ПВК', name: 'Капиллярный (проникающий) контроль', about: 'Выявление поверхностных дефектов; общие требования к капиллярным методам — ГОСТ 18442-80.', defaultOn: false, defaultVolumeMk: '', defaultNoteMk: 'объём и нормы — по проекту', hintMk: 'Объём и нормы — по проекту', hintPipe: 'ГОСТ 32569-2013, п. 12.3.1, 12.3.6, 12.3.12 — ПВК; для I кат., А(а), t < −70 °C — до РД/УЗК' },
  { key: 'pv', abbr: 'ПВ', name: 'Испытания на непроницаемость и герметичность', about: 'Непроницаемость — пузырьковым или капиллярным методами; герметичность — пузырьковым методом (СП 70.13330.2012, п. 10.4.13–10.4.14).', defaultOn: false, defaultVolumeMk: '', defaultNoteMk: 'объём и необходимость — по проекту (табл. 10.6, п. 4)', hintMk: 'СП 70.13330.2012, табл. 10.6, п. 4 — по проекту', hintPipe: 'ГОСТ 32569-2013, разд. 13 — испытания на прочность и плотность (гидравлические или пневматические)' }
];

const calcSources = [
  { id: 'S1', title: 'Корчагин И.Б., Пешков В.В. Расчёт параметров режима электродуговой сварки (наплавки): метод. указания. Воронеж: ВГТУ, 2021. 21 с.', url: 'https://cchgeu.ru/upload/iblock/a42/hu4itmfu8kuvy1gl7znbq4vnto4b3lql/MU_MPIDM.pdf', note: 'Основной источник формул; формулы в PDF — изображения, сверены по рендерам страниц (с. 4, 8–14, 18–20).' },
  { id: 'S2', title: 'Бабенко Э.Г., Казанова Н.П. Расчёт режимов электрической сварки и наплавки: метод. пособие. Хабаровск: ДВГУПС, 1999. 54 с.', url: 'https://www.zavodsz.ru/files/gost/Raschet-rezimov-el-svarki-i-naplavki.pdf', note: 'Разделы 6.1–6.3, с. 25–30; используется для сверки и поправок.' },
  { id: 'S3', title: 'Тялина Л.Н., Фёдорова Н.В. Сварка металлов: лаб. работы. 6-е изд. Тамбов: ТГТУ, 2007. 36 с.', url: 'https://tstu.ru/book/elib/pdf/2007/k_Tyalina2.pdf', note: 'С. 5–7, формулы (1)–(6); выбор диаметра для угловых швов, αн 6–12,5 г/(А·ч).' },
  { id: 'S4', title: 'Технология сварочных работ. МДК 01.01: метод. указания к РГР. Феодосия: КГМТУ, 2017.', url: 'https://lib.kgmtu.ru/wp-content/uploads/no-category/5cft.pdf', note: 'С. 9–11, 16–20; формулы 2.10–2.18, 2.24–2.41.' }
];

const calcNotes = [
  'Нормативных формул и численных значений режимов для конструкционных сталей в проверенных СП 70.13330.2012 и ГОСТ 5264-80 / 14771-76 / 8713-79 / 9467-75 нет: это справочная инженерная методика для предварительного расчёта, а не требование НД.',
  'Ведомственный РД 153-34.1-003-01 (РТМ-1с) содержит требования к режимам для отдельных узлов энергооборудования (п. 7.5.3, 13.2), но универсальной методикой не является и в расчёте не используется.',
  'Допустимые значения погонной энергии (тепловложения) в проверенных СП 70 и РД 153 не установлены; qп = I·U/v — расчётная величина без КПД дуги.',
  'Расхождения источников: поправки к току РДС (S1/S2: ±10–15 %; S3: −10/−20 %; S4: −15–25 % для вертикали/потолка); КПД и мощность источника (S1 и S2); формула напряжения для рутилового покрытия в S1 содержит вероятную опечатку (1,7 вместо 0,17) — не используется.'
];

const example = {
  meta: {
    cardNo: 'ТК-001/2026',
    date: '',
    object: 'Учебный пример: реконструкция насосной станции, узел В-2',
    drawing: 'КМ-12, лист 4',
    node: 'Стык балки В-2, отм. +3,600',
    org: 'ООО «Сварка-Сервис» (пример)',
    executor: 'Иванов И. И., инженер-технолог',
    checker: 'Петров П. П., начальник ОТК',
    approver: 'Сидоров С. С., главный инженер',
    naksShifr: 'РД – Л: 8; М01; Н (учебный пример)',
    naksTechCert: 'Заключение об аттестации технологии сварки № 245-СТ-2026 (учебный пример)',
    naksTechCenter: 'АЦСТ «Сварка-Тест» (учебный пример)',
    naksEqName: 'Источник сварочного тока ВД-306М, электрододержатель (учебный пример)',
    naksEqCert: 'Свидетельство об аттестации сварочного оборудования № 118-СО-2026 (учебный пример)',
    naksMatCert: 'Свидетельство об аттестации сварочных материалов № 77-СМ-2026 (учебный пример)',
    naksWelder: 'Кузнецов А. В., сварщик РД (учебный пример)',
    naksWelderStamp: 'А518',
    naksWelderCert: 'Удостоверение НАКС № 12345/2026 (учебный пример)',
    naksSpec: 'Иванов И. И., специалист сварочного производства (учебный пример)',
    naksSpecCert: 'Удостоверение специалиста сварочного производства № 5432/2026 (учебный пример)',
    nkLab: 'Лаборатория НК ООО «Диагностика» (учебный пример)',
    nkSpec: 'Смирнов С. С., специалист НК (ВИК, УЗК) — удостоверение № 6789/2026 (учебный пример)'
  },
  design: {
    construction: 'mk', steel: '09Г2С', thickness: 8, diameter: '',
    joint: 'butt', method: 'rds', position: 'lower', side: 'one', responsibility: 'normal',
    special: 'Учебный пример данных — замените фактическими значениями объекта.'
  },
  materials: { electrodeType: 'Э42А, Э46А, Э50А — то же, при повышенных требованиях к пластичности и ударной вязкости', electrodeGrade: 'УОНИ 13/55', wireGrade: '', gas: '', flux: '' },
  control: {
    vik: { on: true, volume: '100', note: '', p: { light: 'не менее 500 лк (учебный пример)', rough: 'не более Ra 12,5 (Rz 80) (учебный пример)', zone: '20 мм в обе стороны от шва (учебный пример)', tools: 'набор ВИК, УШС, штангенциркуль, лупа 4× (учебный пример)' } },
    uk: { on: true, volume: '0.5', note: '', p: { device: 'УИУ «СКАНЕР» (учебный пример)', probe: 'П121 (учебный пример)', freq: '5,0', angle: '0', sens: 'по ГОСТ Р 55724-2013 (учебный пример)', step: '50' } },
    rk: { on: false, volume: '', note: '', p: {} },
    mk: { on: false, volume: '', note: '', p: {} },
    pk: { on: false, volume: '', note: '', p: {} },
    pv: { on: false, volume: '', note: '', p: {} }
  }
};

const data = {
  meta: {
    builtAt: '2026-12-21',
    researchDate: '2026-12-21',
    baseNote: 'Нормативная база собрана по открытым публикациям 21.12.2026. Цитаты и номера пунктов сверены с указанными источниками; актуальность редакций перед применением проверяйте по официальным текстам.'
  },
  docs,
  extracts,
  steels,
  electrodeTypes,
  electrodeGrades,
  wireGrades,
  gases,
  fluxes,
  methods,
  controlMethods,
  calcSources,
  calcNotes,
  example
};

const out = '/* Сгенерировано tools/build-data.cjs из research/*.md. Не редактируйте вручную: правьте METADATA в скрипте и пересоберите. */\n' +
  'window.TEHKARTA_DATA = ' + JSON.stringify(data, null, 1) + ';\n';

fs.mkdirSync(path.join(root, 'src'), { recursive: true });
fs.writeFileSync(path.join(root, 'src', 'data.js'), out, 'utf8');

const byDoc = {};
const byTopic = {};
for (const e of extracts) { byDoc[e.doc] = (byDoc[e.doc] || 0) + 1; byTopic[e.topic] = (byTopic[e.topic] || 0) + 1; }
console.log('OK: docs=' + docs.length + ', extracts=' + extracts.length + ', card extracts=' + extracts.filter(e => e.card).length + ', unverified=' + extracts.filter(e => e.verified === false).length);
console.log('by doc:', JSON.stringify(byDoc));
console.log('by topic:', JSON.stringify(byTopic));
console.log('src/data.js bytes:', Buffer.byteLength(out, 'utf8'));

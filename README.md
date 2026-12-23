# welding-cards — технологические карты сварки и контроля

Офлайн-приложения (один HTML-файл, сборка не нужна, открываются двойным щелчком) по формам ЛНК ООО «Геоконтроль-НН».
Живая версия: <https://niptankist.github.io/welding-cards/> (GitHub Pages из ветки `main`, папка `/root`).

## Приложения

| Страница | Что это | Исходники |
|---|---|---|
| [shablony-gk.html](shablony-gk.html) | **Шаблоны операционных технологических карт ГК** — 24 карты (ВИК, ПВК, ПВТ, РК, ТК, УЗК/УК(Р), МУК, УЗТ) в формате исходных утверждённых бланков (Word-HTML один в один). Ввод D и S подставляется в поля «Номинальный диаметр» / «Номинальная толщина стенки»; печать A4 в ориентации и с полями исходника. | `src-gk/` |
| [tehkarta-svarki.html](tehkarta-svarki.html) | **Техкарта сварки** — конструктор: карта сварки + операционные карты контроля (ВИК, РК, УК(Р), ПВК, испытания), расчёт по D/S, схемы, печать A4, экспорт RTF для Word. | `src/` |
| [m3ds/index.html](m3ds/index.html) | **Генератор технологических карт (M3DS) — прототип 4.0** — прежний прототип генератора комплекта карт (С17 по ГОСТ 16037-80). | `m3ds/` |

Корневой `index.html` — страница-визитка со ссылками.

## Состав репозитория

```
index.html            — страница-визитка (GitHub Pages)
shablony-gk.html      — готовое приложение «Шаблоны ГК»
tehkarta-svarki.html  — готовое приложение «Техкарта сварки»
src-gk/               — исходники «Шаблонов ГК» (index.html, gk.css, gk-data.js, gk-forms.js, gk-app.js, README.md)
src/                  — исходники «Техкарты сварки» (index.html, app.js, data.js, figures.js, styles.css, blank.css, README.md)
tools/                — build-data.cjs, сценарии браузерной проверки verify-actions.json и gk-verify-actions.json
research/             — выдержки из НД (ГОСТ/СТО/РД/ФНП) с пунктами и таблицами
m3ds/                 — прежний прототип M3DS (index.html, rules.js)
```

## Как пересобрать

Сборка приложений — бандлингом исходников в один HTML (см. `src/README.md`, `src-gk/README.md`):
`site.cjs bundle src-gk/index.html shablony-gk.html` и аналогично для `src/`.

## Как обновить сайт

Коммит и push в ветку `main` — GitHub Pages пересобирает сайт автоматически
(<https://niptankist.github.io/welding-cards/>).

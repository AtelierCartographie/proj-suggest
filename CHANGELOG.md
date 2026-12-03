# Changelog

## 0.3.0 — 2026-12-03

### Changed matching behaviour

- **Neighbours inside a country bbox.** Catalogue entries can list `exclude` boxes: land of neighbours inside their bbox, clear of their own first-level regions. A reference bbox lying wholly in them is no longer `within` the country. A bbox that reaches beyond them (the whole country, a region, the sea) still is, and `share` and `ratio` are unchanged.
  - `spain` excludes southern France east of Irun, Portugal and northern Morocco. A map of Toulouse now returns `eu, france` instead of `eu, france, spain`, and the same goes for Bayonne and Pau. Lisbon and Porto no longer get `spain`, nor does Tangier.
  - `france` excludes northern Spain, north-western Italy, Switzerland, south-western Germany, Wallonia and southern England. Santander, Bilbao and Barcelona now return `eu, spain`, Milan `eu, italy`, Brighton `eu, uk`.
  - 21 other European entries exclude their neighbours too: `germany`, `italy`, `switzerland`, `uk`, `ireland`, `belgium`, `netherlands`, `portugal`, `austria`, `poland`, `denmark`, `norway`, `sweden`, `finland`, `estonia`, `latvia`, `lithuania`, `slovenia`, `croatia`, `greece`, `romania` (2 to 8 boxes each). Each city now gets its own country only: Stockholm `sweden` (not `norway`), Helsinki `finland`, Tallinn `estonia`, Munich `germany` (not `austria`), Zurich and Bern `switzerland`, Ljubljana `slovenia`, Zagreb, Split and Dubrovnik `croatia` (not `italy`), Dublin and Cork `ireland`, Belfast and London `uk`, Brussels `belgium`, Nice and Corsica `france`. Cities outside the catalogue no longer get a neighbour's projection: Prague, Sarajevo, Belgrade, Istanbul, Tirana, Tunis.
- **`france` bbox** tightened to the mainland and Corsica: `[-5.16, 41.32, 9.58, 51.11]` (was `[-6, 41.2, 10.4, 51.6]`, 0.8° east of Corsica). A metropolitan bbox now gets a higher `share` (0.98 instead of 0.87 for `[-5, 41, 10, 51]`). Belgium is no longer nested in the France bbox.

- **Bboxes widened to hold every first-level region**, by 0.01° to 0.11°: `germany` (North Rhine-Westphalia, 5.86° E), `switzerland` (cantons of Geneva and Schaffhausen: `[5.95, 45.8, 10.5, 47.81]`), `belgium`, `netherlands` (Limburg, 50.71° N), `denmark` (Bornholm, 15.17° E), `norway` (71.19° N), `estonia` (islands west of Saaremaa, 21.66° E). A dataset of one of these regions was not `within` its country before.

Towns whose neighbour's region bbox also covers them keep both countries, as before: Perpignan, Andorra, Hendaye, Geneva, Basel, Turin, Strasbourg, Salzburg, Trieste, Derry, Badajoz, Copenhagen and Malmö, Aachen (now also `netherlands`, as the Dutch Limburg box reaches it).

### Added

- `ProjCountry.exclude` (optional).
- `pnpm overlaps`: an audit that measures, for every pair of catalogue entries, the land of one inside the boxes of the other (Natural Earth 50m, dev dependencies only), and lists the pairs that `exclude` corrects.
- `PROPOSE_EXCLUDE=1 pnpm overlaps`: proposes `exclude` boxes for an entry from the boxes of its first-level regions (`src/fixtures/region_boxes.ts`, from the Khartis basemaps and Eurostat NUTS 2024), keeping clear of its own land.

## 0.2.0 — 2026-11-26

See the [GitHub release](https://github.com/AtelierCartographie/proj-suggest/releases/tag/v0.2.0).

## 0.1.0 — 2026-10-01

See the [GitHub release](https://github.com/AtelierCartographie/proj-suggest/releases/tag/v0.1.0).

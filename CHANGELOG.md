# Changelog

## Unreleased

### Changed matching behaviour

- **Neighbours inside a country bbox.** Catalogue entries can list `exclude` boxes: land of neighbours inside their bbox, clear of their own first-level regions. A reference bbox lying wholly in them is no longer `within` the country. A bbox that reaches beyond them (the whole country, a region, the sea) still is, and `share` and `ratio` are unchanged.
  - `spain` excludes southern France east of Irun, Portugal and northern Morocco. A map of Toulouse now returns `eu, france` instead of `eu, france, spain`, and the same goes for Bayonne and Pau. Lisbon and Porto no longer get `spain`, nor does Tangier.
  - `france` excludes northern Spain, north-western Italy, Switzerland, south-western Germany, Wallonia and southern England. Santander, Bilbao and Barcelona now return `eu, spain`, Milan `eu, italy`, Brighton `eu, uk`.
- **`france` bbox** tightened to the mainland and Corsica: `[-5.16, 41.32, 9.58, 51.11]` (was `[-6, 41.2, 10.4, 51.6]`, 0.8° east of Corsica). A metropolitan bbox now gets a higher `share` (0.98 instead of 0.87 for `[-5, 41, 10, 51]`). Belgium is no longer nested in the France bbox.

Towns whose neighbour's region bbox also covers them keep both countries, as before: Perpignan, Andorra, Hendaye, Geneva, Basel, Turin, Brussels.

### Added

- `ProjCountry.exclude` (optional).
- `pnpm overlaps`: an audit that measures, for every pair of catalogue entries, the land of one inside the boxes of the other (Natural Earth 50m, dev dependencies only), and lists the pairs that `exclude` corrects.

## 0.2.0 — 2026-11-26

See the [GitHub release](https://github.com/AtelierCartographie/proj-suggest/releases/tag/v0.2.0).

## 0.1.0 — 2026-10-01

See the [GitHub release](https://github.com/AtelierCartographie/proj-suggest/releases/tag/v0.1.0).

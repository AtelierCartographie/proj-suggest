/**
 * Audit of the national catalogue: how much of a neighbour's land do the boxes
 * of each entry cover?
 *
 * A reference bbox lying on the land of B but inside the boxes of A is
 * `within` A (see `match_national_projections`): a map of Toulouse got `spain`,
 * whose bbox rises to 43.8° N for the Cantabrian coast. For every pair (A, B)
 * of catalogue entries held by different countries, this audit measures the
 * land of B (Natural Earth 50m, restricted to B's bbox) inside A's bbox and
 * outside A's `exclude` boxes, and compares it with A's bbox alone.
 *
 * `pnpm overlaps` prints the full table; `PROPOSE_EXCLUDE=1 pnpm overlaps` also
 * proposes `exclude` boxes for the entries of src/fixtures/region_boxes.ts.
 */
import { describe, it, expect } from 'vitest';
import { rasterise, land_area, intersect, owner } from './audit/land.js';
import { propose_exclude } from './audit/exclude.js';
import { region_boxes } from './fixtures/region_boxes.js';
import { proj_countries, type ProjCountry } from './lib/list_proj_countries.js';
import { check_within, get_intersection_area } from './lib/utils.js';
import { match_national_projections } from './lib/country_match.js';
import type { BBox } from './lib/utils.js';

interface Overlap {
	/** Entry whose boxes cover the land. */
	boxes: string;
	/** Entry whose land is covered. */
	land: string;
	/** Land of `land` inside the boxes of `boxes` (km²), with `exclude` / with `bbox` alone. */
	km2: number;
	km2_bbox: number;
	/** Same, as a share of the land of `land` within its own bbox. */
	share: number;
	share_bbox: number;
}

function audit(): Overlap[] {
	const raster = rasterise();
	const entries = proj_countries.filter((d) => !d.supranational);
	const own = new Map(entries.map((d) => [d.id, land_area(raster, owner[d.id], [d.bbox])]));
	const covered = (a: BBox[], b: ProjCountry) =>
		land_area(
			raster,
			owner[b.id],
			a.flatMap((p) => intersect(p, b.bbox))
		);
	// Land in the bbox minus land in the excluded boxes (which lie inside the bbox).
	const kept = (a: ProjCountry, b: ProjCountry) =>
		covered([a.bbox], b) -
		covered(
			a.exclude!.flatMap((x) => intersect(x, a.bbox)),
			b
		);
	const overlaps: Overlap[] = [];
	for (const a of entries)
		for (const b of entries) {
			if (owner[a.id] === owner[b.id]) continue;
			const km2_bbox = covered([a.bbox], b);
			if (km2_bbox === 0) continue;
			const km2 = a.exclude ? kept(a, b) : km2_bbox;
			const land = own.get(b.id)!;
			overlaps.push({
				boxes: a.id,
				land: b.id,
				km2,
				km2_bbox,
				share: km2 / land,
				share_bbox: km2_bbox / land
			});
		}
	return overlaps.sort((x, y) => y.km2 - x.km2);
}

describe('catalogue bbox overlap audit', () => {
	const overlaps = audit();
	const get = (boxes: string, land: string) =>
		overlaps.find((o) => o.boxes === boxes && o.land === land) ?? {
			km2: 0,
			share: 0,
			km2_bbox: 0,
			share_bbox: 0
		};

	it.runIf(process.env.PRINT_AUDIT)('prints the table', () => {
		const pct = (x: number) => `${(x * 100).toFixed(1)} %`.padStart(8);
		const km = (x: number) => Math.round(x).toLocaleString('en').padStart(10);
		const line = (o: Overlap) =>
			`${o.boxes.padEnd(14)} ${o.land.padEnd(14)} ${km(o.km2)} ${pct(o.share)}` +
			(o.km2 < o.km2_bbox
				? `   (bbox alone: ${km(o.km2_bbox).trim()} km², ${pct(o.share_bbox).trim()})`
				: '');
		const shown = overlaps.filter((o) => o.km2 >= 100 || o.km2_bbox >= 100);
		console.log(
			[
				`Land of an entry inside the boxes of another (≥ 100 km²; ${shown.length} pairs):`,
				`${'boxes of'.padEnd(14)} ${'land of'.padEnd(14)} ${'km²'.padStart(10)} ${'share'.padStart(8)}`,
				...shown.map(line),
				'',
				'Corrected by `exclude`:',
				...shown.filter((o) => o.km2 < o.km2_bbox).map(line)
			].join('\n')
		);
	});

	// France and Spain keep hand-adjusted boxes (islets, Pyrenees), the others take
	// the proposal as it is.
	it.runIf(process.env.PROPOSE_EXCLUDE)(
		'proposes exclude boxes',
		() => {
			const raster = rasterise();
			const names = new Set(raster.flatMap((row) => (row ? [...row.keys()] : [])));
			const blocks = Object.entries(region_boxes).map(([id, regions]) => {
				const d = proj_countries.find((d) => d.id === id)!;
				const { boxes } = propose_exclude(raster, owner[id], d.bbox, Object.values(regions), {
					min_gain: 1000,
					max_boxes: 8
				});
				const label = (b: BBox) =>
					[...names]
						.filter((n) => n !== owner[id])
						.map((n) => [n, land_area(raster, n, [b])] as const)
						.filter(([, km2]) => km2 > 50)
						.sort((x, y) => y[1] - x[1])
						.slice(0, 3)
						.map(([n]) => n)
						.join(', ');
				return [`${id}:`, ...boxes.map((b) => `\t[${b.join(', ')}], // ${label(b)}`)].join('\n');
			});
			console.log(blocks.join('\n\n'));
		},
		600_000
	);

	it('excluded boxes stay clear of every first-level region of their country', () => {
		for (const [id, regions] of Object.entries(region_boxes)) {
			const exclude = proj_countries.find((d) => d.id === id)!.exclude!;
			for (const [name, box] of Object.entries(regions))
				for (const x of exclude)
					expect(get_intersection_area(box, x), `${id}: ${name} / ${x}`).toBe(0);
			// A dataset of any region is still within the country. A few regions spill
			// over their entry's bbox by a few hundredths of a degree (Geneva, Schaffhausen,
			// Dutch Limburg, Vilsandi…): they were never within it, `exclude` aside.
			for (const [name, box] of Object.entries(regions))
				if (check_within(box, proj_countries.find((d) => d.id === id)!.bbox))
					expect(
						match_national_projections(box).map((d) => d.id),
						`${id}: ${name}`
					).toContain(id);
		}
	});

	// Natural Earth 50m catches the islands that generalised region geometries drop
	// (Læsø, the tip of Rhodes); up to 2 km² of raster noise along the borders.
	it('excluded boxes hold no land of their own country', () => {
		const raster = rasterise();
		for (const d of proj_countries.filter((d) => d.exclude))
			expect(land_area(raster, owner[d.id], d.exclude!), d.id).toBeLessThan(2);
	});

	it('excluded boxes lie inside the bbox', () => {
		for (const d of proj_countries.filter((d) => d.exclude))
			for (const x of d.exclude!) expect(check_within(x, d.bbox), `${d.id}: ${x}`).toBe(true);
	});

	// The residues come from the region boxes themselves: Catalonia rises to 42.86° N
	// over Perpignan, Navarre covers the inner French Basque Country, Extremadura and
	// Castile and León reach into eastern Portugal, Grand Est holds Basel, Saarland
	// and Baden, Hauts-de-France and Grand Est span most of Wallonia.
	it('Spain no longer spreads over southern France, nor over Portugal', () => {
		expect(get('spain', 'france').share_bbox).toBeGreaterThan(0.09);
		expect(get('spain', 'france').share).toBeLessThan(0.03);
		expect(get('spain', 'portugal').share_bbox).toBeGreaterThan(0.99);
		expect(get('spain', 'portugal').share).toBeLessThan(0.25);
	});

	it('France no longer spreads over its neighbours', () => {
		// [neighbour, share covered by the bbox alone (more than), share left with parts (less than)]
		const cases: [string, number, number][] = [
			['spain', 0.25, 0.03],
			['germany', 0.2, 0.07],
			['italy', 0.14, 0.04],
			['uk', 0.08, 0.001],
			['netherlands', 0.015, 0.001],
			['switzerland', 0.9, 0.25],
			['belgium', 0.8, 0.45]
		];
		for (const [land, before, after] of cases) {
			expect(get('france', land).share_bbox, land).toBeGreaterThan(before);
			expect(get('france', land).share, land).toBeLessThan(after);
		}
	});

	it('the other European entries no longer spread over their neighbours', () => {
		// [boxes of, land of, share covered by the bbox alone (more than), share left (less than)]
		const cases: [string, string, number, number][] = [
			['norway', 'sweden', 0.85, 0.2],
			['norway', 'finland', 0.99, 0.08],
			['norway', 'estonia', 0.9, 0.001],
			['sweden', 'norway', 0.3, 0.17],
			['sweden', 'finland', 0.2, 0.04],
			['sweden', 'latvia', 0.3, 0.001],
			['sweden', 'lithuania', 0.3, 0.001],
			['finland', 'sweden', 0.18, 0.11],
			['italy', 'slovenia', 0.99, 0.16],
			['italy', 'croatia', 0.9, 0.03],
			['italy', 'switzerland', 0.65, 0.31],
			['italy', 'austria', 0.24, 0.06],
			['croatia', 'slovenia', 0.9, 0.39],
			['uk', 'ireland', 0.75, 0.12],
			['germany', 'austria', 0.36, 0.2],
			['germany', 'luxembourg', 0.87, 0.43],
			['netherlands', 'belgium', 0.37, 0.11]
		];
		for (const [boxes, land, before, after] of cases) {
			expect(get(boxes, land).share_bbox, `${boxes} / ${land}`).toBeGreaterThan(before);
			expect(get(boxes, land).share, `${boxes} / ${land}`).toBeLessThan(after);
		}
	});
});

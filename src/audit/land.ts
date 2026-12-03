/**
 * Land raster for auditing the national catalogue (dev only, not published).
 *
 * Natural Earth 50m countries (world-atlas) are rasterised in thin latitude
 * rows with the even–odd rule: each row yields, for each country, the
 * longitude intervals of its land. Areas are then summed on the sphere. This
 * is enough to measure how much of a country's land lies inside a set of
 * boxes, without any geometry library.
 */
import { feature } from 'topojson-client';
import countries50m from 'world-atlas/countries-50m.json' with { type: 'json' };
import type { BBox } from '../lib/utils.js';

export type Interval = [number, number];
/** rows[row] → country name → sorted, disjoint land intervals. */
export type Raster = Map<string, Interval[]>[];

export const STEP = 0.02; // row height, degrees
const R = 6371; // km
const rad = Math.PI / 180;
export const row_of = (lat: number) => Math.floor((lat + 90) / STEP);
export const lat_of = (row: number) => -90 + (row + 0.5) * STEP;
const row_area = (row: number, width: number) =>
	width * rad * STEP * rad * Math.cos(lat_of(row) * rad) * R * R;

let cached: Raster | undefined;

export function rasterise(): Raster {
	if (cached) return cached;
	const topo = countries50m as any;
	const features = (feature(topo, topo.objects.countries) as any).features;
	const crossings: Map<string, number[]>[] = [];
	for (const f of features) {
		const name: string = f.properties.name;
		const g = f.geometry;
		if (!g) continue;
		const polygons = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
		for (const polygon of polygons)
			for (const ring of polygon.map(unwrap))
				for (let k = 0; k < ring.length - 1; k++) {
					const [x1, y1] = ring[k];
					const [x2, y2] = ring[k + 1];
					if (y1 === y2) continue;
					const lo = Math.min(y1, y2);
					const hi = Math.max(y1, y2);
					// Rows whose centre latitude lies in [lo, hi).
					for (let r = row_of(lo); lat_of(r) < hi; r++) {
						const lat = lat_of(r);
						if (lat < lo) continue;
						const x = x1 + ((lat - y1) / (y2 - y1)) * (x2 - x1);
						const row = (crossings[r] ??= new Map());
						let xs = row.get(name);
						if (!xs) row.set(name, (xs = []));
						xs.push(x);
					}
				}
	}
	cached = Array.from(crossings, (row) => {
		const out = new Map<string, Interval[]>();
		for (const [name, xs] of row ?? []) {
			xs.sort((a, b) => a - b);
			const intervals: Interval[] = [];
			for (let k = 0; k + 1 < xs.length; k += 2) intervals.push(...wrap([xs[k], xs[k + 1]]));
			out.set(name, union(intervals));
		}
		return out;
	});
	return cached;
}

/**
 * Makes a ring's longitudes continuous: a ring that crosses the antimeridian
 * without being cut there (Russia's in world-atlas) runs past ±180° instead of
 * jumping across the globe.
 */
function unwrap(ring: [number, number][]): [number, number][] {
	let shift = 0;
	return ring.map(([x, y], k) => {
		const step = k > 0 ? x - ring[k - 1][0] : 0;
		if (step > 180) shift -= 360;
		else if (step < -180) shift += 360;
		return [x + shift, y];
	});
}

/** Brings an interval back into [−180, 180], split in two if it crosses ±180°. */
function wrap([a, b]: Interval): Interval[] {
	while (a >= 180) [a, b] = [a - 360, b - 360];
	while (a < -180) [a, b] = [a + 360, b + 360];
	return b > 180
		? [
				[a, 180],
				[-180, b - 360]
			]
		: [[a, b]];
}

export function lon_intervals([w, , e]: BBox): Interval[] {
	return w > e
		? [
				[w, 180],
				[-180, e]
			]
		: [[w, e]];
}

function union(intervals: Interval[]): Interval[] {
	const sorted = [...intervals].sort((x, y) => x[0] - y[0]);
	const out: Interval[] = [];
	for (const [s, e] of sorted) {
		const last = out[out.length - 1];
		if (last && s <= last[1]) last[1] = Math.max(last[1], e);
		else out.push([s, e]);
	}
	return out;
}

/** Union of the longitude intervals of the boxes that span a latitude. */
function cover_at(boxes: BBox[], lat: number): Interval[] {
	return union(boxes.filter((b) => b[1] <= lat && lat <= b[3]).flatMap(lon_intervals));
}

/** Total length of disjoint `land` intervals inside the disjoint `cover` intervals. */
function overlap(land: Interval[], cover: Interval[]): number {
	let total = 0;
	for (const [a0, a1] of land)
		for (const [b0, b1] of cover) total += Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
	return total;
}

/**
 * Land area (km²) inside the union of `boxes`, of the countries accepted by
 * `country` (a Natural Earth name, or a predicate on names).
 */
export function land_area(
	raster: Raster,
	country: string | ((name: string) => boolean),
	boxes: BBox[]
): number {
	if (boxes.length === 0) return 0;
	const accept = typeof country === 'string' ? (n: string) => n === country : country;
	const lat_min = Math.min(...boxes.map((b) => b[1]));
	const lat_max = Math.max(...boxes.map((b) => b[3]));
	let area = 0;
	for (let r = row_of(lat_min); r <= row_of(lat_max); r++) {
		const row = raster[r];
		if (!row) continue;
		const cover = cover_at(boxes, lat_of(r));
		if (cover.length === 0) continue;
		for (const [name, land] of row) if (accept(name)) area += row_area(r, overlap(land, cover));
	}
	return area;
}

/** Intersection of two boxes, as zero, one or two boxes (antimeridian). */
export function intersect(a: BBox, b: BBox): BBox[] {
	const s = Math.max(a[1], b[1]);
	const n = Math.min(a[3], b[3]);
	if (n <= s) return [];
	const out: BBox[] = [];
	for (const [a0, a1] of lon_intervals(a))
		for (const [b0, b1] of lon_intervals(b)) {
			const w = Math.max(a0, b0);
			const e = Math.min(a1, b1);
			if (e > w) out.push([w, s, e, n]);
		}
	return out;
}

/** Natural Earth name of the country that holds each catalogue entry. */
export const owner: Record<string, string> = {
	france: 'France',
	guadeloupe: 'France',
	martinique: 'France',
	french_guiana: 'France',
	reunion: 'France',
	mayotte: 'France',
	saint_pierre_miquelon: 'St. Pierre and Miquelon',
	uk: 'United Kingdom',
	ireland: 'Ireland',
	switzerland: 'Switzerland',
	brazil: 'Brazil',
	belgium: 'Belgium',
	netherlands: 'Netherlands',
	germany: 'Germany',
	italy: 'Italy',
	portugal: 'Portugal',
	austria: 'Austria',
	poland: 'Poland',
	denmark: 'Denmark',
	norway: 'Norway',
	sweden: 'Sweden',
	finland: 'Finland',
	iceland: 'Iceland',
	estonia: 'Estonia',
	latvia: 'Latvia',
	lithuania: 'Lithuania',
	luxembourg: 'Luxembourg',
	slovenia: 'Slovenia',
	croatia: 'Croatia',
	greece: 'Greece',
	romania: 'Romania',
	spain: 'Spain',
	canary_islands: 'Spain',
	usa: 'United States of America',
	alaska: 'United States of America',
	hawaii: 'United States of America',
	canada: 'Canada',
	mexico: 'Mexico',
	australia: 'Australia',
	india: 'India',
	japan: 'Japan',
	china: 'China',
	new_zealand: 'New Zealand',
	south_korea: 'South Korea',
	taiwan: 'Taiwan',
	israel: 'Israel',
	russia: 'Russia'
};

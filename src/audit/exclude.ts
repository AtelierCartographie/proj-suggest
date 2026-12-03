/**
 * Proposes `exclude` boxes for a catalogue entry (dev only, not published).
 *
 * The bbox is cut into a grid, along the edges of the country's region boxes
 * (widened by `margin`) and every `step` degrees. A cell is free when it lies
 * outside every region box and holds no land of the country itself (Natural
 * Earth, up to `tolerance`); it weighs the land of other countries it holds.
 * Boxes are then picked greedily: each time, the rectangle of free cells that
 * holds the most neighbours' land not yet excluded, until the gain falls below
 * `min_gain`.
 *
 * Every box stays clear of the region boxes, so a dataset of a region, or of
 * anything inside one, never lies wholly in the excluded boxes. The own-land
 * test catches what the region boxes miss: small islands dropped by
 * generalised region geometries (Læsø, the tip of Rhodes).
 */
import { land_area, type Raster } from './land.js';
import type { BBox } from '../lib/utils.js';

export interface ExcludeOptions {
	/** Clearance around each region box, degrees. @default 0.02 */
	margin?: number;
	/** Smallest neighbours' land (km²) worth another box. @default 300 */
	min_gain?: number;
	/** Most boxes per country. @default 8 */
	max_boxes?: number;
	/** Grid spacing, degrees. @default 0.1 */
	step?: number;
	/** Most land of the country itself (km²) a free cell may hold: raster noise. @default 1 */
	tolerance?: number;
}

export interface ExcludeProposal {
	boxes: BBox[];
	/** Neighbours' land newly excluded by each box, km². */
	gains: number[];
}

export function propose_exclude(
	raster: Raster,
	owner: string,
	bbox: BBox,
	regions: BBox[],
	{ margin = 0.02, min_gain = 300, max_boxes = 8, step = 0.1, tolerance = 1 }: ExcludeOptions = {}
): ExcludeProposal {
	const [W, S, E, N] = bbox;
	const widened: BBox[] = regions.map(([w, s, e, n]) => [
		w - margin,
		s - margin,
		e + margin,
		n + margin
	]);
	const cuts = (lo: number, hi: number, edges: number[]) => [
		...new Set([lo, ...edges.filter((v) => v > lo && v < hi), hi].sort((a, b) => a - b))
	];
	const grid = (lo: number, hi: number) =>
		Array.from({ length: Math.ceil((hi - lo) / step) }, (_, k) => +(lo + k * step).toFixed(6));
	const xs = cuts(W, E, [...widened.flatMap((b) => [b[0], b[2]]), ...grid(W, E)]);
	const ys = cuts(S, N, [...widened.flatMap((b) => [b[1], b[3]]), ...grid(S, N)]);
	const X = xs.length - 1;
	const Y = ys.length - 1;
	const cell = (i: number, j: number): BBox => [xs[i], ys[j], xs[i + 1], ys[j + 1]];
	const free: boolean[][] = [];
	const weight: number[][] = [];
	for (let i = 0; i < X; i++) {
		free.push([]);
		weight.push([]);
		for (let j = 0; j < Y; j++) {
			const x = (xs[i] + xs[i + 1]) / 2;
			const y = (ys[j] + ys[j + 1]) / 2;
			const f =
				!widened.some(([w, s, e, n]) => w < x && x < e && s < y && y < n) &&
				land_area(raster, owner, [cell(i, j)]) <= tolerance;
			free[i].push(f);
			weight[i].push(f ? land_area(raster, (name) => name !== owner, [cell(i, j)]) : 0);
		}
	}

	const boxes: BBox[] = [];
	const gains: number[] = [];
	while (boxes.length < max_boxes) {
		// Best rectangle of free cells: columns i0..i1, rows j0..j1.
		let best = { gain: 0, i0: 0, i1: 0, j0: 0, j1: 0 };
		for (let i0 = 0; i0 < X; i0++) {
			const ok = new Array<boolean>(Y).fill(true);
			const sum = new Array<number>(Y).fill(0);
			for (let i1 = i0; i1 < X; i1++) {
				for (let j = 0; j < Y; j++) {
					ok[j] &&= free[i1][j];
					sum[j] += weight[i1][j];
				}
				// Runs of rows free across the columns.
				for (let j = 0; j < Y; ) {
					if (!ok[j]) {
						j++;
						continue;
					}
					let k = j;
					let gain = 0;
					while (k < Y && ok[k]) gain += sum[k++];
					if (gain > best.gain) best = { gain, i0, i1, j0: j, j1: k - 1 };
					j = k;
				}
			}
		}
		if (best.gain < min_gain) break;
		for (let i = best.i0; i <= best.i1; i++)
			for (let j = best.j0; j <= best.j1; j++) weight[i][j] = 0;
		// Rounded inwards to 0.01°, away from the region boxes.
		const up = (v: number) => Math.ceil(v * 100 - 1e-9) / 100;
		const down = (v: number) => Math.floor(v * 100 + 1e-9) / 100;
		boxes.push([up(xs[best.i0]), up(ys[best.j0]), down(xs[best.i1 + 1]), down(ys[best.j1 + 1])]);
		gains.push(best.gain);
	}
	return { boxes, gains };
}

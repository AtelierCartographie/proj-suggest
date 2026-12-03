import type { BBox } from '../lib/utils.js';

/**
 * Land extents of the first-level regions of the countries described by
 * `parts` in the catalogue, as served by the Khartis basemaps:
 * - France: régions, IGN ADMIN EXPRESS COG CARTO PE 2025 (`france-region-2025-high`),
 *   overseas regions left out (they have their own entries);
 * - Spain: comunidades autónomas, IGN BDLJE 2026 (`espagne-comunidad-autonoma-2026-high`),
 *   Canary Islands left out (own entry).
 *
 * The parts of each country must cover every one of these boxes, so that a
 * dataset of a region, or of anything inside it, still lies within the country.
 */
export const region_boxes: Record<string, Record<string, BBox>> = {
	france: {
		'Île-de-France': [1.4473, 48.1201, 3.5555, 49.2384],
		'Centre-Val de Loire': [0.0536, 46.3469, 3.1284, 48.941],
		'Bourgogne-Franche-Comté': [2.8449, 46.1561, 7.1434, 48.3986],
		Normandie: [-1.9473, 48.1823, 1.8029, 50.0714],
		'Hauts-de-France': [1.3805, 48.8374, 4.2558, 51.0892],
		'Grand Est': [3.3842, 47.4211, 8.2325, 50.1681],
		'Pays de la Loire': [-2.5588, 46.2676, 0.9167, 48.568],
		Bretagne: [-5.1413, 47.2785, -1.0169, 48.869],
		'Nouvelle-Aquitaine': [-1.7924, 42.7788, 2.6113, 47.176],
		Occitanie: [-0.3269, 42.3329, 4.8456, 45.0456],
		'Auvergne-Rhône-Alpes': [2.0629, 44.1155, 7.1831, 46.8043],
		"Provence-Alpes-Côte d'Azur": [4.2302, 42.9822, 7.7161, 45.1268],
		Corse: [8.5402, 41.3662, 9.56, 43.0094]
	},
	spain: {
		Andalucía: [-7.523, 36.0106, -1.6301, 38.7291],
		Aragón: [-2.1729, 39.8468, 0.7676, 42.9216],
		Asturias: [-7.1807, 42.8831, -4.5105, 43.6442],
		'Illes Balears': [1.214, 38.6407, 4.3037, 40.0771],
		Cantabria: [-4.8514, 42.7581, -3.1515, 43.5065],
		'Castilla y León': [-7.0771, 40.0885, -1.7754, 43.2379],
		'Castilla-La Mancha': [-5.4061, 38.0227, -0.9158, 41.3276],
		Cataluña: [0.1703, 40.523, 3.3167, 42.8614],
		'Comunitat Valenciana': [-1.5281, 37.8466, 0.5146, 40.7854],
		Extremadura: [-7.5348, 37.941, -4.649, 40.4859],
		Galicia: [-9.2979, 41.808, -6.734, 43.7765],
		Madrid: [-4.5791, 39.8847, -3.053, 41.165],
		Murcia: [-2.3412, 37.3752, -0.6989, 38.7551],
		Navarra: [-2.5001, 41.9099, -0.7272, 43.3148],
		'País Vasco': [-3.4503, 42.4825, -1.7294, 43.457],
		'La Rioja': [-3.1343, 41.9193, -1.679, 42.6443],
		Ceuta: [-5.3821, 35.8728, -5.3204, 35.9173],
		Melilla: [-2.9703, 35.2655, -2.9295, 35.3203]
	}
};

import type { BBox } from './utils.js';
import type { D3Usage } from './list_proj_suggestions.js';

export interface ProjCountry {
	id: string;
	/**
	 * Registry code: EPSG number (`'2154'`) or `AUTHORITY:code` for another
	 * registry (`'ESRI:102025'`). Empty string when the projection has no
	 * registered code (e.g. `japan`, `spain`).
	 */
	epsg: string;
	projection: string;
	bbox: BBox;
	/**
	 * Boxes inside `bbox` that hold a neighbour's land and none of this
	 * country's first-level regions, set where `bbox` spreads over a neighbour
	 * (`spain`: its bbox rises to 43.8° N for the Cantabrian coast, above
	 * Toulouse). A reference bbox lying wholly in these boxes is not `within`
	 * the country; one that reaches beyond them (the whole country, a region,
	 * a stretch of sea) still is.
	 */
	exclude?: BBox[];
	/**
	 * Complete, standalone proj4 string — works as-is with proj4js.
	 * `lon_0` and `lat_0` are set to the correct geographic values.
	 */
	proj4: string;
	/** Configuration for use with d3-geo / d3-geo-projection. */
	d3: D3Usage;
	/**
	 * Set on entries that span several countries (`eu`). They are kept by
	 * `match_national_projections` even when a single country fits the
	 * reference bbox better.
	 */
	supranational?: boolean;
}

export const proj_countries: ProjCountry[] = [
	{
		id: 'eu',
		epsg: '3035',
		projection: 'lambert azimuthal equal area',
		bbox: [-16.1, 32.9, 40.2, 84.7],
		proj4:
			'+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs',
		d3: { projection: 'geoAzimuthalEqualArea', rotate: [-10, -52] },
		supranational: true
	},
	{
		id: 'france',
		epsg: '2154',
		projection: 'lambert93',
		// Mainland and Corsica (Khartis basemaps, IGN ADMIN EXPRESS 2025).
		bbox: [-5.16, 41.32, 9.58, 51.11],
		// Neighbours' land inside the bbox, clear of the boxes of the 13 regions.
		exclude: [
			[-5.16, 41.32, 3.4, 42.31], // Catalonia, Aragon (south of Occitania)
			[-5.16, 41.32, -0.35, 42.76], // Navarre, La Rioja (south of Nouvelle-Aquitaine)
			[-5.16, 41.32, -1.81, 43.8], // Cantabrian coast: Bilbao, Santander, San Sebastián
			[7.74, 43.7, 9.58, 47.4], // Liguria, Piedmont, Lombardy, Ticino
			[7.21, 45.15, 9.58, 47.4], // Aosta Valley, Valais, Bern, Zürich
			[8.26, 47.4, 9.58, 51.11], // Baden-Württemberg, Palatinate, Hesse
			[4.28, 50.19, 9.58, 51.11], // Brussels, Wallonia, Rhineland
			[-5.16, 50.15, 1.36, 51.11], // southern England
			[-5.16, 49.1, -1.97, 51.11] // Channel Islands, Cornwall
		],
		proj4:
			'+proj=lcc +lat_0=46.5 +lon_0=3 +lat_1=49 +lat_2=44 +x_0=700000 +y_0=6600000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoConicConformal', rotate: [-3, 0], parallels: [44, 49] }
	},
	{
		id: 'uk',
		epsg: '27700',
		projection: 'transverse mercator',
		bbox: [-9, 49.8, 2, 61],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[-9, 49.8, -6.39, 54], // Ireland
			[1.47, 49.8, 2, 51.43], // France
			[-9, 52.14, -6, 54], // Ireland
			[-9, 49.8, -8.2, 54.61], // Ireland
			[-1.46, 49.8, 1.46, 50.55] // France
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [2, -49] }
	},
	{
		id: 'ireland',
		epsg: '2157',
		projection: 'transverse mercator',
		bbox: [-10.6, 51.4, -5.3, 55.4],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[-6.57, 54.13, -5.4, 55.4] // United Kingdom
		],
		proj4:
			'+proj=tmerc +lat_0=53.5 +lon_0=-8 +k=0.99982 +x_0=600000 +y_0=750000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [8, -53.5] }
	},
	{
		id: 'switzerland',
		epsg: '2056',
		projection: 'swiss oblique mercator',
		bbox: [5.95, 45.8, 10.5, 47.81],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[9.7, 47.09, 10.5, 47.81], // Austria, Germany
			[5.95, 47.19, 6.81, 47.81], // France
			[9.18, 45.8, 10.5, 46.14], // Italy
			[5.95, 47.65, 8.34, 47.81], // France, Germany
			[5.95, 45.8, 6.74, 46.1] // France
		],
		proj4:
			'+proj=somerc +lat_0=46.9524055555556 +lon_0=7.43958333333333 +k_0=1 +x_0=2600000 +y_0=1200000 +ellps=bessel +towgs84=674.374,15.056,405.346,0,0,0,0 +units=m +no_defs',
		// Spherical oblique Mercator whose central line runs east-west through the
		// origin (Bern) — the spherical core of somerc. Rotating the normal Mercator
		// brings the origin onto the equator. Differs from proj4 (Bessel ellipsoid,
		// Rosenmund's double projection) by < 0.5 km over Switzerland.
		d3: { projection: 'geoMercator', rotate: [-7.44, -46.95] }
	},
	{
		id: 'brazil',
		epsg: '10857',
		projection: 'albers equal area',
		bbox: [-74, -34, -34, 6],
		proj4:
			'+proj=aea +lat_0=-12 +lon_0=-54 +lat_1=-2 +lat_2=-22 +x_0=5000000 +y_0=10000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoAlbers', rotate: [54, 0], parallels: [-2, -22] }
	},
	// Europe
	{
		id: 'belgium',
		epsg: '31370',
		projection: 'lambert conic conformal',
		bbox: [2.5, 49.49, 6.41, 51.51],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[2.5, 49.49, 3.15, 50.68], // France
			[5.9, 50.84, 6.41, 51.51] // Germany, Netherlands
		],
		proj4:
			'+proj=lcc +lat_0=90 +lon_0=4.36748666666667 +lat_1=51.1666672333333 +lat_2=49.8333339 +x_0=150000.013 +y_0=5400088.438 +ellps=intl +units=m +no_defs',
		d3: {
			projection: 'geoConicConformal',
			rotate: [-4.37, 0],
			parallels: [49.83, 51.17]
		}
	},
	{
		id: 'netherlands',
		epsg: '28992',
		projection: 'stereographic',
		bbox: [3.2, 50.71, 7.22, 53.52],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[3.2, 50.71, 5.54, 51.19], // Belgium
			[6.25, 50.71, 7.22, 51.71], // Germany
			[6.8, 50.71, 7.22, 52.09] // Germany
		],
		proj4:
			'+proj=sterea +lat_0=52.1561605555556 +lon_0=5.38763888888889 +k=0.9999079 +x_0=155000 +y_0=463000 +ellps=bessel +units=m +no_defs',
		d3: { projection: 'geoStereographic', rotate: [-5.39, -52.16] }
	},
	{
		id: 'germany',
		epsg: '25832',
		projection: 'transverse mercator',
		bbox: [5.86, 47.27, 15.04, 55.06],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[13.86, 47.27, 15.04, 50.15], // Czechia, Austria
			[5.86, 47.27, 7.49, 48.94], // France, Switzerland
			[5.86, 52.56, 6.63, 55.06], // Netherlands
			[14.79, 51.71, 15.04, 55.06], // Poland, Denmark
			[5.86, 47.27, 8.95, 47.51], // Switzerland, France
			[5.86, 47.27, 6.09, 50.3], // France, Luxembourg, Belgium
			[11.34, 54.71, 12.56, 55.06] // Denmark
		],
		proj4: '+proj=utm +zone=32 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-9, 0] }
	},
	// Italy: "Fuso Italia" of the IGM (RDN2008 / Italy zone, EPSG:7794), a single
	// transverse Mercator zone on 12° E introduced to map the whole country without
	// the UTM 32/33 split. bbox includes Sardinia, Sicily and the Pelagie Islands.
	{
		id: 'italy',
		epsg: '7794',
		projection: 'transverse mercator',
		bbox: [6.62, 35.49, 18.53, 47.1],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[13.94, 42.92, 18.53, 47.1], // Croatia, Bosnia and Herz., Hungary
			[6.62, 35.49, 11.12, 38.86], // Tunisia, Algeria
			[6.62, 46.65, 10.37, 47.1], // Switzerland, Austria, France
			[6.62, 41.29, 9.62, 43.71], // France
			[12.5, 46.7, 13.93, 47.1], // Austria
			[6.62, 46.49, 8.47, 47.1], // Switzerland, France
			[14.8, 42.15, 18.53, 47.1], // Croatia, Bosnia and Herz., Hungary
			[6.62, 35.49, 7.48, 44.04] // Algeria, France
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=12 +k=0.9985 +x_0=7000000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-12, 0] }
	},
	// Portugal: PT-TM06 (ETRS89), mainland only; the Azores and Madeira use UTM 26/28.
	{
		id: 'portugal',
		epsg: '3763',
		projection: 'transverse mercator',
		bbox: [-9.53, 36.97, -6.19, 42.16],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[-6.84, 36.97, -6.19, 40.27], // Spain
			[-6.73, 36.97, -6.19, 40.74], // Spain
			[-6.91, 36.97, -6.85, 39.44] // Spain
		],
		proj4:
			'+proj=tmerc +lat_0=39.6682583333333 +lon_0=-8.13310833333333 +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [8.13, -39.67] }
	},
	{
		id: 'austria',
		epsg: '3416',
		projection: 'lambert conic conformal',
		bbox: [9.53, 46.37, 17.17, 49.02],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[9.53, 47.72, 12.11, 49.02], // Germany
			[9.53, 46.37, 12.63, 46.63], // Italy, Switzerland
			[9.53, 48.03, 12.73, 49.02], // Germany
			[15.09, 46.37, 17.17, 46.6], // Slovenia, Hungary, Croatia
			[9.53, 48.8, 14.46, 49.02], // Germany, Czechia
			[16.2, 46.37, 17.17, 46.81], // Hungary, Croatia, Slovenia
			[9.53, 46.37, 10.12, 46.83] // Switzerland, Italy
		],
		proj4:
			'+proj=lcc +lat_0=47.5 +lon_0=13.3333333333333 +lat_1=49 +lat_2=46 +x_0=400000 +y_0=400000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: {
			projection: 'geoConicConformal',
			rotate: [-13.3333, 0],
			parallels: [46, 49]
		}
	},
	// Poland: PL-1992, a single TM zone on 19° E for the whole country.
	{
		id: 'poland',
		epsg: '2180',
		projection: 'transverse mercator',
		bbox: [14.12, 49, 24.15, 54.84],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[14.12, 49, 17.72, 50.04], // Czechia
			[19.47, 54.47, 24.15, 54.84], // Russia, Lithuania
			[14.12, 49, 14.51, 52.6], // Czechia, Germany
			[23.57, 49, 24.15, 50.23], // Ukraine
			[14.12, 49, 21.18, 49.18], // Czechia, Slovakia
			[23.96, 52.31, 24.15, 54.84], // Belarus, Lithuania
			[14.12, 49, 14.8, 51.34], // Czechia, Germany
			[14.12, 49, 19.07, 49.4] // Czechia, Slovakia
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=19 +k=0.9993 +x_0=500000 +y_0=-5300000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-19, 0] }
	},
	// Nordic countries: national UTM zones (SWEREF 99 TM is UTM 33, ETRS-TM35FIN is UTM 35).
	// Greenland, the Faroe Islands and Svalbard are not covered.
	{
		id: 'denmark',
		epsg: '25832',
		projection: 'transverse mercator',
		bbox: [8.07, 54.56, 15.17, 57.75],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[11.17, 56.16, 15.17, 57.75], // Sweden
			[8.07, 54.56, 10.07, 54.78], // Germany
			[12.57, 56.09, 14.77, 57.75] // Sweden
		],
		proj4: '+proj=utm +zone=32 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-9, 0] }
	},
	{
		id: 'norway',
		epsg: '25833',
		projection: 'transverse mercator',
		bbox: [4.57, 57.96, 31.17, 71.19],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[18.17, 57.96, 31.17, 68.36], // Finland, Sweden, Russia
			[14.35, 57.96, 18.17, 64.95], // Sweden
			[12.97, 57.96, 14.34, 62.27], // Sweden
			[11.86, 57.96, 12.97, 59.76], // Sweden
			[22.64, 57.96, 31.17, 68.56], // Finland, Russia, Estonia
			[9.87, 57.96, 11.85, 58.9], // Sweden
			[25.07, 57.96, 31.17, 68.63], // Finland, Russia, Estonia
			[12.82, 57.96, 12.97, 61.16] // Sweden
		],
		proj4: '+proj=utm +zone=33 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-15, 0] }
	},
	{
		id: 'sweden',
		epsg: '3006',
		projection: 'transverse mercator',
		bbox: [10.98, 55.33, 24.16, 69.06],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[19.58, 55.33, 24.16, 63.43], // Finland, Lithuania, Latvia
			[10.98, 59.73, 11.8, 69.06], // Norway
			[10.98, 65.14, 14.3, 69.06], // Norway
			[10.98, 66.37, 15.4, 69.06], // Norway
			[10.98, 55.33, 12.53, 56.23], // Denmark
			[21.57, 55.33, 24.16, 65.04], // Finland, Lithuania, Latvia
			[10.98, 61.08, 11.98, 69.06], // Norway
			[10.98, 59.26, 11.68, 69.06] // Norway
		],
		proj4: '+proj=utm +zone=33 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-15, 0] }
	},
	{
		id: 'finland',
		epsg: '3067',
		projection: 'transverse mercator',
		bbox: [19.25, 59.76, 31.58, 70.09],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[19.25, 60.84, 20.52, 70.09], // Sweden, Norway
			[30.1, 65.52, 31.58, 70.09], // Russia, Norway
			[30.17, 59.76, 31.58, 61.7], // Russia
			[30.55, 63.88, 31.58, 70.09], // Russia, Norway
			[19.25, 63.87, 22.15, 65.56], // Sweden
			[28.02, 59.76, 30.16, 60.64], // Russia
			[29.95, 67.76, 30.09, 70.09] // Russia, Norway
		],
		proj4: '+proj=utm +zone=35 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-27, 0] }
	},
	{
		id: 'iceland',
		epsg: '8088',
		projection: 'lambert conic conformal',
		bbox: [-24.48, 63.29, -13.51, 66.57],
		proj4:
			'+proj=lcc +lat_0=65 +lon_0=-19 +lat_1=64.25 +lat_2=65.75 +x_0=2700000 +y_0=300000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: {
			projection: 'geoConicConformal',
			rotate: [19, 0],
			parallels: [64.25, 65.75]
		}
	},
	{
		id: 'estonia',
		epsg: '3301',
		projection: 'lambert conic conformal',
		bbox: [21.66, 57.51, 28.21, 59.69],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[27.86, 57.51, 28.21, 58.76], // Russia
			[21.66, 57.51, 25.01, 57.85] // Latvia
		],
		proj4:
			'+proj=lcc +lat_0=57.5175539305556 +lon_0=24 +lat_1=59.3333333333333 +lat_2=58 +x_0=500000 +y_0=6375000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: {
			projection: 'geoConicConformal',
			rotate: [-24, 0],
			parallels: [58, 59.3333]
		}
	},
	{
		id: 'latvia',
		epsg: '3059',
		projection: 'transverse mercator',
		bbox: [20.97, 55.67, 28.24, 58.09],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[20.97, 55.67, 25.8, 56.03], // Lithuania
			[27.72, 57.4, 28.24, 58.09] // Russia
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=24 +k=0.9996 +x_0=500000 +y_0=-6000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-24, 0] }
	},
	{
		id: 'lithuania',
		epsg: '3346',
		projection: 'transverse mercator',
		bbox: [20.95, 53.89, 26.84, 56.45],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[20.95, 53.89, 22.56, 55.02], // Russia, Poland
			[25.04, 53.89, 26.84, 54.12], // Belarus
			[26.07, 55.97, 26.84, 56.45], // Latvia
			[20.95, 53.89, 23.3, 54.23] // Poland
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=24 +k=0.9998 +x_0=500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-24, 0] }
	},
	{
		id: 'luxembourg',
		epsg: '2169',
		projection: 'transverse mercator',
		bbox: [5.74, 49.44, 6.53, 50.19],
		proj4:
			'+proj=tmerc +lat_0=49.8333333333333 +lon_0=6.16666666666667 +k=1 +x_0=80000 +y_0=100000 +ellps=intl +towgs84=-189.6806,18.3463,-42.7695,-0.33746,-3.09264,2.53861,0.4598 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-6.17, -49.83] }
	},
	{
		id: 'slovenia',
		epsg: '3794',
		projection: 'transverse mercator',
		bbox: [13.37, 45.42, 16.6, 46.88],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[15.82, 45.42, 16.6, 46.23], // Croatia
			[13.37, 46.55, 14.65, 46.88], // Austria
			[13.37, 46.73, 15.76, 46.88], // Austria
			[15.43, 45.42, 15.81, 45.77] // Croatia
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=15 +k=0.9999 +x_0=500000 +y_0=-5000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-15, 0] }
	},
	{
		id: 'croatia',
		epsg: '3765',
		projection: 'transverse mercator',
		bbox: [13.5, 42.41, 19.45, 46.56],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[17.48, 43.2, 19.45, 44.83], // Bosnia and Herz., Serbia, Montenegro
			[13.5, 45.79, 15.31, 46.56], // Slovenia, Austria, Italy
			[17.32, 46.01, 19.45, 46.56], // Hungary
			[16.2, 44.24, 18.5, 44.97], // Bosnia and Herz.
			[18.55, 42.41, 19.45, 44.83], // Bosnia and Herz., Montenegro, Serbia
			[13.5, 42.41, 14.4, 44.6], // Italy
			[19.06, 45.46, 19.45, 46.56], // Serbia, Hungary
			[16.57, 44, 17.47, 44.97] // Bosnia and Herz.
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=16.5 +k=0.9999 +x_0=500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-16.5, 0] }
	},
	{
		id: 'greece',
		epsg: '2100',
		projection: 'transverse mercator',
		bbox: [19.37, 34.8, 29.65, 41.75],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[27.03, 38, 29.65, 41.75], // Turkey
			[28.16, 36.5, 29.65, 41.75], // Turkey
			[19.37, 40.37, 20.75, 41.75], // Albania, Macedonia
			[19.37, 41.4, 23.6, 41.75], // Macedonia, Albania, Bulgaria
			[26.67, 40.1, 27.02, 41.75], // Turkey
			[19.37, 40.96, 21.76, 41.75], // Macedonia, Albania
			[19.37, 39.85, 19.98, 41.75], // Albania
			[28.27, 34.8, 29.65, 41.75] // Turkey
		],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=24 +k=0.9996 +x_0=500000 +y_0=0 +ellps=GRS80 +towgs84=-199.87,74.79,246.62,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-24, 0] }
	},
	// Romania: Stereo 70, oblique stereographic on 46° N 25° E.
	{
		id: 'romania',
		epsg: '3844',
		projection: 'stereographic',
		bbox: [20.26, 43.62, 29.7, 48.27],
		// Neighbours' land inside the bbox, clear of the regions' boxes (src/audit/exclude.ts).
		exclude: [
			[28.27, 45.49, 29.7, 48.27], // Moldova, Ukraine
			[20.26, 46.68, 21.42, 48.27], // Hungary
			[20.26, 43.62, 21.33, 45.17], // Serbia
			[20.26, 43.62, 22.86, 44.07], // Serbia, Bulgaria
			[23.46, 48, 26.07, 48.27], // Ukraine
			[27.42, 47.61, 28.26, 48.27], // Moldova
			[20.26, 47.63, 22.16, 48.27], // Hungary
			[26.41, 43.62, 27.25, 44.01] // Bulgaria
		],
		proj4:
			'+proj=sterea +lat_0=46 +lon_0=25 +k=0.99975 +x_0=500000 +y_0=500000 +ellps=krass +units=m +no_defs',
		d3: { projection: 'geoStereographic', rotate: [-25, -46] }
	},
	// French overseas departments: official UTM projections of the IGN, as used by
	// the France composite of khartis-basemaps. Guadeloupe and Martinique share RGAF09 / UTM 20N.
	{
		id: 'guadeloupe',
		epsg: '5490',
		projection: 'transverse mercator',
		bbox: [-61.82, 15.83, -61.01, 16.51],
		proj4: '+proj=utm +zone=20 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [63, 0] }
	},
	{
		id: 'martinique',
		epsg: '5490',
		projection: 'transverse mercator',
		bbox: [-61.23, 14.39, -60.81, 14.88],
		proj4: '+proj=utm +zone=20 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [63, 0] }
	},
	{
		id: 'french_guiana',
		epsg: '2972',
		projection: 'transverse mercator',
		bbox: [-54.61, 2.11, -51.62, 5.75],
		proj4: '+proj=utm +zone=22 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [51, 0] }
	},
	{
		id: 'reunion',
		epsg: '2975',
		projection: 'transverse mercator',
		bbox: [55.21, -21.39, 55.84, -20.87],
		proj4: '+proj=utm +zone=40 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-57, 0] }
	},
	{
		id: 'mayotte',
		epsg: '4471',
		projection: 'transverse mercator',
		bbox: [45.01, -13, 45.3, -12.63],
		proj4: '+proj=utm +zone=38 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-45, 0] }
	},
	{
		id: 'saint_pierre_miquelon',
		epsg: '4467',
		projection: 'transverse mercator',
		bbox: [-56.41, 46.75, -56.11, 47.14],
		proj4: '+proj=utm +zone=21 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [57, 0] }
	},
	// Spain: Lambert conic conformal mandated by Real Decreto 1071/2007 (art. 5) for
	// maps at 1:500,000 and smaller, with the parameters set by the IGN for the
	// Atlas Nacional de España. No EPSG code. The Canary Islands have their own
	// tangent cone and are excluded from the mainland bbox, which would otherwise
	// span northern Morocco.
	{
		id: 'spain',
		epsg: '',
		projection: 'lambert conic conformal',
		bbox: [-9.31, 35.26, 4.33, 43.8],
		// Neighbours' land inside the bbox, clear of the autonomous communities' boxes.
		exclude: [
			[-1.71, 43.34, 4.33, 43.8], // southern France east of Irun: Bayonne, Toulouse
			[-0.7, 42.95, 4.33, 43.34], // French Pyrenees east of Navarre: Pau, Tarbes, Foix
			[-9.31, 35.26, -7.55, 41.78], // Portugal west of Extremadura and Andalusia
			[-7.55, 40.51, -7.1, 41.78], // Portugal north of Extremadura
			[-9.31, 35.34, 4.33, 35.85] // northern Morocco and Algeria, between Melilla and Ceuta
		],
		proj4:
			'+proj=lcc +lat_0=40 +lon_0=-3 +lat_1=42.8333333333333 +lat_2=37.1166666666667 +x_0=600000 +y_0=600000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: {
			projection: 'geoConicConformal',
			rotate: [3, 0],
			parallels: [37.1166666666667, 42.8333333333333]
		}
	},
	{
		id: 'canary_islands',
		epsg: '',
		projection: 'lambert conic conformal',
		bbox: [-18.17, 27.63, -13.33, 29.42],
		proj4:
			'+proj=lcc +lat_0=28.5 +lon_0=-16 +lat_1=28.5 +x_0=300000 +y_0=300000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoConicConformal', rotate: [16, 0], parallels: [28.5, 28.5] }
	},
	// Americas
	{
		id: 'usa',
		epsg: '5070',
		projection: 'albers equal area',
		bbox: [-124.85, 24.55, -66.88, 49.38],
		proj4:
			'+proj=aea +lat_0=23 +lon_0=-96 +lat_1=29.5 +lat_2=45.5 +x_0=0 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoAlbers', rotate: [96, 0], parallels: [29.5, 45.5] }
	},
	// Alaska and Hawaii: the Albers insets of the USA composite of khartis-basemaps.
	// The Alaska bbox crosses the antimeridian (Aleutian Islands).
	{
		id: 'alaska',
		epsg: '3338',
		projection: 'albers equal area',
		bbox: [172.48, 51.21, -130, 71.38],
		proj4:
			'+proj=aea +lat_0=50 +lon_0=-154 +lat_1=55 +lat_2=65 +x_0=0 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: {
			projection: 'geoAlbers',
			rotate: [154, 0],
			parallels: [55, 65]
		}
	},
	// Main Hawaiian Islands; the Northwestern Hawaiian Islands are excluded.
	{
		id: 'hawaii',
		epsg: 'ESRI:102007',
		projection: 'albers equal area',
		bbox: [-160.56, 18.91, -154.8, 22.23],
		proj4:
			'+proj=aea +lat_0=13 +lon_0=-157 +lat_1=8 +lat_2=18 +x_0=0 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: {
			projection: 'geoAlbers',
			rotate: [157, 0],
			parallels: [8, 18]
		}
	},
	{
		id: 'canada',
		epsg: '3347',
		projection: 'lambert conic conformal',
		bbox: [-141.02, 41.67, -52.62, 83.12],
		proj4:
			'+proj=lcc +lat_0=63.390675 +lon_0=-91.8666666666667 +lat_1=49 +lat_2=77 +x_0=6200000 +y_0=3000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoConicConformal', rotate: [91.87, 0], parallels: [49, 77] }
	},
	{
		id: 'mexico',
		epsg: '6372',
		projection: 'lambert conic conformal',
		bbox: [-122.19, 12.1, -84.64, 32.72],
		proj4:
			'+proj=lcc +lat_0=12 +lon_0=-102 +lat_1=17.5 +lat_2=29.5 +x_0=2500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoConicConformal', rotate: [102, 0], parallels: [17.5, 29.5] }
	},
	// Asia-Pacific
	{
		id: 'australia',
		epsg: '9473',
		projection: 'albers equal area',
		bbox: [112.92, -43.74, 153.64, -9.86],
		proj4:
			'+proj=aea +lat_0=0 +lon_0=132 +lat_1=-18 +lat_2=-36 +x_0=0 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoAlbers', rotate: [-132, 0], parallels: [-18, -36] }
	},
	{
		id: 'india',
		epsg: '7755',
		projection: 'lambert conic conformal',
		bbox: [68.11, 8.07, 97.42, 37.1],
		proj4:
			'+proj=lcc +lat_0=24 +lon_0=80 +lat_1=12.472955 +lat_2=35.1728044444444 +x_0=4000000 +y_0=4000000 +datum=WGS84 +units=m +no_defs',
		d3: { projection: 'geoConicConformal', rotate: [-80, 0], parallels: [12.47, 35.17] }
	},
	{
		id: 'japan',
		epsg: '',
		projection: 'albers equal area',
		bbox: [122.93, 24.04, 153.99, 45.56],
		proj4:
			'+proj=aea +lat_0=38 +lon_0=137 +lat_1=28 +lat_2=42 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs',
		d3: { projection: 'geoAlbers', rotate: [-137, 0], parallels: [28, 42] }
	},
	{
		id: 'china',
		epsg: 'ESRI:102025',
		projection: 'albers equal area',
		bbox: [73.62, 18.16, 134.77, 53.56],
		proj4:
			'+proj=aea +lat_1=15 +lat_2=65 +lat_0=30 +lon_0=95 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs',
		d3: { projection: 'geoAlbers', rotate: [-95, 0], parallels: [15, 65] }
	},
	// New Zealand: NZTM2000, North, South and Stewart Islands (Chatham and outlying islands excluded).
	{
		id: 'new_zealand',
		epsg: '2193',
		projection: 'transverse mercator',
		bbox: [166.44, -47.29, 178.55, -34.12],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=173 +k=0.9996 +x_0=1600000 +y_0=10000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-173, 0] }
	},
	{
		id: 'south_korea',
		epsg: '5179',
		projection: 'transverse mercator',
		bbox: [124.6, 33.1, 130.93, 38.62],
		proj4:
			'+proj=tmerc +lat_0=38 +lon_0=127.5 +k=0.9996 +x_0=1000000 +y_0=2000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-127.5, -38] }
	},
	// Taiwan: TWD97 / TM2 zone 121, main island and Penghu (Kinmen and Matsu excluded).
	{
		id: 'taiwan',
		epsg: '3826',
		projection: 'transverse mercator',
		bbox: [119.31, 21.89, 122.01, 25.3],
		proj4:
			'+proj=tmerc +lat_0=0 +lon_0=121 +k=0.9999 +x_0=250000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-121, 0] }
	},
	{
		id: 'israel',
		epsg: '2039',
		projection: 'transverse mercator',
		bbox: [34.26, 29.49, 35.69, 33.29],
		proj4:
			'+proj=tmerc +lat_0=31.7343936111111 +lon_0=35.2045169444444 +k=1.0000067 +x_0=219529.584 +y_0=626907.39 +ellps=GRS80 +units=m +no_defs',
		d3: { projection: 'geoTransverseMercator', rotate: [-35.2, -31.73] }
	},
	// Russia: mainland and islands from the Gulf of Finland (26.85° E) to 180°. The
	// Kaliningrad exclave (19.6° E) is left out: it would stretch the bbox over
	// Belarus, Bulgaria, Moldova and the Baltic states. A dataset that includes it
	// still matches through `share`. The bbox stops at 180°, so that datasets clipped
	// at the antimeridian fall within it; Chukotka east of 180° (−169°) is left out.
	{
		id: 'russia',
		epsg: '3576',
		projection: 'lambert azimuthal equal area',
		bbox: [26.85, 41.18, 180, 81.86],
		proj4:
			'+proj=laea +lat_0=90 +lon_0=90 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs',
		d3: { projection: 'geoAzimuthalEqualArea', rotate: [-90, -90] }
	}
];

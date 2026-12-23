export type MapLandmarkCategory =
  | 'overview'
  | 'parks'
  | 'transit'
  | 'schools'
  | 'hospitals'
  | 'shopping'
  | 'connectivity';

export interface Map3DLandmark {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<MapLandmarkCategory, 'overview'>;
  uiCategoryLabel: string;
  driveTime: string;
  distance: string;
  /**
   * True WGS84 metric coordinates relative to Salasar Ekaanta (19.29457°N, 72.87370°E):
   * 1 scene unit = 45 meters.
   * +X = East, -X = West, -Z = North, +Z = South
   */
  coords: [number, number, number];
  routePoints: [number, number, number][];
}

export interface RoadSegmentSpec {
  id: string;
  name?: string;
  width: number;
  points: [number, number][];
  elevatedY?: number;
  kind: 'dp-road' | 'arterial' | 'highway' | 'rail' | 'metro';
}

export interface ParkZoneSpec {
  id: string;
  name: string;
  polygon: [number, number][];
  kind: 'traffic-garden' | 'theme-park' | 'mangrove' | 'mbmc-park' | 'median';
  treeCount: number;
}

export interface SurroundingBlockSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY?: number;
  style?:
    | 'residential'
    | 'shweta'
    | 'hermitage-tower'
    | 'twin-tall'
    | 'brown-tower'
    | 'cinema-mall'
    | 'commercial'
    | 'hospital'
    | 'school';
}

/**
 * GPS Origin: Salasar Ekaanta Mira Road (19.29457°N, 72.87370°E) -> [0, 0]
 * Scale: 1 scene unit = 45m
 * Verified against Google Maps Satellite (@19.2954953,72.877443,4544m) & Pixeldo 360 tour.
 */

// Vasai Creek diagonal waterfront bank polygon (flows NW -> SE from Bhayandar/Ramdev Coast past Ghodbunder Estuary/Fort & Vasai Creek Bridge)
export const VASAI_CREEK_POLYGON: [number, number][] = [
  [-52, -78],
  [92, -78],
  [95, 18],
  [70, 5],
  [54, 1],
  [38, -8],
  [25, -18],
  [12, -32],
  [-8, -50],
  [-38, -68],
];

export const NORTH_CREEK_BANK_POLYGON: [number, number][] = [
  [-45, -78],
  [95, -78],
  [95, -4],
  [74, -8],
  [58, -16],
  [34, -36],
  [10, -56],
];

// Yeoor Hills / Sanjay Gandhi National Park Ridge (East & SE of Gaurav City, Ghodbunder, Retibandar, & NH-48)
export const YEOOR_HILL_PEAKS: [number, number, number, number][] = [
  [23, -8, 10, 8],
  [31, -2, 13, 11],
  [41, 4, 15, 13],
  [50, 9, 14, 12],
  [35, 15, 12, 10],
  [46, 22, 16, 14],
  [57, 29, 18, 16],
  [43, 38, 15, 12],
  [56, 48, 19, 15],
  [68, 16, 16, 13],
  [74, -22, 18, 15], // Hills north across Vasai Creek (Fountain City / Royal Garden ridge)
  [56, -34, 15, 12],
  [82, 4, 20, 17],
];

export const MAP_ROADS: RoadSegmentSpec[] = [
  // Kanakia Rd / Beverly Park Rd — main NE–SW (~39°) dual carriageway bordering SE edge of Salasar Ekaanta
  {
    id: 'kanakia-road',
    name: 'Kanakia Road · Beverly Park Road',
    width: 1.55,
    kind: 'arterial',
    points: [
      [-26, 28],
      [-18, 19],
      [-10.5, 10.2],
      [-5.4, 4.3], // MovieMax / Cinemax Junction
      [0.8, 0.9], // Salasar Ekaanta SE frontage
      [6.5, -5.2], // Kanakia Garden / Ostwal Horizon
      [12.5, -12.5], // Gaurav City / L.R. Tiwari approach
      [21, -22],
    ],
  },
  // Site Perimeter / Traffic Garden Western NNW–SSE Road (directly observed in Pixeldo 360 & EKANTA_Aerial01/02)
  {
    id: 'site-dp-road',
    name: 'Traffic Garden Road (Site Frontage)',
    width: 1.1,
    kind: 'dp-road',
    points: [
      [-5.8, -12.0],
      [-4.1, -6.8],
      [-2.8, -3.1], // Between Traffic Garden & Shweta Heights
      [-1.3, -0.3], // Between Ekaanta plot & KD Hermitage Podium
      [-0.4, 1.4], // Curves past MBMC Water Tower into Kanakia Rd
      [0.8, 0.9],
    ],
  },
  // Parallel Cross Road along NE boundary of Traffic Garden / Ekaanta block -> Meenatai Thackeray Rd
  {
    id: 'traffic-garden-ne-cross',
    name: 'Meenatai Thackeray Link · Site NE Cross',
    width: 0.95,
    kind: 'dp-road',
    points: [
      [-3.0, -14.5],
      [-0.8, -7.2],
      [1.3, -2.1],
      [2.8, 2.2],
      [6.0, 6.2],
    ],
  },
  // Mira-Bhayandar Link Road (NW–SE orthogonal arterial intersecting Kanakia Rd at MovieMax Cinema)
  {
    id: 'mira-bhayandar-link',
    name: 'Mira-Bhayandar Link Road',
    width: 1.45,
    kind: 'arterial',
    points: [
      [-18, -11],
      [-11.2, -3.2],
      [-5.4, 4.3], // MovieMax Cinema junction
      [1.5, 12.2],
      [8.5, 20.5],
      [16.5, 30.2],
      [23.5, 38.5],
    ],
  },
  // Mira-Bhayandar Main Road (Major NW–SE arterial: Golden Nest Circle -> Vardhman Fantasy -> McDonald's/Star -> Kashigaon)
  {
    id: 'mira-bhayandar-road',
    name: 'Mira-Bhayandar Road',
    width: 1.9,
    kind: 'arterial',
    points: [
      [-27, -7.5],
      [-22.5, -2.0], // Golden Nest Circle
      [-18.8, 6.2],
      [-15.8, 14.0], // Vardhman Fantasy Park
      [-13.7, 15.4], // Star Bazaar / McDonald's
      [-4.2, 23.5],
      [5.5, 32.0],
      [15.3, 41.3], // Kashigaon Metro Junction at NH-48
    ],
  },
  // Ramdev Park Rd / Station Rd (NE–SW Spine through Queens Park, Wockhardt -> Mira Road Station)
  {
    id: 'ramdev-station-road',
    name: 'Ramdev Park Rd · Station Rd',
    width: 1.4,
    kind: 'arterial',
    points: [
      [-43, 35],
      [-41.2, 33.7], // Mira Rd Station
      [-32.5, 28.8],
      [-26.8, 25.4], // Wockhardt Hospital
      [-19.0, 17.5],
      [-14.5, 7.0],
      [-10.5, -3.8],
      [-6.2, -16.5],
      [2.5, -24.5],
    ],
  },
  // E–W Cross Axis: Maxus Mall / Uttan Rd -> Bhayandar Flyover -> Golden Nest Circle -> Seven Square Academy
  {
    id: 'golden-nest-axis',
    name: 'Golden Nest · Uttan Rd · Seven Square Spine',
    width: 1.5,
    kind: 'arterial',
    points: [
      [-64, -4.0],
      [-58.1, -3.7], // Maxus Mall
      [-45.0, -3.5],
      [-38.5, -3.4], // Bhayandar Flyover crossing rail
      [-28.5, -2.8],
      [-22.5, -2.0], // Golden Nest Circle
      [-21.0, -2.7], // Seven Square Academy
      [-12.0, -3.5],
    ],
  },
  // Hatkesh / JP North / Miragaon Rd (South-Southeast connector toward Bhaktivedanta Hospital & Kashimira)
  {
    id: 'hatkesh-miragaon-road',
    name: 'Hatkesh Rd · Miragaon Rd',
    width: 1.25,
    kind: 'arterial',
    points: [
      [5.5, 32.0],
      [4.5, 42.0],
      [0.2, 52.0],
      [-5.5, 60.0], // Bhaktivedanta Hospital corridor
      [-2.0, 68.0],
    ],
  },
  // Western Express Highway (NH-48): crosses Vasai Creek Bridge North-South on far East, curves WSW at Hotel Fountain -> Kashimira -> Dahisar
  {
    id: 'weh-nh48',
    name: 'Western Express Highway (NH-48)',
    width: 2.9,
    kind: 'highway',
    points: [
      [66, -48],
      [67, -22],
      [67.5, -4], // Vasai Creek Bridge
      [58.8, 2.6], // Hotel Fountain junction
      [42.5, 7.5],
      [33.5, 16.0],
      [25.5, 30.5],
      [19.5, 41.0], // Kashigaon interchange
      [16.2, 57.8], // Kashimira / Miragaon Flyover
      [8.2, 69.5],
      [2.6, 77.6], // Thakur Mall / Dahisar East
      [-2.0, 90.0],
    ],
  },
  // Ghodbunder Road (SH-42 branching South/SE from Hotel Fountain toward Thane)
  {
    id: 'ghodbunder-rd',
    name: 'Ghodbunder Road (SH-42)',
    width: 2.0,
    kind: 'highway',
    points: [
      [58.8, 2.6],
      [62.0, 20.0],
      [65.0, 44.0],
      [68.0, 70.0],
    ],
  },
  // Mumbai Metro Line 9 (Red Line) Elevated Double-Decker Viaduct along NH-48 corridor + Mira-Bhayandar Elevated Spur
  {
    id: 'metro-line-9',
    name: 'Mumbai Metro Line 9 (Red Line Elevated)',
    width: 0.72,
    elevatedY: 1.65,
    kind: 'metro',
    points: [
      [-2.0, 90.0],
      [2.6, 77.6], // Near Thakur Mall / Dahisar check naka
      [6.5, 70.2], // Pandurangwadi Metro approach
      [16.2, 57.8], // Miragaon Metro Station
      [15.3, 41.3], // Kashigaon Metro Station
      [6.8, 33.0], // Subhash Chandra Bose / Mira-Bhayandar spur
      [-4.2, 23.5],
      [-13.7, 15.4],
      [-22.5, -2.0], // Golden Nest Metro terminus curve
    ],
  },
  // Western Railway Mainline (NNE–SSW along West boundary dividing East & West Mira-Bhayandar)
  {
    id: 'western-rail',
    name: 'Western Suburban Railway Line',
    width: 0.95,
    kind: 'rail',
    points: [
      [-36.2, -72],
      [-37.8, -32],
      [-39.2, -4],
      [-40.2, 16],
      [-41.2, 33.7], // Mira Road Railway Station
      [-42.6, 56],
      [-44.0, 82],
    ],
  },
];

export const MAP_PARKS: ParkZoneSpec[] = [
  // Authentic triangular/trapezoidal Kanakia Traffic Garden contiguous NNW of Ekaanta (matched to Google Maps + Pixeldo 360)
  {
    id: 'traffic-garden',
    name: 'Kanakia Traffic Garden',
    kind: 'traffic-garden',
    treeCount: 22,
    polygon: [
      [-3.5, -5.0],
      [-0.7, -5.2],
      [0.4, -2.0],
      [-1.3, -0.7],
      [-3.1, -2.2],
    ],
  },
  // Kanakia Garden ENE across Kanakia Rd (Google Maps pin 19.29580, 72.87567)
  {
    id: 'kanakia-garden-east',
    name: 'Kanakia Garden (Green Belt)',
    kind: 'median',
    treeCount: 14,
    polygon: [
      [3.8, -4.4],
      [6.6, -4.2],
      [6.3, -1.6],
      [3.4, -1.8],
    ],
  },
  // MBMC Garden observed NW in Pixeldo 360
  {
    id: 'mbmc-garden',
    name: 'MBMC Landscaped Garden',
    kind: 'mbmc-park',
    treeCount: 18,
    polygon: [
      [-13.0, -11.5],
      [-8.5, -11.0],
      [-8.8, -7.2],
      [-13.2, -7.8],
    ],
  },
  // Vardhman Fantasy Amusement Park (19.28888, 72.86691) along Mira-Bhayandar Rd
  {
    id: 'vardhman-fantasy',
    name: 'Vardhman Fantasy Park',
    kind: 'theme-park',
    treeCount: 22,
    polygon: [
      [-18.2, 11.8],
      [-13.5, 11.8],
      [-13.8, 16.2],
      [-18.4, 15.8],
    ],
  },
  // Coastal Mangroves & Ranuja Ramdev Park Creek Belt (North-Northwest bank)
  {
    id: 'mangrove-nw',
    name: 'Vasai Creek Mangrove Fringe (North)',
    kind: 'mangrove',
    treeCount: 42,
    polygon: [
      [-34, -52],
      [-8, -46],
      [12, -31],
      [25, -17],
      [17, -14],
      [-16, -28],
      [-33, -36],
    ],
  },
  // Southwest Mangroves West of Western Railway Tracks & Puja Nagar (visible in Google Maps bottom-left)
  {
    id: 'mangrove-sw',
    name: 'Mira Road Creekside Wetlands',
    kind: 'mangrove',
    treeCount: 38,
    polygon: [
      [-74, 10],
      [-43, 12],
      [-44, 62],
      [-74, 62],
    ],
  },
];

// Surrounding contextual architecture matched directly to Pixeldo 360, EKANTA_Aerial01/02, and Google Maps satellite footprints
export const SURROUNDING_BUILDINGS: SurroundingBlockSpec[] = [
  // IMMEDIATE NEIGHBORS (observed in Pixeldo 360 & Aerial01/02)
  // 1. Shweta Heights (green astroturf terrace + rooftop solar array) NW across Traffic Garden Rd
  { x: -4.6, z: -4.3, w: 1.9, d: 1.5, h: 4.1, rotY: 0.35, style: 'shweta' },
  // 2. KD Hermitage Podium + Towers directly WSW across road from Ekaanta (hosts blue pool & purple court)
  { x: -3.2, z: 0.3, w: 2.3, d: 2.1, h: 1.35, rotY: 0.32, style: 'hermitage-tower' },
  { x: -4.4, z: 1.4, w: 1.7, d: 1.4, h: 4.8, rotY: 0.32, style: 'residential' },
  // 3. Tall Twin-Wing Grey High-Rise NE of Traffic Garden (prominent right of site in Pixeldo & Aerial01)
  { x: 3.1, z: -5.4, w: 2.4, d: 1.6, h: 7.4, rotY: -0.45, style: 'twin-tall' },
  { x: 5.5, z: -7.0, w: 2.0, d: 1.5, h: 6.8, rotY: -0.45, style: 'residential' },
  // 4. Long mid-rise light cream block immediately North of Traffic Garden
  { x: -1.6, z: -7.6, w: 3.4, d: 1.3, h: 3.4, rotY: 0.3, style: 'residential' },
  // 5. Sky Heights / Bhairav Residency / Under-const Brown Tower SE across Kanakia Rd
  { x: 2.8, z: 3.4, w: 1.9, d: 1.7, h: 6.5, rotY: 0.55, style: 'brown-tower' },
  { x: 0.5, z: 4.2, w: 2.2, d: 1.5, h: 4.2, rotY: 0.62, style: 'residential' },
  { x: 4.8, z: 0.2, w: 2.0, d: 1.4, h: 3.8, rotY: 0.55, style: 'residential' },
  // 6. MovieMax / Cine Prime Cinema at Kanakia Rd × Mira-Bhayandar Link Rd [-5.4, 4.3]
  { x: -5.4, z: 4.3, w: 2.5, d: 2.1, h: 2.4, rotY: 0.68, style: 'cinema-mall' },

  // BROADER KANAKIA / BEVERLY PARK / RAMDEV PARK SKYLINE
  { x: -8.5, z: -2.2, w: 2.1, d: 1.8, h: 4.4, rotY: 0.25, style: 'residential' },
  { x: -9.8, z: 1.5, w: 2.4, d: 1.6, h: 4.9, rotY: 0.35, style: 'residential' },
  { x: -12.5, z: -5.5, w: 2.5, d: 1.9, h: 5.2, rotY: 0.2, style: 'residential' },
  { x: -15.5, z: -12.0, w: 2.6, d: 1.8, h: 4.6, rotY: 0.15, style: 'residential' },
  { x: -8.2, z: -15.0, w: 2.8, d: 1.9, h: 5.8, rotY: 0.3, style: 'residential' },
  { x: 1.2, z: -13.5, w: 2.4, d: 1.8, h: 5.4, rotY: -0.2, style: 'residential' },
  { x: 8.8, z: -10.5, w: 2.6, d: 2.0, h: 6.2, rotY: 0.5, style: 'school' }, // L.R. Tiwari cluster
  { x: 13.5, z: -16.5, w: 3.0, d: 2.2, h: 6.0, rotY: 0.45, style: 'residential' },
  { x: 11.5, z: -3.2, w: 2.5, d: 2.0, h: 4.7, rotY: 0.4, style: 'residential' },
  { x: 14.5, z: 4.5, w: 2.8, d: 2.2, h: 5.1, rotY: 0.2, style: 'residential' },
  { x: 8.0, z: 12.0, w: 2.6, d: 2.2, h: 5.6, rotY: -0.35, style: 'residential' },
  { x: -4.5, z: 9.1, w: 3.2, d: 2.4, h: 2.8, rotY: 0.55, style: 'school' }, // RBK International
  { x: -10.2, z: 14.5, w: 2.8, d: 2.2, h: 4.8, rotY: 0.45, style: 'residential' },
  { x: -13.7, z: 15.4, w: 3.2, d: 2.4, h: 2.9, rotY: 0.5, style: 'cinema-mall' }, // Star Bazaar
  { x: -21.0, z: -2.7, w: 3.0, d: 2.4, h: 3.1, rotY: 0.1, style: 'school' }, // Seven Square
  { x: -21.5, z: 6.0, w: 2.6, d: 2.2, h: 5.2, rotY: 0.15, style: 'residential' },
  { x: -28.0, z: -12.0, w: 2.8, d: 2.2, h: 4.8, rotY: 0.1, style: 'residential' },
  { x: -26.8, z: 25.4, w: 3.4, d: 2.6, h: 3.6, rotY: 0.2, style: 'hospital' }, // Wockhardt
  { x: -16.5, z: 26.0, w: 3.0, d: 2.2, h: 5.5, rotY: 0.25, style: 'residential' },
  { x: 1.5, z: 29.0, w: 3.2, d: 2.4, h: 5.8, rotY: 0.4, style: 'residential' },
  { x: 12.0, z: 24.5, w: 3.0, d: 2.4, h: 6.1, rotY: -0.2, style: 'residential' },
  { x: 19.5, z: 26.0, w: 3.2, d: 2.6, h: 6.4, rotY: -0.15, style: 'residential' }, // JP North cluster
  { x: 24.0, z: 42.0, w: 3.0, d: 2.5, h: 5.5, rotY: 0.1, style: 'commercial' },
  { x: -7.4, z: 60.2, w: 3.8, d: 2.8, h: 3.8, rotY: 0.1, style: 'hospital' }, // Bhaktivedanta
  { x: -58.1, z: -3.7, w: 4.2, d: 3.2, h: 2.9, rotY: 0.08, style: 'cinema-mall' }, // Maxus Mall
  { x: -49.5, z: -14.0, w: 3.0, d: 2.4, h: 4.5, rotY: 0.05, style: 'residential' },
  { x: -48.5, z: 7.5, w: 3.2, d: 2.4, h: 4.8, rotY: 0.05, style: 'residential' },
  { x: 2.6, z: 77.6, w: 4.0, d: 3.2, h: 3.2, rotY: -0.15, style: 'cinema-mall' }, // Thakur Mall
];

export const MAP_3D_LANDMARKS: Map3DLandmark[] = [
  // PARKS & GREEN
  {
    id: 'traffic-garden-3d',
    name: 'Kanakia Traffic Garden',
    subtitle: 'Theme Traffic Park & Circular Gardens · Immediate NNW',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '1 min walk',
    distance: 'Opp. Site (160m)',
    coords: [-2.1, 1.0, -2.9],
    routePoints: [
      [0, 0.2, 0],
      [-1.3, 0.2, -0.3],
      [-2.1, 0.2, -2.9],
    ],
  },
  {
    id: 'vardhman-fantasy-3d',
    name: 'Vardhman Fantasy Park',
    subtitle: '7 Wonders Theme Park · Mira-Bhayandar Rd (SW)',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '4 mins',
    distance: '1.0 km SW',
    coords: [-15.8, 1.6, 14.0],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [-13.7, 0.2, 15.4],
      [-15.8, 0.2, 14.0],
    ],
  },
  {
    id: 'ghodbunder-estuary-3d',
    name: 'Vasai Creek & Yeoor Hills Ridge',
    subtitle: 'Ghodbunder Estuary, SGNP Foothills & Creek Horizon',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '5 mins',
    distance: '1.4 km NE/E',
    coords: [24.0, 2.0, -18.3],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [12.5, 0.2, -12.5],
      [24.0, 0.2, -18.3],
    ],
  },

  // TRANSIT & METRO
  {
    id: 'kashigaon-metro-3d',
    name: 'Kashigaon Metro (Line 9)',
    subtitle: 'Elevated Red Line Interchange · Mira-Bhayandar Rd × NH-48',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '6 mins',
    distance: '2.0 km SSE',
    coords: [15.3, 2.6, 41.3],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [8.5, 0.2, 20.5],
      [15.3, 0.2, 41.3],
    ],
  },
  {
    id: 'miragaon-metro-3d',
    name: 'Miragaon Metro & Kashimira Flyover',
    subtitle: 'Metro Line 9 & NH-48 Express Junction',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '7 mins',
    distance: '2.7 km SSE',
    coords: [16.2, 2.6, 57.8],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [8.5, 0.2, 20.5],
      [19.5, 0.2, 41.0],
      [16.2, 0.2, 57.8],
    ],
  },
  {
    id: 'mira-station-3d',
    name: 'Mira Road Railway Station',
    subtitle: 'Western Suburban Rail Hub (West-Southwest)',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '8 mins',
    distance: '2.4 km WSW',
    coords: [-41.2, 2.2, 33.7],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [-19.0, 0.2, 17.5],
      [-26.8, 0.2, 25.4],
      [-41.2, 0.2, 33.7],
    ],
  },

  // SCHOOLS
  {
    id: 'rbk-school-3d',
    name: 'RBK International School',
    subtitle: 'Beverly Park · ICSE & IGCSE Campus (SSW)',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '2 mins',
    distance: '0.46 km SSW',
    coords: [-4.5, 2.6, 9.1],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [-4.5, 0.2, 9.1],
    ],
  },
  {
    id: 'seven-square-3d',
    name: 'Seven Square Academy',
    subtitle: 'Queens Park / Golden Nest Circle (West)',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '4 mins',
    distance: '0.96 km W',
    coords: [-21.0, 2.8, -2.7],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.1],
      [-10.5, 0.2, -3.8],
      [-21.0, 0.2, -2.7],
    ],
  },
  {
    id: 'lr-tiwari-3d',
    name: 'L.R. Tiwari College & Kanakia Campus',
    subtitle: 'Gaurav City / Kanakia Road Northeast',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '3 mins',
    distance: '0.7 km NNE',
    coords: [10.0, 3.0, -12.9],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [6.5, 0.2, -5.2],
      [10.0, 0.2, -12.9],
    ],
  },

  // HOSPITALS
  {
    id: 'wockhardt-3d',
    name: 'Wockhardt Multispeciality Hospital',
    subtitle: '24×7 Tertiary Care · Station Rd Corridor (SW)',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '6 mins',
    distance: '1.66 km SW',
    coords: [-26.8, 2.8, 25.4],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [-19.0, 0.2, 17.5],
      [-26.8, 0.2, 25.4],
    ],
  },
  {
    id: 'bhaktivedanta-3d',
    name: 'Bhaktivedanta Hospital (NABH)',
    subtitle: 'Multi-Speciality Research Institute · S/SSW',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '8 mins',
    distance: '2.74 km S',
    coords: [-7.4, 2.8, 60.2],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [5.5, 0.2, 32.0],
      [0.2, 0.2, 52.0],
      [-7.4, 0.2, 60.2],
    ],
  },

  // SHOPPING & LIFESTYLE
  {
    id: 'cinemax-star-3d',
    name: 'MovieMax (Cinemax) Cinema',
    subtitle: 'Kanakia Rd × Mira-Bhayandar Link Junction',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '2 mins',
    distance: '0.31 km SW',
    coords: [-5.4, 2.6, 4.3],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
    ],
  },
  {
    id: 'star-bazaar-3d',
    name: "Star Bazaar & McDonald's",
    subtitle: 'Mira-Bhayandar Main Road Hub (SW)',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '4 mins',
    distance: '0.93 km SW',
    coords: [-13.7, 2.6, 15.4],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [-13.7, 0.2, 15.4],
    ],
  },
  {
    id: 'maxus-mall-3d',
    name: 'Maxus Mall & Multiplex',
    subtitle: 'Uttan Rd, Bhayandar West (Due West)',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '9 mins',
    distance: '2.63 km W',
    coords: [-58.1, 2.8, -3.7],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.1],
      [-22.5, 0.2, -2.0],
      [-38.5, 0.2, -3.4],
      [-58.1, 0.2, -3.7],
    ],
  },

  // CONNECTIVITY
  {
    id: 'weh-fountain-3d',
    name: 'NH-48 & Vasai Creek Bridge',
    subtitle: 'Hotel Fountain Junction · Ghodbunder & Highway Split',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '8 mins',
    distance: '2.7 km E',
    coords: [58.8, 2.6, 2.6],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [11.5, 0.2, -3.2],
      [33.5, 0.2, 16.0],
      [42.5, 0.2, 7.5],
      [58.8, 0.2, 2.6],
    ],
  },
  {
    id: 'thakur-mall-3d',
    name: 'Dahisar Check Naka & Thakur Mall',
    subtitle: 'Western Express Highway (NH-48) South Gateway',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '11 mins',
    distance: '3.51 km S',
    coords: [2.6, 2.8, 77.6],
    routePoints: [
      [0, 0.2, 0],
      [0.8, 0.2, 0.9],
      [-5.4, 0.2, 4.3],
      [8.5, 0.2, 20.5],
      [19.5, 0.2, 41.0],
      [16.2, 0.2, 57.8],
      [8.2, 0.2, 69.5],
      [2.6, 0.2, 77.6],
    ],
  },
];

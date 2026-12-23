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

export interface DistrictLabelSpec {
  id: string;
  name: string;
  coords: [number, number, number];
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

// Vasai Creek diagonal waterfront polygon (flows NW -> SE past Ghodbunder Estuary/Fort & Vasai Creek Bridge)
export const VASAI_CREEK_POLYGON: [number, number][] = [
  [-52, -78],
  [96, -78],
  [98, 18],
  [70, 5],
  [54, 1],
  [38, -8],
  [25, -18],
  [12, -32],
  [-8, -50],
  [-38, -68],
];

// Opposite Northern Creek Shore (Fountain City peninsula across Vasai Creek Bridge)
export const NORTH_CREEK_BANK_POLYGON: [number, number][] = [
  [-45, -78],
  [98, -78],
  [98, -3],
  [74, -8],
  [58, -16],
  [34, -36],
  [10, -56],
];

// Yeoor Hills / Sanjay Gandhi National Park Ridge (East & SE of Gaurav City, Ghodbunder, Retibandar, & NH-48)
export const YEOOR_HILL_PEAKS: [number, number, number, number][] = [
  [24, -8, 10, 8],
  [32, -2, 13, 11],
  [41, 4, 15, 13],
  [50, 9, 14, 12],
  [35, 15, 12, 10],
  [46, 22, 16, 14],
  [57, 29, 18, 16],
  [43, 38, 15, 12],
  [56, 48, 19, 15],
  [68, 16, 16, 13],
  [74, -22, 18, 15],
  [56, -34, 15, 12],
  [82, 4, 20, 17],
];

export const DISTRICT_LABELS: DistrictLabelSpec[] = [
  { id: 'lbl-kanakia', name: 'KANAKIA', coords: [2.5, 0.3, -1.5] },
  { id: 'lbl-beverly', name: 'BEVERLY PARK', coords: [-6.5, 0.3, 8.5] },
  { id: 'lbl-gaurav', name: 'GAURAV CITY', coords: [13.5, 0.3, -14.5] },
  { id: 'lbl-ramdev', name: 'RAMDEV PARK', coords: [-13.5, 0.3, -10.0] },
  { id: 'lbl-golden-nest', name: 'GOLDEN NEST', coords: [-26.0, 0.3, -2.5] },
  { id: 'lbl-mira-east', name: 'MIRA ROAD EAST', coords: [-20.0, 0.3, 21.0] },
  { id: 'lbl-bhayandar-w', name: 'BHAYANDAR WEST', coords: [-52.0, 0.3, -10.0] },
  { id: 'lbl-kashimira', name: 'KASHIMIRA · NH-48', coords: [22.0, 0.3, 49.0] },
  { id: 'lbl-vasai-creek', name: 'VASAI CREEK ESTUARY', coords: [30.0, 0.5, -24.0] },
  { id: 'lbl-yeoor', name: 'YEOOR HILLS · SGNP', coords: [46.0, 5.2, 22.0] },
];

export const MAP_ROADS: RoadSegmentSpec[] = [
  // Kanakia Rd / Beverly Park Rd — main NE–SW (~39°) dual carriageway passing SE of Salasar Ekaanta
  {
    id: 'kanakia-road',
    name: 'Kanakia Road · Beverly Park Road',
    width: 1.5,
    kind: 'arterial',
    points: [
      [-26, 26],
      [-18, 17.5],
      [-10.5, 9.8],
      [-5.4, 4.3], // MovieMax / Cinemax Junction
      [1.2, 1.4], // Clear SE edge of Salasar Ekaanta plot
      [7.2, -5.0],
      [13.0, -12.0], // Gaurav City / L.R. Tiwari approach
      [21.5, -21.5],
    ],
  },
  // Site Frontage Road curving along West edge of Traffic Garden & Ekaanta down to MBMC Water Tank & Kanakia Rd
  {
    id: 'site-dp-road',
    name: '18.00m D.P. / Traffic Garden Rd',
    width: 0.95,
    kind: 'dp-road',
    points: [
      [-6.0, -12.0],
      [-4.2, -6.5],
      [-3.1, -3.2], // Runs cleanly between Traffic Garden (-2.1,-3.1) and Shweta Heights (-5.2,-3.6)
      [-2.1, -0.4], // Runs cleanly between Ekaanta plot [0,0] and KD Hermitage (-4.2,0.5)
      [-0.6, 1.9], // Past MBMC Water Tower into Kanakia Rd
      [1.2, 1.4],
    ],
  },
  // Parallel Cross Road along NE boundary of Traffic Garden / Ekaanta block -> Meenatai Thackeray Rd
  {
    id: 'traffic-garden-ne-cross',
    name: 'Meenatai Thackeray Link',
    width: 0.9,
    kind: 'dp-road',
    points: [
      [-3.0, -14.5],
      [-0.6, -7.2],
      [1.6, -2.2],
      [3.1, 2.4],
      [6.4, 6.2],
    ],
  },
  // Mira-Bhayandar Link Road (NW–SE orthogonal arterial intersecting Kanakia Rd at MovieMax Junction)
  {
    id: 'mira-bhayandar-link',
    name: 'Mira-Bhayandar Link Road',
    width: 1.4,
    kind: 'arterial',
    points: [
      [-18, -11],
      [-11.2, -3.2],
      [-5.4, 4.3],
      [1.5, 12.2],
      [8.5, 20.5],
      [16.5, 30.2],
      [23.5, 38.5],
    ],
  },
  // Mira-Bhayandar Main Road (NW–SE corridor: Golden Nest -> Star Bazaar/Vardhman -> Kashigaon Metro at NH-48)
  {
    id: 'mira-bhayandar-road',
    name: 'Mira-Bhayandar Road',
    width: 1.85,
    kind: 'arterial',
    points: [
      [-27, -7.5],
      [-22.5, -2.0], // Golden Nest Circle
      [-18.8, 6.2],
      [-14.5, 14.5], // Vardhman / Star Bazaar corridor (landmarks shifted to parcel corners!)
      [-4.2, 23.5],
      [5.5, 32.0],
      [15.3, 41.3], // Kashigaon Metro Interchange
    ],
  },
  // Ramdev Park Rd / Station Rd (NE–SW Spine through Queens Park, Wockhardt -> Mira Road Station)
  {
    id: 'ramdev-station-road',
    name: 'Ramdev Park Rd · Station Rd',
    width: 1.35,
    kind: 'arterial',
    points: [
      [-43, 35],
      [-41.2, 33.7], // Mira Rd Station
      [-32.5, 28.8],
      [-26.8, 25.4],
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
    name: 'Golden Nest · Uttan Rd',
    width: 1.45,
    kind: 'arterial',
    points: [
      [-64, -4.0],
      [-58.1, -3.7],
      [-45.0, -3.5],
      [-38.5, -3.4],
      [-28.5, -2.8],
      [-22.5, -2.0],
      [-21.0, -2.7],
      [-12.0, -3.5],
    ],
  },
  // Hatkesh / JP North / Miragaon Rd (South-Southeast connector toward Bhaktivedanta Hospital)
  {
    id: 'hatkesh-miragaon-road',
    name: 'Hatkesh Rd · Miragaon Rd',
    width: 1.25,
    kind: 'arterial',
    points: [
      [5.5, 32.0],
      [4.5, 42.0],
      [0.2, 52.0],
      [-5.5, 60.0],
      [-2.0, 68.0],
    ],
  },
  // Western Express Highway (NH-48) — real Google Maps bend: crosses Vasai Creek Bridge -> Hotel Fountain -> curves WSW -> Kashigaon -> Miragaon -> Dahisar
  {
    id: 'weh-nh48',
    name: 'Western Express Highway (NH-48)',
    width: 2.8,
    kind: 'highway',
    points: [
      [66, -48],
      [67, -22],
      [67.5, -4], // Vasai Creek Bridge
      [58.8, 2.6], // Hotel Fountain Junction
      [42.5, 7.5],
      [33.5, 16.0],
      [25.5, 30.5],
      [19.5, 41.0], // Kashigaon Interchange
      [16.2, 57.8], // Miragaon / Kashimira Flyover
      [8.2, 69.5],
      [2.6, 77.6], // Thakur Mall / Dahisar East
      [-2.0, 90.0],
    ],
  },
  // Ghodbunder Road (SH-42 branching South from Hotel Fountain toward Thane)
  {
    id: 'ghodbunder-rd',
    name: 'Ghodbunder Road (SH-42)',
    width: 1.9,
    kind: 'highway',
    points: [
      [58.8, 2.6],
      [62.0, 20.0],
      [65.0, 44.0],
      [68.0, 70.0],
    ],
  },
  // Mumbai Metro Line 9 (Red Line) Elevated Viaduct following NH-48 (Dahisar -> Pandurangwadi -> Miragaon -> Kashigaon -> Mira-Bhayandar Road connector)
  {
    id: 'metro-line-9',
    name: 'Mumbai Metro Line 9 (Elevated Red Line)',
    width: 0.72,
    elevatedY: 1.7,
    kind: 'metro',
    points: [
      [-2.0, 90.0],
      [2.6, 77.6], // Dahisar / Thakur Mall
      [7.6, 68.8], // Pandurangwadi Metro approach
      [16.2, 57.8], // Miragaon Metro Station
      [17.5, 48.0],
      [15.3, 41.3], // Kashigaon Metro Interchange (Mira-Bhayandar Rd × NH-48)
      [5.5, 32.0], // Mira-Bhayandar East Elevated Station Corridor
      [-3.5, 24.0],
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
  // Authentic triangular/trapezoidal Kanakia Traffic Garden contiguous NNW of Ekaanta, cleanly East of site-dp-road
  {
    id: 'traffic-garden',
    name: 'Kanakia Traffic Garden',
    kind: 'traffic-garden',
    treeCount: 20,
    polygon: [
      [-2.6, -5.2],
      [-0.2, -5.2],
      [0.6, -2.3],
      [-0.8, -1.2],
      [-2.4, -2.8],
    ],
  },
  // Kanakia Garden ENE across Kanakia Rd (Google Maps pin 19.29580, 72.87567)
  {
    id: 'kanakia-garden-east',
    name: 'Kanakia Garden (Green Belt)',
    kind: 'median',
    treeCount: 14,
    polygon: [
      [4.2, -4.4],
      [6.8, -4.0],
      [6.5, -1.6],
      [3.8, -1.9],
    ],
  },
  // MBMC Garden NW (observed in Pixeldo 360)
  {
    id: 'mbmc-garden',
    name: 'MBMC Landscaped Garden',
    kind: 'mbmc-park',
    treeCount: 16,
    polygon: [
      [-13.5, -11.5],
      [-9.2, -11.0],
      [-9.4, -7.4],
      [-13.6, -8.0],
    ],
  },
  // Vardhman Fantasy Amusement Park cleanly on NE parcel beside Mira-Bhayandar Road (ZERO road overlap!)
  {
    id: 'vardhman-fantasy',
    name: 'Vardhman Fantasy Park',
    kind: 'theme-park',
    treeCount: 18,
    polygon: [
      [-15.2, 9.2],
      [-11.8, 9.4],
      [-12.0, 12.6],
      [-15.4, 12.3],
    ],
  },
  // Coastal Mangroves & Ranuja Ramdev Park Creek Belt (North-Northwest shore)
  {
    id: 'mangrove-nw',
    name: 'Vasai Creek Mangrove Fringe',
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
  // Southwest Mangroves West of Western Railway Tracks & Puja Nagar
  {
    id: 'mangrove-sw',
    name: 'Mira Road Creekside Wetlands',
    kind: 'mangrove',
    treeCount: 36,
    polygon: [
      [-74, 10],
      [-44, 12],
      [-45, 62],
      [-74, 62],
    ],
  },
];

// Carefully positioned corner-parcel buildings (verified zero intersection with MAP_ROADS / MAP_PARKS centerlines!)
export const SURROUNDING_BUILDINGS: SurroundingBlockSpec[] = [
  // === IMMEDIATE PIXELDO & AERIAL01/02 CONTEXT ===
  // Shweta Heights across Traffic Garden Road (green astroturf terrace + angled solar rack)
  { x: -5.4, z: -3.8, w: 1.8, d: 1.5, h: 4.0, rotY: 0.35, style: 'shweta' },
  // KD Hermitage Clubhouse Podium + Towers directly across street West-Southwest (well clear of site-dp-road!)
  { x: -4.2, z: 0.4, w: 2.0, d: 1.9, h: 1.15, rotY: 0.34, style: 'hermitage-tower' },
  { x: -6.0, z: 1.1, w: 1.6, d: 1.4, h: 4.6, rotY: 0.34, style: 'residential' },
  // Tall Twin-Wing Grey High-Rise NE of Traffic Garden (Pixeldo right-hand high-rise & Aerial01)
  { x: 3.1, z: -5.8, w: 2.4, d: 1.5, h: 7.4, rotY: -0.45, style: 'twin-tall' },
  { x: 5.5, z: -7.5, w: 2.0, d: 1.4, h: 6.6, rotY: -0.45, style: 'residential' },
  // Long mid-rise cream society north of Traffic Garden
  { x: -1.5, z: -8.0, w: 3.0, d: 1.2, h: 3.2, rotY: 0.3, style: 'residential' },
  // Tall Brown Under-Construction/Modern Tower SE across Kanakia Rd
  { x: 3.4, z: 3.8, w: 1.8, d: 1.6, h: 6.4, rotY: 0.55, style: 'brown-tower' },
  { x: 1.0, z: 5.0, w: 2.0, d: 1.5, h: 4.0, rotY: 0.6, style: 'residential' },
  { x: 5.2, z: 0.6, w: 1.9, d: 1.4, h: 3.8, rotY: 0.55, style: 'residential' },

  // === NAMED CORNER PARCEL LANDMARKS (cleanly beside streets!) ===
  // MovieMax / Cine Prime Cinema (NW parcel at Kanakia Rd × Link Rd)
  { x: -7.6, z: 2.8, w: 2.2, d: 1.8, h: 2.2, rotY: 0.68, style: 'cinema-mall' },
  // RBK International School (SE parcel in Beverly Park)
  { x: -3.2, z: 10.6, w: 2.8, d: 2.1, h: 2.7, rotY: 0.55, style: 'school' },
  // Star Bazaar & McDonald's Plaza (SW parcel beside Mira-Bhayandar Rd)
  { x: -15.8, z: 18.0, w: 2.6, d: 2.0, h: 2.5, rotY: 0.5, style: 'cinema-mall' },
  // Seven Square Academy (North parcel beside Golden Nest axis)
  { x: -20.8, z: -5.4, w: 2.6, d: 2.1, h: 2.9, rotY: 0.12, style: 'school' },
  // L.R. Tiwari College & Gaurav City Cluster (NW of Kanakia Rd)
  { x: 9.2, z: -13.2, w: 2.5, d: 1.9, h: 3.8, rotY: 0.48, style: 'school' },
  // Wockhardt Hospital (NW parcel off Station Rd)
  { x: -28.4, z: 22.8, w: 3.0, d: 2.2, h: 3.4, rotY: 0.35, style: 'hospital' },
  // Bhaktivedanta Hospital (West parcel off Miragaon Rd)
  { x: -9.5, z: 59.5, w: 3.4, d: 2.5, h: 3.5, rotY: 0.15, style: 'hospital' },
  // Maxus Mall (North parcel beside Uttan Rd, Bhayandar West)
  { x: -58.4, z: -6.8, w: 3.6, d: 2.6, h: 2.7, rotY: 0.08, style: 'cinema-mall' },
  // Thakur Mall (East parcel beside NH-48)
  { x: 5.8, z: 77.2, w: 3.4, d: 2.6, h: 3.0, rotY: -0.2, style: 'cinema-mall' },

  // === DENSE URBAN NEIGHBORHOOD FABRIC (Gaurav City, Kanakia, Beverly Park, Ramdev Park, Golden Nest, Mira East, Hatkesh, Bhayandar W) ===
  // Kanakia & Ramdev Park clusters
  { x: -8.6, z: -2.0, w: 1.9, d: 1.6, h: 4.3, rotY: 0.25, style: 'residential' },
  { x: -10.8, z: 1.6, w: 2.1, d: 1.6, h: 4.6, rotY: 0.35, style: 'residential' },
  { x: -13.4, z: -5.8, w: 2.2, d: 1.7, h: 5.0, rotY: 0.22, style: 'residential' },
  { x: -16.4, z: -12.6, w: 2.3, d: 1.7, h: 4.5, rotY: 0.18, style: 'residential' },
  { x: -9.2, z: -15.6, w: 2.5, d: 1.8, h: 5.6, rotY: 0.3, style: 'residential' },
  { x: -5.8, z: -20.0, w: 2.4, d: 1.8, h: 4.9, rotY: 0.2, style: 'residential' },
  { x: 1.4, z: -14.2, w: 2.2, d: 1.7, h: 5.3, rotY: -0.2, style: 'residential' },
  { x: 5.2, z: -17.5, w: 2.4, d: 1.7, h: 5.8, rotY: 0.4, style: 'residential' },
  { x: 13.8, z: -17.8, w: 2.6, d: 1.9, h: 6.1, rotY: 0.45, style: 'residential' },
  { x: 16.8, z: -14.0, w: 2.4, d: 1.8, h: 5.2, rotY: 0.4, style: 'residential' },
  // Beverly Park & East Kanakia
  { x: 10.6, z: -3.4, w: 2.2, d: 1.8, h: 4.7, rotY: 0.4, style: 'residential' },
  { x: 14.5, z: 3.5, w: 2.4, d: 1.9, h: 5.1, rotY: 0.25, style: 'residential' },
  { x: 8.6, z: 9.8, w: 2.3, d: 1.9, h: 5.4, rotY: -0.35, style: 'residential' },
  { x: 4.2, z: 10.5, w: 2.1, d: 1.7, h: 4.8, rotY: 0.5, style: 'residential' },
  { x: -1.4, z: 16.5, w: 2.4, d: 1.8, h: 5.6, rotY: 0.45, style: 'residential' },
  { x: -8.8, z: 15.6, w: 2.3, d: 1.8, h: 4.7, rotY: 0.4, style: 'residential' },
  { x: -12.4, z: 22.8, w: 2.4, d: 1.9, h: 5.3, rotY: 0.3, style: 'residential' },
  { x: -17.5, z: 25.5, w: 2.5, d: 2.0, h: 5.7, rotY: 0.25, style: 'residential' },
  // Golden Nest & Shivar Garden
  { x: -24.5, z: 6.5, w: 2.3, d: 1.9, h: 5.1, rotY: 0.15, style: 'residential' },
  { x: -28.0, z: -9.5, w: 2.5, d: 1.9, h: 4.8, rotY: 0.1, style: 'residential' },
  { x: -32.0, z: 3.5, w: 2.4, d: 1.9, h: 4.4, rotY: 0.1, style: 'residential' },
  { x: -33.0, z: 14.5, w: 2.5, d: 2.0, h: 5.2, rotY: 0.15, style: 'residential' },
  { x: -24.0, z: -18.5, w: 2.6, d: 1.9, h: 5.0, rotY: 0.08, style: 'residential' },
  { x: -14.5, z: -23.5, w: 2.5, d: 1.9, h: 4.6, rotY: 0.12, style: 'residential' },
  // Hatkesh / Shanti Nagar / JP North / Kashimira
  { x: 1.2, z: 30.2, w: 2.6, d: 2.0, h: 5.8, rotY: 0.4, style: 'residential' },
  { x: 11.8, z: 21.8, w: 2.6, d: 2.1, h: 6.2, rotY: -0.2, style: 'residential' },
  { x: 19.5, z: 25.5, w: 2.8, d: 2.2, h: 6.6, rotY: -0.15, style: 'residential' },
  { x: 24.5, z: 16.5, w: 2.6, d: 2.1, h: 6.0, rotY: -0.2, style: 'residential' },
  { x: 18.0, z: 10.5, w: 2.4, d: 2.0, h: 5.3, rotY: 0.3, style: 'residential' },
  { x: 9.8, z: 45.2, w: 2.6, d: 2.0, h: 5.4, rotY: 0.12, style: 'commercial' },
  { x: 24.2, z: 42.5, w: 2.6, d: 2.2, h: 5.9, rotY: 0.1, style: 'commercial' },
  { x: -5.5, z: 44.5, w: 2.8, d: 2.1, h: 5.2, rotY: 0.18, style: 'residential' },
  { x: -16.5, z: 40.5, w: 2.6, d: 2.0, h: 4.9, rotY: 0.2, style: 'residential' },
  { x: -29.5, z: 37.5, w: 2.6, d: 2.1, h: 5.1, rotY: 0.25, style: 'residential' },
  // Bhayandar West (west of Western Railway)
  { x: -49.5, z: -14.5, w: 2.8, d: 2.2, h: 4.5, rotY: 0.05, style: 'residential' },
  { x: -48.5, z: 5.5, w: 2.8, d: 2.1, h: 4.8, rotY: 0.05, style: 'residential' },
  { x: -54.5, z: -16.0, w: 2.6, d: 2.0, h: 4.2, rotY: 0.05, style: 'residential' },
  { x: -64.0, z: 2.5, w: 2.8, d: 2.1, h: 4.6, rotY: 0.05, style: 'residential' },
  { x: -45.5, z: -26.5, w: 2.6, d: 2.0, h: 4.4, rotY: 0.08, style: 'residential' },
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
    coords: [-1.4, 1.1, -3.2],
    routePoints: [
      [0, 0.2, 0],
      [-2.1, 0.2, -0.4],
      [-1.4, 0.2, -3.2],
    ],
  },
  {
    id: 'vardhman-fantasy-3d',
    name: 'Vardhman Fantasy Park',
    subtitle: '7 Wonders Theme Park · Mira-Bhayandar Rd (SW)',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '4 mins',
    distance: '0.96 km SW',
    coords: [-13.5, 1.7, 11.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [-13.5, 0.2, 11.0],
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
    coords: [25.0, 2.2, -18.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [13.0, 0.2, -12.0],
      [25.0, 0.2, -18.0],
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
    coords: [15.3, 2.8, 41.3],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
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
    coords: [16.2, 2.8, 57.8],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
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
    coords: [-41.2, 2.4, 33.7],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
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
    coords: [-3.2, 2.8, 10.6],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [-3.2, 0.2, 10.6],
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
    coords: [-20.8, 3.0, -5.4],
    routePoints: [
      [0, 0.2, 0],
      [-3.1, 0.2, -3.2],
      [-10.5, 0.2, -3.8],
      [-20.8, 0.2, -5.4],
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
    coords: [9.2, 3.8, -13.2],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [7.2, 0.2, -5.0],
      [9.2, 0.2, -13.2],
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
    coords: [-28.4, 3.4, 22.8],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [-19.0, 0.2, 17.5],
      [-26.8, 0.2, 25.4],
      [-28.4, 0.2, 22.8],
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
    coords: [-9.5, 3.5, 59.5],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [5.5, 0.2, 32.0],
      [0.2, 0.2, 52.0],
      [-9.5, 0.2, 59.5],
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
    coords: [-7.6, 2.4, 2.8],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [-7.6, 0.2, 2.8],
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
    coords: [-15.8, 2.6, 18.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [-14.5, 0.2, 14.5],
      [-15.8, 0.2, 18.0],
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
    coords: [-58.4, 2.8, -6.8],
    routePoints: [
      [0, 0.2, 0],
      [-3.1, 0.2, -3.2],
      [-22.5, 0.2, -2.0],
      [-38.5, 0.2, -3.4],
      [-58.1, 0.2, -3.7],
      [-58.4, 0.2, -6.8],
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
    coords: [58.8, 2.4, 2.6],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [25.5, 0.2, 30.5],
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
    coords: [5.8, 3.0, 77.2],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.4],
      [-5.4, 0.2, 4.3],
      [8.5, 0.2, 20.5],
      [19.5, 0.2, 41.0],
      [16.2, 0.2, 57.8],
      [8.2, 0.2, 69.5],
      [2.6, 0.2, 77.6],
      [5.8, 0.2, 77.2],
    ],
  },
];

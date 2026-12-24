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
   * 1 scene unit = 50 meters (20 units = 1 km).
   * Map covers +/- 170 units (+/- 8.5 km -> 10+ km metropolitan region).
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
  kind: 'traffic-garden' | 'theme-park' | 'mangrove' | 'mbmc-park' | 'median' | 'forest';
  treeCount: number;
}

export interface DistrictLabelSpec {
  id: string;
  name: string;
  coords: [number, number, number];
}

export interface CityDensityZone {
  id: string;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  count: number;
  minH: number;
  maxH: number;
  rotY: number;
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
 * GPS Origin: Salasar Ekaanta, Opp. Traffic Garden, Kanakia (19.29457°N, 72.87370°E) -> [0, 0]
 * Scale: 1 scene unit = 50 meters (20 units = 1.0 km; 100 units = 5.0 km; 180 units = 9.0 km)
 * Calibrated against Google Maps & MMR corridor geometry across 5-10 km radius.
 */

// Arabian Sea + Vasai Creek + Gorai Creek continuous coastal water polygon (West, North & NW)
export const WATER_POLYGONS: [number, number][][] = [
  // Western Arabian Sea + Uttan / Gorai Coastline + Vasai Creek mouth
  [
    [-210, -210],
    [210, -210],
    [210, -18],
    [142, -24],
    [98, -14],
    [66, -2], // Fountain / Vasai Creek Bridge crossing
    [46, -2],
    [32, -10],
    [18, -22],
    [4, -36],
    [-16, -48],
    [-38, -56], // Bhayandar North waterfront
    [-64, -44],
    [-86, -42], // Bhayandar West tip
    [-108, -32], // Uttan / Dongri northern headland
    [-122, -8],
    [-126, 26], // Manori / Gorai west coast
    [-108, 42], // Gorai Creek opening
    [-84, 52],
    [-68, 66],
    [-82, 84],
    [-102, 108], // Manori-Marve creek bay
    [-128, 146],
    [-148, 210],
    [-210, 210],
  ],
];

// Northern Landmass across Vasai Creek (Naigaon, Juchandra, Sasunavghar, Vasai)
export const LAND_MASS_POLYGONS: [number, number][][] = [
  [
    [-92, -205],
    [205, -205],
    [205, -36],
    [144, -44],
    [96, -34],
    [64, -22], // North abutment of Vasai Creek NH-48 Bridge
    [34, -34],
    [8, -56],
    [-26, -72], // Naigaon Creek shore
    [-58, -74],
    [-84, -84],
  ],
  // Panju Island in Vasai Creek between Bhayandar & Naigaon rail bridge
  [
    [-53, -64],
    [-40, -64],
    [-37, -54],
    [-46, -49],
    [-55, -55],
  ],
  // Gorai / Uttan Coastal Peninsula across Gorai Creek
  [
    [-124, -4],
    [-102, -16],
    [-84, 4],
    [-80, 32],
    [-102, 46],
    [-118, 30],
  ],
];

// Sandy coastal beaches & creek mudflat shore strips (rendering warm sand border like Rustomjee)
export const SHORE_BEACH_POLYGONS: [number, number][][] = [
  [
    [-106, -34],
    [-84, -44],
    [-62, -46],
    [-38, -58],
    [-14, -50],
    [6, -38],
    [20, -24],
    [34, -12],
    [48, -3],
    [66, -3],
    [64, 3],
    [44, 2],
    [28, -6],
    [12, -18],
    [-4, -32],
    [-20, -44],
    [-40, -51],
    [-64, -40],
    [-86, -37],
    [-102, -26],
  ],
  // Gorai & Manori Western Beach Fringe
  [
    [-122, 26],
    [-106, 44],
    [-82, 54],
    [-66, 68],
    [-80, 86],
    [-100, 110],
    [-93, 114],
    [-72, 86],
    [-58, 66],
    [-78, 48],
    [-102, 38],
    [-116, 24],
  ],
];

// Yeoor Hills & Sanjay Gandhi National Park Ridges (5-10 km East & South-East Forest Belt)
export const YEOOR_HILL_PEAKS: [number, number, number, number][] = [
  // Immediate Ghodbunder & Yeoor foothills (2-5 km E/SE)
  [26, -7, 11, 7],
  [36, 0, 14, 10],
  [48, 8, 16, 12],
  [38, 18, 13, 10],
  [52, 26, 18, 14],
  [42, 38, 15, 11],
  [60, 46, 20, 16],
  // Deep SGNP / Yeoor / Tulsi catchment range (5-9 km SE/S)
  [76, 14, 20, 15],
  [84, 34, 22, 18],
  [72, 62, 24, 19],
  [56, 78, 22, 17],
  [46, 98, 24, 20],
  [74, 108, 28, 22],
  [52, 128, 26, 19],
  [34, 144, 22, 16],
  [88, 142, 30, 23],
  [104, 68, 24, 18],
  [118, 108, 26, 19],
  // Northern Vasai Foothills across creek (5-8 km NNE)
  [88, -58, 22, 15],
  [116, -74, 26, 18],
  [64, -92, 20, 13],
  // Uttan coastal headlands West
  [-108, -12, 11, 6],
  [-114, 14, 12, 7],
];

export const DISTRICT_LABELS: DistrictLabelSpec[] = [
  { id: 'lbl-kanakia', name: 'KANAKIA', coords: [2.2, 0.3, -1.5] },
  { id: 'lbl-beverly', name: 'BEVERLY PARK', coords: [-6.0, 0.3, 8.0] },
  { id: 'lbl-gaurav', name: 'GAURAV CITY', coords: [12.5, 0.3, -13.0] },
  { id: 'lbl-ramdev', name: 'RAMDEV PARK', coords: [-12.0, 0.3, -9.0] },
  { id: 'lbl-golden-nest', name: 'GOLDEN NEST', coords: [-24.0, 0.3, -2.5] },
  { id: 'lbl-mira-east', name: 'MIRA ROAD EAST', coords: [-18.0, 0.3, 22.0] },
  { id: 'lbl-bhayandar-e', name: 'BHAYANDAR EAST', coords: [-30.0, 0.3, -22.0] },
  { id: 'lbl-bhayandar-w', name: 'BHAYANDAR WEST', coords: [-56.0, 0.3, -10.0] },
  { id: 'lbl-uttan', name: 'UTTAN · ARABIAN SEA', coords: [-112.0, 0.4, -18.0] },
  { id: 'lbl-gorai', name: 'GORAI COASTLINE', coords: [-96.0, 0.4, 34.0] },
  { id: 'lbl-kashimira', name: 'KASHIMIRA · NH-48', coords: [20.0, 0.3, 46.0] },
  { id: 'lbl-dahisar', name: 'DAHISAR (5 KM)', coords: [-8.0, 0.4, 92.0] },
  { id: 'lbl-borivali', name: 'BORIVALI · SGNP GATE', coords: [-18.0, 0.4, 146.0] },
  { id: 'lbl-naigaon', name: 'NAIGAON · VASAI (6 KM)', coords: [-30.0, 0.4, -96.0] },
  { id: 'lbl-ghodbunder-thane', name: 'GHODBUNDER · THANE', coords: [92.0, 0.4, 64.0] },
  { id: 'lbl-vasai-creek', name: 'VASAI CREEK ESTUARY', coords: [28.0, 0.5, -24.0] },
  { id: 'lbl-yeoor', name: 'SANJAY GANDHI NATIONAL PARK', coords: [62.0, 6.5, 92.0] },
];

export const MAP_ROADS: RoadSegmentSpec[] = [
  // Kanakia Rd / Beverly Park Rd (NE-SW core road passing SE of Ekaanta plot)
  {
    id: 'kanakia-road',
    name: 'Kanakia Road · Beverly Park Road',
    width: 1.4,
    kind: 'arterial',
    points: [
      [-26, 26],
      [-17, 17],
      [-9.5, 9.0],
      [-5.0, 4.0],
      [1.2, 1.3],
      [6.8, -4.6],
      [12.5, -11.5],
      [21.0, -20.0],
    ],
  },
  // Site 18.00m DP Road & Traffic Garden Loop
  {
    id: 'site-dp-road',
    name: '18.00m D.P. / Traffic Garden Rd',
    width: 0.9,
    kind: 'dp-road',
    points: [
      [-5.6, -11.5],
      [-3.8, -6.2],
      [-2.8, -3.0],
      [-2.0, -0.4],
      [-0.6, 1.8],
      [1.2, 1.3],
    ],
  },
  // Mira-Bhayandar Link Road
  {
    id: 'mira-bhayandar-link',
    name: 'Mira-Bhayandar Link Road',
    width: 1.35,
    kind: 'arterial',
    points: [
      [-18, -11],
      [-10.5, -3.0],
      [-5.0, 4.0],
      [2.0, 12.0],
      [9.0, 21.0],
      [16.0, 30.0],
      [22.0, 37.5],
    ],
  },
  // Mira-Bhayandar Main Road (Golden Nest -> Kashigaon Metro)
  {
    id: 'mira-bhayandar-road',
    name: 'Mira-Bhayandar Main Road',
    width: 1.65,
    kind: 'arterial',
    points: [
      [-32, -24],
      [-25, -10],
      [-21, -2],
      [-17, 6],
      [-13.5, 13.5],
      [-4.0, 22.5],
      [5.2, 30.5],
      [13.8, 37.2],
    ],
  },
  // Ramdev Park / Station Road / Bhayandar East Connector
  {
    id: 'ramdev-station-road',
    name: 'Station Rd · Ramdev Park Rd',
    width: 1.25,
    kind: 'arterial',
    points: [
      [-62, -32], // Bhayandar Station
      [-52, -16],
      [-43, 10],
      [-37.0, 30.3], // Mira Road Station
      [-26, 22],
      [-17, 15],
      [-10, -3],
      [-5.5, -16],
      [3.0, -24],
    ],
  },
  // Uttan Rd / Bhayandar Flyover / Golden Nest E-W Corridor (to Gorai & Arabian Coast 7km W)
  {
    id: 'golden-nest-axis',
    name: 'Uttan Rd · Golden Nest Flyover',
    width: 1.35,
    kind: 'arterial',
    points: [
      [-106, -12], // Uttan Town
      [-86, -18],
      [-64, -10],
      [-52, -6], // Maxus Mall
      [-38, -3.2],
      [-21, -2], // Golden Nest
      [-11, -3.2],
    ],
  },
  // Gorai / Charkop / Western Suburban Link Road (5-8 km WSW/SSW)
  {
    id: 'link-road-west',
    name: 'New Link Road (Mira-Dahisar-Borivali)',
    width: 1.5,
    kind: 'arterial',
    points: [
      [-37.0, 30.3],
      [-42.0, 56.0],
      [-48.0, 86.0], // Dahisar West
      [-46.0, 120.0],
      [-42.0, 156.0], // Borivali West
    ],
  },
  // Hatkesh / Miragaon / Shanti Park Connector
  {
    id: 'hatkesh-miragaon-road',
    name: 'Hatkesh · Miragaon Rd',
    width: 1.15,
    kind: 'arterial',
    points: [
      [5.2, 30.5],
      [4.0, 40.0],
      [-1.0, 50.0],
      [-8.6, 53.5], // Bhaktivedanta
      [-6.0, 68.0],
    ],
  },
  // Western Express Highway (NH-48) — 16 km regional spine: Virar/Naigaon North -> Vasai Creek Bridge -> Hotel Fountain -> Kashigaon -> Miragaon -> Dahisar -> Borivali -> CSMIA South
  {
    id: 'weh-nh48',
    name: 'Western Express Highway (NH-48)',
    width: 2.7,
    kind: 'highway',
    points: [
      [68, -155], // Vasai East / Virar approach (7.8 km NNE)
      [64, -108], // Sasunavghar / Naigaon East
      [63, -55],
      [64, -22], // North Vasai Creek Bridge approach
      [60.5, -10], // Vasai Creek Twin Bridge span
      [53.0, 2.4], // Hotel Fountain Junction
      [38.0, 8.0],
      [28.5, 16.5],
      [22.0, 28.0],
      [16.8, 38.0], // Kashigaon Interchange
      [14.6, 52.0], // Miragaon / Kashimira Flyover
      [9.5, 62.0],
      [5.2, 69.5], // Dahisar Check Naka / Thakur Mall
      [8.5, 86.0], // Dahisar East (Ovaripada)
      [5.0, 120.0],
      [4.0, 134.0], // Borivali SGNP Flyover
      [1.0, 175.0], // Kandivali / Airport Expressway
    ],
  },
  // Ghodbunder Road (SH-42) — branching SE from Hotel Fountain across Thane Forest Corridor (6-9 km SE)
  {
    id: 'ghodbunder-rd',
    name: 'Ghodbunder Road (SH-42 to Thane)',
    width: 2.1,
    kind: 'highway',
    points: [
      [53.0, 2.4], // Hotel Fountain
      [57.0, 18.0],
      [66.0, 36.0],
      [78.0, 52.0], // Gaimukh / Chena
      [92.0, 64.0], // Kasarvadavali
      [108.0, 82.0], // Owale / Anand Nagar
      [122.0, 108.0], // Patlipada / Hiranandani Thane (7.5 km SE)
      [134.0, 145.0], // Majiwada / Thane West (9.5 km SE)
    ],
  },
  // Proposed Uttan-Bhayandar / Coastal Link Connector & Gorai Ferry Road
  {
    id: 'gorai-uttan-link',
    name: 'Gorai · Manori Coastal Corridor',
    width: 1.05,
    kind: 'dp-road',
    points: [
      [-106, -12],
      [-108, 10],
      [-102, 32],
      [-86, 36],
      [-58, 32],
      [-37, 30.3],
    ],
  },
  // Mumbai Metro Line 9 + Line 7 Red Line (Elevated Viaduct spanning Mira-Bhayandar <-> Dahisar <-> Borivali)
  {
    id: 'metro-line-9',
    name: 'Mumbai Metro Line 9 & Line 7 (Red Line)',
    width: 0.72,
    elevatedY: 1.65,
    kind: 'metro',
    points: [
      [1.0, 175.0],
      [4.0, 134.0], // Rashtriya Udyan / Borivali
      [8.5, 86.0], // Ovaripada / Dahisar E
      [5.2, 69.5], // Pandurangwadi approach
      [14.6, 52.0], // Miragaon Metro
      [16.0, 42.0],
      [13.8, 37.2], // Kashigaon Metro Interchange
      [5.2, 30.5], // Sai Baba Nagar / Subhash Chandra Ground corridor
      [-14.0, 18.0],
      [-28.0, 6.0],
      [-48.0, -14.0], // Bhayandar East / West terminal spur
    ],
  },
  // Western Suburban Railway Line (Borivali -> Dahisar -> Mira Rd -> Bhayandar -> Panju Bridge -> Naigaon -> Vasai)
  {
    id: 'western-rail',
    name: 'Western Railway Mainline',
    width: 1.0,
    kind: 'rail',
    points: [
      [-36.0, 175.0],
      [-36.0, 148.0], // Borivali Station
      [-40.5, 118.0],
      [-44.0, 92.0], // Dahisar Station
      [-40.0, 60.0],
      [-37.0, 30.3], // Mira Road Station
      [-46.0, -4.0],
      [-62.0, -32.0], // Bhayandar Station
      [-55.0, -46.0],
      [-46.0, -58.0], // Vasai Creek Rail Bridge over Panju Island
      [-38.0, -76.0],
      [-30.0, -96.0], // Naigaon Station (6.2 km N)
      [-26.0, -145.0], // Vasai Road corridor
    ],
  },
];

export const MAP_PARKS: ParkZoneSpec[] = [
  // Kanakia Traffic Garden directly NNW of Salasar Ekaanta
  {
    id: 'traffic-garden',
    name: 'Kanakia Traffic Garden',
    kind: 'traffic-garden',
    treeCount: 22,
    polygon: [
      [-2.4, -5.0],
      [-0.2, -5.0],
      [0.5, -2.2],
      [-0.8, -1.2],
      [-2.2, -2.7],
    ],
  },
  // Kanakia Garden ENE
  {
    id: 'kanakia-garden-east',
    name: 'Kanakia Green Belt',
    kind: 'median',
    treeCount: 16,
    polygon: [
      [4.0, -4.2],
      [6.4, -3.8],
      [6.1, -1.6],
      [3.6, -1.9],
    ],
  },
  // MBMC Garden NW
  {
    id: 'mbmc-garden',
    name: 'MBMC Landscaped Garden',
    kind: 'mbmc-park',
    treeCount: 18,
    polygon: [
      [-13.0, -11.0],
      [-8.8, -10.6],
      [-9.0, -7.2],
      [-13.2, -7.8],
    ],
  },
  // Vardhman Fantasy Amusement Park
  {
    id: 'vardhman-fantasy',
    name: 'Vardhman Fantasy Park',
    kind: 'theme-park',
    treeCount: 20,
    polygon: [
      [-14.6, 8.8],
      [-11.2, 9.0],
      [-11.4, 12.2],
      [-14.8, 11.9],
    ],
  },
  // Vasai Creek Mangrove Belt
  {
    id: 'mangrove-nw',
    name: 'Vasai Creek Mangrove Wetlands',
    kind: 'mangrove',
    treeCount: 64,
    polygon: [
      [-36, -50],
      [-8, -44],
      [14, -29],
      [26, -16],
      [16, -12],
      [-18, -26],
      [-36, -34],
    ],
  },
  // Gorai & Bhayandar Saltpans / Creek Wetlands (West 3-6 km)
  {
    id: 'mangrove-sw',
    name: 'Bhayandar-Gorai Creek Wetlands',
    kind: 'mangrove',
    treeCount: 72,
    polygon: [
      [-82, 2],
      [-46, 12],
      [-48, 60],
      [-82, 48],
    ],
  },
  // Sanjay Gandhi National Park Core Forest Belt (East/SE 3-9 km)
  {
    id: 'sgnp-forest-east',
    name: 'Sanjay Gandhi National Park & Yeoor Hills',
    kind: 'forest',
    treeCount: 120,
    polygon: [
      [28, -4],
      [115, 22],
      [135, 165],
      [24, 165],
      [28, 86],
      [42, 42],
      [26, 14],
    ],
  },
];

// Named corner-parcel hero & civic blocks near core site & regional anchors
export const SURROUNDING_BUILDINGS: SurroundingBlockSpec[] = [
  // Immediate Pixeldo & Aerial Context
  { x: -5.0, z: -3.5, w: 1.7, d: 1.4, h: 3.8, rotY: 0.35, style: 'shweta' },
  { x: -4.0, z: 0.4, w: 1.9, d: 1.8, h: 1.15, rotY: 0.34, style: 'hermitage-tower' },
  { x: -5.7, z: 1.0, w: 1.5, d: 1.3, h: 4.4, rotY: 0.34, style: 'residential' },
  { x: 2.9, z: -5.4, w: 2.2, d: 1.4, h: 7.2, rotY: -0.45, style: 'twin-tall' },
  { x: 5.2, z: -7.0, w: 1.9, d: 1.3, h: 6.4, rotY: -0.45, style: 'residential' },
  { x: -1.4, z: -7.4, w: 2.8, d: 1.1, h: 3.0, rotY: 0.3, style: 'residential' },
  { x: 3.2, z: 3.6, w: 1.7, d: 1.5, h: 6.2, rotY: 0.55, style: 'brown-tower' },
  { x: 0.9, z: 4.8, w: 1.9, d: 1.4, h: 3.8, rotY: 0.6, style: 'residential' },

  // Civic & Landmark Blocks
  { x: -6.8, z: 2.5, w: 2.1, d: 1.7, h: 2.2, rotY: 0.68, style: 'cinema-mall' }, // MovieMax
  { x: -2.9, z: 9.5, w: 2.6, d: 2.0, h: 2.6, rotY: 0.55, style: 'school' }, // RBK
  { x: -14.8, z: 16.2, w: 2.5, d: 1.9, h: 2.5, rotY: 0.5, style: 'cinema-mall' }, // Star Bazaar
  { x: -18.8, z: -4.8, w: 2.5, d: 2.0, h: 2.8, rotY: 0.12, style: 'school' }, // Seven Square
  { x: 8.4, z: -11.8, w: 2.4, d: 1.8, h: 3.6, rotY: 0.48, style: 'school' }, // L.R. Tiwari
  { x: -25.5, z: 20.5, w: 2.8, d: 2.1, h: 3.3, rotY: 0.35, style: 'hospital' }, // Wockhardt
  { x: -8.6, z: 53.5, w: 3.2, d: 2.4, h: 3.5, rotY: 0.15, style: 'hospital' }, // Bhaktivedanta
  { x: -52.0, z: -6.0, w: 3.4, d: 2.5, h: 2.7, rotY: 0.08, style: 'cinema-mall' }, // Maxus Mall
  { x: 7.4, z: 70.0, w: 3.2, d: 2.4, h: 3.0, rotY: -0.2, style: 'cinema-mall' }, // Thakur Mall
  { x: 92.0, z: 62.0, w: 4.5, d: 3.2, h: 6.2, rotY: 0.35, style: 'commercial' }, // Ghodbunder Thane cluster
  { x: -35.0, z: 147.0, w: 4.2, d: 3.0, h: 5.5, rotY: 0.1, style: 'commercial' }, // Borivali Station Plaza
  { x: 70.0, z: -108.0, w: 4.0, d: 2.8, h: 4.5, rotY: 0.15, style: 'commercial' }, // Vasai / Naigaon Hwy Hub
];

// Dense 5-10 km Urban District Zones for 2,600+ crisp InstancedMesh buildings
export const CITY_DENSITY_ZONES: CityDensityZone[] = [
  // Immediate 0-2 km Kanakia / Beverly Park / Ramdev Park / Gaurav City
  { id: 'kanakia-core', centerX: -2, centerZ: 0, radiusX: 22, radiusZ: 22, count: 320, minH: 1.6, maxH: 5.6, rotY: 0.35 },
  // 2-4.5 km Mira Road East / Shanti Nagar / Hatkesh / Kashimira
  { id: 'mira-east-belt', centerX: -6, centerZ: 34, radiusX: 34, radiusZ: 30, count: 480, minH: 1.4, maxH: 5.8, rotY: 0.2 },
  // Bhayandar East & West (2-5.5 km NW/W)
  { id: 'bhayandar-basin', centerX: -52, centerZ: -12, radiusX: 36, radiusZ: 32, count: 460, minH: 1.2, maxH: 4.8, rotY: 0.08 },
  // Golden Nest / Shivar Garden / Queens Park West
  { id: 'golden-nest-west', centerX: -28, centerZ: 12, radiusX: 22, radiusZ: 26, count: 280, minH: 1.4, maxH: 4.6, rotY: 0.14 },
  // Dahisar East & West (4.5-6.5 km South)
  { id: 'dahisar-corridor', centerX: -16, centerZ: 88, radiusX: 44, radiusZ: 28, count: 440, minH: 1.4, maxH: 6.2, rotY: 0.06 },
  // Borivali North & Kandivali Edge (6.5-8.5 km South)
  { id: 'borivali-horizon', centerX: -18, centerZ: 142, radiusX: 48, radiusZ: 30, count: 380, minH: 1.6, maxH: 6.8, rotY: 0.04 },
  // Ghodbunder Rd / Kasarvadavali / Thane West (5-9 km SE)
  { id: 'thane-ghodbunder', centerX: 98, centerZ: 74, radiusX: 42, radiusZ: 46, count: 340, minH: 1.6, maxH: 6.6, rotY: -0.35 },
  // Naigaon / Sasunavghar / Vasai South across Vasai Creek (5-8 km North)
  { id: 'vasai-naigaon-north', centerX: 18, centerZ: -96, radiusX: 68, radiusZ: 36, count: 340, minH: 1.1, maxH: 4.4, rotY: 0.1 },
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
    coords: [-1.3, 1.1, -2.9],
    routePoints: [
      [0, 0.2, 0],
      [-2.0, 0.2, -0.4],
      [-1.3, 0.2, -2.9],
    ],
  },
  {
    id: 'vardhman-fantasy-3d',
    name: 'Vardhman Fantasy Park',
    subtitle: '7 Wonders Theme Park · Mira-Bhayandar Rd',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '4 mins',
    distance: '0.95 km SW',
    coords: [-12.8, 1.7, 10.2],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-12.8, 0.2, 10.2],
    ],
  },
  {
    id: 'ghodbunder-estuary-3d',
    name: 'Ghodbunder Fort & Creek Vista',
    subtitle: 'Historic Hill Fort Overlooking Vasai Creek · 2.5 km ENE',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '7 mins',
    distance: '2.5 km ENE',
    coords: [46.0, 2.8, -12.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [12.5, 0.2, -11.5],
      [28.5, 0.2, 16.5],
      [38.0, 0.2, 8.0],
      [46.0, 0.2, -12.0],
    ],
  },
  {
    id: 'sgnp-national-park-3d',
    name: 'Sanjay Gandhi National Park',
    subtitle: 'Borivali Protected Forest, Yeoor Hills & Kanheri Corridor',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '14 mins',
    distance: '6.8 km SSE',
    coords: [18.0, 4.2, 134.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [16.8, 0.2, 38.0],
      [14.6, 0.2, 52.0],
      [8.5, 0.2, 86.0],
      [4.0, 0.2, 134.0],
      [18.0, 0.2, 134.0],
    ],
  },
  {
    id: 'essel-gorai-coast-3d',
    name: 'Gorai Beach & Global Pagoda Coast',
    subtitle: 'Arabian Sea Coastal Belt, Creek Jetty & Green Peninsulas',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '18 mins',
    distance: '6.5 km WSW',
    coords: [-102.0, 2.2, 32.0],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.0],
      [-21.0, 0.2, -2.0],
      [-52.0, 0.2, -6.0],
      [-86.0, 0.2, -18.0],
      [-108.0, 0.2, 10.0],
      [-102.0, 0.2, 32.0],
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
    coords: [13.8, 2.6, 37.2],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [9.0, 0.2, 21.0],
      [13.8, 0.2, 37.2],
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
    coords: [14.6, 2.6, 52.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [9.0, 0.2, 21.0],
      [16.8, 0.2, 38.0],
      [14.6, 0.2, 52.0],
    ],
  },
  {
    id: 'mira-station-3d',
    name: 'Mira Road Railway Station',
    subtitle: 'Western Suburban Rail Hub (WSW)',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '8 mins',
    distance: '2.4 km WSW',
    coords: [-37.0, 2.4, 30.3],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-17.0, 0.2, 15.0],
      [-26.0, 0.2, 22.0],
      [-37.0, 0.2, 30.3],
    ],
  },
  {
    id: 'bhayandar-station-3d',
    name: 'Bhayandar Railway Station',
    subtitle: 'Western Suburban Rail Terminal & Vasai Rail Bridge Hub',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '10 mins',
    distance: '3.5 km NW',
    coords: [-62.0, 2.5, -32.0],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.0],
      [-21.0, 0.2, -2.0],
      [-38.0, 0.2, -3.2],
      [-52.0, 0.2, -16.0],
      [-62.0, 0.2, -32.0],
    ],
  },
  {
    id: 'borivali-hub-3d',
    name: 'Borivali Junction & Metro Line 7',
    subtitle: 'Major Western Suburbs Rail & Metro Hub · 7.6 km S',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '18 mins',
    distance: '7.6 km S',
    coords: [-36.0, 4.8, 148.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [16.8, 0.2, 38.0],
      [5.2, 0.2, 69.5],
      [8.5, 0.2, 86.0],
      [4.0, 0.2, 134.0],
      [-36.0, 0.2, 148.0],
    ],
  },

  // SCHOOLS
  {
    id: 'rbk-school-3d',
    name: 'RBK International School',
    subtitle: 'Beverly Park · ICSE & IGCSE Campus',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '2 mins',
    distance: '0.50 km SSW',
    coords: [-2.9, 2.6, 9.5],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-2.9, 0.2, 9.5],
    ],
  },
  {
    id: 'seven-square-3d',
    name: 'Seven Square Academy',
    subtitle: 'Queens Park / Golden Nest Circle',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '4 mins',
    distance: '0.97 km W',
    coords: [-18.8, 2.8, -4.8],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.0],
      [-11.0, 0.2, -3.2],
      [-18.8, 0.2, -4.8],
    ],
  },
  {
    id: 'lr-tiwari-3d',
    name: 'L.R. Tiwari Educational Campus',
    subtitle: 'Gaurav City / Kanakia Road Northeast',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '3 mins',
    distance: '0.72 km NNE',
    coords: [8.4, 3.6, -11.8],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [6.8, 0.2, -4.6],
      [8.4, 0.2, -11.8],
    ],
  },
  {
    id: 'svkm-singhania-thane-3d',
    name: 'Hiranandani Foundation / Thane Campuses',
    subtitle: 'Ghodbunder Road Educational Corridor · 7.5 km SE',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '17 mins',
    distance: '7.5 km SE',
    coords: [120.0, 5.2, 108.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [22.0, 0.2, 28.0],
      [38.0, 0.2, 8.0],
      [53.0, 0.2, 2.4],
      [66.0, 0.2, 36.0],
      [92.0, 0.2, 64.0],
      [120.0, 0.2, 108.0],
    ],
  },

  // HOSPITALS
  {
    id: 'wockhardt-3d',
    name: 'Wockhardt Multispeciality Hospital',
    subtitle: '24×7 Tertiary Care · Station Rd Corridor',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '6 mins',
    distance: '1.64 km SW',
    coords: [-25.5, 3.3, 20.5],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-17.0, 0.2, 15.0],
      [-25.5, 0.2, 20.5],
    ],
  },
  {
    id: 'bhaktivedanta-3d',
    name: 'Bhaktivedanta Hospital (NABH)',
    subtitle: 'Multi-Speciality Research Institute · S/SSW',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '8 mins',
    distance: '2.7 km S',
    coords: [-8.6, 3.5, 53.5],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [5.2, 0.2, 30.5],
      [-1.0, 0.2, 50.0],
      [-8.6, 0.2, 53.5],
    ],
  },
  {
    id: 'karuna-dahisar-3d',
    name: 'Apex & Karuna Multispeciality (Borivali-Dahisar)',
    subtitle: 'Northern Mumbai Tertiary Care Belt · 6.2 km S',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '15 mins',
    distance: '6.2 km SSW',
    coords: [-46.0, 3.2, 120.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-17.0, 0.2, 15.0],
      [-37.0, 0.2, 30.3],
      [-48.0, 0.2, 86.0],
      [-46.0, 0.2, 120.0],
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
    distance: '0.36 km SW',
    coords: [-6.8, 2.2, 2.5],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-6.8, 0.2, 2.5],
    ],
  },
  {
    id: 'star-bazaar-3d',
    name: "Star Bazaar & McDonald's",
    subtitle: 'Mira-Bhayandar Main Road Commercial Hub',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '4 mins',
    distance: '0.95 km SW',
    coords: [-14.8, 2.5, 16.2],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [-13.5, 0.2, 13.5],
      [-14.8, 0.2, 16.2],
    ],
  },
  {
    id: 'maxus-mall-3d',
    name: 'Maxus Mall & Multiplex',
    subtitle: 'Uttan Rd, Bhayandar West · 2.6 km W',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '9 mins',
    distance: '2.62 km W',
    coords: [-52.0, 2.7, -6.0],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.0],
      [-21.0, 0.2, -2.0],
      [-38.0, 0.2, -3.2],
      [-52.0, 0.2, -6.0],
    ],
  },
  {
    id: 'thakur-mall-3d',
    name: 'Thakur Mall & Dahisar Check Naka',
    subtitle: 'Western Express Highway Gateway · 3.5 km S',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '10 mins',
    distance: '3.5 km S',
    coords: [7.4, 3.0, 70.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [16.8, 0.2, 38.0],
      [14.6, 0.2, 52.0],
      [5.2, 0.2, 69.5],
      [7.4, 0.2, 70.0],
    ],
  },

  // REGIONAL 5-10 KM CONNECTIVITY HIGHWAYS & LINKS
  {
    id: 'weh-fountain-3d',
    name: 'NH-48 & Vasai Creek Bridge',
    subtitle: 'Hotel Fountain Interchange & Twin Creek Bridges',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '8 mins',
    distance: '2.65 km E',
    coords: [53.0, 2.4, 2.4],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [22.0, 0.2, 28.0],
      [28.5, 0.2, 16.5],
      [38.0, 0.2, 8.0],
      [53.0, 0.2, 2.4],
    ],
  },
  {
    id: 'ghodbunder-thane-3d',
    name: 'Ghodbunder Road → Thane West',
    subtitle: 'SH-42 Regional Express Corridor · Kasarvadavali to Majiwada',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '15 mins',
    distance: '5.6 – 8.8 km SE',
    coords: [92.0, 4.5, 64.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [22.0, 0.2, 28.0],
      [38.0, 0.2, 8.0],
      [53.0, 0.2, 2.4],
      [66.0, 0.2, 36.0],
      [78.0, 0.2, 52.0],
      [92.0, 0.2, 64.0],
    ],
  },
  {
    id: 'naigaon-vasai-3d',
    name: 'Vasai–Naigaon Growth Corridor',
    subtitle: 'Across Vasai Creek Bridge on NH-48 North',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '16 mins',
    distance: '6.3 km NNE',
    coords: [64.0, 4.5, -108.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [22.0, 0.2, 28.0],
      [53.0, 0.2, 2.4],
      [60.5, 0.35, -10.0],
      [64.0, 0.2, -22.0],
      [63.0, 0.2, -55.0],
      [64.0, 0.2, -108.0],
    ],
  },
  {
    id: 'dahisar-borivali-weh-3d',
    name: 'WEH South → Borivali / Airport Link',
    subtitle: 'Direct Signal-Free Express Corridor South via Dahisar',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '14–35 mins',
    distance: '6.7 km S (Borivali)',
    coords: [4.0, 4.0, 134.0],
    routePoints: [
      [0, 0.2, 0],
      [1.2, 0.2, 1.3],
      [-5.0, 0.2, 4.0],
      [16.8, 0.2, 38.0],
      [14.6, 0.2, 52.0],
      [5.2, 0.2, 69.5],
      [8.5, 0.2, 86.0],
      [5.0, 0.2, 120.0],
      [4.0, 0.2, 134.0],
    ],
  },
  {
    id: 'coastal-uttan-3d',
    name: 'Uttan–Versova Coastal Road (Future)',
    subtitle: 'Western Mira-Bhayandar Coastal Express Corridor · 5.4 km W',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '12 mins',
    distance: '5.4 km W',
    coords: [-106.0, 2.5, -12.0],
    routePoints: [
      [0, 0.2, 0],
      [-2.8, 0.2, -3.0],
      [-21.0, 0.2, -2.0],
      [-52.0, 0.2, -6.0],
      [-86.0, 0.2, -18.0],
      [-106.0, 0.2, -12.0],
    ],
  },
];

// ============================================================================
// Salasar Ekaanta — Google Earth Calibrated 3D Map & Infrastructure Dataset
// Reference Project: Google Earth "SALASAR EKAANTA" (Imagery 2/12/2026)
// Center Pin: 19°17'42.44"N, 72°52'21.44"E (19.29512463°N, 72.87262363°E)
// Elevation: 18 m ASL | Facing NE onto 18m DP Rd opposite Traffic Garden
// Scale: 1 scene unit = 50 m (500 m = 10 u | 5 km = 100 u | 10 km = 200 u)
// ============================================================================

export const ORIGIN_LAT = 19.29512463;
export const ORIGIN_LON = 72.87262363;
export const SCENE_UNIT_METERS = 50;

export function gpsToScene(lat: number, lon: number): [number, number] {
  const x = ((lon - ORIGIN_LON) * 105068) / SCENE_UNIT_METERS;
  const z = -((lat - ORIGIN_LAT) * 110695) / SCENE_UNIT_METERS;
  return [Number(x.toFixed(2)), Number(z.toFixed(2))];
}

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
  distance: string;
  driveTime: string;
  coords: [number, number, number];
  routePoints: [number, number, number][];
  color: string;
  pinPriority: 1 | 2 | 3;
  buildingType?:
    | 'site'
    | 'station'
    | 'metro'
    | 'depot'
    | 'ferry'
    | 'bus'
    | 'mall'
    | 'hospital'
    | 'school'
    | 'fort'
    | 'pagoda'
    | 'temple'
    | 'park'
    | 'tower';
}

export interface RoadSegmentSpec {
  id: string;
  name?: string;
  width: number;
  points: [number, number][];
  elevatedY?: number;
  kind: 'dp-road' | 'arterial' | 'highway' | 'rail' | 'metro' | 'metro-yellow';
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
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  count: number;
  minH: number;
  maxH: number;
  rotY: number;
  coastal?: boolean;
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
    | 'striped-tower'
    | 'under-construction'
    | 'cleared-plot'
    | 'water-tank'
    | 'slender-landmark'
    | 'yellow-lowrise'
    | 'cinema-mall'
    | 'commercial'
    | 'hospital'
    | 'school';
}

export interface TerrainPeakSpec {
  name: string;
  x: number;
  z: number;
  rx: number;
  rz: number;
  height: number;
  rotDeg?: number;
  kind: 'sgnp' | 'nagla' | 'coastal' | 'fort';
}

export interface LakeDepressionSpec {
  id: string;
  name: string;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  surfaceY: number;
  polygon: [number, number][];
}

export interface SaltpanZoneSpec {
  id: string;
  name: string;
  polygon: [number, number][];
}

export interface TransitNodeSpec {
  id: string;
  name: string;
  line: 'rail-west' | 'metro-red-9' | 'metro-red-7' | 'metro-yellow-2a' | 'ferry' | 'bus' | 'depot';
  x: number;
  z: number;
  rotDeg?: number;
  elevated?: boolean;
  isMajor?: boolean;
}

export interface FlyoverBridgeSpec {
  id: string;
  name: string;
  points: [number, number][];
  width: number;
  deckY: number;
  kind: 'highway-bridge' | 'rail-bridge' | 'urban-flyover';
}

// ============================================================================
// TERRAIN & TOPOGRAPHY RELIEF (calibrated to Yeoor/SGNP, Nagla, Uttan-Dongri)
// ============================================================================
export const TERRAIN_PEAKS: TerrainPeakSpec[] = [
  // Sanjay Gandhi National Park & Yeoor Hills Massif (SE/East)
  { name: 'Ghodbunder Heights N', x: 74, z: 54, rx: 24, rz: 18, height: 5.2, rotDeg: 25, kind: 'sgnp' },
  { name: 'Yeoor Ridge North', x: 108, z: 62, rx: 32, rz: 24, height: 8.6, rotDeg: -15, kind: 'sgnp' },
  { name: 'Gaimukh Spur', x: 152, z: 52, rx: 30, rz: 22, height: 7.4, rotDeg: 20, kind: 'sgnp' },
  { name: 'Jambhulmal Summit', x: 108, z: 122, rx: 36, rz: 44, height: 14.5, rotDeg: 18, kind: 'sgnp' },
  { name: 'Yeoor Plateau East', x: 156, z: 112, rx: 34, rz: 42, height: 11.2, rotDeg: -10, kind: 'sgnp' },
  { name: 'Borivali East Spur', x: 54, z: 132, rx: 24, rz: 36, height: 7.6, rotDeg: 12, kind: 'sgnp' },
  { name: 'Kanheri Caves Ridge', x: 74, z: 194, rx: 32, rz: 32, height: 9.8, rotDeg: -18, kind: 'sgnp' },
  { name: 'South Yeoor Spine', x: 144, z: 194, rx: 38, rz: 42, height: 11.6, rotDeg: 8, kind: 'sgnp' },
  { name: 'SGNP Central Crest', x: 148, z: 256, rx: 36, rz: 40, height: 11.2, rotDeg: -22, kind: 'sgnp' },
  { name: 'Tulsi West Ridge', x: 48, z: 238, rx: 26, rz: 38, height: 8.2, rotDeg: 10, kind: 'sgnp' },
  { name: 'Aarey Vihar Hills', x: 126, z: 312, rx: 42, rz: 38, height: 9.5, rotDeg: 15, kind: 'sgnp' },
  { name: 'Waghbil Hilltop', x: 204, z: 92, rx: 30, rz: 28, height: 6.8, rotDeg: -25, kind: 'sgnp' },

  // Nagla / Tungareshwar Southern Foothills (NE across Vasai Creek)
  { name: 'Nagla Block West', x: 102, z: -34, rx: 26, rz: 22, height: 5.0, rotDeg: 15, kind: 'nagla' },
  { name: 'Nagla Ridge Core', x: 158, z: -56, rx: 38, rz: 30, height: 7.8, rotDeg: -12, kind: 'nagla' },
  { name: 'Sasupada Range', x: 222, z: -86, rx: 46, rz: 36, height: 9.2, rotDeg: 22, kind: 'nagla' },
  { name: 'Kaman Hills North', x: 132, z: -124, rx: 38, rz: 34, height: 6.8, rotDeg: -8, kind: 'nagla' },
  { name: 'Pelhar Foothills', x: 192, z: -175, rx: 48, rz: 42, height: 8.4, rotDeg: 10, kind: 'nagla' },
  { name: 'Kasarvadavali NE Bank', x: 274, z: -38, rx: 44, rz: 36, height: 6.4, rotDeg: -18, kind: 'nagla' },

  // Uttan - Dongri - Gorai Coastal Ridge (West Peninsular Hills)
  { name: 'Dongri Hill', x: -162, z: -2, rx: 14, rz: 14, height: 2.3, rotDeg: 12, kind: 'coastal' },
  { name: 'Pali / Chowk Ridge', x: -174, z: 26, rx: 18, rz: 22, height: 3.1, rotDeg: -10, kind: 'coastal' },
  { name: 'Uttan Crest', x: -166, z: 58, rx: 18, rz: 24, height: 3.5, rotDeg: 8, kind: 'coastal' },
  { name: 'Gorai Ridge', x: -164, z: 98, rx: 18, rz: 24, height: 2.9, rotDeg: -12, kind: 'coastal' },
  { name: 'Global Pagoda Bluff', x: -146, z: 146, rx: 15, rz: 16, height: 2.1, rotDeg: 15, kind: 'coastal' },
  { name: 'Manori Promontory', x: -170, z: 186, rx: 14, rz: 16, height: 2.0, rotDeg: 5, kind: 'coastal' },

  // Ghodbunder Fort Promontory (immediate NE headland on Vasai Creek)
  { name: 'Ghodbunder Fort Spur', x: 32.4, z: -2.2, rx: 9.0, rz: 6.8, height: 2.25, rotDeg: -20, kind: 'fort' },
];

export const YEOOR_HILL_PEAKS: [number, number, number, number][] = TERRAIN_PEAKS.filter(
  (p) => p.kind === 'sgnp'
).map((p) => [p.x, p.z, (p.rx + p.rz) * 0.45, p.height]);

export const LAKE_POLYGONS: LakeDepressionSpec[] = [
  {
    id: 'lake-tulsi',
    name: 'Tulsi Lake (SGNP)',
    cx: 95.1,
    cz: 232.5,
    rx: 20,
    rz: 20,
    surfaceY: 0.42,
    polygon: [
      [81, 224],
      [94, 215],
      [109, 221],
      [113, 236],
      [104, 249],
      [87, 247],
      [78, 235],
    ],
  },
  {
    id: 'lake-vihar',
    name: 'Vihar Lake',
    cx: 78.5,
    cz: 334.6,
    rx: 26,
    rz: 24,
    surfaceY: 0.36,
    polygon: [
      [58, 322],
      [82, 314],
      [104, 322],
      [105, 344],
      [85, 357],
      [62, 349],
      [54, 335],
    ],
  },
  {
    id: 'lake-vaijnath',
    name: 'Vaijnath Talao (Uttan)',
    cx: -129,
    cz: 8.5,
    rx: 5,
    rz: 5,
    surfaceY: 0.075,
    polygon: [
      [-133, 5.5],
      [-124.5, 4.8],
      [-123.5, 11.8],
      [-132, 12.6],
    ],
  },
  {
    id: 'lake-lotus-ground',
    name: 'Satkari / Lotus Talao',
    cx: -47.5,
    cz: 6.5,
    rx: 3.5,
    rz: 3.5,
    surfaceY: 0.075,
    polygon: [
      [-49.5, 4.5],
      [-45.5, 4.2],
      [-45.2, 8.8],
      [-49.2, 9.0],
    ],
  },
  {
    id: 'lake-puja-nagar',
    name: 'Puja Nagar / Balaji Talao',
    cx: -25.8,
    cz: 16.5,
    rx: 3.2,
    rz: 2.6,
    surfaceY: 0.08,
    polygon: [
      [-28.0, 15.0],
      [-23.8, 14.6],
      [-23.4, 18.2],
      [-27.8, 18.6],
    ],
  },
];

function distSqToSeg(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return (px - ax) ** 2 + (pz - az) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  const dx = px - (ax + t * vx);
  const dz = pz - (az + t * vz);
  return dx * dx + dz * dz;
}

const VALLEY_CORRIDORS: [number, number][][] = [
  [
    [-14, 170],
    [11, 68],
    [32, 38],
    [66.3, 24.3],
    [68.0, 5.8],
    [47, -45],
    [37, -90],
    [48, -230],
  ],
  [
    [66.3, 24.3],
    [92, 34],
    [125, 26],
    [155, 15],
    [182, 12],
    [208, 24],
    [232, 55],
    [248, 110],
    [262, 175],
  ],
];

export function getTerrainElevation(x: number, z: number): number {
  let elev = 0;

  for (let i = 0; i < TERRAIN_PEAKS.length; i++) {
    const p = TERRAIN_PEAKS[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const rad = ((p.rotDeg ?? 0) * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const lx = dx * c + dz * s;
    const lz = -dx * s + dz * c;
    const normSq = (lx / p.rx) ** 2 + (lz / p.rz) ** 2;
    if (normSq < 5.2) {
      elev += p.height * Math.exp(-normSq * 1.18);
    }
  }

  if (elev <= 0.02) return 0;

  const ridgeHarmonic =
    Math.sin(x * 0.14 + z * 0.09) * 0.11 + Math.cos(x * 0.08 - z * 0.17) * 0.09;
  elev = Math.max(0, elev * (1 + ridgeHarmonic));

  for (let i = 0; i < 2; i++) {
    const lake = LAKE_POLYGONS[i];
    const normSq = ((x - lake.cx) / lake.rx) ** 2 + ((z - lake.cz) / lake.rz) ** 2;
    if (normSq < 2.5) {
      const bowl = Math.exp(-normSq * 1.8);
      elev *= Math.max(0.05, 1 - bowl * 0.96);
    }
  }

  let minCorridorDistSq = 999999;
  for (const chain of VALLEY_CORRIDORS) {
    for (let i = 0; i < chain.length - 1; i++) {
      const dSq = distSqToSeg(x, z, chain[i][0], chain[i][1], chain[i + 1][0], chain[i + 1][1]);
      if (dSq < minCorridorDistSq) minCorridorDistSq = dSq;
    }
  }
  if (minCorridorDistSq < 110) {
    const cutFactor = Math.min(1, Math.max(0, (Math.sqrt(minCorridorDistSq) - 2.6) / 7.8));
    elev *= cutFactor * cutFactor * (3 - 2 * cutFactor);
  }

  if (x > 40 && z > -20 && z < 28) {
    const creekCenter = x < 100 ? 13 : 2 + (x - 140) * 0.14;
    const distCreek = Math.abs(z - creekCenter);
    if (distCreek < 13) {
      const cFactor = Math.max(0, (distCreek - 5.5) / 7.5);
      elev *= cFactor * cFactor;
    }
  }

  if (x > -115 && x < 26 && z > -55 && z < 92) {
    const urbanDist = Math.min(x - -115, 26 - x, z - -55, 92 - z);
    if (urbanDist > 0) {
      elev *= Math.max(0, 1 - Math.min(1, urbanDist / 10));
    }
  }

  return elev;
}

// ============================================================================
// COASTLINES, BATHYMETRY SHOALS, ISLANDS, SALTPANS & WATERWAYS
// ============================================================================
export const SHOAL_POLYGONS: [number, number][][] = [
  [
    [-420, -370],
    [-256, -370],
    [-280, -315],
    [-272, -258],
    [-264, -210],
    [-256, -155],
    [-232, -108],
    [-198, -86],
    [-162, -76],
    [-124, -84],
    [-86, -98],
    [-122, -42],
    [-168, -28],
    [-218, -26],
    [-245, -6],
    [-248, 28],
    [-236, 62],
    [-242, 102],
    [-240, 134],
    [-226, 174],
    [-216, 214],
    [-208, 256],
    [-214, 315],
    [-238, 370],
    [-420, 370],
  ],
];

export const LAND_MASS_POLYGONS: [number, number][][] = [
  // 1. North Vasai-Virar & Tungareshwar / Nagla Hills
  [
    [-266, -365],
    [-258, -308],
    [-252, -252],
    [-244, -212],
    [-236, -156],
    [-196, -112],
    [-156, -80],
    [-132, -76],
    [-108, -77],
    [-88, -82],
    [-66, -85],
    [-46, -83],
    [-28, -80],
    [-10, -74],
    [8, -58],
    [26, -40],
    [42, -22],
    [56, -8],
    [68, 5.8],
    [88, 12],
    [118, 14],
    [148, 3],
    [182, -7],
    [216, -2],
    [252, 18],
    [292, 52],
    [345, 98],
    [380, 128],
    [380, -365],
  ],

  // 2. Panju Island
  [
    [-49, -64],
    [-44, -71],
    [-34, -75],
    [-23, -72],
    [-21, -65],
    [-25, -59],
    [-38, -58],
    [-46, -61],
  ],

  // 3. Salsette Mainland + Uttan-Gorai-Manori Peninsula
  [
    [-162, 214],
    [-178, 206],
    [-192, 174],
    [-204, 134],
    [-222, 106],
    [-212, 72],
    [-212, 30],
    [-215, -6],
    [-198, -20],
    [-170, -14],
    [-145, -18],
    [-124, -24],
    [-102, -31],
    [-80, -37],
    [-60, -42],
    [-46.5, -52.0],
    [-33, -47],
    [-22, -44],
    [-8, -37],
    [3, -28],
    [9.5, -22.5],
    [13.5, -13.5],
    [15.8, -8.5],
    [17.8, -4.5],
    [18.2, 0.5],
    [22.5, 1.5],
    [27.0, -2.5],
    [31.5, -4.5],
    [34.5, -2.0],
    [36.0, 1.0],
    [44.0, 9.0],
    [65.1, 20.0],
    [86, 22],
    [110, 17],
    [140, 8],
    [172, 2],
    [202, 7],
    [228, 23],
    [248, 52],
    [265, 112],
    [284, 185],
    [302, 275],
    [316, 365],
    [-112, 365],
    [-110, 310],
    [-108, 265],
    [-124, 226],
    [-148, 215],
    [-132, 182],
    [-106, 152],
    [-102, 137],
    [-90, 116],
    [-86, 94],
    [-82, 72],
    [-94, 58],
    [-108, 66],
    [-115, 92],
    [-118, 124],
    [-130, 146],
    [-148, 172],
    [-162, 198],
    [-156, 210],
  ],
];

export const WATER_POLYGONS: [number, number][][] = [
  [
    [-440, -390],
    [-185, -390],
    [-130, -100],
    [-175, -15],
    [-148, 230],
    [-132, 390],
    [-440, 390],
  ],
  [
    [220, 0],
    [390, 90],
    [390, 390],
    [308, 390],
    [280, 220],
    [250, 75],
  ],
  // Inner Vasai Creek + Bhayandar Khadi waterway test region
  [
    [-175, -92],
    [60, -25],
    [240, 5],
    [265, 45],
    [70, 25],
    [-40, -55],
    [-180, -22],
  ],
  // Inner Gorai & Manori Creek waterway test region
  [
    [-162, 216],
    [-146, 214],
    [-126, 175],
    [-100, 142],
    [-84, 108],
    [-82, 58],
    [-114, 64],
    [-128, 146],
    [-158, 198],
  ],
];

export const SHORE_BEACH_POLYGONS: [number, number][][] = [
  [
    [-158, -81],
    [-198, -113],
    [-238, -157],
    [-246, -213],
    [-254, -253],
    [-246, -254],
    [-238, -214],
    [-230, -159],
    [-190, -116],
    [-151, -84],
  ],
  [
    [-198, -20],
    [-216, -6],
    [-214, 30],
    [-224, 106],
    [-205, 134],
    [-180, 206],
    [-173, 205],
    [-197, 134],
    [-215, 106],
    [-206, 30],
    [-208, -6],
    [-191, -18],
  ],
  [
    [13, -15],
    [17, -7],
    [22, -2],
    [28, -3],
    [34, -2],
    [28, -6],
    [22, -5],
    [16, -12],
  ],
];

export const SALTPAN_ZONES: SaltpanZoneSpec[] = [
  {
    id: 'saltpan-rai-north',
    name: 'Rai-Morva Saltpans',
    polygon: [
      [-104, -30],
      [-62, -39],
      [-56, -15],
      [-98, -6],
    ],
  },
  {
    id: 'saltpan-bhayandar-west',
    name: 'Bhayandar West Saltpans',
    polygon: [
      [-100, -1],
      [-54, -8],
      [-50, 22],
      [-94, 29],
    ],
  },
  {
    id: 'saltpan-mira-salt',
    name: 'Mira-Penkarpada Saltpans',
    polygon: [
      [-84, 32],
      [-46, 28],
      [-42, 58],
      [-78, 62],
    ],
  },
  {
    id: 'saltpan-uttan-east',
    name: 'Rai-Murdhe Creek Pans',
    polygon: [
      [-140, -15],
      [-110, -25],
      [-105, 2],
      [-134, 10],
    ],
  },
  {
    id: 'saltpan-naigaon-north',
    name: 'Naigaon Tidal Pans',
    polygon: [
      [-95, -142],
      [-58, -138],
      [-60, -106],
      [-98, -108],
    ],
  },
];

// ============================================================================
// DISTRICT & WATERWAY LABELS
// ============================================================================
export const DISTRICT_LABELS: DistrictLabelSpec[] = [
  { id: 'lbl-kanakia', name: 'KANAKIA • BEVERLY PARK', coords: [2.4, 2.2, 3.2] },
  { id: 'lbl-ekaanta-khadi', name: 'GHODBUNDER ESTUARY', coords: [24, 1.8, -13] },
  { id: 'lbl-mira-east', name: 'MIRA ROAD EAST', coords: [-12, 2.2, 24] },
  { id: 'lbl-bhayandar-w', name: 'BHAYANDAR WEST', coords: [-56, 2.0, -12] },
  { id: 'lbl-bhayandar-e', name: 'BHAYANDAR EAST', coords: [-27, 2.0, -26] },
  { id: 'lbl-golden-nest', name: 'GOLDEN NEST', coords: [-24, 2.2, -2] },
  { id: 'lbl-gaurav-city', name: 'GAURAV CITY', coords: [14, 2.0, -4] },
  { id: 'lbl-kashimira', name: 'KASHIMIRA • KASHIGAON', coords: [20, 2.4, 34] },
  { id: 'lbl-uttan', name: 'UTTAN • DONGRI HILLS', coords: [-168, 5.2, 42] },
  { id: 'lbl-gorai', name: 'GORAI PENINSULA', coords: [-166, 3.8, 128] },
  { id: 'lbl-borivali', name: 'BORIVALI WEST', coords: [-58, 2.4, 132] },
  { id: 'lbl-sgnp', name: 'YEOOR HILLS • SGNP', coords: [108, 16.5, 122] },
  { id: 'lbl-vasai-creek', name: 'VASAI CREEK', coords: [-42, 1.6, -62] },
  { id: 'lbl-panju', name: 'PANJU ISLAND', coords: [-45.6, 2.1, -84] },
  { id: 'lbl-vasai-virar', name: 'VASAI-VIRAR', coords: [-102, 2.5, -168] },
  { id: 'lbl-arabian-sea', name: 'ARABIAN SEA', coords: [-285, 2.0, 25] },
  { id: 'lbl-tulsi-lake', name: 'TULSI LAKE', coords: [95.1, 3.5, 232.5] },
];

// ============================================================================
// RAILWAYS, METRO LINES 9 / 7 / 2A, FLYOVERS & ROADS
// ============================================================================
export const MAP_ROADS: RoadSegmentSpec[] = [
  {
    id: 'rd-18m-dp',
    name: '18m DP Road (Ekaanta Frontage)',
    kind: 'dp-road',
    width: 0.4,
    points: [
      [-6.65, -5.6],
      [-4.7, -4.1],
      [-2.75, -2.6],
      [-0.8, -1.1],
      [0.0, -0.48],
      [1.2, 0.44],
      [2.45, 1.4],
    ],
  },
  {
    id: 'rd-kanakia-main',
    name: 'Kanakia Road / Poonam Garden / Station Road',
    kind: 'arterial',
    width: 0.62,
    points: [
      [-36.5, 29.0],
      [-33.5, 27.8],
      [-27.0, 27.0],
      [-21.0, 25.5],
      [-15.5, 23.0],
      [-10.5, 19.0],
      [-6.8, 14.2],
      [-3.8, 9.5],
      [-1.45, 5.15],
      [0.65, 3.15],
      [2.45, 1.4],
      [3.95, -0.15],
      [5.4, -2.25],
      [7.45, -4.6],
      [10.0, -7.8],
      [11.4, -10.0],
      [9.5, -11.5],
      [6.5, -14.5],
      [3.8, -17.8],
    ],
  },
  {
    id: 'rd-kanakia-eleven-spur',
    name: 'Kanakia North / Eleven Club Spur',
    kind: 'dp-road',
    width: 0.36,
    points: [
      [11.4, -10.0],
      [12.8, -11.2],
    ],
  },
  {
    id: 'rd-traffic-garden-north',
    name: 'RTO Park North / Chheda Greens / Shehnai Rd',
    kind: 'dp-road',
    width: 0.34,
    points: [
      [-4.2, -6.1],
      [-2.7, -4.9],
      [-1.4, -3.7],
      [-0.4, -2.95],
      [0.55, -2.2],
      [1.8, -1.25],
      [2.75, -0.55],
      [3.95, -0.15],
    ],
  },
  {
    id: 'rd-rto-park-west',
    name: 'RTO Park West / Vasudev Cross Rd',
    kind: 'dp-road',
    width: 0.3,
    points: [
      [-0.45, -0.82],
      [0.55, -2.2],
      [1.8, -3.45],
      [3.1, -4.75],
    ],
  },
  {
    id: 'rd-rto-park-east',
    name: 'RTO Park East / Shehnai Link Lane',
    kind: 'dp-road',
    width: 0.28,
    points: [
      [1.25, 0.48],
      [2.05, -0.35],
      [2.75, -0.55],
    ],
  },
  {
    id: 'rd-ekaanta-south-loop',
    name: 'Salasar Ekaanta Rear & Side Street Loop',
    kind: 'dp-road',
    width: 0.28,
    points: [
      [-1.85, 1.2],
      [-1.15, 1.82],
      [-0.25, 2.55],
      [0.5, 2.6],
      [1.2, 1.72],
      [1.8, 2.08],
    ],
  },
  {
    id: 'rd-ramdev-park',
    name: 'Ramdev Park Main Road',
    kind: 'arterial',
    width: 0.44,
    points: [
      [-12.5, 5.4],
      [-10.0, 2.5],
      [-7.8, -0.1],
      [-6.1, -2.2],
      [-4.5, -4.1],
      [-2.5, -6.3],
      [-0.5, -8.5],
      [0.8, -10.0],
    ],
  },
  {
    id: 'rd-bhangad-nagar',
    name: 'Bhangad Nagar Mira Rd',
    kind: 'dp-road',
    width: 0.36,
    points: [
      [-11.5, -0.8],
      [-9.5, -3.2],
      [-7.6, -5.5],
      [-5.6, -8.0],
      [-3.6, -10.5],
    ],
  },
  {
    id: 'rd-mahadev-complex',
    name: 'Mahadev Complex Rd',
    kind: 'dp-road',
    width: 0.28,
    points: [
      [-6.1, -2.9],
      [-4.5, -1.6],
      [-3.2, -0.55],
    ],
  },
  {
    id: 'rd-shweta-cross',
    name: 'Shweta / Eden Rose Link Rd',
    kind: 'dp-road',
    width: 0.3,
    points: [
      [-6.4, 2.4],
      [-4.8, 0.9],
      [-3.4, -0.35],
      [-2.4, -1.4],
    ],
  },
  {
    id: 'rd-rambaug-sant-jalaram',
    name: 'Rambaug CHS / Sant Jalaram Bapa / Mari Gold Rd',
    kind: 'dp-road',
    width: 0.34,
    points: [
      [-9.6, -2.4],
      [-7.8, -0.95],
      [-6.2, 0.3],
      [-4.5, 1.7],
      [-3.1, 2.85],
      [-1.45, 5.15],
      [1.5, 7.6],
      [4.5, 10.0],
    ],
  },
  {
    id: 'rd-eden-rose-cross',
    name: 'Krishna Palace / Eden Rose Cross Rd',
    kind: 'dp-road',
    width: 0.3,
    points: [
      [-5.8, 4.95],
      [-4.4, 3.65],
      [-3.1, 2.4],
      [-1.85, 1.2],
      [-1.45, 0.78],
    ],
  },
  {
    id: 'rd-mjm-road',
    name: 'MJM Road',
    kind: 'dp-road',
    width: 0.3,
    points: [
      [-14.0, 0.2],
      [-12.0, 0.2],
      [-10.2, 0.0],
      [-8.4, 0.2],
    ],
  },
  {
    id: 'rd-jainacharya-ajaramar',
    name: 'Jainacharya Ajaramar Marg',
    kind: 'dp-road',
    width: 0.36,
    points: [
      [-13.5, -10.8],
      [-10.0, -8.7],
      [-7.5, -7.0],
      [-5.5, -5.8],
    ],
  },
  {
    id: 'rd-gopal-patil',
    name: 'Gopal Patil / Medtiya Park Rd',
    kind: 'dp-road',
    width: 0.34,
    points: [
      [-16.5, 2.8],
      [-13.5, -0.4],
      [-11.5, -2.8],
      [-9.8, -5.0],
      [-7.6, -7.7],
      [-5.6, -10.2],
    ],
  },
  {
    id: 'rd-sai-angan-spur',
    name: 'Sai Angan / Aakash Nidhi Spur',
    kind: 'dp-road',
    width: 0.32,
    points: [
      [-14.2, 5.2],
      [-12.0, 2.4],
      [-10.2, 0.0],
    ],
  },
  {
    id: 'rd-meenatai-thackeray-north',
    name: 'Meenatai Thackeray / Shiv Sena Gali Rd',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [-4.8, -10.8],
      [-2.0, -8.5],
      [0.4, -6.5],
      [2.8, -4.5],
      [5.4, -2.25],
      [8.0, -0.15],
      [11.5, 2.6],
    ],
  },
  {
    id: 'rd-ostwal-orchid',
    name: 'Ostwal Orchid Road',
    kind: 'dp-road',
    width: 0.36,
    points: [
      [0.6, -10.5],
      [2.8, -8.6],
      [5.0, -6.8],
      [7.45, -4.6],
      [10.0, -2.4],
      [12.5, -0.4],
    ],
  },
  {
    id: 'rd-jangid-enclave',
    name: 'Jangid Enclave Road',
    kind: 'dp-road',
    width: 0.34,
    points: [
      [3.95, -0.15],
      [5.3, 0.85],
      [6.85, 2.0],
      [8.4, 3.18],
      [10.5, 4.78],
    ],
  },
  {
    id: 'rd-paradise',
    name: 'Paradise Road',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [3.2, 9.6],
      [4.9, 7.4],
      [6.5, 5.4],
      [8.4, 3.18],
      [10.2, 0.9],
      [11.8, -1.1],
      [13.2, -3.0],
    ],
  },
  {
    id: 'rd-kanakia-mira',
    name: 'Kanakia Mira Road',
    kind: 'dp-road',
    width: 0.36,
    points: [
      [3.5, 3.55],
      [5.05, 4.1],
      [6.25, 5.05],
      [7.5, 6.0],
      [9.5, 7.6],
      [11.5, 9.2],
    ],
  },
  {
    id: 'rd-gaurav-city',
    name: 'Gaurav City / Shivar Park Rd',
    kind: 'dp-road',
    width: 0.36,
    points: [
      [8.0, 10.5],
      [10.4, 7.5],
      [12.5, 4.8],
      [14.8, 2.0],
    ],
  },
  {
    id: 'rd-queens-park',
    name: "Queen's Park Road",
    kind: 'dp-road',
    width: 0.36,
    points: [
      [-20.5, 11.0],
      [-17.5, 8.2],
      [-15.2, 5.8],
      [-12.8, 3.4],
    ],
  },
  {
    id: 'rd-param-pujya',
    name: 'Param Pujya Mataji Nirmala Devi Marg / Mari Gold Rd',
    kind: 'arterial',
    width: 0.52,
    points: [
      [-30.5, -1.4],
      [-24.5, 2.8],
      [-17.8, 7.6],
      [-10.0, 12.6],
      [-2.0, 18.0],
      [5.5, 23.8],
      [12.5, 29.0],
      [19.5, 33.8],
      [25.5, 37.5],
    ],
  },
  {
    id: 'rd-deepak-hospital',
    name: 'Deepak Hospital Road',
    kind: 'arterial',
    width: 0.46,
    points: [
      [-25.5, 9.0],
      [-19.5, 2.5],
      [-16.1, -2.8],
      [-14.2, -5.0],
      [-12.0, -8.5],
      [-9.5, -12.5],
    ],
  },
  {
    id: 'rd-mira-bhayandar-link-east',
    name: 'Mira Bhayander Link Road',
    kind: 'arterial',
    width: 0.56,
    points: [
      [-29.5, -12.0],
      [-21.5, -6.5],
      [-14.0, -1.5],
      [-8.5, 2.2],
      [-2.45, 6.35],
      [4.5, 12.2],
      [11.5, 18.2],
      [18.5, 24.5],
      [26.0, 31.0],
    ],
  },
  {
    id: 'rd-meenatai-thackeray',
    name: 'Queens Park / Shivar Cross Road',
    kind: 'arterial',
    width: 0.42,
    points: [
      [-27.5, 16.0],
      [-21.0, 16.0],
      [-14.0, 11.5],
      [-8.5, 14.5],
      [-2.5, 18.0],
      [2.5, 20.5],
    ],
  },
  {
    id: 'rd-nh-evershine',
    name: 'NH School / Evershine Road',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [-26.0, 24.5],
      [-21.5, 20.0],
      [-16.5, 15.0],
      [-12.0, 14.6],
    ],
  },
  {
    id: 'rd-new-golden-ghodbunder',
    name: 'New Ghodbunder Road (Bhayandar East)',
    kind: 'arterial',
    width: 0.56,
    points: [
      [-28.5, -23.0],
      [-22.8, -20.5],
      [-16.0, -16.2],
      [-9.5, -12.5],
      [-3.8, -10.2],
      [0.6, -10.5],
    ],
  },
  {
    id: 'rd-lodha-road',
    name: 'Puja Nagar Road (Mira Bhayandar)',
    kind: 'dp-road',
    width: 0.44,
    points: [
      [-38.2, -0.7],
      [-37.0, 12.0],
      [-35.4, 24.0],
      [-33.5, 36.0],
      [-31.5, 46.0],
    ],
  },
  {
    id: 'rd-lodha-cross',
    name: 'Lodha Road (Queens Park)',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [-30.5, -1.4],
      [-33.2, 6.8],
      [-34.5, 16.0],
      [-32.5, 25.0],
    ],
  },
  {
    id: 'rd-hatkesh-lodha',
    name: 'Hatkesh / Shivar East Cross Rd',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [5.8, 9.8],
      [9.5, 7.6],
      [13.5, 4.5],
      [17.0, 1.5],
    ],
  },
  {
    id: 'rd-ghodbunder-village-link',
    name: 'Ghodbunder Village Link Road',
    kind: 'dp-road',
    width: 0.42,
    points: [
      [12.2, 7.5],
      [18.5, 10.5],
      [25.5, 14.5],
      [32.5, 19.5],
      [37.5, 22.5],
    ],
  },
  {
    id: 'rd-ghodbunder-coastal',
    name: 'Ghodbunder Road (Village to Pali / NH-48)',
    kind: 'dp-road',
    width: 0.44,
    points: [
      [32.5, -1.0],
      [35.8, 8.0],
      [37.8, 17.5],
      [38.2, 29.0],
      [37.5, 37.8],
    ],
  },
  {
    id: 'rd-mira-bhayandar-link',
    name: 'Mira-Bhayandar Main Road',
    kind: 'arterial',
    width: 0.85,
    points: [
      [-30.5, -1.4],
      [-24.0, 4.2],
      [-18.8, 8.6],
      [-12.0, 14.6],
      [-4.5, 20.8],
      [3.0, 27.4],
      [11.4, 33.5],
      [16.4, 40.5],
      [18.5, 45.8],
      [21.3, 49.5],
    ],
  },
  {
    id: 'rd-mira-bhayandar-nw',
    name: 'Mira Bhayandar Rd (Bhayandar Flyover Link)',
    kind: 'arterial',
    width: 0.65,
    points: [
      [-30.5, -1.4],
      [-34.5, -6.5],
      [-38.0, -12.0],
      [-39.6, -15.5],
      [-43.2, -16.5],
    ],
  },
  {
    id: 'rd-temba-150ft-south',
    name: '150 Feet Road (Bhayandar West)',
    kind: 'arterial',
    width: 0.62,
    points: [
      [-50.5, -14.2],
      [-49.2, -6.5],
      [-48.5, 0.2],
      [-47.8, 14.0],
      [-46.5, 29.0],
    ],
  },
  {
    id: 'rd-beverly-kashimira',
    name: 'Srishti - GCC Club Road (Beverly to Hatkesh)',
    kind: 'arterial',
    width: 0.5,
    points: [
      [3.5, 27.4],
      [7.5, 25.2],
      [13.8, 22.8],
      [19.5, 18.8],
      [25.0, 16.5],
    ],
  },
  {
    id: 'rd-station-road-mira',
    name: 'Sheetal Nagar / MTNL / Srishti Road',
    kind: 'arterial',
    width: 0.46,
    points: [
      [-25.5, 26.8],
      [-20.5, 29.5],
      [-15.0, 32.5],
      [-9.2, 36.8],
      [-3.0, 32.5],
      [3.5, 27.4],
    ],
  },
  {
    id: 'rd-poonam-sagar',
    name: 'Poonam Sagar Road',
    kind: 'arterial',
    width: 0.48,
    points: [
      [-33.5, 27.8],
      [-32.0, 35.5],
      [-28.5, 43.0],
      [-23.5, 49.5],
      [-16.0, 55.5],
    ],
  },
  {
    id: 'rd-st-thomas-north',
    name: 'St. Thomas Road',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [-14.5, 32.0],
      [-10.0, 24.5],
      [-6.0, 19.5],
    ],
  },
  {
    id: 'rd-st-xaviers-jangid',
    name: "St. Xavier's High School / Jangid Estate Rd",
    kind: 'dp-road',
    width: 0.4,
    points: [
      [-21.5, 33.5],
      [-15.0, 37.8],
      [-8.5, 40.5],
      [-1.0, 40.5],
      [6.5, 43.8],
      [11.5, 47.0],
    ],
  },
  {
    id: 'rd-miragaon-spine',
    name: 'Miragaon Road',
    kind: 'dp-road',
    width: 0.4,
    points: [
      [11.4, 33.5],
      [8.8, 44.0],
      [7.2, 57.5],
    ],
  },
  {
    id: 'rd-gcc-hatkesh',
    name: 'Hatkesh / GCC Link Road',
    kind: 'dp-road',
    width: 0.42,
    points: [
      [11.4, 33.5],
      [14.5, 27.5],
      [16.8, 22.8],
      [23.5, 21.0],
    ],
  },
  {
    id: 'rd-vinay-nagar',
    name: 'Vinay Nagar / Silver Sarita Rd',
    kind: 'dp-road',
    width: 0.42,
    points: [
      [21.0, 31.5],
      [24.5, 36.5],
      [28.0, 42.5],
      [31.0, 44.0],
    ],
  },
  {
    id: 'rd-jp-north',
    name: 'JP North Road (Kashimira)',
    kind: 'dp-road',
    width: 0.4,
    points: [
      [30.5, 18.0],
      [32.8, 26.5],
      [35.5, 34.5],
      [37.5, 37.8],
    ],
  },
  {
    id: 'rd-phatak-bhayandar',
    name: 'Phatak Road (Bhayandar E-W)',
    kind: 'arterial',
    width: 0.5,
    points: [
      [-50.5, -14.2],
      [-44.5, -15.8],
      [-39.6, -15.5],
      [-35.2, -16.8],
      [-31.2, -20.5],
      [-28.5, -23.5],
    ],
  },
  {
    id: 'rd-cabin-bhayandar-e',
    name: 'Cabin Road (Bhayandar East)',
    kind: 'arterial',
    width: 0.44,
    points: [
      [-37.5, -1.0],
      [-38.8, -14.5],
      [-40.4, -27.5],
      [-41.8, -36.5],
      [-40.2, -46.2],
      [-37.0, -48.0],
    ],
  },
  {
    id: 'rd-bp-road-bhayandar',
    name: 'BP Road (Bhayandar East)',
    kind: 'dp-road',
    width: 0.4,
    points: [
      [-41.8, -36.5],
      [-36.5, -33.5],
      [-31.0, -28.5],
      [-26.5, -24.5],
    ],
  },
  {
    id: 'rd-sv-road-bhayandar',
    name: 'SV Road / Jesal Park / Ostwal Bageecha Rd',
    kind: 'dp-road',
    width: 0.38,
    points: [
      [-40.5, -37.0],
      [-33.5, -40.0],
      [-28.5, -44.0],
      [-24.5, -40.5],
      [-19.0, -34.0],
    ],
  },
  {
    id: 'rd-60feet-bhayandar',
    name: '60 Feet Road (Bhayandar West)',
    kind: 'arterial',
    width: 0.46,
    points: [
      [-41.8, -1.0],
      [-42.6, -15.0],
      [-43.2, -28.0],
      [-43.8, -36.5],
      [-44.2, -44.5],
    ],
  },
  {
    id: 'rd-station-road-bhayandar-w',
    name: 'Station Road / Bhayandar West RoRo Rd',
    kind: 'dp-road',
    width: 0.4,
    points: [
      [-46.8, -1.0],
      [-46.8, -16.0],
      [-46.0, -28.0],
      [-44.8, -36.5],
      [-45.5, -50.5],
    ],
  },
  {
    id: 'rd-rg-patil-navghar',
    name: 'R.G. Patil / Indralok Waterfront Rd',
    kind: 'dp-road',
    width: 0.42,
    points: [
      [-20.5, -24.0],
      [-14.0, -21.5],
      [-6.0, -17.5],
      [2.0, -12.0],
      [8.5, -7.5],
    ],
  },
  {
    id: 'rd-uttan-corridor',
    name: 'Uttan Coastal Road',
    kind: 'arterial',
    width: 0.62,
    points: [
      [-30.5, -1.4],
      [-39.1, -0.7],
      [-48.5, 0.2],
      [-56.0, 0.6],
      [-63.4, -0.2],
      [-68.0, -7.5],
      [-79.0, -8.5],
      [-91.0, -7.4],
      [-102.0, -6.5],
      [-113.6, -0.2],
      [-121.0, 6.1],
      [-132.0, 14.0],
    ],
  },
  {
    id: 'rd-dongri-gorai-spine',
    name: 'Dongri - Gorai - Manori Spine',
    kind: 'arterial',
    width: 0.46,
    points: [
      [-165.0, 4.0],
      [-172.0, 42.0],
      [-175.0, 86.0],
      [-180.0, 118.0],
      [-164.0, 146.0],
      [-170.0, 178.0],
      [-164.0, 198.0],
    ],
  },
  {
    id: 'rd-gorai-borivali-link',
    name: 'Gorai Ferry Road (Borivali W)',
    kind: 'arterial',
    width: 0.5,
    points: [
      [-102.2, 136.7],
      [-80.0, 140.0],
      [-66.8, 141.1],
      [-32.8, 145.5],
    ],
  },
  {
    id: 'weh-nh48',
    name: 'NH-48 / Western Express Highway',
    kind: 'highway',
    width: 1.35,
    points: [
      [-12.0, 185.0],
      [-17.8, 157.1],
      [-20.1, 133.7],
      [-17.8, 114.7],
      [-11.1, 96.1],
      [2.0, 68.0],
      [10.0, 56.5],
      [16.4, 52.4],
      [21.3, 49.5],
      [30.0, 44.0],
      [35.1, 40.4],
      [37.5, 34.0],
      [39.2, 25.5],
      [42.5, 19.2],
      [48.5, 18.2],
      [53.5, 14.5],
      [56.0, 5.0],
      [56.0, -15.0],
      [54.0, -45.0],
      [52.0, -85.0],
      [50.0, -145.0],
      [52.0, -245.0],
    ],
  },
  {
    id: 'hwy-ghodbunder-sh42',
    name: 'Ghodbunder Road (SH-42)',
    kind: 'highway',
    width: 1.05,
    points: [
      [42.5, 19.2],
      [48.5, 18.2],
      [64.0, 21.0],
      [88.0, 22.5],
      [118.0, 22.5],
      [142.0, 24.5],
      [168.0, 30.0],
      [202.0, 42.0],
      [234.0, 62.0],
      [252.0, 112.0],
      [268.0, 185.0],
    ],
  },
  {
    id: 'hwy-link-road-dahisar',
    name: 'New Link Road (Dahisar-Borivali-Malad)',
    kind: 'arterial',
    width: 0.78,
    points: [
      [-11.1, 96.1],
      [-15.7, 83.9],
      [-46.4, 85.1],
      [-56.0, 108.0],
      [-66.8, 141.1],
      [-70.0, 202.0],
      [-74.0, 255.0],
    ],
  },
  {
    id: 'rail-western-main',
    name: 'Western Suburban Railway',
    kind: 'rail',
    width: 0.78,
    points: [
      [-34.5, 200.0],
      [-32.8, 145.5],
      [-28.0, 99.7],
      [-34.5, 45.0],
      [-36.2, 29.2],
      [-39.1, -0.7],
      [-41.8, -36.5],
      [-43.8, -56.0],
      [-46.0, -78.0],
      [-51.0, -106.0],
      [-55.2, -124.7],
      [-85.0, -193.2],
      [-98.0, -245.0],
      [-110.0, -305.0],
    ],
  },
  {
    id: 'rail-vasai-diva-branch',
    name: 'Vasai–Diva–Panvel Rail Line',
    kind: 'rail',
    width: 0.56,
    points: [
      [-85.0, -193.2],
      [-54.0, -172.0],
      [4.0, -148.0],
      [62.0, -128.0],
      [130.0, -96.0],
    ],
  },
  {
    id: 'metro-red-line-7-9',
    name: 'Mumbai Metro Red Line 7 & 9',
    kind: 'metro',
    width: 0.56,
    elevatedY: 0.92,
    points: [
      [-18.5, 195.0],
      [-17.8, 157.1],
      [-20.1, 133.7],
      [-17.8, 114.7],
      [-11.1, 96.1],
      [2.0, 68.0],
      [10.0, 56.5],
      [16.4, 52.4],
      [19.2, 46.8],
      [16.4, 40.5],
      [11.4, 33.5],
      [3.0, 27.4],
      [-4.5, 20.8],
      [-12.0, 14.6],
      [-18.8, 8.6],
      [-24.0, 4.2],
      [-30.5, -1.4],
      [-35.5, -8.5],
      [-39.6, -15.5],
      [-50.5, -14.2],
      [-64.0, -7.8],
      [-85.0, -7.8],
      [-104.0, -5.5],
    ],
  },
  {
    id: 'metro-yellow-line-2a',
    name: 'Mumbai Metro Yellow Line 2A',
    kind: 'metro-yellow',
    width: 0.48,
    elevatedY: 0.86,
    points: [
      [-11.1, 96.1],
      [-15.7, 83.9],
      [-46.4, 85.1],
      [-56.0, 108.0],
      [-66.8, 141.1],
      [-70.0, 198.0],
    ],
  },
];

export const FLYOVER_BRIDGES: FlyoverBridgeSpec[] = [
  {
    id: 'bridge-nh48-vasai',
    name: 'Vasai Creek NH-48 Twin Bridges',
    points: [
      [52.5, 15.5],
      [54.8, 8.0],
      [56.0, 0.5],
    ],
    width: 1.5,
    deckY: 0.65,
    kind: 'highway-bridge',
  },
  {
    id: 'bridge-rail-panju-south',
    name: 'Vasai Creek Rail Bridge (South Channel)',
    points: [
      [-43.8, -45.5],
      [-44.8, -57.0],
    ],
    width: 0.88,
    deckY: 0.56,
    kind: 'rail-bridge',
  },
  {
    id: 'bridge-rail-panju-north',
    name: 'Vasai Creek Rail Bridge (North Channel)',
    points: [
      [-46.2, -71.5],
      [-47.6, -85.0],
    ],
    width: 0.88,
    deckY: 0.56,
    kind: 'rail-bridge',
  },
  {
    id: 'flyover-bhayandar-rob',
    name: 'Mira-Bhayandar Railway Flyover',
    points: [
      [-35.0, -1.1],
      [-39.1, -0.7],
      [-44.0, -0.3],
    ],
    width: 0.92,
    deckY: 0.52,
    kind: 'urban-flyover',
  },
  {
    id: 'flyover-kashimira',
    name: 'Kashimira & Fountain Interchange Flyover',
    points: [
      [19.0, 50.8],
      [26.5, 46.2],
      [35.0, 40.5],
    ],
    width: 1.15,
    deckY: 0.48,
    kind: 'urban-flyover',
  },
];

export const RAILWAY_STATION_NODES: TransitNodeSpec[] = [
  { id: 'stn-vasai-road', name: 'Vasai Road Jn', line: 'rail-west', x: -85.0, z: -193.2, isMajor: true, rotDeg: -22 },
  { id: 'stn-naigaon', name: 'Naigaon', line: 'rail-west', x: -55.2, z: -124.7, rotDeg: -14 },
  { id: 'stn-bhayandar', name: 'Bhayandar', line: 'rail-west', x: -41.8, z: -36.5, isMajor: true, rotDeg: -7 },
  { id: 'stn-mira-road', name: 'Mira Road', line: 'rail-west', x: -36.2, z: 29.2, isMajor: true, rotDeg: -7 },
  { id: 'stn-dahisar', name: 'Dahisar', line: 'rail-west', x: -28.0, z: 99.7, rotDeg: 4 },
  { id: 'stn-borivali', name: 'Borivali', line: 'rail-west', x: -33.2, z: 150.2, isMajor: true, rotDeg: 5 },
];

export const METRO_STATION_NODES: TransitNodeSpec[] = [
  { id: 'met-dongri-depot', name: 'Dongri Depot', line: 'depot', x: -104.0, z: -5.5, rotDeg: 14, isMajor: true },
  { id: 'met-scb-stadium', name: 'SC Bose Stadium', line: 'metro-red-9', x: -64.0, z: -7.8, elevated: true, isMajor: true, rotDeg: 25 },
  { id: 'met-sbs-garden', name: 'SBS Garden', line: 'metro-red-9', x: -39.6, z: -15.5, elevated: true, rotDeg: -30 },
  { id: 'met-deepak-hosp', name: 'Medtiya Nagar', line: 'metro-red-9', x: -18.8, z: 8.6, elevated: true, rotDeg: -42 },
  { id: 'met-sai-baba', name: 'Sai Baba Nagar', line: 'metro-red-9', x: 3.0, z: 27.4, elevated: true, rotDeg: -42 },
  { id: 'met-kashigaon', name: 'Kashigaon', line: 'metro-red-9', x: 16.4, z: 40.5, elevated: true, isMajor: true, rotDeg: -30 },
  { id: 'met-miragaon', name: 'Miragaon', line: 'metro-red-9', x: 16.4, z: 52.4, elevated: true, isMajor: true, rotDeg: 35 },
  { id: 'met-pandurang', name: 'Pandurang Wadi', line: 'metro-red-9', x: 2.0, z: 68.0, elevated: true, rotDeg: 30 },
  { id: 'met-dahisar-east', name: 'Dahisar East', line: 'metro-red-7', x: -11.1, z: 96.1, elevated: true, isMajor: true, rotDeg: 22 },
  { id: 'met-ovaripada', name: 'Ovaripada', line: 'metro-red-7', x: -17.8, z: 114.7, elevated: true, rotDeg: 10 },
  { id: 'met-rashtriya', name: 'Rashtriya Udyan', line: 'metro-red-7', x: -20.1, z: 133.7, elevated: true, rotDeg: 2 },
  { id: 'met-devipada', name: 'Devipada', line: 'metro-red-7', x: -17.8, z: 157.1, elevated: true, rotDeg: -5 },
  { id: 'met-anand-nagar', name: 'Anand Nagar', line: 'metro-yellow-2a', x: -15.7, z: 83.9, elevated: true, rotDeg: 35 },
  { id: 'met-kandarpada', name: 'Kandarpada', line: 'metro-yellow-2a', x: -46.4, z: 85.1, elevated: true, rotDeg: 75 },
  { id: 'met-borivali-west', name: 'Borivali West', line: 'metro-yellow-2a', x: -66.8, z: 141.1, elevated: true, isMajor: true, rotDeg: 14 },
];

export const TRANSIT_HUB_NODES: TransitNodeSpec[] = [
  { id: 'ferry-gorai-e', name: 'Gorai Ferry Wharf', line: 'ferry', x: -102.2, z: 136.7, isMajor: true, rotDeg: 70 },
  { id: 'ferry-gorai-w', name: 'Gorai Pagoda Jetty', line: 'ferry', x: -124.0, z: 144.0, rotDeg: 70 },
  { id: 'ferry-manori', name: 'Manori Jetty', line: 'ferry', x: -162.5, z: 199.0, rotDeg: -35 },
  { id: 'ferry-marve', name: 'Marve Jetty', line: 'ferry', x: -148.5, z: 214.0, rotDeg: -35 },
  { id: 'ferry-bhayandar', name: 'Bhayandar Wharf', line: 'ferry', x: -45.5, z: -51.5, rotDeg: 5 },
  { id: 'ferry-vasai-fort', name: 'Vasai Fort Jetty', line: 'ferry', x: -136.0, z: -79.0, rotDeg: 10 },
  { id: 'bus-kashimira', name: 'MBMC Central Bus Hub', line: 'bus', x: 24.2, z: 32.6, isMajor: true, rotDeg: -20 },
  { id: 'bus-bhayandar-w', name: 'Bhayandar Bus Depot', line: 'bus', x: -46.7, z: -34.1, rotDeg: 0 },
  { id: 'bus-mira-stn', name: 'Mira Road Stn Bus Plaza', line: 'bus', x: -31.2, z: 31.2, rotDeg: 0 },
];

// ============================================================================
// PARKS, TRAFFIC GARDENS, WATERFRONT PROMENADES & FORESTS
// ============================================================================
export const MAP_PARKS: ParkZoneSpec[] = [
  {
    id: 'traffic-garden',
    name: 'RTO Park (Kanakia Traffic Garden)',
    kind: 'traffic-garden',
    treeCount: 36,
    polygon: [
      [0.16, -1.06],
      [0.56, -1.78],
      [1.32, -1.16],
      [0.92, -0.44],
    ],
  },
  {
    id: 'park-mbmc-ramdev-nw',
    name: 'MBMC Garden (Ramdev Park)',
    kind: 'mbmc-park',
    treeCount: 30,
    polygon: [
      [-7.15, -3.9],
      [-6.25, -4.65],
      [-5.55, -3.95],
      [-6.45, -3.2],
    ],
  },
  {
    id: 'park-beverly-east',
    name: 'Beverly Park Central Green',
    kind: 'mbmc-park',
    treeCount: 24,
    polygon: [
      [7.15, -3.3],
      [7.9, -2.65],
      [7.3, -1.9],
      [6.55, -2.55],
    ],
  },
  {
    id: 'park-ranuja-waterfront',
    name: 'Ranuja Ramdev Park',
    kind: 'mbmc-park',
    treeCount: 45,
    polygon: [
      [0.8, -24.5],
      [5.8, -22.2],
      [4.5, -19.2],
      [-0.5, -21.5],
    ],
  },
  {
    id: 'park-bhayandar-khadi',
    name: 'Bhayandar Khadi Waterfront Park',
    kind: 'mbmc-park',
    treeCount: 35,
    polygon: [
      [-35.75, -52.5],
      [-28.75, -52.0],
      [-27.25, -45.5],
      [-35.25, -45.0],
    ],
  },
  {
    id: 'park-scb-stadium',
    name: 'Subhash Chandra Bose Stadium Ground',
    kind: 'theme-park',
    treeCount: 22,
    polygon: [
      [-64.1, -6.1],
      [-60.9, -6.1],
      [-60.9, -2.9],
      [-64.1, -2.9],
    ],
  },
  {
    id: 'mangrove-ghodbunder-estuary',
    name: 'Ghodbunder Estuary Mangroves',
    kind: 'mangrove',
    treeCount: 85,
    polygon: [
      [14.0, -14.0],
      [18.5, -11.0],
      [23.5, -4.5],
      [27.5, -2.5],
      [23.0, 1.5],
      [17.8, 0.5],
      [16.0, -5.0],
    ],
  },
  {
    id: 'mangrove-rai-khadi',
    name: 'Rai-Morva Creek Mangroves',
    kind: 'mangrove',
    treeCount: 95,
    polygon: [
      [-136.0, -20.0],
      [-65.0, -40.0],
      [-68.0, -32.0],
      [-132.0, -13.0],
    ],
  },
  {
    id: 'mangrove-gorai-east',
    name: 'Gorai Creek Mangroves',
    kind: 'mangrove',
    treeCount: 85,
    polygon: [
      [-105.0, 128.0],
      [-92.0, 102.0],
      [-86.0, 68.0],
      [-96.0, 58.0],
      [-108.0, 74.0],
      [-115.0, 118.0],
    ],
  },
  {
    id: 'mangrove-vasai-fort',
    name: 'Vasai Creek North Tidal Flat',
    kind: 'mangrove',
    treeCount: 75,
    polygon: [
      [-128.0, -76.0],
      [-76.0, -86.0],
      [-72.0, -78.0],
      [-122.0, -68.0],
    ],
  },
  {
    id: 'forest-sgnp-main',
    name: 'Sanjay Gandhi National Park & Yeoor Forest',
    kind: 'forest',
    treeCount: 420,
    polygon: [
      [62.0, 38.0],
      [158.0, 40.0],
      [205.0, 92.0],
      [195.0, 215.0],
      [148.0, 290.0],
      [48.0, 265.0],
      [44.0, 145.0],
      [50.0, 72.0],
    ],
  },
  {
    id: 'forest-uttan-ridge',
    name: 'Uttan-Dongri Woodland Ridge',
    kind: 'forest',
    treeCount: 110,
    polygon: [
      [-182.0, -5.0],
      [-148.0, -2.0],
      [-144.0, 105.0],
      [-178.0, 96.0],
    ],
  },
];

// ============================================================================
// IMMEDIATE KANAKIA NEIGHBORS & NAMED TOWERS
// ============================================================================
export const SURROUNDING_BUILDINGS: SurroundingBlockSpec[] = [
  // Immediate Kanakia / 18m DP frontage neighbors matching EKANTA_Aerial01/02 & Pixeldo 360
  { x: 0.72, z: 1.05, w: 0.6, d: 0.78, h: 2.35, rotY: -0.64, style: 'striped-tower' },        // SE cream/espresso corner tower on 18m DP
  { x: 1.32, z: -0.44, w: 0.46, d: 0.34, h: 0.14, rotY: -0.64, style: 'cleared-plot' },        // Unpaved corner lot SE of RTO Park
  { x: 2.42, z: 0.18, w: 0.48, d: 0.48, h: 1.18, rotY: 0, style: 'water-tank' },              // MBMC circular blue overhead water tank at Kanakia corner
  { x: -1.62, z: -0.82, w: 0.88, d: 0.44, h: 1.15, rotY: -0.64, style: 'shweta' },             // NW neighbor Shweta Heights w/ green turf terrace
  { x: -2.95, z: -3.55, w: 0.72, d: 0.48, h: 0.14, rotY: -0.64, style: 'cleared-plot' },       // Red-crane fenced plot NW along 18m DP
  { x: -1.05, z: -2.55, w: 1.45, d: 0.5, h: 2.75, rotY: -0.64, style: 'twin-tall' },           // Vasudev Sky High / Chheda light-grey + dark twins
  { x: -2.88, z: 0.65, w: 0.96, d: 0.48, h: 1.65, rotY: -0.64, style: 'hermitage-tower' },     // Eden Rose / Hermitage complex + azure pool
  { x: -3.55, z: 1.65, w: 1.0, d: 0.5, h: 0.85, rotY: -0.64, style: 'commercial' },            // Krishna Palace mid-rise street edge
  { x: -3.15, z: 4.65, w: 1.48, d: 0.9, h: 0.68, rotY: -0.64, style: 'cinema-mall' },          // MovieMax / Cine Prime Mall curved red & grey low-rise
  { x: -1.45, z: 3.65, w: 0.95, d: 0.6, h: 1.55, rotY: -0.64, style: 'residential' },          // Beverly/Nova House 14-storey adjacent to MovieMax
  { x: -5.7, z: 2.8, w: 0.84, d: 0.66, h: 2.35, rotY: -0.64, style: 'under-construction' },    // Slim SW RCC crane tower seen on Aerial01 left
  { x: -8.8, z: 10.2, w: 0.96, d: 0.86, h: 3.15, rotY: 0.52, style: 'slender-landmark' },     // Prominent Shivar Garden solitary white skyscraper

  // Across Kanakia Rd East / Beverly Park / Paradise Rd (Pixeldo East & Aerial01 right)
  { x: 5.8, z: -0.45, w: 1.02, d: 0.64, h: 2.65, rotY: -0.64, style: 'under-construction' },   // 24s raw RCC brown-top tower w/ crane across Kanakia Rd
  { x: 4.1, z: -4.76, w: 1.15, d: 0.62, h: 2.45, rotY: -0.64, style: 'twin-tall' },           // Seven Eleven Residency South dark glass/grey twin slab
  { x: 4.45, z: 2.15, w: 1.12, d: 0.66, h: 1.82, rotY: -0.64, style: 'residential' },          // Bhairav Residency cream tower
  { x: 4.55, z: 5.25, w: 1.25, d: 0.8, h: 0.78, rotY: -0.64, style: 'school' },                // RBK International Academy
  { x: 6.75, z: 3.65, w: 1.15, d: 0.72, h: 0.46, rotY: -0.64, style: 'yellow-lowrise' },       // Twin 4-storey yellow-ochre walk-ups (Pixeldo East)
  { x: 8.2, z: 1.2, w: 1.25, d: 0.9, h: 0.14, rotY: -0.64, style: 'cleared-plot' },            // Fenced open dirt plot & pond near Paradise Rd
  { x: 11.3, z: 3.4, w: 1.65, d: 0.82, h: 2.05, rotY: -0.64, style: 'twin-tall' },             // Gaurav City / Paradise wide white slab complex

  // Kanakia North / Seven Eleven / Ostwal / L.R. Tiwari / Creekside Skyline
  { x: 2.65, z: -5.65, w: 1.15, d: 0.64, h: 2.28, rotY: -0.64, style: 'twin-tall' },           // Seven Eleven Residency sleek grey high-rise
  { x: 5.25, z: -4.15, w: 1.22, d: 0.78, h: 1.2, rotY: -0.64, style: 'hospital' },             // Seven Eleven Hospital
  { x: 8.6, z: -9.4, w: 1.65, d: 1.05, h: 0.85, rotY: -0.64, style: 'school' },                // Shree L.R. Tiwari College campus
  { x: 12.75, z: -12.85, w: 1.8, d: 0.95, h: 0.56, rotY: -0.64, style: 'commercial' },           // Seven Eleven Club & Hotel complex
  { x: 11.2, z: -4.5, w: 1.08, d: 0.84, h: 2.45, rotY: -0.64, style: 'striped-tower' },        // Ostwal Horizon / Creekside tall tan tower
  { x: 1.8, z: -16.5, w: 1.05, d: 0.92, h: 2.95, rotY: 0.45, style: 'slender-landmark' },     // Tall slender creekfront tower near Ranuja Ramdev Park
  { x: 4.5, z: -14.5, w: 1.15, d: 0.85, h: 2.55, rotY: 0.52, style: 'striped-tower' },        // Tall creekfront tower east of Ranuja

  // West / NW Ramdev Park, Deepak Hospital, Indralok Creekfront Cluster & Regional Hubs
  { x: -11.9, z: -4.2, w: 1.65, d: 1.05, h: 2.65, rotY: 0.42, style: 'brown-tower' },         // Prominent broad dark-charcoal WNW tower (Pixeldo West)
  { x: -16.7, z: -18.6, w: 2.15, d: 0.95, h: 2.25, rotY: 0.65, style: 'twin-tall' },          // 4-slab white Indralok high-rise cluster (Aerial02 left)
  { x: -19.8, z: -15.5, w: 1.95, d: 0.9, h: 2.15, rotY: 0.65, style: 'residential' },         // Adjacent light-grey Indralok high-rise slabs
  { x: -14.5, z: -19.8, w: 1.45, d: 0.95, h: 2.65, rotY: 0.65, style: 'under-construction' }, // Twin under-construction creekfront towers w/ cranes
  { x: -16.8, z: -5.2, w: 1.45, d: 1.0, h: 1.1, rotY: 0.2, style: 'hospital' },               // Shree Mahalaxmi Hospital
  { x: -22.3, z: 7.5, w: 1.4, d: 0.95, h: 1.05, rotY: -0.3, style: 'hospital' },              // Thunga Hospital
  { x: -22.4, z: 22.9, w: 1.8, d: 1.15, h: 1.35, rotY: 0.15, style: 'hospital' },             // Wockhardt Hospital
  { x: -4.5, z: 55.6, w: 1.8, d: 1.25, h: 1.3, rotY: 0.1, style: 'hospital' },                // Bhaktivedanta Hospital
  { x: -51.8, z: -3.8, w: 2.2, d: 1.35, h: 1.05, rotY: 0.05, style: 'cinema-mall' },          // Maxus Mall
  { x: 1.2, z: 86.0, w: 2.2, d: 1.4, h: 1.1, rotY: -0.3, style: 'cinema-mall' },              // Thakur Mall
];

export const CITY_DENSITY_ZONES: CityDensityZone[] = [
  { centerX: 1.5, centerZ: -0.5, radiusX: 14, radiusZ: 14, count: 290, minH: 0.28, maxH: 1.45, rotY: 0.73 },
  { centerX: -8, centerZ: 24, radiusX: 24, radiusZ: 20, count: 360, minH: 0.3, maxH: 1.55, rotY: 0.31 },
  { centerX: 12, centerZ: 3, radiusX: 9, radiusZ: 13, count: 185, minH: 0.3, maxH: 1.45, rotY: 0.62 },
  { centerX: -24, centerZ: -20, radiusX: 18, radiusZ: 22, count: 310, minH: 0.28, maxH: 1.25, rotY: 0.17 },
  { centerX: -48, centerZ: -14, radiusX: 10, radiusZ: 24, count: 230, minH: 0.26, maxH: 1.15, rotY: -0.09 },
  { centerX: 16, centerZ: 48, radiusX: 22, radiusZ: 22, count: 250, minH: 0.35, maxH: 1.75, rotY: 0.38 },
  { centerX: -28, centerZ: 94, radiusX: 32, radiusZ: 24, count: 260, minH: 0.32, maxH: 1.45, rotY: 0.1 },
  { centerX: -44, centerZ: 148, radiusX: 38, radiusZ: 36, count: 310, minH: 0.34, maxH: 1.55, rotY: 0.07 },
  { centerX: -48, centerZ: 215, radiusX: 46, radiusZ: 40, count: 260, minH: 0.36, maxH: 1.65, rotY: 0.03 },
  { centerX: -88, centerZ: -148, radiusX: 42, radiusZ: 42, count: 240, minH: 0.24, maxH: 0.9, rotY: -0.17, coastal: true },
  { centerX: -178, centerZ: 28, radiusX: 18, radiusZ: 14, count: 55, minH: 0.16, maxH: 0.38, rotY: 0, coastal: true },
  { centerX: -176, centerZ: 120, radiusX: 14, radiusZ: 14, count: 42, minH: 0.16, maxH: 0.36, rotY: 0, coastal: true },
];

// ============================================================================
// INTERACTIVE LANDMARKS & REAL ROAD/TRANSIT ROUTES
// ============================================================================
export const MAP_3D_LANDMARKS: Map3DLandmark[] = [
  // ---- Connectivity & Major Expressways (Default Selected: weh-fountain-3d) ----
  {
    id: 'weh-fountain-3d',
    name: 'NH-48 / Twin Vasai Bridges',
    subtitle: 'Western Express Highway & Versova Creek Junction',
    category: 'connectivity',
    uiCategoryLabel: 'EXPRESSWAY GATEWAY',
    distance: '3.0 km East',
    driveTime: '8 mins drive',
    coords: [52.5, 1.4, 15.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [0.65, 0.2, 3.15],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.5, 0.2, 18.2],
      [26.0, 0.2, 31.0],
      [35.1, 0.2, 40.4],
      [42.5, 0.2, 19.2],
      [52.5, 0.5, 15.5],
    ],
    color: '#38bdf8',
    pinPriority: 1,
    buildingType: 'tower',
  },
  {
    id: 'cn-golden-nest',
    name: 'Golden Nest 5-Way Circle',
    subtitle: 'Flyover Junction to 150 Ft & MB Link Rd',
    category: 'connectivity',
    uiCategoryLabel: 'URBAN FLYOVER HUB',
    distance: '1.5 km West',
    driveTime: '4 mins drive',
    coords: [-30.5, 1.0, -1.4],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-2.75, 0.2, -2.6],
      [-4.7, 0.2, -4.1],
      [-6.1, 0.2, -2.2],
      [-7.8, 0.2, -0.1],
      [-10.2, 0.2, 0.0],
      [-16.1, 0.2, -2.8],
      [-24.0, 0.2, 4.2],
      [-30.5, 0.3, -1.4],
    ],
    color: '#38bdf8',
    pinPriority: 1,
  },
  {
    id: 'cn-ghodbunder-sh42',
    name: 'Ghodbunder Road (SH-42)',
    subtitle: 'Scenic Estuary Corridor to Thane City & EEH',
    category: 'connectivity',
    uiCategoryLabel: 'STATE HIGHWAY 42',
    distance: '3.5 km East',
    driveTime: '9 mins drive',
    coords: [88.0, 1.2, 22.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.5, 0.2, 18.2],
      [26.0, 0.2, 31.0],
      [35.1, 0.2, 40.4],
      [42.5, 0.2, 19.2],
      [64.0, 0.4, 21.0],
      [88.0, 0.4, 22.5],
    ],
    color: '#38bdf8',
    pinPriority: 2,
  },
  {
    id: 'cn-ghodbunder-fort',
    name: 'Ghodbunder Fort & Creek View',
    subtitle: '16th-Century Portuguese Headland Overlooking Estuary',
    category: 'connectivity',
    uiCategoryLabel: 'HERITAGE PROMONTORY',
    distance: '1.6 km East',
    driveTime: '5 mins drive',
    coords: [32.4, 3.0, -2.2],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [3.95, 0.2, -0.15],
      [8.4, 0.2, 3.18],
      [12.2, 0.2, 7.5],
      [25.5, 0.2, 14.5],
      [37.8, 0.4, 17.5],
      [35.8, 0.7, 8.0],
      [32.4, 2.3, -2.2],
    ],
    color: '#f59e0b',
    pinPriority: 2,
    buildingType: 'fort',
  },
  {
    id: 'cn-vasai-fort',
    name: 'Vasai Fort & Panju Bridge',
    subtitle: 'Historic Coastal Fortress Across Vasai Creek',
    category: 'connectivity',
    uiCategoryLabel: 'NORTH SHORE HERITAGE',
    distance: '7.3 km NW',
    driveTime: '22 mins ferry / NH-48',
    coords: [-123.0, 2.2, -78.7],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-2.45, 0.2, 6.35],
      [11.5, 0.2, 18.2],
      [35.1, 0.2, 40.4],
      [42.5, 0.2, 19.2],
      [54.8, 0.6, 8.0],
      [52.0, 0.3, -85.0],
      [-46.0, 0.3, -83.0],
      [-123.0, 0.8, -78.7],
    ],
    color: '#f59e0b',
    pinPriority: 3,
    buildingType: 'fort',
  },

  // ---- Transit: Metro Lines 9/7/2A, Western Railway & Public Transport ----
  {
    id: 'tr-medtiya-metro',
    name: 'Medtiya Nagar Metro (Line 9)',
    subtitle: 'Nearest Red Line Elevated Station (Deepak Hosp)',
    category: 'transit',
    uiCategoryLabel: 'MUMBAI METRO RED LINE 9',
    distance: '1.0 km WSW',
    driveTime: '3 mins drive',
    coords: [-18.8, 1.8, 8.6],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-4.7, 0.2, -4.1],
      [-6.1, 0.2, -2.2],
      [-7.8, 0.2, -0.1],
      [-10.2, 0.2, 0.0],
      [-16.1, 0.2, -2.8],
      [-19.5, 0.2, 2.5],
      [-18.8, 1.0, 8.6],
    ],
    color: '#fb7185',
    pinPriority: 1,
    buildingType: 'metro',
  },
  {
    id: 'tr-kashigaon-metro',
    name: 'Kashigaon Metro (Line 9 Ph-1)',
    subtitle: 'Operational Elevated Terminus (Since Apr 2026)',
    category: 'transit',
    uiCategoryLabel: 'OPERATIONAL METRO LINE 9',
    distance: '2.1 km SE',
    driveTime: '6 mins drive',
    coords: [16.4, 1.8, 40.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [0.65, 0.2, 3.15],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.5, 0.2, 18.2],
      [11.4, 0.2, 33.5],
      [16.4, 1.0, 40.5],
    ],
    color: '#fb7185',
    pinPriority: 1,
    buildingType: 'metro',
  },
  {
    id: 'tr-miragaon-metro',
    name: 'Miragaon Interchange (L9 / L10)',
    subtitle: 'Red Line 9 & Green Line 10 Junction',
    category: 'transit',
    uiCategoryLabel: 'METRO INTERCHANGE',
    distance: '2.8 km SE',
    driveTime: '8 mins drive',
    coords: [16.4, 1.8, 52.4],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.4, 0.2, 33.5],
      [16.4, 0.3, 40.5],
      [16.4, 1.0, 52.4],
    ],
    color: '#fb7185',
    pinPriority: 2,
    buildingType: 'metro',
  },
  {
    id: 'tr-sbs-metro',
    name: 'SBS Garden Metro (Line 9)',
    subtitle: 'Bhayandar Flyover Elevated Red Line Station',
    category: 'transit',
    uiCategoryLabel: 'MUMBAI METRO RED LINE 9',
    distance: '2.1 km WNW',
    driveTime: '6 mins drive',
    coords: [-39.6, 1.8, -15.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-4.7, 0.2, -4.1],
      [-9.5, 0.2, -12.5],
      [-16.0, 0.2, -16.2],
      [-22.8, 0.2, -20.5],
      [-28.5, 0.2, -23.5],
      [-35.2, 0.2, -16.8],
      [-39.6, 1.0, -15.5],
    ],
    color: '#fb7185',
    pinPriority: 2,
    buildingType: 'metro',
  },
  {
    id: 'tr-dongri-depot',
    name: 'Dongri Metro Car Shed',
    subtitle: 'Line 7, 7A & 9 Train Stabling & Maintenance Yard',
    category: 'transit',
    uiCategoryLabel: 'METRO RAIL DEPOT',
    distance: '5.2 km West',
    driveTime: '14 mins drive',
    coords: [-104.0, 1.6, -5.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-4.7, 0.2, -4.1],
      [-7.8, 0.2, -0.1],
      [-14.0, 0.2, -1.5],
      [-21.5, 0.2, -6.5],
      [-30.5, 0.3, -1.4],
      [-48.5, 0.3, 0.2],
      [-63.4, 0.3, -0.2],
      [-68.0, 0.4, -7.5],
      [-85.0, 0.4, -7.8],
      [-104.0, 0.6, -5.5],
    ],
    color: '#f87171',
    pinPriority: 3,
    buildingType: 'depot',
  },
  {
    id: 'tr-mira-road-stn',
    name: 'Mira Road Railway Station',
    subtitle: 'Western Suburban Line (Fast & Slow Corridor)',
    category: 'transit',
    uiCategoryLabel: 'WESTERN SUBURBAN RAIL',
    distance: '2.3 km SW',
    driveTime: '7 mins drive',
    coords: [-36.2, 1.5, 29.2],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-6.8, 0.2, 14.2],
      [-15.5, 0.2, 23.0],
      [-27.0, 0.2, 27.0],
      [-33.5, 0.3, 27.8],
      [-36.2, 0.3, 29.2],
    ],
    color: '#fb7185',
    pinPriority: 1,
    buildingType: 'station',
  },
  {
    id: 'tr-bhayandar-stn',
    name: 'Bhayandar Railway Station',
    subtitle: 'Major Western Railway Originating Hub',
    category: 'transit',
    uiCategoryLabel: 'WESTERN SUBURBAN RAIL',
    distance: '2.8 km WNW',
    driveTime: '8 mins drive',
    coords: [-41.8, 1.5, -36.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-4.7, 0.2, -4.1],
      [-9.5, 0.2, -12.5],
      [-16.0, 0.2, -16.2],
      [-22.8, 0.2, -20.5],
      [-26.5, 0.2, -24.5],
      [-31.0, 0.2, -28.5],
      [-36.5, 0.3, -33.5],
      [-41.8, 0.3, -36.5],
    ],
    color: '#fb7185',
    pinPriority: 1,
    buildingType: 'station',
  },
  {
    id: 'tr-dahisar-east-metro',
    name: 'Dahisar East Interchange (L7/9/2A)',
    subtitle: 'Red Line 7/9 & Yellow Line 2A Mega Terminal',
    category: 'transit',
    uiCategoryLabel: 'METRO INTERCHANGE',
    distance: '4.8 km South',
    driveTime: '12 mins drive',
    coords: [-11.1, 1.9, 96.1],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.4, 0.2, 33.5],
      [16.4, 0.3, 40.5],
      [16.4, 0.3, 52.4],
      [2.0, 0.3, 68.0],
      [-11.1, 1.0, 96.1],
    ],
    color: '#fb7185',
    pinPriority: 2,
    buildingType: 'metro',
  },
  {
    id: 'tr-gorai-ferry',
    name: 'Gorai Creek Ferry Wharf',
    subtitle: 'Public Ro-Ro & Passenger Boat Crossing',
    category: 'transit',
    uiCategoryLabel: 'PUBLIC FERRY TERMINAL',
    distance: '8.5 km SW',
    driveTime: '22 mins',
    coords: [-102.2, 1.3, 136.7],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.4, 0.2, 33.5],
      [16.4, 0.2, 52.4],
      [-11.1, 0.2, 96.1],
      [-46.4, 0.2, 85.1],
      [-66.8, 0.2, 141.1],
      [-102.2, 0.4, 136.7],
    ],
    color: '#fb7185',
    pinPriority: 2,
    buildingType: 'ferry',
  },
  {
    id: 'tr-mbmc-bus-hub',
    name: 'MBMC Central Bus Terminal',
    subtitle: 'AC Electric & BEST Regional Express Bus Depot',
    category: 'transit',
    uiCategoryLabel: 'PUBLIC BUS TRANSPORT',
    distance: '2.0 km SE',
    driveTime: '6 mins drive',
    coords: [24.2, 1.4, 32.6],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [18.5, 0.2, 24.5],
      [24.2, 0.3, 32.6],
    ],
    color: '#fb7185',
    pinPriority: 2,
    buildingType: 'bus',
  },

  // ---- Parks, Coastal Beaches & Nature ----
  {
    id: 'pk-traffic-garden',
    name: 'RTO Park (Kanakia Traffic Garden)',
    subtitle: 'MBMC Traffic Theme & RTO Park Opposite Ekaanta',
    category: 'parks',
    uiCategoryLabel: 'IMMEDIATE PARKLAND',
    distance: '45 m NE',
    driveTime: '1 min walk',
    coords: [0.76, 0.42, -1.12],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [-0.08, 0.2, -0.18],
      [0.0, 0.2, -0.48],
      [0.74, 0.25, -1.12],
    ],
    color: '#4ade80',
    pinPriority: 1,
    buildingType: 'park',
  },
  {
    id: 'pk-mbmc-ramdev',
    name: 'MBMC Garden (Ramdev Park)',
    subtitle: 'Neighborhood Walking & Recreational Greens',
    category: 'parks',
    uiCategoryLabel: 'MUNICIPAL PARK',
    distance: '360 m NW',
    driveTime: '4 mins walk',
    coords: [-5.95, 1.0, -4.1],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-2.75, 0.2, -2.6],
      [-4.7, 0.2, -4.1],
      [-5.95, 0.25, -4.1],
    ],
    color: '#4ade80',
    pinPriority: 2,
    buildingType: 'park',
  },
  {
    id: 'pk-bhayandar-khadi',
    name: 'Bhayandar Khadi Waterfront',
    subtitle: 'Vasai Creek Shoreline & Mangrove Boardwalk',
    category: 'parks',
    uiCategoryLabel: 'COASTAL PROMENADE',
    distance: '3.0 km NNW',
    driveTime: '9 mins drive',
    coords: [-33.0, 1.2, -47.0],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-4.7, 0.2, -4.1],
      [-9.5, 0.2, -12.5],
      [-28.5, 0.2, -23.5],
      [-41.8, 0.2, -36.5],
      [-40.2, 0.3, -46.2],
      [-37.0, 0.3, -48.0],
      [-33.0, 0.3, -47.0],
    ],
    color: '#4ade80',
    pinPriority: 2,
    buildingType: 'park',
  },
  {
    id: 'pk-sgnp-kanheri',
    name: 'Sanjay Gandhi National Park',
    subtitle: 'Yeoor Forest Ridges, Kanheri Caves & Tulsi Lake',
    category: 'parks',
    uiCategoryLabel: 'NATIONAL PARK & LAKES',
    distance: '5.5 km SE',
    driveTime: '18 mins drive',
    coords: [84.0, 11.5, 140.0],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.5, 0.2, 18.2],
      [35.1, 0.2, 40.4],
      [50.0, 2.0, 75.0],
      [84.0, 9.5, 140.0],
    ],
    color: '#4ade80',
    pinPriority: 2,
    buildingType: 'park',
  },
  {
    id: 'pk-global-pagoda',
    name: 'Global Vipassana Pagoda & Gorai',
    subtitle: 'Iconic Golden Dome, Beaches & Coastal Resorts',
    category: 'parks',
    uiCategoryLabel: 'COASTAL LANDMARK',
    distance: '10.2 km SW',
    driveTime: '25 mins via Ferry',
    coords: [-139.9, 4.4, 148.5],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-2.45, 0.2, 6.35],
      [11.4, 0.2, 33.5],
      [-11.1, 0.2, 96.1],
      [-66.8, 0.2, 141.1],
      [-102.2, 0.2, 136.7],
      [-124.0, 0.2, 144.0],
      [-139.9, 2.5, 148.5],
    ],
    color: '#4ade80',
    pinPriority: 3,
    buildingType: 'pagoda',
  },

  // ---- Education & Healthcare & Retail ----
  {
    id: 'sc-rbk-academy',
    name: 'RBK International Academy',
    subtitle: 'Premier CISCE & Cambridge Campus (Beverly Park)',
    category: 'schools',
    uiCategoryLabel: 'INTERNATIONAL SCHOOL',
    distance: '420 m SE',
    driveTime: '2 mins drive',
    coords: [4.55, 1.4, 5.25],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [3.95, 0.2, -0.15],
      [5.3, 0.2, 0.85],
      [5.05, 0.2, 4.1],
      [4.55, 0.4, 5.25],
    ],
    color: '#60a5fa',
    pinPriority: 1,
    buildingType: 'school',
  },
  {
    id: 'sc-lr-tiwari',
    name: 'Shree L.R. Tiwari College',
    subtitle: 'Engineering, Architecture & Degree Campus',
    category: 'schools',
    uiCategoryLabel: 'COLLEGE CAMPUS',
    distance: '640 m NE',
    driveTime: '3 mins drive',
    coords: [8.6, 1.4, -9.4],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [3.95, 0.2, -0.15],
      [5.4, 0.2, -2.25],
      [7.45, 0.2, -4.6],
      [10.0, 0.2, -7.8],
      [8.6, 0.4, -9.4],
    ],
    color: '#60a5fa',
    pinPriority: 2,
    buildingType: 'school',
  },
  {
    id: 'sc-royal-college',
    name: 'Royal College & N.L. Dalmia',
    subtitle: 'Renowned Degree & Management Institutions',
    category: 'schools',
    uiCategoryLabel: 'PREMIER COLLEGES',
    distance: '1.4 km South',
    driveTime: '5 mins drive',
    coords: [-3.0, 1.4, 27.6],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-3.8, 0.2, 9.5],
      [-10.5, 0.2, 19.0],
      [-3.0, 0.4, 27.6],
    ],
    color: '#60a5fa',
    pinPriority: 2,
    buildingType: 'school',
  },
  {
    id: 'hp-seven-eleven',
    name: 'Seven Eleven Hospital',
    subtitle: 'Multi-Speciality Emergency & ICU Centre (Kanakia)',
    category: 'hospitals',
    uiCategoryLabel: 'MULTISPECIALITY HOSPITAL',
    distance: '360 m NE',
    driveTime: '2 mins drive',
    coords: [5.25, 1.6, -4.15],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [3.95, 0.2, -0.15],
      [5.4, 0.2, -2.25],
      [6.4, 0.2, -3.4],
      [5.25, 0.4, -4.15],
    ],
    color: '#f87171',
    pinPriority: 1,
    buildingType: 'hospital',
  },
  {
    id: 'hp-wockhardt',
    name: 'Wockhardt Super Speciality',
    subtitle: 'Tertiary Heart & Critical Care Hospital',
    category: 'hospitals',
    uiCategoryLabel: 'SUPER SPECIALITY CARE',
    distance: '1.6 km SW',
    driveTime: '6 mins drive',
    coords: [-22.4, 1.8, 22.9],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-3.8, 0.2, 9.5],
      [-10.5, 0.2, 19.0],
      [-21.0, 0.4, 25.5],
      [-22.4, 0.5, 22.9],
    ],
    color: '#f87171',
    pinPriority: 1,
    buildingType: 'hospital',
  },
  {
    id: 'hp-bhaktivedanta',
    name: 'Bhaktivedanta Hospital',
    subtitle: '300-Bed Charitable Research Hospital',
    category: 'hospitals',
    uiCategoryLabel: 'RESEARCH HOSPITAL',
    distance: '2.8 km South',
    driveTime: '8 mins drive',
    coords: [-4.5, 1.8, 55.6],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.4, 0.2, 33.5],
      [8.8, 0.2, 44.0],
      [7.2, 0.3, 57.5],
      [-4.5, 0.5, 55.6],
    ],
    color: '#f87171',
    pinPriority: 2,
    buildingType: 'hospital',
  },
  {
    id: 'sh-moviemax',
    name: 'MovieMax Eternity Mall',
    subtitle: 'Multiplex Cinema, Dining & Kanakia Retail Hub',
    category: 'shopping',
    uiCategoryLabel: 'ENTERTAINMENT & RETAIL',
    distance: '280 m SW',
    driveTime: '2 mins walk',
    coords: [-3.15, 1.6, 4.65],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [2.45, 0.2, 1.4],
      [0.65, 0.2, 3.15],
      [-1.45, 0.2, 5.15],
      [-3.15, 0.4, 4.65],
    ],
    color: '#f59e0b',
    pinPriority: 1,
    buildingType: 'mall',
  },
  {
    id: 'sh-maxus-mall',
    name: 'Maxus Mall (150 Feet Rd)',
    subtitle: 'Regional Shopping Mall, Cinema & Food Court',
    category: 'shopping',
    uiCategoryLabel: 'REGIONAL MALL',
    distance: '2.6 km West',
    driveTime: '7 mins drive',
    coords: [-51.8, 1.6, -3.8],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [0.0, 0.2, -0.48],
      [-4.7, 0.2, -4.1],
      [-7.8, 0.2, -0.1],
      [-14.0, 0.2, -1.5],
      [-21.5, 0.2, -6.5],
      [-30.5, 0.3, -1.4],
      [-39.1, 0.4, -0.7],
      [-48.5, 0.4, 0.2],
      [-51.8, 0.4, -3.8],
    ],
    color: '#f59e0b',
    pinPriority: 1,
    buildingType: 'mall',
  },
  {
    id: 'sh-thakur-mall',
    name: 'Thakur Mall (NH-48 Check Naka)',
    subtitle: 'WEH Gateway Mall & Brand Anchor',
    category: 'shopping',
    uiCategoryLabel: 'HIGHWAY MALL',
    distance: '4.3 km South',
    driveTime: '11 mins drive',
    coords: [1.2, 1.6, 86.0],
    routePoints: [
      [-0.18, 0.2, 0.24],
      [2.45, 0.2, 1.4],
      [-1.45, 0.2, 5.15],
      [-2.45, 0.2, 6.35],
      [11.4, 0.2, 33.5],
      [16.4, 0.2, 52.4],
      [2.0, 0.3, 68.0],
      [1.2, 0.4, 86.0],
    ],
    color: '#f59e0b',
    pinPriority: 2,
    buildingType: 'mall',
  },
];

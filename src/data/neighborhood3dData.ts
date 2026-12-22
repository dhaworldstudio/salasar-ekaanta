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
  coords: [number, number, number]; // [x (+East/-West), y, z (+South/-North)] in scene units (1 unit ≈ 28m)
  routePoints: [number, number, number][]; // Road-aligned route from Ekaanta plaza (0,0,0)
  cameraOffset?: [number, number, number];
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
  kind: 'traffic-garden' | 'theme-park' | 'mangrove' | 'hills' | 'median';
  treeCount: number;
}

export interface SurroundingBlockSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY?: number;
  style?: 'residential' | 'shweta' | 'commercial' | 'mall' | 'hospital' | 'school';
}

// Scene scale: Ekaanta plot centered at [0, 0] (GPS: 19°17'42.65"N, 72°52'21.09"E)
// -Z is North (Vasai Creek / Mangrove Belt / Bhayandar Bridge)
// +Z is South (Kanakia Rd -> Star Bazaar / NH-48 Dahisar Link)
// +X is East (WEH / NH-48 & Yeoor Hills / SGNP Hills)
// -X is West (Beverly Park -> Mira Road Station -> Maxus Mall)

export const MAP_ROADS: RoadSegmentSpec[] = [
  // Immediate 18.00m D.P. Road curving along Ekaanta frontage & Traffic Garden (directly seen in 360 drone photos & ground plan)
  {
    id: 'dp-road',
    name: '18.00m D.P. Road (Traffic Garden Frontage)',
    width: 1.5,
    kind: 'dp-road',
    points: [
      [-14, -7.5],
      [-7, -5.2],
      [-1.5, -4.4],
      [4.5, -4.2],
      [11, -2.5],
      [17, 2.5],
      [21, 10],
    ],
  },
  // Kanakia Road / Main Beverly Park Arterial Spine
  {
    id: 'kanakia-road',
    name: 'Kanakia Road · Beverly Park Spine',
    width: 1.85,
    kind: 'arterial',
    points: [
      [-28, 12],
      [-18, 9],
      [-9, 7.2],
      [0, 6.8],
      [8.5, 6.5],
      [16.5, 7],
      [26, 9],
      [39, 13.5],
    ],
  },
  // Cross Connector West of Traffic Garden toward Shivar Garden & RBK School Rd
  {
    id: 'beverly-cross',
    name: 'RBK School · Beverly Park Road',
    width: 1.35,
    kind: 'arterial',
    points: [
      [-14, -22],
      [-12.5, -13],
      [-11.5, -5],
      [-9, 7.2],
      [-7.5, 18],
      [-6.5, 30],
    ],
  },
  // Ramdev Park / Cinemax Cross Road (East of Ekaanta)
  {
    id: 'cinemax-road',
    name: 'Cinemax · Hatkesh Link Road',
    width: 1.35,
    kind: 'arterial',
    points: [
      [10, -18],
      [10.2, -9],
      [9.6, -2.5],
      [8.5, 6.5],
      [8.2, 16],
      [9, 28],
    ],
  },
  // Mira-Bhayandar Road (North-West / South-West E-W Link)
  {
    id: 'mira-bhayandar-road',
    name: 'Mira-Bhayandar Main Road',
    width: 2.1,
    kind: 'arterial',
    points: [
      [-45, -14],
      [-32, -8],
      [-22, 0],
      [-18, 9],
      [-19, 20],
      [-24, 34],
    ],
  },
  // Western Express Highway (NH-48) — Broad 6-lane North-South Expressway to the East
  {
    id: 'weh-nh48',
    name: 'Western Express Highway (NH-48)',
    width: 3.2,
    kind: 'highway',
    points: [
      [25, -45],
      [30, -25],
      [34, -8],
      [38, 12],
      [41, 30],
      [43, 52],
    ],
  },
  // Kashimira / Ghodbunder Flyover Link curving East into Thane
  {
    id: 'ghodbunder-link',
    name: 'Ghodbunder Road Link (SH-42)',
    width: 2.4,
    kind: 'highway',
    points: [
      [34, -8],
      [46, -12],
      [60, -16],
    ],
  },
  // Mumbai Metro Line 9 (Red Line) Elevated Viaduct along WEH -> Mira Road Corridor
  {
    id: 'metro-line-9',
    name: 'Mumbai Metro Line 9 (Elevated Red Line)',
    width: 0.72,
    elevatedY: 1.55,
    kind: 'metro',
    points: [
      [41, 52],
      [38, 22],
      [34.5, 6],
      [27.5, -2],
      [18.5, -1.5],
      [11, -3],
      [3, -12],
      [-6, -23],
      [-16, -34],
    ],
  },
  // Western Railway Suburban Corridor (N-S track crossing Vasai Creek West of Kanakia)
  {
    id: 'western-rail',
    name: 'Western Suburban Railway Line',
    width: 0.9,
    kind: 'rail',
    points: [
      [-31, -55],
      [-31.5, -34],
      [-32.5, -15],
      [-33.5, 8],
      [-34.5, 28],
      [-36, 52],
    ],
  },
];

export const MAP_PARKS: ParkZoneSpec[] = [
  // Actual Traffic Garden directly across the road from Ekaanta (matching 360 drone geometry)
  {
    id: 'traffic-garden',
    name: 'Kanakia Traffic Garden',
    kind: 'traffic-garden',
    treeCount: 28,
    polygon: [
      [-8.5, -12.8],
      [2.2, -13.2],
      [3.2, -6.4],
      [-2.0, -5.8],
      [-8.2, -7.2],
    ],
  },
  // Beverly Park Greens / Neighbourhood Park
  {
    id: 'beverly-green',
    name: 'Beverly Park Avenue Greens',
    kind: 'median',
    treeCount: 16,
    polygon: [
      [-21, -2.5],
      [-14.5, -3.5],
      [-14.0, 2.8],
      [-20.5, 3.2],
    ],
  },
  // Vardhman Fantasy Amusement Park (Shivar Garden corridor)
  {
    id: 'vardhman-fantasy',
    name: 'Vardhman Fantasy Park',
    kind: 'theme-park',
    treeCount: 22,
    polygon: [
      [-19, 19],
      [-11, 18.5],
      [-11.5, 26],
      [-19.5, 25.5],
    ],
  },
  // Vasai Creek Mangrove Reserve Belt along North Coastline
  {
    id: 'mangrove-reserve-w',
    name: 'Vasai Creek Mangrove Sanctuary',
    kind: 'mangrove',
    treeCount: 44,
    polygon: [
      [-45, -36],
      [-18, -32],
      [-12, -26],
      [-45, -24],
    ],
  },
  {
    id: 'mangrove-reserve-e',
    name: 'Kanakia Creekfront Greens',
    kind: 'mangrove',
    treeCount: 36,
    polygon: [
      [-6, -34],
      [22, -31],
      [24, -24],
      [-4, -25],
    ],
  },
];

// Surrounding city blocks & neighbor towers directly matching Ekaanta's 360 drone shoots + Kanakia density
export const SURROUNDING_BUILDINGS: SurroundingBlockSpec[] = [
  // Shweta Heights (distinct pale tower w/ solar roof + red terrace court on left edge of Traffic Garden in 360 photos!)
  { x: -10.8, z: -9.8, w: 3.1, d: 2.6, h: 4.9, rotY: 0.08, style: 'shweta' },
  // Long Kanakia residential block just behind Traffic Garden (visible in morning & twilight 360 photos)
  { x: -6.2, z: -15.6, w: 6.4, d: 2.2, h: 3.6, rotY: -0.05, style: 'residential' },
  { x: 1.5, z: -15.4, w: 4.8, d: 2.2, h: 4.0, rotY: 0.04, style: 'residential' },
  // Tall terracotta-trim twin high-rise on right bend of Ekaanta road (visible on right side of morning 360!)
  { x: 7.4, z: -6.8, w: 3.2, d: 2.8, h: 6.6, rotY: -0.22, style: 'commercial' },
  { x: 11.4, z: -9.8, w: 2.8, d: 2.6, h: 4.2, rotY: 0.12, style: 'residential' },
  // Behind Ekaanta plot clusters (Kanakia Park / Beverly Park towers)
  { x: -4.2, z: 3.4, w: 3.0, d: 2.4, h: 3.8, rotY: 0.1, style: 'residential' },
  { x: 4.6, z: 3.2, w: 3.2, d: 2.4, h: 4.1, rotY: -0.1, style: 'residential' },
  { x: -11.5, z: 2.8, w: 2.9, d: 2.5, h: 3.4, rotY: 0.05, style: 'residential' },
  // High-rise skyline clusters across Kanakia & Beverly Park
  { x: -16.5, z: -11.5, w: 2.8, d: 2.8, h: 5.8, rotY: 0.2, style: 'residential' },
  { x: -20.5, z: -15.5, w: 3.4, d: 2.4, h: 4.4, style: 'residential' },
  { x: -23.5, z: -7.5, w: 2.6, d: 2.6, h: 5.2, style: 'residential' },
  { x: 15.8, z: -14.2, w: 3.2, d: 2.6, h: 6.2, rotY: -0.18, style: 'residential' },
  { x: 20.4, z: -18.5, w: 3.0, d: 3.0, h: 7.1, style: 'residential' },
  { x: 21.8, z: -8.5, w: 3.4, d: 2.6, h: 4.8, style: 'residential' },
  // South Beverly Park & Sunteck / Skyrise towers cluster
  { x: -4.0, z: 11.5, w: 3.4, d: 2.8, h: 6.4, style: 'residential' },
  { x: 2.2, z: 12.2, w: 2.9, d: 2.6, h: 7.5, style: 'residential' },
  { x: 12.8, z: 11.5, w: 3.8, d: 3.2, h: 3.8, style: 'mall' }, // Cinemax / Star Bazaar cluster
  { x: -12.5, z: 12.5, w: 3.2, d: 2.5, h: 4.6, style: 'residential' },
  { x: -22.5, z: 13.8, w: 3.0, d: 2.6, h: 5.1, style: 'residential' },
  // Outer neighborhood urban fabric
  { x: -26.5, z: -2.0, w: 3.2, d: 2.6, h: 4.1, style: 'residential' },
  { x: -28.0, z: 5.5, w: 2.8, d: 2.8, h: 5.4, style: 'residential' },
  { x: 17.5, z: 17.5, w: 3.2, d: 2.6, h: 4.8, style: 'residential' },
  { x: 24.5, z: 15.2, w: 3.4, d: 3.0, h: 5.9, style: 'residential' },
  { x: 29.0, z: 4.5, w: 2.8, d: 2.6, h: 4.3, style: 'commercial' },
  { x: 28.5, z: -14.5, w: 3.0, d: 2.6, h: 5.0, style: 'residential' },
  { x: 4.2, z: 21.5, w: 3.0, d: 2.8, h: 5.5, style: 'residential' },
  { x: -4.5, z: 23.0, w: 3.6, d: 2.6, h: 4.2, style: 'residential' },
  { x: -25.0, z: 22.0, w: 3.2, d: 2.8, h: 4.6, style: 'residential' },
  { x: -2.5, z: -20.5, w: 3.0, d: 2.6, h: 4.8, style: 'residential' },
  { x: 6.5, z: -21.0, w: 3.4, d: 2.4, h: 5.3, style: 'residential' },
  { x: -9.5, z: -21.5, w: 3.0, d: 2.4, h: 3.8, style: 'residential' },
];

export const MAP_3D_LANDMARKS: Map3DLandmark[] = [
  // PARKS & GREEN
  {
    id: 'traffic-garden-3d',
    name: 'Kanakia Traffic Garden',
    subtitle: 'Theme Traffic Park & Circular Gardens · Directly Opp. Site',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '1 min walk',
    distance: 'Opp. Site',
    coords: [-2.8, 0.9, -9.2],
    routePoints: [
      [0, 0.16, 0],
      [-0.5, 0.16, -4.3],
      [-2.8, 0.16, -9.2],
    ],
  },
  {
    id: 'vardhman-fantasy-3d',
    name: 'Vardhman Fantasy Park',
    subtitle: '7 Wonders Theme Park & Promenade',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: '4 mins',
    distance: '1.2 km',
    coords: [-15.2, 1.4, 22.2],
    routePoints: [
      [0, 0.16, 0],
      [-1.5, 0.16, -4.4],
      [-9, 0.16, 7.2],
      [-15.2, 0.16, 22.2],
    ],
  },
  {
    id: 'vasai-creek-3d',
    name: 'Vasai Creek Waterfront Greens',
    subtitle: 'Mangrove Sanctuary Horizon & Creek Vistas',
    category: 'parks',
    uiCategoryLabel: 'Parks & Green',
    driveTime: 'View Corridors',
    distance: 'North Vista',
    coords: [5.5, 1.2, -31.5],
    routePoints: [
      [0, 0.16, 0],
      [4.5, 0.16, -4.2],
      [9.5, 0.16, -15],
      [5.5, 0.16, -31.5],
    ],
  },
  // TRANSIT & METRO
  {
    id: 'pandurangwadi-metro-3d',
    name: 'Pandurangwadi Metro (Line 9)',
    subtitle: 'Operational / Elevated Red Line Station',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '4 mins',
    distance: '0.7 km',
    coords: [18.5, 2.3, -1.5],
    routePoints: [
      [0, 0.16, 0],
      [4.5, 0.16, -4.2],
      [11, 0.16, -2.5],
      [18.5, 0.16, -1.5],
    ],
  },
  {
    id: 'mira-station-3d',
    name: 'Mira Road Railway Station',
    subtitle: 'Western Suburban Rail Line Hub',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '7 mins',
    distance: '2.6 km',
    coords: [-33.2, 2.2, 8.2],
    routePoints: [
      [0, 0.16, 0],
      [-9, 0.16, 7.2],
      [-18, 0.16, 9],
      [-33.2, 0.16, 8.2],
    ],
  },
  {
    id: 'kashigaon-metro-3d',
    name: 'Kashigaon Metro Interchange',
    subtitle: 'Double-Decker Metro Line 9 Overpass',
    category: 'transit',
    uiCategoryLabel: 'Transit & Metro',
    driveTime: '6 mins',
    distance: '1.9 km',
    coords: [34.5, 2.3, 6.0],
    routePoints: [
      [0, 0.16, 0],
      [8.5, 0.16, 6.5],
      [26, 0.16, 9],
      [34.5, 0.16, 6.0],
    ],
  },
  // SCHOOLS
  {
    id: 'rbk-school-3d',
    name: 'RBK International School',
    subtitle: 'Beverly Park · ICSE & IGCSE Campus',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '4 mins',
    distance: '0.8 km',
    coords: [-12.8, 2.5, -14.2],
    routePoints: [
      [0, 0.16, 0],
      [-7, 0.16, -5.2],
      [-12.5, 0.16, -13],
    ],
  },
  {
    id: 'seven-square-3d',
    name: 'Seven Square Academy',
    subtitle: 'CBSE Co-Ed Institution · Deepak Hospital Rd',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '5 mins',
    distance: '1.4 km',
    coords: [-21.5, 2.4, 21.0],
    routePoints: [
      [0, 0.16, 0],
      [-9, 0.16, 7.2],
      [-19, 0.16, 20],
      [-21.5, 0.16, 21.0],
    ],
  },
  {
    id: 'nl-dalmia-3d',
    name: 'N. L. Dalmia High School & Inst.',
    subtitle: 'Srishti Sector · Premier School & College',
    category: 'schools',
    uiCategoryLabel: 'Schools',
    driveTime: '7 mins',
    distance: '2.2 km',
    coords: [12.5, 2.5, 24.5],
    routePoints: [
      [0, 0.16, 0],
      [8.5, 0.16, 6.5],
      [9, 0.16, 24],
      [12.5, 0.16, 24.5],
    ],
  },
  // HOSPITALS
  {
    id: 'wockhardt-3d',
    name: 'Wockhardt Multispeciality Hospital',
    subtitle: '24×7 Tertiary Cardiac & Trauma Care',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '6 mins',
    distance: '1.9 km',
    coords: [-18.5, 2.8, 13.5],
    routePoints: [
      [0, 0.16, 0],
      [-9, 0.16, 7.2],
      [-18.5, 0.16, 13.5],
    ],
  },
  {
    id: 'bhaktivedanta-3d',
    name: 'Bhaktivedanta Hospital',
    subtitle: 'Multi-Speciality Research Institute (NABH)',
    category: 'hospitals',
    uiCategoryLabel: 'Hospitals',
    driveTime: '7 mins',
    distance: '2.4 km',
    coords: [18.5, 2.6, 21.0],
    routePoints: [
      [0, 0.16, 0],
      [8.5, 0.16, 6.5],
      [16.5, 0.16, 18],
      [18.5, 0.16, 21.0],
    ],
  },
  // SHOPPING & LIFESTYLE
  {
    id: 'cinemax-star-3d',
    name: 'Cinemax & Star Bazaar Kanakia',
    subtitle: 'High-Street Groceries, Dining & Multiplex',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '2 mins',
    distance: '0.4 km',
    coords: [12.8, 2.8, 11.5],
    routePoints: [
      [0, 0.16, 0],
      [8.5, 0.16, 6.5],
      [12.8, 0.16, 11.5],
    ],
  },
  {
    id: 'maxus-mall-3d',
    name: 'Maxus Mall & Multiplex',
    subtitle: 'Shopping Mall, Fashion & Entertainment',
    category: 'shopping',
    uiCategoryLabel: 'Shopping',
    driveTime: '8 mins',
    distance: '2.9 km',
    coords: [-29.0, 2.8, -11.5],
    routePoints: [
      [0, 0.16, 0],
      [-7, 0.16, -5.2],
      [-22, 0.16, -8],
      [-29.0, 0.16, -11.5],
    ],
  },
  // CONNECTIVITY
  {
    id: 'weh-nh48-3d',
    name: 'Western Express Highway (NH-48)',
    subtitle: 'Direct Signal-Free Artery to Borivali, BKC & CSMIA',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '5 mins',
    distance: '2.1 km',
    coords: [36.5, 1.8, 10.5],
    routePoints: [
      [0, 0.16, 0],
      [8.5, 0.16, 6.5],
      [26, 0.16, 9],
      [36.5, 0.16, 10.5],
    ],
  },
  {
    id: 'thakur-mall-3d',
    name: 'Dahisar Check Naka & Thakur Mall',
    subtitle: 'Gateway to South Mumbai & Borivali National Park',
    category: 'connectivity',
    uiCategoryLabel: 'Connectivity',
    driveTime: '11 mins',
    distance: '4.2 km',
    coords: [41.0, 2.4, 34.0],
    routePoints: [
      [0, 0.16, 0],
      [16.5, 0.16, 7],
      [38, 0.16, 12],
      [41.0, 0.16, 34.0],
    ],
  },
];

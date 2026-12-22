export type BuildingZoneKind = 'terrace' | 'topfloor' | 'residential' | 'podium' | 'retail' | 'ground';
export type LinkedZoneView = 'floor' | 'podium' | 'retail' | 'ground' | 'topfloor' | 'terrace';

export interface BuildingZone {
  id: string;
  kind: BuildingZoneKind;
  floorNumber?: number;
  shortCode: string;
  label: string;
  eyebrow: string;
  subtitle: string;
  linkedView: LinkedZoneView;
  points: [number, number][];
}

export const BUILDING_IMAGE_SIZE = { width: 2560, height: 1440 } as const;

export const BUILDING_ZONES: BuildingZone[] = [
  {
    "id": "terrace",
    "kind": "terrace",
    "shortCode": "TERRACE",
    "label": "Gagana Sky Terrace & Crown",
    "eyebrow": "Rooftop Sky Sanctuary \u00b7 Level 35",
    "subtitle": "13-zone open sky terrace \u00b7 Fireside lounge, horizon deck & spiral atrium",
    "linkedView": "terrace",
    "points": [
      [
        1249.6,
        118.8
      ],
      [
        1252.5,
        118.8
      ],
      [
        1259.0,
        161.3
      ],
      [
        1295.0,
        219.6
      ],
      [
        1303.6,
        241.9
      ],
      [
        1326.6,
        296.6
      ],
      [
        1386.4,
        285.1
      ],
      [
        1427.4,
        280.8
      ],
      [
        1450.5,
        283.7
      ],
      [
        1451.9,
        304.6
      ],
      [
        1259.0,
        304.6
      ],
      [
        1208.6,
        263.5
      ],
      [
        1086.2,
        263.5
      ],
      [
        1086.2,
        234.7
      ],
      [
        1123.6,
        224.6
      ],
      [
        1162.5,
        234.7
      ],
      [
        1191.3,
        257.8
      ],
      [
        1197.0,
        221.8
      ],
      [
        1217.2,
        212.4
      ],
      [
        1241.7,
        161.3
      ]
    ]
  },
  {
    "id": "floor-30",
    "kind": "topfloor",
    "floorNumber": 30,
    "shortCode": "30",
    "label": "Sky Club \u00b7 Level 30",
    "eyebrow": "Top-Floor Indoor Club \u00b7 Level 34",
    "subtitle": "Fitness Center, Spa, Yoga Studio, Mini Theatre, Karaoke, Gaming & Reading Lounge",
    "linkedView": "topfloor",
    "points": [
      [
        1086.2,
        263.5
      ],
      [
        1208.6,
        263.5
      ],
      [
        1259.0,
        304.6
      ],
      [
        1451.9,
        304.6
      ],
      [
        1451.9,
        329.8
      ],
      [
        1259.0,
        329.8
      ],
      [
        1208.6,
        290.6
      ],
      [
        1086.2,
        290.6
      ]
    ]
  },
  {
    "id": "floor-29",
    "kind": "topfloor",
    "floorNumber": 29,
    "shortCode": "29",
    "label": "Sky Club \u00b7 Level 29",
    "eyebrow": "Top-Floor Indoor Club \u00b7 Level 33",
    "subtitle": "Fitness Center, Spa, Yoga Studio, Mini Theatre, Karaoke, Gaming & Reading Lounge",
    "linkedView": "topfloor",
    "points": [
      [
        1086.2,
        290.6
      ],
      [
        1208.6,
        290.6
      ],
      [
        1259.0,
        329.8
      ],
      [
        1451.9,
        329.8
      ],
      [
        1451.9,
        355.7
      ],
      [
        1259.0,
        355.7
      ],
      [
        1208.6,
        317.7
      ],
      [
        1086.2,
        317.7
      ]
    ]
  },
  {
    "id": "floor-28",
    "kind": "residential",
    "floorNumber": 28,
    "shortCode": "28",
    "label": "Floor 28",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        317.7
      ],
      [
        1208.6,
        317.7
      ],
      [
        1259.0,
        355.7
      ],
      [
        1451.9,
        355.7
      ],
      [
        1451.9,
        380.9
      ],
      [
        1259.0,
        380.9
      ],
      [
        1208.6,
        344.8
      ],
      [
        1086.2,
        344.8
      ]
    ]
  },
  {
    "id": "floor-27",
    "kind": "residential",
    "floorNumber": 27,
    "shortCode": "27",
    "label": "Floor 27",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        344.8
      ],
      [
        1208.6,
        344.8
      ],
      [
        1259.0,
        380.9
      ],
      [
        1451.9,
        380.9
      ],
      [
        1451.9,
        406.1
      ],
      [
        1259.0,
        406.1
      ],
      [
        1208.6,
        371.9
      ],
      [
        1086.2,
        371.9
      ]
    ]
  },
  {
    "id": "floor-26",
    "kind": "residential",
    "floorNumber": 26,
    "shortCode": "26",
    "label": "Floor 26",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        371.9
      ],
      [
        1208.6,
        371.9
      ],
      [
        1259.0,
        406.1
      ],
      [
        1451.9,
        406.1
      ],
      [
        1451.9,
        432.0
      ],
      [
        1259.0,
        432.0
      ],
      [
        1208.6,
        399.0
      ],
      [
        1086.2,
        399.0
      ]
    ]
  },
  {
    "id": "floor-25",
    "kind": "residential",
    "floorNumber": 25,
    "shortCode": "25",
    "label": "Floor 25",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        399.0
      ],
      [
        1208.6,
        399.0
      ],
      [
        1259.0,
        432.0
      ],
      [
        1451.9,
        432.0
      ],
      [
        1451.9,
        457.2
      ],
      [
        1259.0,
        457.2
      ],
      [
        1208.6,
        426.1
      ],
      [
        1086.2,
        426.1
      ]
    ]
  },
  {
    "id": "floor-24",
    "kind": "residential",
    "floorNumber": 24,
    "shortCode": "24",
    "label": "Floor 24",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        426.1
      ],
      [
        1208.6,
        426.1
      ],
      [
        1259.0,
        457.2
      ],
      [
        1451.9,
        457.2
      ],
      [
        1451.9,
        482.4
      ],
      [
        1259.0,
        482.4
      ],
      [
        1208.6,
        453.2
      ],
      [
        1086.2,
        453.2
      ]
    ]
  },
  {
    "id": "floor-23",
    "kind": "residential",
    "floorNumber": 23,
    "shortCode": "23",
    "label": "Floor 23",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        453.2
      ],
      [
        1208.6,
        453.2
      ],
      [
        1259.0,
        482.4
      ],
      [
        1451.9,
        482.4
      ],
      [
        1451.9,
        507.6
      ],
      [
        1259.0,
        507.6
      ],
      [
        1208.6,
        480.3
      ],
      [
        1086.2,
        480.3
      ]
    ]
  },
  {
    "id": "floor-22",
    "kind": "residential",
    "floorNumber": 22,
    "shortCode": "22",
    "label": "Floor 22",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        480.3
      ],
      [
        1208.6,
        480.3
      ],
      [
        1259.0,
        507.6
      ],
      [
        1451.9,
        507.6
      ],
      [
        1451.9,
        532.8
      ],
      [
        1259.0,
        532.8
      ],
      [
        1208.6,
        507.4
      ],
      [
        1086.2,
        507.4
      ]
    ]
  },
  {
    "id": "floor-21",
    "kind": "residential",
    "floorNumber": 21,
    "shortCode": "21",
    "label": "Floor 21",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        507.4
      ],
      [
        1208.6,
        507.4
      ],
      [
        1259.0,
        532.8
      ],
      [
        1451.9,
        532.8
      ],
      [
        1451.9,
        558.0
      ],
      [
        1259.0,
        558.0
      ],
      [
        1208.6,
        534.5
      ],
      [
        1086.2,
        534.5
      ]
    ]
  },
  {
    "id": "floor-20",
    "kind": "residential",
    "floorNumber": 20,
    "shortCode": "20",
    "label": "Floor 20",
    "eyebrow": "High-Rise Horizon \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        534.5
      ],
      [
        1208.6,
        534.5
      ],
      [
        1259.0,
        558.0
      ],
      [
        1451.9,
        558.0
      ],
      [
        1451.9,
        583.2
      ],
      [
        1259.0,
        583.2
      ],
      [
        1208.6,
        561.6
      ],
      [
        1086.2,
        561.6
      ]
    ]
  },
  {
    "id": "floor-19",
    "kind": "residential",
    "floorNumber": 19,
    "shortCode": "19",
    "label": "Floor 19",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        561.6
      ],
      [
        1208.6,
        561.6
      ],
      [
        1259.0,
        583.2
      ],
      [
        1451.9,
        583.2
      ],
      [
        1451.9,
        608.4
      ],
      [
        1259.0,
        608.4
      ],
      [
        1208.6,
        588.7
      ],
      [
        1086.2,
        588.7
      ]
    ]
  },
  {
    "id": "floor-18",
    "kind": "residential",
    "floorNumber": 18,
    "shortCode": "18",
    "label": "Floor 18",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        588.7
      ],
      [
        1208.6,
        588.7
      ],
      [
        1259.0,
        608.4
      ],
      [
        1451.9,
        608.4
      ],
      [
        1451.9,
        633.6
      ],
      [
        1259.0,
        633.6
      ],
      [
        1208.6,
        615.8
      ],
      [
        1086.2,
        615.8
      ]
    ]
  },
  {
    "id": "floor-17",
    "kind": "residential",
    "floorNumber": 17,
    "shortCode": "17",
    "label": "Floor 17",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        615.8
      ],
      [
        1208.6,
        615.8
      ],
      [
        1259.0,
        633.6
      ],
      [
        1451.9,
        633.6
      ],
      [
        1451.9,
        658.8
      ],
      [
        1259.0,
        658.8
      ],
      [
        1208.6,
        642.9
      ],
      [
        1086.2,
        642.9
      ]
    ]
  },
  {
    "id": "floor-16",
    "kind": "residential",
    "floorNumber": 16,
    "shortCode": "16",
    "label": "Floor 16",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        642.9
      ],
      [
        1208.6,
        642.9
      ],
      [
        1259.0,
        658.8
      ],
      [
        1451.9,
        658.8
      ],
      [
        1451.9,
        683.3
      ],
      [
        1259.0,
        683.3
      ],
      [
        1208.6,
        670.0
      ],
      [
        1086.2,
        670.0
      ]
    ]
  },
  {
    "id": "floor-15",
    "kind": "residential",
    "floorNumber": 15,
    "shortCode": "15",
    "label": "Floor 15",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        670.0
      ],
      [
        1208.6,
        670.0
      ],
      [
        1259.0,
        683.3
      ],
      [
        1451.9,
        683.3
      ],
      [
        1451.9,
        709.2
      ],
      [
        1259.0,
        709.2
      ],
      [
        1208.6,
        697.1
      ],
      [
        1086.2,
        697.1
      ]
    ]
  },
  {
    "id": "floor-14",
    "kind": "residential",
    "floorNumber": 14,
    "shortCode": "14",
    "label": "Floor 14",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        697.1
      ],
      [
        1208.6,
        697.1
      ],
      [
        1259.0,
        709.2
      ],
      [
        1451.9,
        709.2
      ],
      [
        1451.9,
        733.7
      ],
      [
        1259.0,
        733.7
      ],
      [
        1208.6,
        724.2
      ],
      [
        1086.2,
        724.2
      ]
    ]
  },
  {
    "id": "floor-13",
    "kind": "residential",
    "floorNumber": 13,
    "shortCode": "13",
    "label": "Floor 13",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        724.2
      ],
      [
        1208.6,
        724.2
      ],
      [
        1259.0,
        733.7
      ],
      [
        1451.9,
        733.7
      ],
      [
        1451.9,
        758.2
      ],
      [
        1259.0,
        758.2
      ],
      [
        1208.6,
        751.2
      ],
      [
        1086.2,
        751.2
      ]
    ]
  },
  {
    "id": "floor-12",
    "kind": "residential",
    "floorNumber": 12,
    "shortCode": "12",
    "label": "Floor 12",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        751.2
      ],
      [
        1208.6,
        751.2
      ],
      [
        1259.0,
        758.2
      ],
      [
        1451.9,
        758.2
      ],
      [
        1451.9,
        783.4
      ],
      [
        1259.0,
        783.4
      ],
      [
        1208.6,
        778.3
      ],
      [
        1086.2,
        778.3
      ]
    ]
  },
  {
    "id": "floor-11",
    "kind": "residential",
    "floorNumber": 11,
    "shortCode": "11",
    "label": "Floor 11",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        778.3
      ],
      [
        1208.6,
        778.3
      ],
      [
        1259.0,
        783.4
      ],
      [
        1451.9,
        783.4
      ],
      [
        1451.9,
        808.6
      ],
      [
        1259.0,
        808.6
      ],
      [
        1208.6,
        805.4
      ],
      [
        1086.2,
        805.4
      ]
    ]
  },
  {
    "id": "floor-10",
    "kind": "residential",
    "floorNumber": 10,
    "shortCode": "10",
    "label": "Floor 10",
    "eyebrow": "Mid-Rise Vista \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        805.4
      ],
      [
        1208.6,
        805.4
      ],
      [
        1259.0,
        808.6
      ],
      [
        1449.0,
        808.6
      ],
      [
        1449.0,
        833.8
      ],
      [
        1259.0,
        833.8
      ],
      [
        1208.6,
        832.5
      ],
      [
        1086.2,
        832.5
      ]
    ]
  },
  {
    "id": "floor-9",
    "kind": "residential",
    "floorNumber": 9,
    "shortCode": "9",
    "label": "Floor 9",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        832.5
      ],
      [
        1208.6,
        832.5
      ],
      [
        1259.0,
        833.8
      ],
      [
        1449.0,
        833.8
      ],
      [
        1449.0,
        859.0
      ],
      [
        1259.0,
        859.0
      ],
      [
        1208.6,
        859.6
      ],
      [
        1086.2,
        859.6
      ]
    ]
  },
  {
    "id": "floor-8",
    "kind": "residential",
    "floorNumber": 8,
    "shortCode": "8",
    "label": "Floor 8",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        859.6
      ],
      [
        1208.6,
        859.6
      ],
      [
        1259.0,
        859.0
      ],
      [
        1449.0,
        859.0
      ],
      [
        1449.0,
        884.2
      ],
      [
        1259.0,
        884.2
      ],
      [
        1208.6,
        886.7
      ],
      [
        1086.2,
        886.7
      ]
    ]
  },
  {
    "id": "floor-7",
    "kind": "residential",
    "floorNumber": 7,
    "shortCode": "7",
    "label": "Floor 7",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        886.7
      ],
      [
        1208.6,
        886.7
      ],
      [
        1259.0,
        884.2
      ],
      [
        1449.0,
        884.2
      ],
      [
        1449.0,
        908.6
      ],
      [
        1259.0,
        908.6
      ],
      [
        1208.6,
        913.8
      ],
      [
        1086.2,
        913.8
      ]
    ]
  },
  {
    "id": "floor-6",
    "kind": "residential",
    "floorNumber": 6,
    "shortCode": "6",
    "label": "Floor 6",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        913.8
      ],
      [
        1208.6,
        913.8
      ],
      [
        1259.0,
        908.6
      ],
      [
        1449.0,
        908.6
      ],
      [
        1449.0,
        934.6
      ],
      [
        1259.0,
        934.6
      ],
      [
        1208.6,
        940.9
      ],
      [
        1086.2,
        940.9
      ]
    ]
  },
  {
    "id": "floor-5",
    "kind": "residential",
    "floorNumber": 5,
    "shortCode": "5",
    "label": "Floor 5",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        940.9
      ],
      [
        1208.6,
        940.9
      ],
      [
        1259.0,
        934.6
      ],
      [
        1449.0,
        934.6
      ],
      [
        1449.0,
        954.0
      ],
      [
        1259.0,
        954.0
      ],
      [
        1208.6,
        968.0
      ],
      [
        1086.2,
        968.0
      ]
    ]
  },
  {
    "id": "floor-4",
    "kind": "residential",
    "floorNumber": 4,
    "shortCode": "4",
    "label": "Floor 4",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        968.0
      ],
      [
        1208.6,
        968.0
      ],
      [
        1259.0,
        954.0
      ],
      [
        1449.0,
        954.0
      ],
      [
        1449.0,
        978.5
      ],
      [
        1259.0,
        978.5
      ],
      [
        1208.6,
        995.1
      ],
      [
        1086.2,
        995.1
      ]
    ]
  },
  {
    "id": "floor-3",
    "kind": "residential",
    "floorNumber": 3,
    "shortCode": "3",
    "label": "Floor 3",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        995.1
      ],
      [
        1208.6,
        995.1
      ],
      [
        1259.0,
        978.5
      ],
      [
        1449.0,
        978.5
      ],
      [
        1449.0,
        1002.2
      ],
      [
        1259.0,
        1002.2
      ],
      [
        1208.6,
        1022.2
      ],
      [
        1086.2,
        1022.2
      ]
    ]
  },
  {
    "id": "floor-2",
    "kind": "residential",
    "floorNumber": 2,
    "shortCode": "2",
    "label": "Floor 2",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        1022.2
      ],
      [
        1208.6,
        1022.2
      ],
      [
        1259.0,
        1002.2
      ],
      [
        1449.0,
        1002.2
      ],
      [
        1449.0,
        1026.7
      ],
      [
        1259.0,
        1026.7
      ],
      [
        1208.6,
        1049.3
      ],
      [
        1086.2,
        1049.3
      ]
    ]
  },
  {
    "id": "floor-1",
    "kind": "residential",
    "floorNumber": 1,
    "shortCode": "1",
    "label": "Floor 1",
    "eyebrow": "Lower Sanctuary \u00b7 Typical Residential Floor",
    "subtitle": "4 Residences / Floor \u00b7 2 BHK (500+ sq.ft.) & 3 BHK (825+ sq.ft.) \u00b7 2D Plans & 3D Isometric",
    "linkedView": "floor",
    "points": [
      [
        1086.2,
        1049.3
      ],
      [
        1208.6,
        1049.3
      ],
      [
        1259.0,
        1026.7
      ],
      [
        1449.0,
        1026.7
      ],
      [
        1449.0,
        1057.0
      ],
      [
        1259.0,
        1057.0
      ],
      [
        1208.6,
        1076.4
      ],
      [
        1086.2,
        1076.4
      ]
    ]
  },
  {
    "id": "podium",
    "kind": "podium",
    "shortCode": "PODIUM",
    "label": "Podium Amenity Deck",
    "eyebrow": "Elevated Aqua & Wellness Sanctuary",
    "subtitle": "19-Zone Podium Master Plan \u00b7 Pool, Multiplay Court, Yoga Deck, Toddlers Grove & Amphitheatre",
    "linkedView": "podium",
    "points": [
      [
        884.6,
        1071.4
      ],
      [
        1086.2,
        1076.4
      ],
      [
        1208.6,
        1076.4
      ],
      [
        1259.0,
        1057.0
      ],
      [
        1449.0,
        1057.0
      ],
      [
        1611.8,
        1100.2
      ],
      [
        1619.0,
        1118.9
      ],
      [
        1076.8,
        1113.1
      ],
      [
        880.2,
        1117.4
      ]
    ]
  },
  {
    "id": "podium-mlcp",
    "kind": "podium",
    "shortCode": "PODIUM",
    "label": "Podium & Car Core",
    "eyebrow": "Automated Arrival & Podium Wing",
    "subtitle": "Multi-level podium stack, entry ramps, society office & driver amenities",
    "linkedView": "podium",
    "points": [
      [
        878.8,
        1117.4
      ],
      [
        1067.4,
        1116.0
      ],
      [
        1037.2,
        1235.5
      ],
      [
        875.9,
        1242.7
      ]
    ]
  },
  {
    "id": "retail-3",
    "kind": "retail",
    "shortCode": "RETAIL",
    "label": "Retail Level 03",
    "eyebrow": "Upper Commercial Gallery \u00b7 Level 03",
    "subtitle": "Panoramic double-glazed boutique lounge & corporate showrooms",
    "linkedView": "retail",
    "points": [
      [
        1069.6,
        1116.0
      ],
      [
        1619.0,
        1118.9
      ],
      [
        1631.2,
        1156.3
      ],
      [
        1060.2,
        1154.9
      ]
    ]
  },
  {
    "id": "retail-2",
    "kind": "retail",
    "shortCode": "RETAIL",
    "label": "Retail Level 02",
    "eyebrow": "Mid Commercial Gallery \u00b7 Level 02",
    "subtitle": "Curated high-street lifestyle & showroom bays facing Traffic Garden",
    "linkedView": "retail",
    "points": [
      [
        1060.2,
        1156.3
      ],
      [
        1631.2,
        1157.8
      ],
      [
        1643.4,
        1193.8
      ],
      [
        1050.2,
        1192.3
      ]
    ]
  },
  {
    "id": "retail-1",
    "kind": "retail",
    "shortCode": "RETAIL",
    "label": "Retail Level 01",
    "eyebrow": "Lower Retail Plaza \u00b7 Level 01",
    "subtitle": "Flagship showroom frontage with sculpted aluminum louver surround",
    "linkedView": "retail",
    "points": [
      [
        1050.2,
        1193.8
      ],
      [
        1643.4,
        1195.2
      ],
      [
        1655.0,
        1235.5
      ],
      [
        1037.2,
        1234.1
      ]
    ]
  },
  {
    "id": "retail-arcade",
    "kind": "retail",
    "shortCode": "RETAIL",
    "label": "Retail Arcade",
    "eyebrow": "Canopy Retail Promenade",
    "subtitle": "6-bay illuminated retail promenade framed by golden jali arches",
    "linkedView": "retail",
    "points": [
      [
        981.0,
        1237.0
      ],
      [
        1669.4,
        1238.4
      ],
      [
        1682.3,
        1285.2
      ],
      [
        965.2,
        1285.2
      ]
    ]
  },
  {
    "id": "ground",
    "kind": "ground",
    "shortCode": "GROUND",
    "label": "Ground Arrival",
    "eyebrow": "Ground Floor & Portico",
    "subtitle": "Grand arrival driveway, twin car lifts, double-height lobby & 6 retail storefronts",
    "linkedView": "ground",
    "points": [
      [
        954.4,
        1285.9
      ],
      [
        1686.6,
        1285.9
      ],
      [
        1693.8,
        1333.4
      ],
      [
        943.6,
        1333.4
      ]
    ]
  }
];

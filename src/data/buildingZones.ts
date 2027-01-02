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
        1245.0,
        152.0
      ],
      [
        1248.0,
        152.0
      ],
      [
        1250.0,
        198.0
      ],
      [
        1292.0,
        268.0
      ],
      [
        1296.0,
        286.0
      ],
      [
        1296.0,
        304.0
      ],
      [
        1314.0,
        316.0
      ],
      [
        1315.0,
        336.0
      ],
      [
        1365.0,
        314.0
      ],
      [
        1408.0,
        310.0
      ],
      [
        1436.0,
        315.0
      ],
      [
        1439.0,
        344.2
      ],
      [
        1365.0,
        343.8
      ],
      [
        1295.0,
        351.1
      ],
      [
        1225.0,
        351.2
      ],
      [
        1148.0,
        278.2
      ],
      [
        1087.0,
        286.2
      ],
      [
        1087.0,
        253.0
      ],
      [
        1115.0,
        239.0
      ],
      [
        1142.0,
        236.0
      ],
      [
        1164.0,
        243.0
      ],
      [
        1193.0,
        268.0
      ],
      [
        1205.0,
        244.0
      ],
      [
        1242.0,
        198.0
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
        1087.0,
        286.2
      ],
      [
        1148.0,
        278.2
      ],
      [
        1225.0,
        351.2
      ],
      [
        1295.0,
        351.1
      ],
      [
        1365.0,
        343.8
      ],
      [
        1439.0,
        344.2
      ],
      [
        1438.8,
        368.4
      ],
      [
        1365.0,
        368.0
      ],
      [
        1295.0,
        375.5
      ],
      [
        1225.0,
        375.3
      ],
      [
        1148.0,
        304.6
      ],
      [
        1087.0,
        312.3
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
        1087.0,
        312.3
      ],
      [
        1148.0,
        304.6
      ],
      [
        1225.0,
        375.3
      ],
      [
        1295.0,
        375.5
      ],
      [
        1365.0,
        368.0
      ],
      [
        1438.8,
        368.4
      ],
      [
        1438.6,
        392.6
      ],
      [
        1365.0,
        392.1
      ],
      [
        1295.0,
        399.8
      ],
      [
        1225.0,
        399.4
      ],
      [
        1148.0,
        330.9
      ],
      [
        1087.0,
        338.4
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
        1087.0,
        338.4
      ],
      [
        1148.0,
        330.9
      ],
      [
        1225.0,
        399.4
      ],
      [
        1295.0,
        399.8
      ],
      [
        1365.0,
        392.1
      ],
      [
        1438.6,
        392.6
      ],
      [
        1438.4,
        416.9
      ],
      [
        1365.0,
        416.3
      ],
      [
        1295.0,
        424.1
      ],
      [
        1225.0,
        423.7
      ],
      [
        1148.0,
        357.2
      ],
      [
        1087.0,
        364.4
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
        1087.0,
        364.4
      ],
      [
        1148.0,
        357.2
      ],
      [
        1225.0,
        423.7
      ],
      [
        1295.0,
        424.1
      ],
      [
        1365.0,
        416.3
      ],
      [
        1438.4,
        416.9
      ],
      [
        1438.2,
        441.2
      ],
      [
        1365.0,
        440.6
      ],
      [
        1295.0,
        448.5
      ],
      [
        1225.0,
        448.0
      ],
      [
        1148.0,
        383.5
      ],
      [
        1087.0,
        390.4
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
        1087.0,
        390.4
      ],
      [
        1148.0,
        383.5
      ],
      [
        1225.0,
        448.0
      ],
      [
        1295.0,
        448.5
      ],
      [
        1365.0,
        440.6
      ],
      [
        1438.2,
        441.2
      ],
      [
        1438.0,
        465.5
      ],
      [
        1365.0,
        464.8
      ],
      [
        1295.0,
        472.8
      ],
      [
        1225.0,
        470.9
      ],
      [
        1148.0,
        409.8
      ],
      [
        1087.0,
        416.5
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
        1087.0,
        416.5
      ],
      [
        1148.0,
        409.8
      ],
      [
        1225.0,
        470.9
      ],
      [
        1295.0,
        472.8
      ],
      [
        1365.0,
        464.8
      ],
      [
        1438.0,
        465.5
      ],
      [
        1437.8,
        489.8
      ],
      [
        1365.0,
        489.1
      ],
      [
        1295.0,
        497.1
      ],
      [
        1225.0,
        493.8
      ],
      [
        1148.0,
        436.1
      ],
      [
        1087.0,
        442.5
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
        1087.0,
        442.5
      ],
      [
        1148.0,
        436.1
      ],
      [
        1225.0,
        493.8
      ],
      [
        1295.0,
        497.1
      ],
      [
        1365.0,
        489.1
      ],
      [
        1437.8,
        489.8
      ],
      [
        1437.6,
        514.2
      ],
      [
        1365.0,
        513.3
      ],
      [
        1295.0,
        521.4
      ],
      [
        1225.0,
        516.9
      ],
      [
        1148.0,
        462.4
      ],
      [
        1087.0,
        468.5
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
        1087.0,
        468.5
      ],
      [
        1148.0,
        462.4
      ],
      [
        1225.0,
        516.9
      ],
      [
        1295.0,
        521.4
      ],
      [
        1365.0,
        513.3
      ],
      [
        1437.6,
        514.2
      ],
      [
        1437.4,
        538.5
      ],
      [
        1365.0,
        537.6
      ],
      [
        1295.0,
        545.7
      ],
      [
        1225.0,
        540.0
      ],
      [
        1148.0,
        488.7
      ],
      [
        1087.0,
        494.6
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
        1087.0,
        494.6
      ],
      [
        1148.0,
        488.7
      ],
      [
        1225.0,
        540.0
      ],
      [
        1295.0,
        545.7
      ],
      [
        1365.0,
        537.6
      ],
      [
        1437.4,
        538.5
      ],
      [
        1437.2,
        562.9
      ],
      [
        1365.0,
        562.0
      ],
      [
        1295.0,
        570.0
      ],
      [
        1225.0,
        563.3
      ],
      [
        1148.0,
        514.9
      ],
      [
        1087.0,
        520.5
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
        1087.0,
        520.5
      ],
      [
        1148.0,
        514.9
      ],
      [
        1225.0,
        563.3
      ],
      [
        1295.0,
        570.0
      ],
      [
        1365.0,
        562.0
      ],
      [
        1437.2,
        562.9
      ],
      [
        1437.0,
        587.3
      ],
      [
        1365.0,
        586.3
      ],
      [
        1295.0,
        594.3
      ],
      [
        1225.0,
        586.7
      ],
      [
        1148.0,
        541.2
      ],
      [
        1087.0,
        546.5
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
        1087.0,
        546.5
      ],
      [
        1148.0,
        541.2
      ],
      [
        1225.0,
        586.7
      ],
      [
        1295.0,
        594.3
      ],
      [
        1365.0,
        586.3
      ],
      [
        1437.0,
        587.3
      ],
      [
        1436.8,
        611.7
      ],
      [
        1365.0,
        610.7
      ],
      [
        1295.0,
        618.6
      ],
      [
        1225.0,
        610.1
      ],
      [
        1148.0,
        567.4
      ],
      [
        1087.0,
        572.5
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
        1087.0,
        572.5
      ],
      [
        1148.0,
        567.4
      ],
      [
        1225.0,
        610.1
      ],
      [
        1295.0,
        618.6
      ],
      [
        1365.0,
        610.7
      ],
      [
        1436.8,
        611.7
      ],
      [
        1436.6,
        636.2
      ],
      [
        1365.0,
        635.0
      ],
      [
        1295.0,
        642.8
      ],
      [
        1225.0,
        633.7
      ],
      [
        1148.0,
        593.6
      ],
      [
        1087.0,
        598.4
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
        1087.0,
        598.4
      ],
      [
        1148.0,
        593.6
      ],
      [
        1225.0,
        633.7
      ],
      [
        1295.0,
        642.8
      ],
      [
        1365.0,
        635.0
      ],
      [
        1436.6,
        636.2
      ],
      [
        1436.4,
        660.6
      ],
      [
        1365.0,
        659.4
      ],
      [
        1295.0,
        667.1
      ],
      [
        1225.0,
        657.4
      ],
      [
        1148.0,
        619.9
      ],
      [
        1087.0,
        624.4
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
        1087.0,
        624.4
      ],
      [
        1148.0,
        619.9
      ],
      [
        1225.0,
        657.4
      ],
      [
        1295.0,
        667.1
      ],
      [
        1365.0,
        659.4
      ],
      [
        1436.4,
        660.6
      ],
      [
        1436.2,
        685.1
      ],
      [
        1365.0,
        683.8
      ],
      [
        1295.0,
        691.4
      ],
      [
        1225.0,
        681.2
      ],
      [
        1148.0,
        646.1
      ],
      [
        1087.0,
        650.4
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
        1087.0,
        650.4
      ],
      [
        1148.0,
        646.1
      ],
      [
        1225.0,
        681.2
      ],
      [
        1295.0,
        691.4
      ],
      [
        1365.0,
        683.8
      ],
      [
        1436.2,
        685.1
      ],
      [
        1436.0,
        709.6
      ],
      [
        1365.0,
        708.3
      ],
      [
        1295.0,
        715.6
      ],
      [
        1225.0,
        705.1
      ],
      [
        1148.0,
        672.3
      ],
      [
        1087.0,
        676.3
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
        1087.0,
        676.3
      ],
      [
        1148.0,
        672.3
      ],
      [
        1225.0,
        705.1
      ],
      [
        1295.0,
        715.6
      ],
      [
        1365.0,
        708.3
      ],
      [
        1436.0,
        709.6
      ],
      [
        1435.8,
        734.1
      ],
      [
        1365.0,
        732.7
      ],
      [
        1295.0,
        739.8
      ],
      [
        1225.0,
        729.1
      ],
      [
        1148.0,
        698.5
      ],
      [
        1087.0,
        702.2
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
        1087.0,
        702.2
      ],
      [
        1148.0,
        698.5
      ],
      [
        1225.0,
        729.1
      ],
      [
        1295.0,
        739.8
      ],
      [
        1365.0,
        732.7
      ],
      [
        1435.8,
        734.1
      ],
      [
        1435.6,
        758.6
      ],
      [
        1365.0,
        757.2
      ],
      [
        1295.0,
        764.1
      ],
      [
        1225.0,
        753.2
      ],
      [
        1148.0,
        724.6
      ],
      [
        1087.0,
        728.1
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
        1087.0,
        728.1
      ],
      [
        1148.0,
        724.6
      ],
      [
        1225.0,
        753.2
      ],
      [
        1295.0,
        764.1
      ],
      [
        1365.0,
        757.2
      ],
      [
        1435.6,
        758.6
      ],
      [
        1435.4,
        783.2
      ],
      [
        1365.0,
        781.7
      ],
      [
        1295.0,
        788.3
      ],
      [
        1225.0,
        777.4
      ],
      [
        1148.0,
        750.8
      ],
      [
        1087.0,
        754.0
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
        1087.0,
        754.0
      ],
      [
        1148.0,
        750.8
      ],
      [
        1225.0,
        777.4
      ],
      [
        1295.0,
        788.3
      ],
      [
        1365.0,
        781.7
      ],
      [
        1435.4,
        783.2
      ],
      [
        1435.2,
        807.8
      ],
      [
        1365.0,
        806.2
      ],
      [
        1295.0,
        812.5
      ],
      [
        1225.0,
        801.7
      ],
      [
        1148.0,
        777.0
      ],
      [
        1087.0,
        779.9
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
        1087.0,
        779.9
      ],
      [
        1148.0,
        777.0
      ],
      [
        1225.0,
        801.7
      ],
      [
        1295.0,
        812.5
      ],
      [
        1365.0,
        806.2
      ],
      [
        1435.2,
        807.8
      ],
      [
        1435.0,
        832.4
      ],
      [
        1365.0,
        830.7
      ],
      [
        1295.0,
        836.8
      ],
      [
        1225.0,
        826.2
      ],
      [
        1148.0,
        803.1
      ],
      [
        1087.0,
        805.8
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
        1087.0,
        805.8
      ],
      [
        1148.0,
        803.1
      ],
      [
        1225.0,
        826.2
      ],
      [
        1295.0,
        836.8
      ],
      [
        1365.0,
        830.7
      ],
      [
        1435.0,
        832.4
      ],
      [
        1434.8,
        857.0
      ],
      [
        1365.0,
        855.3
      ],
      [
        1295.0,
        861.0
      ],
      [
        1225.0,
        850.7
      ],
      [
        1148.0,
        829.3
      ],
      [
        1087.0,
        831.7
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
        1087.0,
        831.7
      ],
      [
        1148.0,
        829.3
      ],
      [
        1225.0,
        850.7
      ],
      [
        1295.0,
        861.0
      ],
      [
        1365.0,
        855.3
      ],
      [
        1434.8,
        857.0
      ],
      [
        1434.6,
        881.6
      ],
      [
        1365.0,
        879.8
      ],
      [
        1295.0,
        885.2
      ],
      [
        1225.0,
        875.3
      ],
      [
        1148.0,
        855.4
      ],
      [
        1087.0,
        857.5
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
        1087.0,
        857.5
      ],
      [
        1148.0,
        855.4
      ],
      [
        1225.0,
        875.3
      ],
      [
        1295.0,
        885.2
      ],
      [
        1365.0,
        879.8
      ],
      [
        1434.6,
        881.6
      ],
      [
        1434.4,
        906.3
      ],
      [
        1365.0,
        904.4
      ],
      [
        1295.0,
        909.4
      ],
      [
        1225.0,
        900.1
      ],
      [
        1148.0,
        881.5
      ],
      [
        1087.0,
        883.4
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
        1087.0,
        883.4
      ],
      [
        1148.0,
        881.5
      ],
      [
        1225.0,
        900.1
      ],
      [
        1295.0,
        909.4
      ],
      [
        1365.0,
        904.4
      ],
      [
        1434.4,
        906.3
      ],
      [
        1434.2,
        930.9
      ],
      [
        1365.0,
        929.0
      ],
      [
        1295.0,
        933.5
      ],
      [
        1225.0,
        924.9
      ],
      [
        1148.0,
        907.6
      ],
      [
        1087.0,
        909.2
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
        1087.0,
        909.2
      ],
      [
        1148.0,
        907.6
      ],
      [
        1225.0,
        924.9
      ],
      [
        1295.0,
        933.5
      ],
      [
        1365.0,
        929.0
      ],
      [
        1434.2,
        930.9
      ],
      [
        1434.0,
        955.6
      ],
      [
        1365.0,
        953.6
      ],
      [
        1295.0,
        957.7
      ],
      [
        1225.0,
        949.9
      ],
      [
        1148.0,
        933.7
      ],
      [
        1087.0,
        935.0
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
        1087.0,
        935.0
      ],
      [
        1148.0,
        933.7
      ],
      [
        1225.0,
        949.9
      ],
      [
        1295.0,
        957.7
      ],
      [
        1365.0,
        953.6
      ],
      [
        1434.0,
        955.6
      ],
      [
        1433.8,
        980.3
      ],
      [
        1365.0,
        978.3
      ],
      [
        1295.0,
        981.9
      ],
      [
        1225.0,
        974.9
      ],
      [
        1148.0,
        959.8
      ],
      [
        1087.0,
        960.9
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
        1087.0,
        960.9
      ],
      [
        1148.0,
        959.8
      ],
      [
        1225.0,
        974.9
      ],
      [
        1295.0,
        981.9
      ],
      [
        1365.0,
        978.3
      ],
      [
        1433.8,
        980.3
      ],
      [
        1433.6,
        1005.0
      ],
      [
        1365.0,
        1003.0
      ],
      [
        1295.0,
        1006.1
      ],
      [
        1225.0,
        1000.1
      ],
      [
        1148.0,
        985.9
      ],
      [
        1087.0,
        986.7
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
        1087.0,
        986.7
      ],
      [
        1148.0,
        985.9
      ],
      [
        1225.0,
        1000.1
      ],
      [
        1295.0,
        1006.1
      ],
      [
        1365.0,
        1003.0
      ],
      [
        1433.6,
        1005.0
      ],
      [
        1433.4,
        1029.8
      ],
      [
        1365.0,
        1027.6
      ],
      [
        1295.0,
        1030.2
      ],
      [
        1225.0,
        1025.4
      ],
      [
        1148.0,
        1012.0
      ],
      [
        1087.0,
        1012.5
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
        1087.0,
        1012.5
      ],
      [
        1148.0,
        1012.0
      ],
      [
        1225.0,
        1025.4
      ],
      [
        1295.0,
        1030.2
      ],
      [
        1365.0,
        1027.6
      ],
      [
        1433.4,
        1029.8
      ],
      [
        1433.2,
        1054.5
      ],
      [
        1365.0,
        1052.3
      ],
      [
        1295.0,
        1054.4
      ],
      [
        1225.0,
        1050.8
      ],
      [
        1148.0,
        1038.0
      ],
      [
        1087.0,
        1038.3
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
        1087.0,
        1038.3
      ],
      [
        1148.0,
        1038.0
      ],
      [
        1225.0,
        1050.8
      ],
      [
        1295.0,
        1054.4
      ],
      [
        1365.0,
        1052.3
      ],
      [
        1433.2,
        1054.5
      ],
      [
        1433.0,
        1079.3
      ],
      [
        1365.0,
        1077.1
      ],
      [
        1295.0,
        1078.5
      ],
      [
        1225.0,
        1076.2
      ],
      [
        1148.0,
        1064.1
      ],
      [
        1087.0,
        1064.1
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
        875.0,
        1072.0
      ],
      [
        1045.0,
        1066.0
      ],
      [
        1114.0,
        1060.0
      ],
      [
        1295.0,
        1068.0
      ],
      [
        1542.0,
        1079.0
      ],
      [
        1556.0,
        1104.0
      ],
      [
        1495.0,
        1103.0
      ],
      [
        1162.0,
        1091.0
      ],
      [
        1092.0,
        1091.0
      ],
      [
        866.0,
        1088.0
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
        866.0,
        1088.0
      ],
      [
        1092.0,
        1091.0
      ],
      [
        1082.0,
        1134.0
      ],
      [
        1074.0,
        1173.0
      ],
      [
        1064.0,
        1210.0
      ],
      [
        1008.0,
        1210.0
      ],
      [
        996.0,
        1256.0
      ],
      [
        986.0,
        1288.0
      ],
      [
        866.0,
        1288.0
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
        1092.0,
        1091.0
      ],
      [
        1556.0,
        1104.0
      ],
      [
        1572.0,
        1138.0
      ],
      [
        1082.0,
        1134.0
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
        1082.0,
        1134.0
      ],
      [
        1572.0,
        1138.0
      ],
      [
        1588.0,
        1175.0
      ],
      [
        1074.0,
        1173.0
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
        1074.0,
        1173.0
      ],
      [
        1588.0,
        1175.0
      ],
      [
        1604.0,
        1210.0
      ],
      [
        1064.0,
        1210.0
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
        1008.0,
        1210.0
      ],
      [
        1626.0,
        1210.0
      ],
      [
        1642.0,
        1256.0
      ],
      [
        996.0,
        1256.0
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
        996.0,
        1256.0
      ],
      [
        1642.0,
        1256.0
      ],
      [
        1656.0,
        1292.0
      ],
      [
        985.0,
        1292.0
      ]
    ]
  }
];

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Check,
  Compass,
  Copy,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import {
  MAP_3D_LANDMARKS,
  MAP_PARKS,
  MAP_ROADS,
  SURROUNDING_BUILDINGS,
  type Map3DLandmark,
  type MapLandmarkCategory,
} from '../data/neighborhood3dData';
import { projectData } from '../data/projectData';

interface Neighborhood3DMapProps {
  initialSkyMode?: 'morning' | 'sunset';
}

interface ProjectedPin {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

const CATEGORIES: {
  id: MapLandmarkCategory;
  label: string;
  shortLabel: string;
  dotColor: string;
}[] = [
  { id: 'overview', label: 'All Overview', shortLabel: 'Overview', dotColor: '#e2c07d' },
  { id: 'parks', label: 'Parks & Green', shortLabel: 'Parks', dotColor: '#4ade80' },
  { id: 'transit', label: 'Transit & Metro', shortLabel: 'Transit', dotColor: '#fb7185' },
  { id: 'schools', label: 'Schools', shortLabel: 'Schools', dotColor: '#60a5fa' },
  { id: 'hospitals', label: 'Hospitals', shortLabel: 'Hospitals', dotColor: '#f87171' },
  { id: 'shopping', label: 'Shopping & Mall', shortLabel: 'Shopping', dotColor: '#f59e0b' },
  { id: 'connectivity', label: 'Highways & Links', shortLabel: 'Connectivity', dotColor: '#38bdf8' },
];

type CameraPresetId = 'aerial' | 'front-park' | 'metro-highway' | 'creek-vista';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: {
    label: 'Aerial Panorama',
    pos: [18, 28, 35],
    target: [0, 3.0, -3],
  },
  'front-park': {
    label: 'Traffic Garden Front',
    pos: [-16, 10.5, -18],
    target: [0, 4.2, -1],
  },
  'metro-highway': {
    label: 'NH-48 & Metro 9',
    pos: [43, 18, 17],
    target: [8, 2.4, 0],
  },
  'creek-vista': {
    label: 'Creek & Yeoor Vista',
    pos: [-24, 15, 22],
    target: [8, 2.5, -18],
  },
};

function pointInPolygon(x: number, z: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const zi = poly[i][1];
    const xj = poly[j][0];
    const zj = poly[j][1];
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function buildRibbonGeometry(
  pts: [number, number][],
  width: number,
  y: number,
  segmentsPerSpan = 14
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z)));
  const count = Math.max(24, (pts.length - 1) * segmentsPerSpan);
  const sampled = curve.getPoints(count);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfW = width / 2;

  for (let i = 0; i < sampled.length; i++) {
    const p = sampled[i];
    const prev = sampled[Math.max(0, i - 1)];
    const next = sampled[Math.min(sampled.length - 1, i + 1)];
    const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
    const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const left = p.clone().addScaledVector(perp, halfW);
    const right = p.clone().addScaledVector(perp, -halfW);
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    const v = i / (sampled.length - 1);
    uvs.push(0, v, 1, v);

    if (i < sampled.length - 1) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildEkaantaElevationMesh(isSunset: boolean): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, 0, 0);

  const champagneMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xe8d0a2 : 0xf2e8d5,
    roughness: 0.34,
    metalness: 0.18,
  });
  const warmStoneMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xc29e70 : 0xd5c8b4,
    roughness: 0.45,
    metalness: 0.12,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xdab464,
    roughness: 0.25,
    metalness: 0.68,
    emissive: new THREE.Color(0x5a3e10),
    emissiveIntensity: isSunset ? 0.35 : 0.14,
  });
  const glazedRetailMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xffcf7a : 0x8db6ca,
    roughness: 0.15,
    metalness: 0.5,
    emissive: new THREE.Color(isSunset ? 0xff9f2e : 0x1e3b4d),
    emissiveIntensity: isSunset ? 0.85 : 0.25,
  });
  const glassSpineMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x1e2838 : 0x2c4b61,
    roughness: 0.14,
    metalness: 0.72,
    emissive: new THREE.Color(isSunset ? 0xd99b43 : 0x122635),
    emissiveIntensity: isSunset ? 0.32 : 0.15,
  });
  const windowBandMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xffe4a8 : 0x9ec1d6,
    roughness: 0.2,
    metalness: 0.45,
    emissive: new THREE.Color(isSunset ? 0xf5a638 : 0x264459),
    emissiveIntensity: isSunset ? 0.58 : 0.16,
  });
  const skyClubGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd782,
    roughness: 0.18,
    metalness: 0.4,
    emissive: new THREE.Color(0xf6b13c),
    emissiveIntensity: isSunset ? 1.15 : 0.62,
  });
  const deckLawnMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x3b6e42 : 0x4b8f54,
    roughness: 0.85,
  });
  const poolMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x357d8a : 0x38bdf8,
    roughness: 0.12,
    metalness: 0.4,
    emissive: new THREE.Color(0x0c4a6e),
    emissiveIntensity: 0.4,
  });

  // 1. Landscaped Plot Plinth (matches Ground Floor Plan corner footprint)
  const plotBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 4.4), warmStoneMat);
  plotBase.position.set(0, 0.11, 0);
  plotBase.receiveShadow = true;
  group.add(plotBase);

  // 2. Curved & Sloped Retail + MLCP Podium (Ground to Podium Deck)
  const podiumBody = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.5, 3.6), champagneMat);
  podiumBody.position.set(0, 0.96, 0.15);
  podiumBody.castShadow = true;
  podiumBody.receiveShadow = true;
  group.add(podiumBody);

  // Sloped glass corner retail & entrance portico facing 18m DP Road (-Z)
  const retailStrip = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.72, 0.9), glazedRetailMat);
  retailStrip.position.set(0, 0.56, -1.45);
  group.add(retailStrip);

  const porticoCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.45), goldTrimMat);
  porticoCanopy.position.set(-0.2, 1.05, -1.75);
  porticoCanopy.rotation.x = 0.08;
  group.add(porticoCanopy);

  // Podium top terrace lawn + infinity edge pool
  const podiumGreen = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 1.65), deckLawnMat);
  podiumGreen.position.set(0, 1.76, -0.78);
  group.add(podiumGreen);

  const podiumPool = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.68), poolMat);
  podiumPool.position.set(-1.1, 1.79, -0.9);
  group.add(podiumPool);

  // Subtle gold podium cornice band
  const podiumBand = new THREE.Mesh(new THREE.BoxGeometry(5.05, 0.11, 3.74), goldTrimMat);
  podiumBand.position.set(0, 1.7, 0.15);
  group.add(podiumBand);

  // 3. Twin Sculpted Habitable Wings + Dark Central Glazed Core Spine (Floors 1 - 28)
  const towerHeight = 9.4;
  const towerBaseY = 1.72;

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.65, towerHeight, 2.25), champagneMat);
  leftWing.position.set(-1.05, towerBaseY + towerHeight / 2, 0.35);
  leftWing.rotation.y = 0.06;
  leftWing.castShadow = true;
  leftWing.receiveShadow = true;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.65, towerHeight, 2.25), champagneMat);
  rightWing.position.set(1.05, towerBaseY + towerHeight / 2, 0.35);
  rightWing.rotation.y = -0.06;
  rightWing.castShadow = true;
  rightWing.receiveShadow = true;
  group.add(rightWing);

  const centerSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, towerHeight + 0.6, 2.05),
    glassSpineMat
  );
  centerSpine.position.set(0, towerBaseY + (towerHeight + 0.6) / 2, 0.25);
  centerSpine.castShadow = true;
  group.add(centerSpine);

  // Architectural floor fins & window lit bands along wings
  for (let f = 0; f < 14; f++) {
    const fy = towerBaseY + 0.48 + f * 0.66;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(4.02, 0.08, 2.42), warmStoneMat);
    fin.position.set(0, fy, 0.35);
    group.add(fin);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.26, 2.34), windowBandMat);
    glassBand.position.set(0, fy - 0.22, 0.35);
    group.add(glassBand);
  }

  // Vertical bronze-gold fins framing outer curved corners
  [-1.9, 1.9].forEach((fx) => {
    const edgeFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, towerHeight + 1.2, 0.22), goldTrimMat);
    edgeFin.position.set(fx, towerBaseY + (towerHeight + 1.2) / 2, -0.74);
    group.add(edgeFin);
  });

  // 4. Floor 29-30 Double-Height Sky Club & Indoor Amenity Crown
  const skyClubY = towerBaseY + towerHeight + 0.55;
  const skyClubGlass = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.95, 2.2), skyClubGlowMat);
  skyClubGlass.position.set(0, skyClubY, 0.35);
  group.add(skyClubGlass);

  // 5. Sky Lounge Terrace Pergola & Iconic Peaked Architectural Spire
  const crownBaseY = skyClubY + 0.55;
  const crownSlab = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 2.48), goldTrimMat);
  crownSlab.position.set(0, crownBaseY, 0.35);
  group.add(crownSlab);

  const terraceGreen = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.95), deckLawnMat);
  terraceGreen.position.set(0, crownBaseY + 0.12, 0.35);
  group.add(terraceGreen);

  // Angled architectural crown ribs converging to an apex pinnacle
  const crownFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.55), champagneMat);
  crownFrame.position.set(0, crownBaseY + 0.55, 0.35);
  crownFrame.castShadow = true;
  group.add(crownFrame);

  const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.65, 4), goldTrimMat);
  crownSpire.position.set(0, crownBaseY + 1.75, 0.35);
  crownSpire.rotation.y = Math.PI / 4;
  group.add(crownSpire);

  // Beacon light ring at Ekaanta foundation
  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(3.1, 3.45, 48),
    new THREE.MeshBasicMaterial({
      color: 0xe2c07d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    })
  );
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.position.set(0, 0.08, 0);
  beaconRing.name = 'ekaanta-beacon-ring';
  group.add(beaconRing);

  return group;
}

export const Neighborhood3DMap: React.FC<Neighborhood3DMapProps> = ({
  initialSkyMode = 'morning',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [skyMode, setSkyMode] = useState<'morning' | 'sunset'>(initialSkyMode);
  const [activeCategory, setActiveCategory] = useState<MapLandmarkCategory>('overview');
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>('traffic-garden-3d');
  const [showDrawer, setShowDrawer] = useState<boolean>(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('aerial');
  const [pinPositions, setPinPositions] = useState<Record<string, ProjectedPin>>({});
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Refs synced to Three.js animation loop without rebuilding WebGL scene
  const skyModeRef = useRef(skyMode);
  skyModeRef.current = skyMode;

  const selectedLandmarkIdRef = useRef<string | null>(selectedLandmarkId);
  selectedLandmarkIdRef.current = selectedLandmarkId;

  const visibleLandmarks = useMemo(() => {
    if (activeCategory === 'overview') return MAP_3D_LANDMARKS;
    return MAP_3D_LANDMARKS.filter((l) => l.category === activeCategory);
  }, [activeCategory]);

  const visibleLandmarkIdsRef = useRef<Set<string>>(new Set(MAP_3D_LANDMARKS.map((l) => l.id)));
  visibleLandmarkIdsRef.current = new Set(visibleLandmarks.map((l) => l.id));

  const selectedLandmark = useMemo(
    () => MAP_3D_LANDMARKS.find((l) => l.id === selectedLandmarkId) ?? null,
    [selectedLandmarkId]
  );

  // Trigger camera transition callback stored in ref
  const flyCameraToRef = useRef<
    ((pos: [number, number, number], target: [number, number, number]) => void) | null
  >(null);
  const rebuildRouteRef = useRef<((landmark: Map3DLandmark | null) => void) | null>(null);
  const updateAtmosphereRef = useRef<((mode: 'morning' | 'sunset') => void) | null>(null);

  useEffect(() => {
    if (updateAtmosphereRef.current) {
      updateAtmosphereRef.current(skyMode);
    }
  }, [skyMode]);

  useEffect(() => {
    if (rebuildRouteRef.current) {
      rebuildRouteRef.current(selectedLandmark);
    }
    if (selectedLandmark && flyCameraToRef.current) {
      const [lx, ly, lz] = selectedLandmark.coords;
      const dist = Math.hypot(lx, lz);
      const midX = lx * 0.45;
      const midZ = lz * 0.45;
      const camLift = Math.max(11, dist * 0.42 + 6);
      const camOffsetX = lx >= 0 ? -Math.max(10, dist * 0.35) : Math.max(10, dist * 0.35);
      const camOffsetZ = lz >= 0 ? Math.max(12, dist * 0.52) : -Math.max(12, dist * 0.52);
      flyCameraToRef.current(
        [midX + camOffsetX, camLift, midZ + camOffsetZ],
        [midX, Math.max(1.2, ly * 0.45), midZ]
      );
    }
  }, [selectedLandmark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(skyModeRef.current === 'sunset' ? 0x16111c : 0xcde3f0);
    scene.fog = new THREE.FogExp2(
      skyModeRef.current === 'sunset' ? 0x1c1423 : 0xcde3f0,
      skyModeRef.current === 'sunset' ? 0.0082 : 0.0068
    );

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.3, 420);
    camera.position.set(...CAMERA_PRESETS.aerial.pos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.aerial.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI * 0.465;
    controls.minPolarAngle = 0.14;
    controls.minDistance = 8;
    controls.maxDistance = 95;
    controls.update();

    // Lighting rig
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x3b443e, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4dd, 1.85);
    sunLight.position.set(28, 42, 24);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 140;
    const d = 48;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9ac6ff, 0.55);
    rimLight.position.set(-34, 18, -28);
    scene.add(rimLight);

    // Procedural Morning / Sunset Coastal Sky Gradient Dome (smooth mist horizon into Vasai Creek & Yeoor Hills)
    const skyUniforms = {
      topColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0x141021 : 0x5c94c8) },
      midColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0x5a2f4b : 0x9fc6e6) },
      horizonColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0xea934c : 0xdbe9f4) },
    };
    const skyGeo = new THREE.SphereGeometry(220, 48, 24);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = clamp(normalize(vWorldPosition).y, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
          col = mix(col, topColor, smoothstep(0.24, 0.88, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // Ground Basin + Subtle Urban Coordinate Grid
    const groundMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x202226 : 0xdde1dc,
      roughness: 0.92,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const gridHelper = new THREE.GridHelper(130, 52, 0xcab07a, 0x8e959c);
    gridHelper.position.y = 0.025;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.16;
    scene.add(gridHelper);

    // North Waterfront: Vasai Creek Shimmering Water Plane (-Z < -32 clear to horizon)
    const waterMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1a2c3d : 0x4b87a8,
      roughness: 0.16,
      metalness: 0.62,
      emissive: new THREE.Color(skyModeRef.current === 'sunset' ? 0x2c1b29 : 0x0f2d42),
      emissiveIntensity: 0.35,
    });
    const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 180, 24, 10), waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(-4, 0.04, -122);
    scene.add(waterMesh);

    // East Horizon: Yeoor Hills / Sanjay Gandhi National Park Sculpted Ridge (+X > 52)
    const hillsGroup = new THREE.Group();
    const hillMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1c2b21 : 0x466d4a,
      roughness: 0.92,
    });
    const hillPeaks: [number, number, number, number][] = [
      [58, -32, 16, 13],
      [62, -14, 18, 16],
      [66, 8, 22, 19],
      [61, 28, 17, 14],
      [69, 44, 20, 15],
    ];
    hillPeaks.forEach(([hx, hz, hr, hh]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 7), hillMat);
      hill.position.set(hx, hh * 0.44, hz);
      hill.rotation.y = hx * 0.2;
      hillsGroup.add(hill);
    });
    scene.add(hillsGroup);

    // Parks & Kanakia Traffic Garden (matched directly from 360 drone geometry)
    const grassMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x284d30 : 0x5c9b5d,
      roughness: 0.88,
    });
    const mangroveMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1f3c29 : 0x3b7646,
      roughness: 0.9,
    });
    const parkWalkMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x625747 : 0xd5cbb8,
      roughness: 0.85,
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x2d5a36 : 0x3d8248,
      roughness: 0.85,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4331, roughness: 0.9 });

    const treeMatrices: THREE.Matrix4[] = [];
    const trunkMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    MAP_PARKS.forEach((park) => {
      const shape = new THREE.Shape();
      park.polygon.forEach(([px, pz], idx) => {
        if (idx === 0) shape.moveTo(px, -pz);
        else shape.lineTo(px, -pz);
      });
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
      extrudeGeo.rotateX(-Math.PI / 2);
      const parkMesh = new THREE.Mesh(
        extrudeGeo,
        park.kind === 'mangrove' ? mangroveMat : grassMat
      );
      parkMesh.position.y = 0.03;
      parkMesh.receiveShadow = true;
      scene.add(parkMesh);

      // Detailed Kanakia Traffic Garden circular tracks & gazebo
      if (park.id === 'traffic-garden') {
        const cx = -2.8;
        const cz = -9.4;
        const outerTrack = new THREE.Mesh(
          new THREE.RingGeometry(1.75, 2.25, 36),
          new THREE.MeshStandardMaterial({ color: 0x363b42, roughness: 0.78 })
        );
        outerTrack.rotation.x = -Math.PI / 2;
        outerTrack.position.set(cx, 0.19, cz);
        scene.add(outerTrack);

        const crossWalk1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 0.42), parkWalkMat);
        crossWalk1.position.set(cx, 0.19, cz);
        scene.add(crossWalk1);

        const crossWalk2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 4.8), parkWalkMat);
        crossWalk2.position.set(cx, 0.19, cz);
        scene.add(crossWalk2);

        const gazebo = new THREE.Mesh(
          new THREE.ConeGeometry(0.7, 0.65, 6),
          new THREE.MeshStandardMaterial({ color: 0xc26e4b, roughness: 0.65 })
        );
        gazebo.position.set(cx, 0.62, cz);
        scene.add(gazebo);
      }

      // Compute polygon bounds to populate procedural trees cleanly inside polygon
      let minX = Infinity,
        maxX = -Infinity,
        minZ = Infinity,
        maxZ = -Infinity;
      park.polygon.forEach(([px, pz]) => {
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minZ = Math.min(minZ, pz);
        maxZ = Math.max(maxZ, pz);
      });

      let placed = 0;
      let tries = 0;
      // Deterministic pseudo-random per park id
      let seed = park.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 17);
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      while (placed < park.treeCount && tries < park.treeCount * 10) {
        tries++;
        const tx = minX + rand() * (maxX - minX);
        const tz = minZ + rand() * (maxZ - minZ);
        if (pointInPolygon(tx, tz, park.polygon)) {
          // Keep trees out of Traffic Garden center gazebo
          if (park.id === 'traffic-garden' && Math.hypot(tx - -2.8, tz - -9.4) < 1.35) continue;
          const sc = 0.72 + rand() * 0.55;
          dummy.position.set(tx, 0.25 * sc, tz);
          dummy.scale.set(sc, sc, sc);
          dummy.updateMatrix();
          trunkMatrices.push(dummy.matrix.clone());

          dummy.position.set(tx, 0.68 * sc, tz);
          dummy.scale.set(sc * 1.1, sc * 1.25, sc * 1.1);
          dummy.updateMatrix();
          treeMatrices.push(dummy.matrix.clone());
          placed++;
        }
      }
    });

    if (treeMatrices.length > 0) {
      const canopyInst = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.42, 0),
        canopyMat,
        treeMatrices.length
      );
      const trunkInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.36, 5),
        trunkMat,
        trunkMatrices.length
      );
      treeMatrices.forEach((m, i) => canopyInst.setMatrixAt(i, m));
      trunkMatrices.forEach((m, i) => trunkInst.setMatrixAt(i, m));
      canopyInst.castShadow = true;
      scene.add(trunkInst);
      scene.add(canopyInst);
    }

    // Roads, Expressways, Western Railway & Elevated Metro Line 9
    const animatedMetroCars: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }[] = [];
    const animatedTrafficPulses: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }[] = [];

    const roadMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x262930 : 0x454a52,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const dpRoadMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x2a2f39 : 0x3b424c,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const highwayMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1f242c : 0x343a44,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const metroViaductMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x625e57 : 0xbdb9af,
      roughness: 0.52,
      metalness: 0.15,
      side: THREE.DoubleSide,
    });
    const metroStripMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
    });
    const dividerMat = new THREE.MeshBasicMaterial({
      color: 0xe2c07d,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });

    MAP_ROADS.forEach((road) => {
      if (road.kind === 'metro') {
        const y = road.elevatedY ?? 1.55;
        const curve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, y, z))
        );
        const deckGeo = buildRibbonGeometry(road.points, road.width, y, 22);
        const deckMesh = new THREE.Mesh(deckGeo, metroViaductMat);
        deckMesh.castShadow = true;
        scene.add(deckMesh);

        // Red-Line edge glow trace
        const redLineGeo = buildRibbonGeometry(road.points, 0.14, y + 0.05, 22);
        scene.add(new THREE.Mesh(redLineGeo, metroStripMat));

        // Cylindrical concrete viaduct piers
        const pierPoints = curve.getPoints(18);
        const pierGeo = new THREE.CylinderGeometry(0.18, 0.24, y, 8);
        pierPoints.forEach((pt, idx) => {
          if (idx % 2 === 0) {
            const pier = new THREE.Mesh(pierGeo, metroViaductMat);
            pier.position.set(pt.x, y / 2, pt.z);
            pier.castShadow = true;
            scene.add(pier);
          }
        });

        // Two sleek Red Line trains gliding along Metro 9 viaduct
        [0.12, 0.62].forEach((offset) => {
          const train = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.36, 1.85),
            new THREE.MeshStandardMaterial({
              color: 0xf8fafc,
              emissive: new THREE.Color(0xef4444),
              emissiveIntensity: 0.75,
              roughness: 0.25,
            })
          );
          scene.add(train);
          animatedMetroCars.push({ mesh: train, curve, offset });
        });
        return;
      }

      if (road.kind === 'rail') {
        const ballastGeo = buildRibbonGeometry(road.points, road.width, 0.06, 16);
        const ballastMat = new THREE.MeshStandardMaterial({
          color: 0x5c554c,
          roughness: 0.92,
          side: THREE.DoubleSide,
        });
        scene.add(new THREE.Mesh(ballastGeo, ballastMat));

        const railGlow = new THREE.Mesh(
          buildRibbonGeometry(road.points, 0.22, 0.09, 16),
          new THREE.MeshBasicMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
        );
        scene.add(railGlow);
        return;
      }

      const y = road.kind === 'highway' ? 0.08 : road.kind === 'dp-road' ? 0.07 : 0.06;
      const mat =
        road.kind === 'highway' ? highwayMat : road.kind === 'dp-road' ? dpRoadMat : roadMat;
      const roadGeo = buildRibbonGeometry(road.points, road.width, y, 18);
      const roadMesh = new THREE.Mesh(roadGeo, mat);
      roadMesh.receiveShadow = true;
      scene.add(roadMesh);

      if (road.kind === 'highway' || road.kind === 'dp-road') {
        const strip = new THREE.Mesh(
          buildRibbonGeometry(road.points, 0.1, y + 0.02, 18),
          dividerMat
        );
        scene.add(strip);
      }

      if (road.id === 'weh-nh48') {
        const curve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, y + 0.1, z))
        );
        [0.15, 0.48, 0.82].forEach((offset) => {
          const car = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.14, 0.55),
            new THREE.MeshBasicMaterial({ color: 0xfde68a })
          );
          scene.add(car);
          animatedTrafficPulses.push({ mesh: car, curve, offset });
        });
      }
    });

    // Surrounding Towers (including Shweta Heights w/ solar panels & red court + Kanakia skyline)
    const contextWallMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x3b4252 : 0xe4e0d8,
      roughness: 0.7,
      metalness: 0.08,
    });
    const contextCommercialMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x303847 : 0xd3b9a4,
      roughness: 0.55,
      metalness: 0.2,
    });
    const contextWindowEmissiveMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x262d3a : 0xcbd5e1,
      emissive: new THREE.Color(skyModeRef.current === 'sunset' ? 0xf59e0b : 0x000000),
      emissiveIntensity: skyModeRef.current === 'sunset' ? 0.22 : 0,
      roughness: 0.65,
    });

    SURROUNDING_BUILDINGS.forEach((b) => {
      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(b.x, 0, b.z);
      if (b.rotY) buildingGroup.rotation.y = b.rotY;

      if (b.style === 'shweta') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ color: 0xeae5dc, roughness: 0.58 })
        );
        body.position.y = b.h / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        buildingGroup.add(body);

        // Red terrace court + blue solar arrays spotted directly in Ekaanta's 360 drone shoots
        const redCourt = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.44, 0.08, b.d * 0.66),
          new THREE.MeshStandardMaterial({ color: 0xb94735, roughness: 0.7 })
        );
        redCourt.position.set(-b.w * 0.22, b.h + 0.04, 0);
        buildingGroup.add(redCourt);

        const solarPanel = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.36, 0.08, b.d * 0.68),
          new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.65, roughness: 0.22 })
        );
        solarPanel.position.set(b.w * 0.25, b.h + 0.05, 0);
        buildingGroup.add(solarPanel);
      } else {
        const mat =
          b.style === 'commercial' || b.style === 'mall' ? contextCommercialMat : contextWallMat;
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        buildingGroup.add(body);

        const roofBand = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.92, 0.16, b.d * 0.92),
          contextWindowEmissiveMat
        );
        roofBand.position.y = b.h + 0.08;
        buildingGroup.add(roofBand);
      }

      scene.add(buildingGroup);
    });

    // Build Hero 3D Architectural Elevation of Salasar Ekaanta
    let ekaantaGroup = buildEkaantaElevationMesh(skyModeRef.current === 'sunset');
    scene.add(ekaantaGroup);

    // Dynamic Route Group for Selected Landmark
    const routeGroup = new THREE.Group();
    scene.add(routeGroup);
    let activeRouteCurve: THREE.CatmullRomCurve3 | null = null;
    let routePulseOrb: THREE.Mesh | null = null;

    const rebuildRoute = (landmark: Map3DLandmark | null) => {
      while (routeGroup.children.length > 0) {
        const child = routeGroup.children.pop()!;
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material.dispose();
        }
      }
      activeRouteCurve = null;
      routePulseOrb = null;

      if (!landmark) return;

      const pts = landmark.routePoints.map(([rx, ry, rz]) => new THREE.Vector3(rx, ry, rz));
      const curve = new THREE.CatmullRomCurve3(pts);
      activeRouteCurve = curve;

      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.13, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0xf4c465,
        transparent: true,
        opacity: 0.9,
      });
      routeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const haloGeo = new THREE.TubeGeometry(curve, 64, 0.28, 8, false);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xe2c07d,
        transparent: true,
        opacity: 0.24,
      });
      routeGroup.add(new THREE.Mesh(haloGeo, haloMat));

      // Moving pulse orb along route
      routePulseOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      routeGroup.add(routePulseOrb);

      // Destination halo beacon
      const [dx, , dz] = landmark.coords;
      const destRing = new THREE.Mesh(
        new THREE.RingGeometry(0.7, 1.05, 32),
        new THREE.MeshBasicMaterial({
          color: 0xf4c465,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      destRing.rotation.x = -Math.PI / 2;
      destRing.position.set(dx, 0.12, dz);
      routeGroup.add(destRing);
    };

    rebuildRouteRef.current = rebuildRoute;
    rebuildRoute(selectedLandmark);

    // Smooth camera animation state
    let camAnim: {
      startPos: THREE.Vector3;
      endPos: THREE.Vector3;
      startTarget: THREE.Vector3;
      endTarget: THREE.Vector3;
      progress: number;
    } | null = null;

    const cancelAnim = () => {
      camAnim = null;
    };
    controls.addEventListener('start', cancelAnim);

    flyCameraToRef.current = (pos, target) => {
      camAnim = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(...pos),
        startTarget: controls.target.clone(),
        endTarget: new THREE.Vector3(...target),
        progress: 0,
      };
    };

    // Atmosphere updater (Morning vs Sunset horizon dome + directional tone + Ekaanta warm interior glow)
    updateAtmosphereRef.current = (mode: 'morning' | 'sunset') => {
      const sunset = mode === 'sunset';
      scene.background = new THREE.Color(sunset ? 0x16111c : 0xcde3f0);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.set(sunset ? 0x1e1526 : 0xcde3f0);
        scene.fog.density = sunset ? 0.0072 : 0.0056;
      }
      skyUniforms.topColor.value.set(sunset ? 0x141021 : 0x5c94c8);
      skyUniforms.midColor.value.set(sunset ? 0x5a2f4b : 0x9fc6e6);
      skyUniforms.horizonColor.value.set(sunset ? 0xea934c : 0xdbe9f4);

      hemiLight.color.set(sunset ? 0xfda477 : 0xeef6ff);
      hemiLight.groundColor.set(sunset ? 0x1b1523 : 0x3b443e);
      hemiLight.intensity = sunset ? 0.88 : 1.08;

      sunLight.color.set(sunset ? 0xffa652 : 0xfff4dd);
      sunLight.intensity = sunset ? 1.55 : 1.85;
      sunLight.position.set(sunset ? -28 : 28, sunset ? 18 : 42, sunset ? -16 : 24);

      groundMat.color.set(sunset ? 0x202226 : 0xdde1dc);
      waterMat.color.set(sunset ? 0x1a2c3d : 0x4b87a8);
      waterMat.emissive.set(sunset ? 0x2c1b29 : 0x0f2d42);
      hillMat.color.set(sunset ? 0x1c2b21 : 0x466d4a);
      grassMat.color.set(sunset ? 0x284d30 : 0x5c9b5d);
      mangroveMat.color.set(sunset ? 0x1f3c29 : 0x3b7646);
      roadMat.color.set(sunset ? 0x262930 : 0x454a52);
      dpRoadMat.color.set(sunset ? 0x2a2f39 : 0x4f5661);
      highwayMat.color.set(sunset ? 0x1f242c : 0x383e47);
      metroViaductMat.color.set(sunset ? 0x625e57 : 0xbdb9af);
      contextWallMat.color.set(sunset ? 0x3b4252 : 0xe4e0d8);
      contextWindowEmissiveMat.emissive.set(sunset ? 0xf59e0b : 0x000000);
      contextWindowEmissiveMat.emissiveIntensity = sunset ? 0.25 : 0;

      // Dispose previous Ekaanta tower geometries/materials cleanly before swapping
      scene.remove(ekaantaGroup);
      ekaantaGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      ekaantaGroup = buildEkaantaElevationMesh(sunset);
      scene.add(ekaantaGroup);
    };

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop & HTML 3D pin screen projection
    let rafId = 0;
    let lastPinSync = 0;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (camAnim) {
        camAnim.progress = Math.min(1, camAnim.progress + dt * 1.45);
        const t = 1 - Math.pow(1 - camAnim.progress, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
        if (camAnim.progress >= 1) camAnim = null;
      }

      controls.update();

      // Subtle pulse on Ekaanta beacon ring
      const beaconRing = ekaantaGroup.getObjectByName('ekaanta-beacon-ring');
      if (beaconRing) {
        const s = 1 + Math.sin(elapsed * 2.2) * 0.06;
        beaconRing.scale.set(s, s, 1);
      }

      // Move Metro Line 9 trains & NH-48 traffic dots
      animatedMetroCars.forEach(({ mesh, curve, offset }) => {
        const u = (elapsed * 0.045 + offset) % 1;
        const p = curve.getPointAt(u);
        const nextP = curve.getPointAt(Math.min(0.999, u + 0.01));
        mesh.position.set(p.x, p.y + 0.24, p.z);
        mesh.lookAt(nextP.x, nextP.y + 0.24, nextP.z);
      });

      animatedTrafficPulses.forEach(({ mesh, curve, offset }) => {
        const u = (elapsed * 0.065 + offset) % 1;
        const p = curve.getPointAt(u);
        const nextP = curve.getPointAt(Math.min(0.999, u + 0.01));
        mesh.position.set(p.x, p.y, p.z);
        mesh.lookAt(nextP.x, nextP.y, nextP.z);
      });

      // Route glow pulse orb traveling from Ekaanta -> Selected Landmark
      if (activeRouteCurve && routePulseOrb) {
        const u = (elapsed * 0.35) % 1;
        const p = activeRouteCurve.getPointAt(u);
        routePulseOrb.position.set(p.x, p.y + 0.14, p.z);
      }

      renderer.render(scene, camera);

      // Update projected pin coordinates (~30fps throttle for crisp React smoothness)
      if (elapsed - lastPinSync > 0.025) {
        lastPinSync = elapsed;
        const cw = container.clientWidth || window.innerWidth;
        const ch = container.clientHeight || window.innerHeight;
        const nextPins: Record<string, ProjectedPin> = {};

        // Hero Ekaanta Spire Pin
        tempVec.set(0, 14.5, 0).project(camera);
        nextPins.ekaanta = {
          id: 'ekaanta',
          x: (tempVec.x * 0.5 + 0.5) * cw,
          y: (-tempVec.y * 0.5 + 0.5) * ch,
          visible: tempVec.z > 0 && tempVec.z < 1,
        };

        // Visible landmarks
        const allowed = visibleLandmarkIdsRef.current;
        MAP_3D_LANDMARKS.forEach((lm) => {
          if (!allowed.has(lm.id)) return;
          tempVec.set(...lm.coords).project(camera);
          const px = (tempVec.x * 0.5 + 0.5) * cw;
          const py = (-tempVec.y * 0.5 + 0.5) * ch;
          const inFrustum =
            tempVec.z > 0 && tempVec.z < 1 && px > -40 && px < cw + 40 && py > -40 && py < ch + 40;
          nextPins[lm.id] = { id: lm.id, x: px, y: py, visible: inFrustum };
        });

        setPinPositions(nextPins);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', cancelAnim);
      controls.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePresetClick = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    const preset = CAMERA_PRESETS[presetId];
    if (flyCameraToRef.current) {
      flyCameraToRef.current(preset.pos, preset.target);
    }
  };

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(`Salasar Ekaanta, ${projectData.project.location}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2400);
  };

  const heroPin = pinPositions.ekaanta;

  return (
    <div
      id="neighborhood-3d-map-root"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: skyMode === 'sunset' ? '#16111c' : '#cde3f0',
      }}
    >
      {/* Full-Bleed Three.js Canvas Mount */}
      <div
        ref={mountRef}
        id="neighborhood-3d-canvas-host"
        style={{ width: '100%', height: '100%', cursor: 'grab' }}
      />

      {/* Projected Interactive 3D Pin Layer */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {/* Hero Salasar Ekaanta Tower Beacon Pin */}
        {heroPin?.visible && (
          <button
            type="button"
            id="pin-3d-ekaanta-hero"
            onClick={() => handlePresetClick('aerial')}
            style={{
              position: 'absolute',
              left: `${heroPin.x}px`,
              top: `${heroPin.y}px`,
              transform: 'translate(-50%, -100%)',
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              zIndex: 8,
            }}
          >
            <span
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #e2c07d, #c69c53)',
                color: '#121413',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                boxShadow: '0 8px 24px rgba(0,0,0,0.42)',
                whiteSpace: 'nowrap',
              }}
            >
              Salasar Ekaanta
            </span>
            <span
              style={{
                width: '2px',
                height: '18px',
                background: 'linear-gradient(180deg, #e2c07d, transparent)',
              }}
            />
          </button>
        )}

        {/* Surrounding Landmarks Projected Pins */}
        {visibleLandmarks.map((lm) => {
          const pin = pinPositions[lm.id];
          if (!pin || !pin.visible) return null;
          const isSelected = selectedLandmarkId === lm.id;
          const catColor =
            CATEGORIES.find((c) => c.id === lm.category)?.dotColor ?? '#e2c07d';

          return (
            <button
              key={lm.id}
              type="button"
              id={`pin-3d-${lm.id}`}
              onClick={() => {
                setSelectedLandmarkId(lm.id);
                setShowDrawer(true);
              }}
              style={{
                position: 'absolute',
                left: `${pin.x}px`,
                top: `${pin.y}px`,
                transform: 'translate(-50%, -100%)',
                pointerEvents: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: isSelected ? '6px 12px' : '4px 10px',
                borderRadius: '999px',
                background: isSelected ? 'rgba(226, 192, 125, 0.96)' : 'rgba(15, 17, 16, 0.84)',
                color: isSelected ? '#121413' : '#f4f0e6',
                border: isSelected
                  ? '1px solid #fff'
                  : '1px solid rgba(255,255,255,0.2)',
                backdropFilter: 'blur(10px)',
                fontSize: isSelected ? '11.5px' : '10.5px',
                fontWeight: isSelected ? 700 : 500,
                boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                zIndex: isSelected ? 10 : 5,
                transition: 'transform 0.16s ease, background 0.2s ease',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: isSelected ? '#121413' : catColor,
                  flexShrink: 0,
                }}
              />
              <span>{lm.name}</span>
              <span
                style={{
                  opacity: isSelected ? 0.82 : 0.68,
                  fontSize: '10px',
                  paddingLeft: '4px',
                  borderLeft: `1px solid ${
                    isSelected ? 'rgba(18,20,19,0.25)' : 'rgba(255,255,255,0.2)'
                  }`,
                }}
              >
                {lm.driveTime}
              </span>
            </button>
          );
        })}
      </div>

      {/* Top-Left Architectural Camera Angle Presets + 360 Sky Mode Switch */}
      <div
        style={{
          position: 'absolute',
          top: '76px',
          left: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 14,
          maxWidth: '280px',
        }}
      >
        <div
          style={{
            background: 'rgba(14, 16, 15, 0.84)',
            border: '1px solid rgba(255,255,255,0.14)',
            backdropFilter: 'blur(16px)',
            borderRadius: '14px',
            padding: '12px 14px',
            color: '#f4f0e6',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Compass size={14} color="#e2c07d" />
              <span
                style={{
                  fontSize: '10.5px',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#e2c07d',
                  fontWeight: 600,
                }}
              >
                3D Surroundings & Corridor
              </span>
            </div>
            <span style={{ fontSize: '10px', color: 'rgba(244,240,230,0.6)' }}>
              Drag · Scroll · Orbit
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pid) => (
              <button
                key={pid}
                type="button"
                id={`camera-preset-${pid}`}
                onClick={() => handlePresetClick(pid)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '999px',
                  border:
                    activePreset === pid
                      ? '1px solid #e2c07d'
                      : '1px solid rgba(255,255,255,0.16)',
                  background:
                    activePreset === pid ? 'rgba(226,192,125,0.22)' : 'rgba(255,255,255,0.05)',
                  color: activePreset === pid ? '#f4f0e6' : 'rgba(244,240,230,0.78)',
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                {CAMERA_PRESETS[pid].label}
              </button>
            ))}
            <button
              type="button"
              id="btn-reset-3d-camera"
              onClick={() => {
                setSelectedLandmarkId('traffic-garden-3d');
                handlePresetClick('aerial');
              }}
              style={{
                padding: '5px 10px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(244,240,230,0.78)',
                fontSize: '11px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={11} /> Reset
            </button>
          </div>
        </div>

        {/* 360 Horizon Sky Toggle & Address Utility */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            id="btn-3d-sky-toggle"
            onClick={() => setSkyMode((m) => (m === 'morning' ? 'sunset' : 'morning'))}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '999px',
              background: 'rgba(14, 16, 15, 0.85)',
              border: '1px solid rgba(226, 192, 125, 0.45)',
              backdropFilter: 'blur(12px)',
              color: '#f4f0e6',
              fontSize: '11.5px',
              cursor: 'pointer',
            }}
          >
            {skyMode === 'morning' ? (
              <>
                <Sun size={13} color="#e2c07d" /> Morning 360° Horizon
              </>
            ) : (
              <>
                <Sunset size={13} color="#f59e0b" /> Sunset 360° Horizon
              </>
            )}
          </button>

          <a
            href={projectData.project.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '999px',
              background: 'rgba(14, 16, 15, 0.85)',
              border: '1px solid rgba(255,255,255,0.16)',
              backdropFilter: 'blur(12px)',
              color: '#e2c07d',
              fontSize: '11.5px',
              textDecoration: 'none',
            }}
          >
            <ExternalLink size={12} /> Google Maps
          </a>

          <button
            type="button"
            onClick={handleCopyAddress}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '7px 12px',
              borderRadius: '999px',
              background: 'rgba(14, 16, 15, 0.85)',
              border: '1px solid rgba(255,255,255,0.16)',
              backdropFilter: 'blur(12px)',
              color: '#f4f0e6',
              fontSize: '11.5px',
              cursor: 'pointer',
            }}
          >
            {copiedAddress ? <Check size={12} color="#4ade80" /> : <Copy size={12} />}
            {copiedAddress ? 'Copied' : 'Copy Address'}
          </button>
        </div>
      </div>

      {/* Top-Right Compact Context Legend (Parks, Roads, Metro Line 9, Shweta Heights & Ekaanta Elevation) */}
      <div
        style={{
          position: 'absolute',
          top: '76px',
          right: '24px',
          background: 'rgba(14, 16, 15, 0.82)',
          border: '1px solid rgba(255,255,255,0.14)',
          backdropFilter: 'blur(16px)',
          borderRadius: '14px',
          padding: '12px 14px',
          color: '#f4f0e6',
          zIndex: 14,
          maxWidth: '250px',
          fontSize: '11px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: '#e2c07d',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontSize: '10px',
            marginBottom: '8px',
          }}
        >
          <Layers size={12} /> Modeled Context Data
        </div>
        <div style={{ display: 'grid', gap: '5px', color: 'rgba(244,240,230,0.84)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                background: '#e2c07d',
              }}
            />
            <span>Ekaanta Twin-Wing Elevation + Plaza</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                background: '#4ade80',
              }}
            />
            <span>Traffic Garden Opp. Site & Parks</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                background: '#ef4444',
              }}
            />
            <span>Metro Line 9 Viaduct + NH-48 (WEH)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                background: '#60a5fa',
              }}
            />
            <span>Shweta Heights & Kanakia Towers</span>
          </div>
        </div>
      </div>

      {/* Selected Landmark Active Route Card (Right Bottom) */}
      {selectedLandmark && (
        <div
          id="selected-3d-landmark-card"
          style={{
            position: 'absolute',
            right: '24px',
            bottom: '92px',
            width: 'min(340px, calc(100vw - 48px))',
            background: 'rgba(14, 16, 15, 0.9)',
            border: '1px solid rgba(226, 192, 125, 0.45)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            padding: '14px 16px',
            color: '#f4f0e6',
            boxShadow: '0 18px 48px rgba(0,0,0,0.48)',
            zIndex: 15,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '8px',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '10px',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#e2c07d',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Sparkles size={11} /> {selectedLandmark.uiCategoryLabel}
              </span>
              <h4
                style={{
                  margin: '4px 0 3px',
                  fontFamily: 'var(--font-display)',
                  fontSize: '20px',
                  fontWeight: 500,
                }}
              >
                {selectedLandmark.name}
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: 'rgba(244,240,230,0.72)' }}>
                {selectedLandmark.subtitle}
              </p>
            </div>
            <button
              type="button"
              aria-label="Clear selected route"
              onClick={() => setSelectedLandmarkId(null)}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#f4f0e6',
                borderRadius: '50%',
                width: '26px',
                height: '26px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={13} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '12px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', gap: '10px', fontSize: '12px' }}>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'rgba(226,192,125,0.18)',
                  color: '#e2c07d',
                  fontWeight: 600,
                }}
              >
                {selectedLandmark.driveTime}
              </span>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.07)',
                  color: 'rgba(244,240,230,0.85)',
                }}
              >
                {selectedLandmark.distance}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (flyCameraToRef.current) {
                  const [lx, ly, lz] = selectedLandmark.coords;
                  flyCameraToRef.current(
                    [lx * 0.45 + 10, 12, lz * 0.45 + 12],
                    [lx * 0.45, Math.max(1.2, ly * 0.4), lz * 0.45]
                  );
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 11px',
                borderRadius: '999px',
                background: '#e2c07d',
                color: '#121413',
                border: 'none',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Navigation size={11} /> Focus Route
            </button>
          </div>
        </div>
      )}

      {/* Floating Landmark List Popover Above Bottom Category Dock (matching Rustomjee 3D map) */}
      {showDrawer && (
        <div
          id="landmark-popover-drawer"
          style={{
            position: 'absolute',
            left: '24px',
            bottom: '86px',
            width: 'min(620px, calc(100vw - 404px))',
            minWidth: 'min(340px, calc(100vw - 48px))',
            maxHeight: '148px',
            overflowY: 'auto',
            background: 'rgba(13, 16, 15, 0.84)',
            border: '1px solid rgba(255,255,255,0.14)',
            backdropFilter: 'blur(18px)',
            borderRadius: '16px',
            padding: '10px 12px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
            gap: '8px',
            zIndex: 13,
          }}
        >
          {visibleLandmarks.map((lm) => {
            const active = selectedLandmarkId === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                id={`drawer-landmark-${lm.id}`}
                onClick={() => setSelectedLandmarkId(lm.id)}
                style={{
                  textAlign: 'left',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  border: active
                    ? '1px solid rgba(226,192,125,0.85)'
                    : '1px solid rgba(255,255,255,0.08)',
                  background: active ? 'rgba(226,192,125,0.18)' : 'rgba(255,255,255,0.04)',
                  color: '#f4f0e6',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: active ? 600 : 500,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {lm.name}
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'rgba(244,240,230,0.62)' }}>
                    {lm.distance}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    color: '#e2c07d',
                    flexShrink: 0,
                  }}
                >
                  {lm.driveTime}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Smoked-Glass Category Filter Dock */}
      <div
        id="location-3d-category-dock"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '20px',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '6px 8px',
          borderRadius: '999px',
          background: 'rgba(13, 16, 15, 0.9)',
          border: '1px solid rgba(255,255,255,0.16)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
          maxWidth: 'calc(100vw - 32px)',
          overflowX: 'auto',
          zIndex: 16,
        }}
      >
        <button
          type="button"
          id="toggle-landmark-drawer"
          onClick={() => setShowDrawer((v) => !v)}
          title={showDrawer ? 'Hide landmark list' : 'Show landmark list'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '7px 11px',
            borderRadius: '999px',
            border: '1px solid rgba(226, 192, 125, 0.35)',
            background: showDrawer ? 'rgba(226,192,125,0.18)' : 'transparent',
            color: '#e2c07d',
            fontSize: '11px',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <MapPin size={12} /> {visibleLandmarks.length} Places
        </button>

        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              id={`category-filter-${cat.id}`}
              onClick={() => {
                setActiveCategory(cat.id);
                setShowDrawer(true);
                if (cat.id !== 'overview') {
                  const first = MAP_3D_LANDMARKS.find((l) => l.category === cat.id);
                  if (first) setSelectedLandmarkId(first.id);
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 13px',
                borderRadius: '999px',
                border: 'none',
                background: active ? '#e2c07d' : 'transparent',
                color: active ? '#121413' : 'rgba(244,240,230,0.86)',
                fontSize: '11.5px',
                fontWeight: active ? 600 : 400,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: active ? '#121413' : cat.dotColor,
                }}
              />
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

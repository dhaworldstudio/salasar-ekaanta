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
  DISTRICT_LABELS,
  MAP_3D_LANDMARKS,
  MAP_PARKS,
  MAP_ROADS,
  NORTH_CREEK_BANK_POLYGON,
  SURROUNDING_BUILDINGS,
  VASAI_CREEK_POLYGON,
  YEOOR_HILL_PEAKS,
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
  dotColor: string;
}[] = [
  { id: 'overview', label: 'All Overview', dotColor: '#e2c07d' },
  { id: 'parks', label: 'Parks & Green', dotColor: '#4ade80' },
  { id: 'transit', label: 'Transit & Metro', dotColor: '#fb7185' },
  { id: 'schools', label: 'Schools', dotColor: '#60a5fa' },
  { id: 'hospitals', label: 'Hospitals', dotColor: '#f87171' },
  { id: 'shopping', label: 'Shopping & Mall', dotColor: '#f59e0b' },
  { id: 'connectivity', label: 'Highways & Links', dotColor: '#38bdf8' },
];

type CameraPresetId = 'aerial' | 'google-map' | 'metro-highway' | 'creek-vista';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: {
    label: 'Site Aerial (360°)',
    pos: [-11.5, 16.5, 17.5],
    target: [0.2, 2.2, -3.2],
  },
  'google-map': {
    label: 'Google Maps North-Up',
    pos: [-2.0, 76.0, 62.0],
    target: [-2.0, 0.5, 10.0],
  },
  'metro-highway': {
    label: 'NH-48 & Metro 9',
    pos: [34.0, 26.0, 64.0],
    target: [10.0, 1.5, 30.0],
  },
  'creek-vista': {
    label: 'Creek & Yeoor Hills',
    pos: [-16.0, 22.0, 24.0],
    target: [24.0, 2.0, -8.0],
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

function distToSegmentSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return (px - ax) ** 2 + (pz - az) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  const dx = px - (ax + t * vx);
  const dz = pz - (az + t * vz);
  return dx * dx + dz * dz;
}

function isNearAnyRoad(x: number, z: number, margin = 1.1): boolean {
  for (const road of MAP_ROADS) {
    const thresh = (road.width / 2 + margin) ** 2;
    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      if (distToSegmentSq(x, z, ax, az, bx, bz) < thresh) return true;
    }
  }
  return false;
}

function buildPolygonShape(poly: [number, number][]): THREE.Shape {
  const shape = new THREE.Shape();
  poly.forEach(([px, pz], idx) => {
    if (idx === 0) shape.moveTo(px, -pz);
    else shape.lineTo(px, -pz);
  });
  shape.closePath();
  return shape;
}

function buildRibbonGeometry(
  pts: [number, number][],
  width: number,
  y: number,
  segmentsPerSpan = 16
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

function createTerrainCanvasTexture(isSunset: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isSunset ? '#1f2329' : '#d8dfd7';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle urban block parcels & courtyard greenery patches
    for (let x = 0; x < 512; x += 64) {
      for (let y = 0; y < 512; y += 64) {
        ctx.fillStyle = isSunset ? 'rgba(42, 48, 56, 0.42)' : 'rgba(206, 214, 204, 0.45)';
        ctx.fillRect(x + 4, y + 4, 56, 56);
        if ((x + y) % 128 === 0) {
          ctx.fillStyle = isSunset ? 'rgba(34, 62, 44, 0.35)' : 'rgba(130, 174, 132, 0.25)';
          ctx.fillRect(x + 14, y + 14, 34, 34);
        }
      }
    }
    ctx.strokeStyle = isSunset ? 'rgba(255, 255, 255, 0.05)' : 'rgba(92, 108, 102, 0.14)';
    ctx.lineWidth = 2;
    for (let k = 0; k <= 512; k += 64) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, k);
      ctx.lineTo(512, k);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFacadeCanvasTexture(isSunset: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isSunset ? '#3b4250' : '#ebe6dc';
    ctx.fillRect(0, 0, 256, 512);

    const rows = 16;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      // Floor slab reveal
      ctx.fillStyle = isSunset ? 'rgba(24, 28, 36, 0.7)' : 'rgba(170, 162, 148, 0.42)';
      ctx.fillRect(0, y, 256, 5);
      // Window bays
      for (let c = 0; c < 6; c++) {
        const wx = 12 + c * 40;
        const lit = isSunset && ((r * 7 + c * 11) % 3 === 0);
        ctx.fillStyle = lit
          ? 'rgba(248, 186, 86, 0.86)'
          : isSunset
            ? 'rgba(24, 30, 42, 0.88)'
            : 'rgba(104, 134, 156, 0.65)';
        ctx.fillRect(wx, y + 9, 26, rowH - 14);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildEkaantaElevationMesh(isSunset: boolean): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, 0, 0);
  group.rotation.y = -0.58;

  const champagneMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xe8d0a2 : 0xf4ecdc,
    roughness: 0.34,
    metalness: 0.16,
  });
  const warmStoneMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xc29e70 : 0xd6c7b0,
    roughness: 0.45,
    metalness: 0.12,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd9b363,
    roughness: 0.25,
    metalness: 0.68,
    emissive: new THREE.Color(0x5a3e10),
    emissiveIntensity: isSunset ? 0.38 : 0.14,
  });
  const glazedRetailMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xffcf7a : 0x8cb8cc,
    roughness: 0.16,
    metalness: 0.52,
    emissive: new THREE.Color(isSunset ? 0xff9f2e : 0x1d3a4b),
    emissiveIntensity: isSunset ? 0.9 : 0.24,
  });
  const glassSpineMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x1e2838 : 0x2c4b61,
    roughness: 0.14,
    metalness: 0.72,
    emissive: new THREE.Color(isSunset ? 0xd99b43 : 0x122635),
    emissiveIntensity: isSunset ? 0.34 : 0.15,
  });
  const windowBandMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0xffe4a8 : 0xa5c8dd,
    roughness: 0.22,
    metalness: 0.44,
    emissive: new THREE.Color(isSunset ? 0xf5a638 : 0x254257),
    emissiveIntensity: isSunset ? 0.62 : 0.16,
  });
  const skyClubGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd782,
    roughness: 0.18,
    metalness: 0.4,
    emissive: new THREE.Color(0xf6b13c),
    emissiveIntensity: isSunset ? 1.15 : 0.65,
  });
  const deckLawnMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x386d3e : 0x4ca64f,
    roughness: 0.84,
  });
  const poolMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x357d8a : 0x38bdf8,
    roughness: 0.12,
    metalness: 0.4,
    emissive: new THREE.Color(0x0c4a6e),
    emissiveIntensity: 0.4,
  });

  // 1. Landscaped Plot Base (cleanly clear of all roads!)
  const plotBase = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.3), warmStoneMat);
  plotBase.position.set(0, 0.08, 0);
  plotBase.receiveShadow = true;
  group.add(plotBase);

  // 2. Sloped Retail + MLCP Podium & Entrance Portico
  const podiumBody = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.08, 1.88), champagneMat);
  podiumBody.position.set(0, 0.62, 0.05);
  podiumBody.castShadow = true;
  podiumBody.receiveShadow = true;
  group.add(podiumBody);

  const retailStrip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.45), glazedRetailMat);
  retailStrip.position.set(0, 0.4, -0.8);
  group.add(retailStrip);

  const porticoCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.78), goldTrimMat);
  porticoCanopy.position.set(-0.08, 0.72, -0.94);
  porticoCanopy.rotation.x = 0.08;
  group.add(porticoCanopy);

  const podiumGreen = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.07, 0.9), deckLawnMat);
  podiumGreen.position.set(0, 1.18, -0.38);
  group.add(podiumGreen);

  const podiumPool = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.4), poolMat);
  podiumPool.position.set(-0.6, 1.21, -0.45);
  group.add(podiumPool);

  const podiumSportCourt = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.58), deckLawnMat);
  podiumSportCourt.position.set(0.65, 1.21, 0.38);
  group.add(podiumSportCourt);

  const podiumBand = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 1.98), goldTrimMat);
  podiumBand.position.set(0, 1.14, 0.05);
  group.add(podiumBand);

  // 3. Twin Habitable Wings + Central Glazed Core
  const towerHeight = 6.9;
  const towerBaseY = 1.16;

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, towerHeight, 1.26), champagneMat);
  leftWing.position.set(-0.6, towerBaseY + towerHeight / 2, 0.15);
  leftWing.rotation.y = 0.06;
  leftWing.castShadow = true;
  leftWing.receiveShadow = true;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, towerHeight, 1.26), champagneMat);
  rightWing.position.set(0.6, towerBaseY + towerHeight / 2, 0.15);
  rightWing.rotation.y = -0.06;
  rightWing.castShadow = true;
  rightWing.receiveShadow = true;
  group.add(rightWing);

  const centerSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, towerHeight + 0.4, 1.15),
    glassSpineMat
  );
  centerSpine.position.set(0, towerBaseY + (towerHeight + 0.4) / 2, 0.1);
  centerSpine.castShadow = true;
  group.add(centerSpine);

  for (let f = 0; f < 13; f++) {
    const fy = towerBaseY + 0.38 + f * 0.5;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.06, 1.38), warmStoneMat);
    fin.position.set(0, fy, 0.15);
    group.add(fin);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.19, 1.32), windowBandMat);
    glassBand.position.set(0, fy - 0.16, 0.15);
    group.add(glassBand);
  }

  [-1.08, 1.08].forEach((fx) => {
    const edgeFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, towerHeight + 0.85, 0.12), goldTrimMat);
    edgeFin.position.set(fx, towerBaseY + (towerHeight + 0.85) / 2, -0.44);
    group.add(edgeFin);
  });

  // 4. Sky Club Crown & Terrace Pergola + Spire
  const skyClubY = towerBaseY + towerHeight + 0.38;
  const skyClubGlass = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.65, 1.24), skyClubGlowMat);
  skyClubGlass.position.set(0, skyClubY, 0.15);
  group.add(skyClubGlass);

  const crownBaseY = skyClubY + 0.38;
  const crownSlab = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.12, 1.4), goldTrimMat);
  crownSlab.position.set(0, crownBaseY, 0.15);
  group.add(crownSlab);

  const terraceGreen = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.05, 1.1), deckLawnMat);
  terraceGreen.position.set(0, crownBaseY + 0.09, 0.15);
  group.add(terraceGreen);

  const crownFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.58, 0.9), champagneMat);
  crownFrame.position.set(0, crownBaseY + 0.38, 0.15);
  crownFrame.castShadow = true;
  group.add(crownFrame);

  const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.15, 4), goldTrimMat);
  crownSpire.position.set(0, crownBaseY + 1.24, 0.15);
  crownSpire.rotation.y = Math.PI / 4;
  group.add(crownSpire);

  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(1.82, 2.08, 48),
    new THREE.MeshBasicMaterial({
      color: 0xe2c07d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    })
  );
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.position.set(0, 0.06, 0);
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
  const [showDrawer, setShowDrawer] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('aerial');
  const [pinPositions, setPinPositions] = useState<Record<string, ProjectedPin>>({});
  const [northAngleDeg, setNorthAngleDeg] = useState<number>(0);
  const [copiedAddress, setCopiedAddress] = useState(false);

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

  const flyCameraToRef = useRef<
    ((pos: [number, number, number], target: [number, number, number]) => void) | null
  >(null);
  const rebuildRouteRef = useRef<((landmark: Map3DLandmark | null) => void) | null>(null);
  const updateAtmosphereRef = useRef<((mode: 'morning' | 'sunset') => void) | null>(null);

  useEffect(() => {
    updateAtmosphereRef.current?.(skyMode);
  }, [skyMode]);

  useEffect(() => {
    rebuildRouteRef.current?.(selectedLandmark);
    if (selectedLandmark && flyCameraToRef.current) {
      const [lx, ly, lz] = selectedLandmark.coords;
      const dist = Math.hypot(lx, lz);
      const midX = lx * 0.48;
      const midZ = lz * 0.48;
      const camLift = Math.max(12, Math.min(48, dist * 0.56 + 7));
      const camOffsetX = lx >= 0 ? -Math.max(10, dist * 0.25) : Math.max(10, dist * 0.25);
      const camOffsetZ = Math.max(14, dist * 0.65);
      flyCameraToRef.current(
        [midX + camOffsetX, camLift, midZ + camOffsetZ],
        [midX, Math.max(1.0, ly * 0.35), midZ]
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
      skyModeRef.current === 'sunset' ? 0x1e1526 : 0xcde3f0,
      skyModeRef.current === 'sunset' ? 0.0044 : 0.0034
    );

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.3, 550);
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
    controls.minPolarAngle = 0.12;
    controls.minDistance = 7;
    controls.maxDistance = 165;
    controls.update();

    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x3b443e, 1.08);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4dd, 1.85);
    sunLight.position.set(36, 54, 30);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 200;
    const d = 75;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9ac6ff, 0.55);
    rimLight.position.set(-40, 22, -32);
    scene.add(rimLight);

    // Smooth Atmospheric Sky Gradient Dome
    const skyUniforms = {
      topColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0x141021 : 0x5c94c8) },
      midColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0x5a2f4b : 0x9fc6e6) },
      horizonColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0xea934c : 0xdbe9f4) },
    };
    const skyGeo = new THREE.SphereGeometry(280, 48, 24);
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
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Textured Urban Ground Parcel Basin
    let terrainTex = createTerrainCanvasTexture(skyModeRef.current === 'sunset');
    const groundMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      roughness: 0.92,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(540, 540), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Diagonal Vasai Creek Estuary Polygon
    const waterMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1a2c3d : 0x4b87a8,
      roughness: 0.16,
      metalness: 0.62,
      emissive: new THREE.Color(skyModeRef.current === 'sunset' ? 0x2c1b29 : 0x0f2d42),
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
    });
    const creekGeo = new THREE.ShapeGeometry(buildPolygonShape(VASAI_CREEK_POLYGON));
    creekGeo.rotateX(-Math.PI / 2);
    const waterMesh = new THREE.Mesh(creekGeo, waterMat);
    waterMesh.position.y = 0.04;
    scene.add(waterMesh);

    // Northern Shore across Vasai Creek
    const grassMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x284d30 : 0x5c9b5d,
      roughness: 0.88,
    });
    const northBankGeo = new THREE.ShapeGeometry(buildPolygonShape(NORTH_CREEK_BANK_POLYGON));
    northBankGeo.rotateX(-Math.PI / 2);
    const northBankMesh = new THREE.Mesh(northBankGeo, grassMat);
    northBankMesh.position.y = 0.05;
    scene.add(northBankMesh);

    // Yeoor Hills / SGNP Mountain Ridge East & SE
    const hillMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1c2b21 : 0x426b46,
      roughness: 0.92,
    });
    YEOOR_HILL_PEAKS.forEach(([hx, hz, hr, hh]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 7), hillMat);
      hill.position.set(hx, hh * 0.44, hz);
      hill.rotation.y = hx * 0.23;
      scene.add(hill);
    });

    // Parks, Traffic Garden, Mangroves & Procedural Urban Street Trees
    const mangroveMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1f3c29 : 0x3b7646,
      roughness: 0.9,
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x2d5a36 : 0x3d8248,
      roughness: 0.85,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4331, roughness: 0.9 });
    const terracottaWalkMat = new THREE.MeshStandardMaterial({ color: 0xc26e4b, roughness: 0.72 });
    const creamWalkMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.78 });

    const treeMatrices: THREE.Matrix4[] = [];
    const trunkMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const addTreeAt = (tx: number, tz: number, sc: number) => {
      dummy.position.set(tx, 0.2 * sc, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunkMatrices.push(dummy.matrix.clone());

      dummy.position.set(tx, 0.55 * sc, tz);
      dummy.scale.set(sc * 1.1, sc * 1.2, sc * 1.1);
      dummy.updateMatrix();
      treeMatrices.push(dummy.matrix.clone());
    };

    MAP_PARKS.forEach((park) => {
      const shape = buildPolygonShape(park.polygon);
      const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
      extrudeGeo.rotateX(-Math.PI / 2);
      const parkMesh = new THREE.Mesh(
        extrudeGeo,
        park.kind === 'mangrove' ? mangroveMat : grassMat
      );
      parkMesh.position.y = 0.03;
      parkMesh.receiveShadow = true;
      scene.add(parkMesh);

      if (park.id === 'traffic-garden') {
        const cx = -1.25;
        const cz = -3.35;
        const ring1 = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.86, 28), terracottaWalkMat);
        ring1.rotation.x = -Math.PI / 2;
        ring1.position.set(cx + 0.35, 0.19, cz - 0.15);
        scene.add(ring1);

        const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.62, 24), creamWalkMat);
        ring2.rotation.x = -Math.PI / 2;
        ring2.position.set(cx - 0.55, 0.19, cz + 0.55);
        scene.add(ring2);

        const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 0.24), terracottaWalkMat);
        walkway.position.set(cx - 0.1, 0.19, cz + 0.2);
        walkway.rotation.y = -0.58;
        scene.add(walkway);

        const gazebo = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.4, 6), terracottaWalkMat);
        gazebo.position.set(cx + 0.35, 0.42, cz - 0.15);
        scene.add(gazebo);
      }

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
      let seed = park.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 17);
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      while (placed < park.treeCount && tries < park.treeCount * 14) {
        tries++;
        const tx = minX + rand() * (maxX - minX);
        const tz = minZ + rand() * (maxZ - minZ);
        if (pointInPolygon(tx, tz, park.polygon)) {
          if (park.id === 'traffic-garden' && Math.hypot(tx - -1.25, tz - -3.35) < 0.95) continue;
          addTreeAt(tx, tz, 0.5 + rand() * 0.42);
          placed++;
        }
      }
    });

    // Scatter deterministic avenue canopy trees safely outside roads, creek, parks & buildings
    let citySeed = 4099;
    const cityRand = () => {
      citySeed = (citySeed * 16807) % 2147483647;
      return (citySeed - 1) / 2147483646;
    };
    let cityTrees = 0;
    let treeAttempt = 0;
    while (cityTrees < 110 && treeAttempt < 900) {
      treeAttempt++;
      const tx = -42 + cityRand() * 76;
      const tz = -34 + cityRand() * 78;
      if (Math.hypot(tx, tz) < 3.2) continue;
      if (pointInPolygon(tx, tz, VASAI_CREEK_POLYGON)) continue;
      if (isNearAnyRoad(tx, tz, 0.9)) continue;
      if (SURROUNDING_BUILDINGS.some((b) => Math.hypot(tx - b.x, tz - b.z) < 2.2)) continue;
      addTreeAt(tx, tz, 0.46 + cityRand() * 0.35);
      cityTrees++;
    }

    if (treeMatrices.length > 0) {
      const canopyInst = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.35, 0),
        canopyMat,
        treeMatrices.length
      );
      const trunkInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.05, 0.07, 0.32, 5),
        trunkMat,
        trunkMatrices.length
      );
      treeMatrices.forEach((m, i) => canopyInst.setMatrixAt(i, m));
      trunkMatrices.forEach((m, i) => trunkInst.setMatrixAt(i, m));
      canopyInst.castShadow = true;
      scene.add(trunkInst);
      scene.add(canopyInst);
    }

    // Roads, Expressways, Metro Line 9 Viaduct + Elevated Station Canopies & Bridges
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
      color: skyModeRef.current === 'sunset' ? 0x1f242c : 0x323842,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const metroViaductMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x625e57 : 0xbdb9af,
      roughness: 0.52,
      metalness: 0.15,
      side: THREE.DoubleSide,
    });
    const metroStripMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
    const dividerMat = new THREE.MeshBasicMaterial({
      color: 0xe2c07d,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });

    MAP_ROADS.forEach((road) => {
      if (road.kind === 'metro') {
        const y = road.elevatedY ?? 1.7;
        const curve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, y, z))
        );
        const deckMesh = new THREE.Mesh(
          buildRibbonGeometry(road.points, road.width, y, 22),
          metroViaductMat
        );
        deckMesh.castShadow = true;
        scene.add(deckMesh);

        scene.add(
          new THREE.Mesh(buildRibbonGeometry(road.points, 0.14, y + 0.05, 22), metroStripMat)
        );

        const pierPoints = curve.getPoints(20);
        const pierGeo = new THREE.CylinderGeometry(0.16, 0.22, y, 8);
        pierPoints.forEach((pt, idx) => {
          if (idx % 2 === 0) {
            const pier = new THREE.Mesh(pierGeo, metroViaductMat);
            pier.position.set(pt.x, y / 2, pt.z);
            pier.castShadow = true;
            scene.add(pier);
          }
        });

        // Elevated station concourse canopies at Kashigaon & Miragaon
        [
          { pos: [15.3, y + 0.45, 41.3] as const, rot: 0.65 },
          { pos: [16.2, y + 0.45, 57.8] as const, rot: 0.22 },
        ].forEach(({ pos, rot }) => {
          const canopy = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 0.55, 3.2),
            new THREE.MeshStandardMaterial({
              color: 0x334155,
              emissive: new THREE.Color(0xef4444),
              emissiveIntensity: 0.25,
              roughness: 0.35,
            })
          );
          canopy.position.set(pos[0], pos[1], pos[2]);
          canopy.rotation.y = rot;
          scene.add(canopy);
        });

        [0.14, 0.62].forEach((offset) => {
          const train = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.36, 1.85),
            new THREE.MeshStandardMaterial({
              color: 0xf8fafc,
              emissive: new THREE.Color(0xef4444),
              emissiveIntensity: 0.78,
              roughness: 0.25,
            })
          );
          scene.add(train);
          animatedMetroCars.push({ mesh: train, curve, offset });
        });
        return;
      }

      if (road.kind === 'rail') {
        const ballastMat = new THREE.MeshStandardMaterial({
          color: 0x5c554c,
          roughness: 0.92,
          side: THREE.DoubleSide,
        });
        scene.add(new THREE.Mesh(buildRibbonGeometry(road.points, road.width, 0.07, 16), ballastMat));
        scene.add(
          new THREE.Mesh(
            buildRibbonGeometry(road.points, 0.22, 0.1, 16),
            new THREE.MeshBasicMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
          )
        );
        return;
      }

      const y = road.kind === 'highway' ? 0.09 : road.kind === 'dp-road' ? 0.075 : 0.065;
      const mat =
        road.kind === 'highway' ? highwayMat : road.kind === 'dp-road' ? dpRoadMat : roadMat;
      const roadMesh = new THREE.Mesh(buildRibbonGeometry(road.points, road.width, y, 18), mat);
      roadMesh.receiveShadow = true;
      scene.add(roadMesh);

      if (road.kind === 'highway' || road.kind === 'arterial' || road.kind === 'dp-road') {
        scene.add(
          new THREE.Mesh(
            buildRibbonGeometry(road.points, road.kind === 'highway' ? 0.12 : 0.07, y + 0.02, 18),
            dividerMat
          )
        );
      }

      if (road.id === 'weh-nh48') {
        // Vasai Creek Bridge Raised Parapet Deck where NH-48 spans the estuary East
        const bridgeDeck = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 0.45, 22),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6 })
        );
        bridgeDeck.position.set(67.2, 0.35, -14.0);
        scene.add(bridgeDeck);

        const curve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, y + 0.12, z))
        );
        [0.12, 0.44, 0.76].forEach((offset) => {
          const car = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.16, 0.65),
            new THREE.MeshBasicMaterial({ color: 0xfde68a })
          );
          scene.add(car);
          animatedTrafficPulses.push({ mesh: car, curve, offset });
        });
      }
    });

    // MBMC Circular White & Blue Overhead Water Tank (on southern parcel clear of roads!)
    const waterTankGroup = new THREE.Group();
    waterTankGroup.position.set(-1.6, 0, 2.7);
    const tankLegs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.45, 0.85, 10),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 })
    );
    tankLegs.position.y = 0.42;
    waterTankGroup.add(tankLegs);
    const tankBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.56, 0.48, 18),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    tankBowl.position.y = 1.08;
    tankBowl.castShadow = true;
    waterTankGroup.add(tankBowl);
    const tankRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
    );
    tankRim.position.y = 1.3;
    waterTankGroup.add(tankRim);
    scene.add(waterTankGroup);

    // Surrounding Neighborhood Architecture with Procedural Window Facades
    let facadeTex = createFacadeCanvasTexture(skyModeRef.current === 'sunset');
    const contextWallMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: skyModeRef.current === 'sunset' ? 0x6b7280 : 0xfaf7f2,
      roughness: 0.65,
      metalness: 0.08,
    });
    const contextCommercialMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: skyModeRef.current === 'sunset' ? 0x4b5563 : 0xdccbb8,
      roughness: 0.52,
      metalness: 0.18,
    });
    const contextRoofMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x262d3a : 0xd4d0c8,
      roughness: 0.75,
    });

    SURROUNDING_BUILDINGS.forEach((b) => {
      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(b.x, 0, b.z);
      if (b.rotY) buildingGroup.rotation.y = b.rotY;

      if (b.style === 'shweta') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), contextWallMat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        buildingGroup.add(body);

        // Subtle parapet, green turf strip + 3 sleek tilted photovoltaic rows (refined Pixeldo detail)
        const turf = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.44, 0.04, b.d * 0.68),
          new THREE.MeshStandardMaterial({ color: 0x3a8749, roughness: 0.85 })
        );
        turf.position.set(-b.w * 0.2, b.h + 0.02, 0);
        buildingGroup.add(turf);

        [-0.24, 0, 0.24].forEach((offsetZ) => {
          const panel = new THREE.Mesh(
            new THREE.BoxGeometry(b.w * 0.32, 0.04, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.7, roughness: 0.2 })
          );
          panel.position.set(b.w * 0.24, b.h + 0.06, offsetZ);
          panel.rotation.x = 0.22;
          buildingGroup.add(panel);
        });
      } else if (b.style === 'hermitage-tower') {
        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.68 })
        );
        podium.position.y = b.h / 2;
        podium.receiveShadow = true;
        buildingGroup.add(podium);

        const azurePool = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.36, 0.05, b.d * 0.48),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            roughness: 0.15,
            emissive: new THREE.Color(0x0284c7),
            emissiveIntensity: 0.32,
          })
        );
        azurePool.position.set(b.w * 0.18, b.h + 0.03, -b.d * 0.16);
        buildingGroup.add(azurePool);

        const purpleCourt = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.42, 0.05, b.d * 0.4),
          new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.65 })
        );
        purpleCourt.position.set(-b.w * 0.18, b.h + 0.03, b.d * 0.18);
        buildingGroup.add(purpleCourt);
      } else if (b.style === 'cinema-mall') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ color: 0x525d6d, roughness: 0.48 })
        );
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);

        const redStrip = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 1.02, 0.28, b.d * 1.02),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
        );
        redStrip.position.y = b.h * 0.72;
        buildingGroup.add(redStrip);
      } else if (b.style === 'hospital') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), contextWallMat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);

        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.42, 0.06, b.d * 0.42),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })
        );
        pad.position.y = b.h + 0.03;
        buildingGroup.add(pad);
      } else if (b.style === 'school') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h * 0.85, b.d),
          contextCommercialMat
        );
        body.position.y = (b.h * 0.85) / 2;
        body.castShadow = true;
        buildingGroup.add(body);

        const roofWing = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.45, b.h * 0.22, b.d * 0.9),
          contextWallMat
        );
        roofWing.position.set(-b.w * 0.2, b.h * 0.85 + b.h * 0.11, 0);
        buildingGroup.add(roofWing);
      } else if (b.style === 'brown-tower') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0x8f6b56, roughness: 0.62 })
        );
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
      } else if (b.style === 'twin-tall') {
        const wingA = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.44, b.h, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0x6b7280, roughness: 0.55 })
        );
        wingA.position.set(-b.w * 0.26, b.h / 2, 0);
        wingA.castShadow = true;
        buildingGroup.add(wingA);

        const wingB = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.44, b.h * 0.92, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0x9ca3af, roughness: 0.58 })
        );
        wingB.position.set(b.w * 0.26, (b.h * 0.92) / 2, 0);
        wingB.castShadow = true;
        buildingGroup.add(wingB);
      } else {
        const mat = b.style === 'commercial' ? contextCommercialMat : contextWallMat;
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        buildingGroup.add(body);

        const penthouse = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.56, 0.24, b.d * 0.56),
          contextRoofMat
        );
        penthouse.position.y = b.h + 0.12;
        buildingGroup.add(penthouse);
      }

      scene.add(buildingGroup);
    });

    // Build Hero 3D Architectural Elevation of Salasar Ekaanta
    let ekaantaGroup = buildEkaantaElevationMesh(skyModeRef.current === 'sunset');
    scene.add(ekaantaGroup);

    // Dynamic Route Group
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

      routeGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 72, 0.14, 8, false),
          new THREE.MeshBasicMaterial({ color: 0xf4c465, transparent: true, opacity: 0.92 })
        )
      );
      routeGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 72, 0.3, 8, false),
          new THREE.MeshBasicMaterial({ color: 0xe2c07d, transparent: true, opacity: 0.24 })
        )
      );

      routePulseOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      routeGroup.add(routePulseOrb);

      const [dx, , dz] = landmark.coords;
      const destRing = new THREE.Mesh(
        new THREE.RingGeometry(0.75, 1.15, 32),
        new THREE.MeshBasicMaterial({
          color: 0xf4c465,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      );
      destRing.rotation.x = -Math.PI / 2;
      destRing.position.set(dx, 0.14, dz);
      routeGroup.add(destRing);
    };

    rebuildRouteRef.current = rebuildRoute;
    rebuildRoute(selectedLandmark);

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

    updateAtmosphereRef.current = (mode: 'morning' | 'sunset') => {
      const sunset = mode === 'sunset';
      scene.background = new THREE.Color(sunset ? 0x16111c : 0xcde3f0);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.set(sunset ? 0x1e1526 : 0xcde3f0);
        scene.fog.density = sunset ? 0.0044 : 0.0034;
      }
      skyUniforms.topColor.value.set(sunset ? 0x141021 : 0x5c94c8);
      skyUniforms.midColor.value.set(sunset ? 0x5a2f4b : 0x9fc6e6);
      skyUniforms.horizonColor.value.set(sunset ? 0xea934c : 0xdbe9f4);

      hemiLight.color.set(sunset ? 0xfda477 : 0xeef6ff);
      hemiLight.groundColor.set(sunset ? 0x1b1523 : 0x3b443e);
      hemiLight.intensity = sunset ? 0.88 : 1.08;

      sunLight.color.set(sunset ? 0xffa652 : 0xfff4dd);
      sunLight.intensity = sunset ? 1.55 : 1.85;
      sunLight.position.set(sunset ? -32 : 36, sunset ? 20 : 54, sunset ? -20 : 30);

      const oldTerrain = terrainTex;
      terrainTex = createTerrainCanvasTexture(sunset);
      groundMat.map = terrainTex;
      groundMat.needsUpdate = true;
      oldTerrain.dispose();

      const oldFacade = facadeTex;
      facadeTex = createFacadeCanvasTexture(sunset);
      contextWallMat.map = facadeTex;
      contextWallMat.color.set(sunset ? 0x6b7280 : 0xfaf7f2);
      contextWallMat.needsUpdate = true;
      contextCommercialMat.map = facadeTex;
      contextCommercialMat.color.set(sunset ? 0x4b5563 : 0xdccbb8);
      contextCommercialMat.needsUpdate = true;
      oldFacade.dispose();

      waterMat.color.set(sunset ? 0x1a2c3d : 0x4b87a8);
      waterMat.emissive.set(sunset ? 0x2c1b29 : 0x0f2d42);
      hillMat.color.set(sunset ? 0x1c2b21 : 0x426b46);
      grassMat.color.set(sunset ? 0x284d30 : 0x5c9b5d);
      mangroveMat.color.set(sunset ? 0x1f3c29 : 0x3b7646);
      roadMat.color.set(sunset ? 0x262930 : 0x454a52);
      dpRoadMat.color.set(sunset ? 0x2a2f39 : 0x3b424c);
      highwayMat.color.set(sunset ? 0x1f242c : 0x323842);
      metroViaductMat.color.set(sunset ? 0x625e57 : 0xbdb9af);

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

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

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

      const beaconRing = ekaantaGroup.getObjectByName('ekaanta-beacon-ring');
      if (beaconRing) {
        const s = 1 + Math.sin(elapsed * 2.2) * 0.06;
        beaconRing.scale.set(s, s, 1);
      }

      animatedMetroCars.forEach(({ mesh, curve, offset }) => {
        const u = (elapsed * 0.038 + offset) % 1;
        const p = curve.getPointAt(u);
        const nextP = curve.getPointAt(Math.min(0.999, u + 0.01));
        mesh.position.set(p.x, p.y + 0.24, p.z);
        mesh.lookAt(nextP.x, nextP.y + 0.24, nextP.z);
      });

      animatedTrafficPulses.forEach(({ mesh, curve, offset }) => {
        const u = (elapsed * 0.055 + offset) % 1;
        const p = curve.getPointAt(u);
        const nextP = curve.getPointAt(Math.min(0.999, u + 0.01));
        mesh.position.set(p.x, p.y, p.z);
        mesh.lookAt(nextP.x, nextP.y, nextP.z);
      });

      if (activeRouteCurve && routePulseOrb) {
        const u = (elapsed * 0.35) % 1;
        const p = activeRouteCurve.getPointAt(u);
        routePulseOrb.position.set(p.x, p.y + 0.14, p.z);
      }

      renderer.render(scene, camera);

      if (elapsed - lastPinSync > 0.03) {
        lastPinSync = elapsed;
        const cw = container.clientWidth || window.innerWidth;
        const ch = container.clientHeight || window.innerHeight;
        const nextPins: Record<string, ProjectedPin> = {};

        const dirX = controls.target.x - camera.position.x;
        const dirZ = controls.target.z - camera.position.z;
        const bearingRad = Math.atan2(dirX, -dirZ);
        setNorthAngleDeg(Math.round((-bearingRad * 180) / Math.PI));

        // Hero Ekaanta Pin
        tempVec.set(0, 10.6, 0).project(camera);
        nextPins.ekaanta = {
          id: 'ekaanta',
          x: (tempVec.x * 0.5 + 0.5) * cw,
          y: (-tempVec.y * 0.5 + 0.5) * ch,
          visible: tempVec.z > 0 && tempVec.z < 1,
        };

        // District Map Labels
        DISTRICT_LABELS.forEach((lbl) => {
          tempVec.set(...lbl.coords).project(camera);
          const px = (tempVec.x * 0.5 + 0.5) * cw;
          const py = (-tempVec.y * 0.5 + 0.5) * ch;
          const ok =
            tempVec.z > 0 &&
            tempVec.z < 1 &&
            px > 80 &&
            px < cw - 80 &&
            py > 90 &&
            py < ch - 110;
          nextPins[lbl.id] = { id: lbl.id, x: px, y: py, visible: ok };
        });

        // Visible landmarks (clipped cleanly against HUD corners so badges never overlap buttons)
        const allowed = visibleLandmarkIdsRef.current;
        MAP_3D_LANDMARKS.forEach((lm) => {
          if (!allowed.has(lm.id)) return;
          tempVec.set(...lm.coords).project(camera);
          const px = (tempVec.x * 0.5 + 0.5) * cw;
          const py = (-tempVec.y * 0.5 + 0.5) * ch;
          const inSafeBounds =
            tempVec.z > 0 &&
            tempVec.z < 1 &&
            px > 48 &&
            px < cw - 48 &&
            py > 82 &&
            py < ch - 88 &&
            !(px < 355 && py < 340) &&
            !(px > cw - 300 && py < 250);
          nextPins[lm.id] = { id: lm.id, x: px, y: py, visible: inSafeBounds };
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
      terrainTex.dispose();
      facadeTex.dispose();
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
    flyCameraToRef.current?.(preset.pos, preset.target);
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
      {/* Full-Bleed Three.js Canvas */}
      <div
        ref={mountRef}
        id="neighborhood-3d-canvas-host"
        style={{ width: '100%', height: '100%', cursor: 'grab' }}
      />

      {/* District Watermark Labels Layer (Google Maps Sector Tags) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 2,
        }}
      >
        {DISTRICT_LABELS.map((lbl) => {
          const p = pinPositions[lbl.id];
          if (!p?.visible) return null;
          return (
            <span
              key={lbl.id}
              style={{
                position: 'absolute',
                left: `${p.x}px`,
                top: `${p.y}px`,
                transform: 'translate(-50%, -50%)',
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: skyMode === 'sunset' ? 'rgba(244, 240, 230, 0.56)' : 'rgba(26, 36, 46, 0.62)',
                textShadow:
                  skyMode === 'sunset'
                    ? '0 1px 6px rgba(0,0,0,0.85)'
                    : '0 1px 6px rgba(255,255,255,0.82)',
                whiteSpace: 'nowrap',
              }}
            >
              {lbl.name}
            </span>
          );
        })}
      </div>

      {/* Interactive 3D Landmark & Tower Pin Layer */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 6,
        }}
      >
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
              onClick={() => setSelectedLandmarkId(lm.id)}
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
                border: isSelected ? '1px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                backdropFilter: 'blur(10px)',
                fontSize: isSelected ? '11.5px' : '10.5px',
                fontWeight: isSelected ? 700 : 500,
                boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                zIndex: isSelected ? 10 : 5,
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

      {/* Top-Left Camera Angle Presets + Horizon Toggle + Maps Action */}
      <div
        style={{
          position: 'absolute',
          top: '76px',
          left: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 14,
          maxWidth: '305px',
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
                GPS Surroundings Model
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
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
                <Sun size={13} color="#e2c07d" /> Morning Horizon
              </>
            ) : (
              <>
                <Sunset size={13} color="#f59e0b" /> Sunset Horizon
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

      {/* Top-Right Context Legend + Live North Compass Needle */}
      <div
        style={{
          position: 'absolute',
          top: '76px',
          right: '24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '10px',
          zIndex: 14,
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
            maxWidth: '255px',
            fontSize: '11px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              color: '#e2c07d',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontSize: '10px',
              marginBottom: '8px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Layers size={12} /> WGS84 Real Scale
            </span>
            <span
              id="compass-north-indicator"
              title="True North Bearing"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 7px',
                borderRadius: '999px',
                background: 'rgba(226,192,125,0.16)',
                color: '#f4f0e6',
                fontSize: '10px',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  transform: `rotate(${northAngleDeg}deg)`,
                  color: '#ef4444',
                  fontWeight: 700,
                  lineHeight: 1,
                }}
              >
                ▲
              </span>
              N
            </span>
          </div>
          <div style={{ display: 'grid', gap: '5px', color: 'rgba(244,240,230,0.84)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#e2c07d' }} />
              <span>Ekaanta Plot · Kanakia Rd (NE-SW)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#4ade80' }} />
              <span>Traffic Garden NNW &amp; KD Hermitage</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#ef4444' }} />
              <span>Metro Line 9 (NH-48 Corridor)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#38bdf8' }} />
              <span>Vasai Creek &amp; Yeoor / SGNP Hills</span>
            </div>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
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
                const [lx, ly, lz] = selectedLandmark.coords;
                const dist = Math.hypot(lx, lz);
                flyCameraToRef.current?.(
                  [lx * 0.5 + 10, Math.max(12, dist * 0.5), lz * 0.5 + Math.max(14, dist * 0.55)],
                  [lx * 0.5, Math.max(1.2, ly * 0.4), lz * 0.5]
                );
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

      {/* Floating Landmark List Popover (Bottom-Left, opened on demand via Places button) */}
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
                <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#e2c07d', flexShrink: 0 }}>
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
                if (cat.id !== 'overview') {
                  setShowDrawer(true);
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

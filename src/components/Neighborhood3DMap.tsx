import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Building2,
  Compass,
  Copy,
  Check,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Layers,
  Navigation,
  RotateCcw,
  Route,
  ShoppingBag,
  Sparkles,
  Sun,
  Sunset,
  TrainFront,
  Trees,
  X,
} from 'lucide-react';
import {
  CITY_DENSITY_ZONES,
  DISTRICT_LABELS,
  FLYOVER_BRIDGES,
  LAKE_POLYGONS,
  LAND_MASS_POLYGONS,
  MAP_3D_LANDMARKS,
  MAP_PARKS,
  MAP_ROADS,
  METRO_STATION_NODES,
  RAILWAY_STATION_NODES,
  SALTPAN_ZONES,
  SHOAL_POLYGONS,
  SHORE_BEACH_POLYGONS,
  SURROUNDING_BUILDINGS,
  TRANSIT_HUB_NODES,
  getTerrainElevation,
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
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}[] = [
  { id: 'overview', label: 'Overview', dotColor: '#e2c07d', icon: Layers },
  { id: 'parks', label: 'Parks & Greens', dotColor: '#4ade80', icon: Trees },
  { id: 'transit', label: 'Transit', dotColor: '#fb7185', icon: TrainFront },
  { id: 'schools', label: 'Schools', dotColor: '#60a5fa', icon: GraduationCap },
  { id: 'hospitals', label: 'Hospitals', dotColor: '#f87171', icon: HeartPulse },
  { id: 'shopping', label: 'Shopping', dotColor: '#f59e0b', icon: ShoppingBag },
  { id: 'connectivity', label: 'Connectivity', dotColor: '#38bdf8', icon: Route },
];

type CameraPresetId = 'aerial' | 'radius-5km' | 'region-10km' | 'metro-highway';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: {
    label: 'Site Aerial',
    pos: [-16, 22, 26],
    target: [0, 2.2, -3],
  },
  'radius-5km': {
    label: '5 km Area',
    pos: [-52, 58, 78],
    target: [-6, 1.2, 8],
  },
  'region-10km': {
    label: '10 km Region',
    pos: [-240, 156, 285],
    target: [14, 4, 72],
  },
  'metro-highway': {
    label: 'NH-48 & Metro 9',
    pos: [52, 46, 98],
    target: [12, 1.8, 36],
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

function isInWaterNotLand(x: number, z: number): boolean {
  const onLand = LAND_MASS_POLYGONS.some((poly) => pointInPolygon(x, z, poly));
  if (!onLand) return true;
  if (LAKE_POLYGONS.some((lake) => pointInPolygon(x, z, lake.polygon))) return true;
  return false;
}

function isNonUrbanLand(x: number, z: number): boolean {
  if (isInWaterNotLand(x, z)) return true;
  if (SALTPAN_ZONES.some((sp) => pointInPolygon(x, z, sp.polygon))) return true;
  if (getTerrainElevation(x, z) > 1.25) return true;
  return false;
}

function distToSegmentSq(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return (px - ax) ** 2 + (pz - az) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  const dx = px - (ax + t * vx);
  const dz = pz - (az + t * vz);
  return dx * dx + dz * dz;
}

interface PrecomputedRoadSeg {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  halfWidth: number;
  threshSq: number;
}

function precomputeRoadSegments(margin = 0.25): PrecomputedRoadSeg[] {
  const segs: PrecomputedRoadSeg[] = [];
  const addChain = (points: [number, number][], width: number) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const steps = Math.max(24, (points.length - 1) * 14);
    const sampled = curve.getPoints(steps);
    const halfWidth = width / 2;
    const threshSq = (halfWidth + margin) ** 2;
    for (let i = 0; i < sampled.length - 1; i++) {
      segs.push({
        ax: sampled[i].x,
        az: sampled[i].z,
        bx: sampled[i + 1].x,
        bz: sampled[i + 1].z,
        halfWidth,
        threshSq,
      });
    }
  };
  for (const road of MAP_ROADS) {
    addChain(road.points, road.width);
  }
  for (const bridge of FLYOVER_BRIDGES) {
    addChain(bridge.points, bridge.width);
  }
  return segs;
}

function isNearRoadFast(x: number, z: number, segs: PrecomputedRoadSeg[]): boolean {
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (distToSegmentSq(x, z, s.ax, s.az, s.bx, s.bz) < s.threshSq) return true;
  }
  return false;
}

function isFootprintClearOfRoads(
  cx: number,
  cz: number,
  w: number,
  d: number,
  rotY: number,
  margin: number,
  segs: PrecomputedRoadSeg[]
): boolean {
  const hw = w / 2;
  const hd = d / 2;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  const rBroad = Math.hypot(hw, hd) + margin;
  const pts: [number, number][] = [];
  for (const lx of [-hw, -hw * 0.5, 0, hw * 0.5, hw]) {
    for (const lz of [-hd, -hd * 0.5, 0, hd * 0.5, hd]) {
      pts.push([cx + lx * c + lz * s, cz - lx * s + lz * c]);
    }
  }
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    const minBroad = seg.halfWidth + rBroad;
    if (distToSegmentSq(cx, cz, seg.ax, seg.az, seg.bx, seg.bz) >= minBroad * minBroad) continue;
    const minExactSq = (seg.halfWidth + margin) ** 2;
    for (let j = 0; j < pts.length; j++) {
      if (distToSegmentSq(pts[j][0], pts[j][1], seg.ax, seg.az, seg.bx, seg.bz) < minExactSq) {
        return false;
      }
    }
  }
  return true;
}

function isFootprintClearOfPolysAndWater(
  cx: number,
  cz: number,
  w: number,
  d: number,
  rotY: number,
  parkPolys: [number, number][][],
  extraPad = 0.08
): boolean {
  const hw = w / 2 + extraPad;
  const hd = d / 2 + extraPad;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  for (const lx of [-hw, 0, hw]) {
    for (const lz of [-hd, 0, hd]) {
      const px = cx + lx * c + lz * s;
      const pz = cz - lx * s + lz * c;
      if (isNonUrbanLand(px, pz)) return false;
      if (parkPolys.some((poly) => pointInPolygon(px, pz, poly))) return false;
    }
  }
  return true;
}

interface BuildingFootprint {
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
}

function doObbOverlapSAT(a: BuildingFootprint, b: BuildingFootprint, gap = 0.14): boolean {
  const ra = Math.hypot(a.w, a.d) * 0.5 + gap;
  const rb = Math.hypot(b.w, b.d) * 0.5;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  if (dx * dx + dz * dz >= (ra + rb) * (ra + rb)) return false;

  const cA = Math.cos(a.rotY);
  const sA = Math.sin(a.rotY);
  const cB = Math.cos(b.rotY);
  const sB = Math.sin(b.rotY);
  const hwA = a.w * 0.5 + gap;
  const hdA = a.d * 0.5 + gap;
  const hwB = b.w * 0.5;
  const hdB = b.d * 0.5;

  const checkAxis = (ux: number, uz: number) => {
    const dist = Math.abs(dx * ux + dz * uz);
    const rA = hwA * Math.abs(ux * cA - uz * sA) + hdA * Math.abs(ux * sA + uz * cA);
    const rB = hwB * Math.abs(ux * cB - uz * sB) + hdB * Math.abs(ux * sB + uz * cB);
    return dist < rA + rB;
  };

  return checkAxis(cA, -sA) && checkAxis(sA, cA) && checkAxis(cB, -sB) && checkAxis(sB, cB);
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

function createTerrainCanvasTexture(isSunset: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich Rustomjee-style sunlit urban meadow + city block grid texture
    ctx.fillStyle = isSunset ? '#1d2424' : '#749860';
    ctx.fillRect(0, 0, 512, 512);

    for (let x = 0; x < 512; x += 64) {
      for (let y = 0; y < 512; y += 64) {
        const alt = ((x + y) / 64) % 2 === 0;
        ctx.fillStyle = isSunset
          ? alt
            ? 'rgba(42, 48, 52, 0.5)'
            : 'rgba(28, 36, 38, 0.45)'
          : alt
            ? 'rgba(130, 162, 108, 0.42)'
            : 'rgba(96, 134, 82, 0.38)';
        ctx.fillRect(x + 3, y + 3, 58, 58);

        // Micro street lanes inside blocks
        ctx.fillStyle = isSunset ? 'rgba(66, 62, 54, 0.25)' : 'rgba(218, 224, 206, 0.24)';
        ctx.fillRect(x + 12, y + 12, 40, 40);
      }
    }
    ctx.strokeStyle = isSunset ? 'rgba(255, 255, 255, 0.05)' : 'rgba(62, 82, 58, 0.18)';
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
  tex.repeat.set(58, 58);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFacadeCanvasTexture(isSunset: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isSunset ? '#737d91' : '#f4efe6';
    ctx.fillRect(0, 0, 256, 512);

    // Subtle vertical pilaster ribbing
    ctx.fillStyle = isSunset ? 'rgba(42, 48, 62, 0.25)' : 'rgba(182, 174, 158, 0.22)';
    for (let c = 0; c < 6; c++) {
      ctx.fillRect(c * 42 + 4, 0, 3, 512);
    }

    const rows = 16;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      ctx.fillStyle = isSunset ? 'rgba(34, 40, 54, 0.55)' : 'rgba(176, 168, 152, 0.36)';
      ctx.fillRect(0, y, 256, 4);
      for (let c = 0; c < 6; c++) {
        const wx = 12 + c * 40;
        const lit = isSunset && ((r * 7 + c * 11) % 3 === 0 || (r + c) % 5 === 0);
        ctx.fillStyle = lit
          ? 'rgba(255, 206, 112, 0.94)'
          : isSunset
            ? 'rgba(38, 48, 68, 0.85)'
            : 'rgba(110, 142, 166, 0.62)';
        ctx.fillRect(wx, y + 8, 25, rowH - 13);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaterCanvasTexture(isSunset: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 360);
    if (isSunset) {
      grad.addColorStop(0, '#2a566b');
      grad.addColorStop(0.55, '#193548');
      grad.addColorStop(1, '#101d2b');
    } else {
      grad.addColorStop(0, '#6ce0df');
      grad.addColorStop(0.5, '#3fb8c2');
      grad.addColorStop(1, '#267891');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle shimmer ripples
    ctx.strokeStyle = isSunset ? 'rgba(255,210,160,0.08)' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const y = i * 13;
      ctx.beginPath();
      ctx.moveTo((i * 37) % 240, y);
      ctx.lineTo(((i * 37) % 240) + 90, y + 1);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildEkaantaElevationMesh(isSunset: boolean): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-0.18, 0, 0.24);
  group.rotation.y = -0.64;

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
    emissiveIntensity: isSunset ? 0.38 : 0.18,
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

  const plotBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.76), warmStoneMat);
  plotBase.position.set(0, 0.07, 0);
  plotBase.receiveShadow = true;
  group.add(plotBase);

  const podiumBody = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.96, 0.64), champagneMat);
  podiumBody.position.set(0, 0.56, 0.02);
  podiumBody.castShadow = true;
  podiumBody.receiveShadow = true;
  group.add(podiumBody);

  const retailStrip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 0.18), glazedRetailMat);
  retailStrip.position.set(0, 0.36, -0.27);
  group.add(retailStrip);

  const porticoCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.22), goldTrimMat);
  porticoCanopy.position.set(-0.04, 0.64, -0.26);
  porticoCanopy.rotation.x = 0.08;
  group.add(porticoCanopy);

  const podiumGreen = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.3), deckLawnMat);
  podiumGreen.position.set(0, 1.07, -0.13);
  group.add(podiumGreen);

  const podiumPool = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.16), poolMat);
  podiumPool.position.set(-0.3, 1.1, -0.14);
  group.add(podiumPool);

  const podiumCourt = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.055, 0.18),
    new THREE.MeshStandardMaterial({ color: isSunset ? 0x2d6a3e : 0x3eb858, roughness: 0.8 })
  );
  podiumCourt.position.set(0.3, 1.1, -0.13);
  group.add(podiumCourt);

  const podiumBand = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.68), goldTrimMat);
  podiumBand.position.set(0, 1.02, 0.02);
  group.add(podiumBand);

  const towerHeight = 6.9;
  const towerBaseY = 1.04;

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.48, towerHeight, 0.46), champagneMat);
  leftWing.position.set(-0.3, towerBaseY + towerHeight / 2, 0.06);
  leftWing.rotation.y = 0.06;
  leftWing.castShadow = true;
  leftWing.receiveShadow = true;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.48, towerHeight, 0.46), champagneMat);
  rightWing.position.set(0.3, towerBaseY + towerHeight / 2, 0.06);
  rightWing.rotation.y = -0.06;
  rightWing.castShadow = true;
  rightWing.receiveShadow = true;
  group.add(rightWing);

  const centerSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, towerHeight + 0.4, 0.42),
    glassSpineMat
  );
  centerSpine.position.set(0, towerBaseY + (towerHeight + 0.4) / 2, 0.04);
  centerSpine.castShadow = true;
  group.add(centerSpine);

  for (let f = 0; f < 13; f++) {
    const fy = towerBaseY + 0.38 + f * 0.5;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 0.5), warmStoneMat);
    fin.position.set(0, fy, 0.06);
    group.add(fin);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.19, 0.48), windowBandMat);
    glassBand.position.set(0, fy - 0.16, 0.06);
    group.add(glassBand);
  }

  [-0.54, 0.54].forEach((fx) => {
    const edgeFin = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, towerHeight + 0.85, 0.08),
      goldTrimMat
    );
    edgeFin.position.set(fx, towerBaseY + (towerHeight + 0.85) / 2, -0.15);
    group.add(edgeFin);
  });

  const skyClubY = towerBaseY + towerHeight + 0.38;
  const skyClubGlass = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.65, 0.46), skyClubGlowMat);
  skyClubGlass.position.set(0, skyClubY, 0.06);
  group.add(skyClubGlass);

  const crownBaseY = skyClubY + 0.38;
  const crownSlab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.11, 0.52), goldTrimMat);
  crownSlab.position.set(0, crownBaseY, 0.06);
  group.add(crownSlab);

  const crownFrame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.54, 0.38), champagneMat);
  crownFrame.position.set(0, crownBaseY + 0.34, 0.06);
  crownFrame.castShadow = true;
  group.add(crownFrame);

  const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.05, 4), goldTrimMat);
  crownSpire.position.set(0, crownBaseY + 1.12, 0.06);
  crownSpire.rotation.y = Math.PI / 4;
  group.add(crownSpire);

  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.52, 48),
    new THREE.MeshBasicMaterial({
      color: 0xe2c07d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    })
  );
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.scale.set(1.42, 0.74, 1);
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
  const [popoverCategory, setPopoverCategory] = useState<Exclude<MapLandmarkCategory, 'overview'> | null>(
    'connectivity'
  );
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>('weh-fountain-3d');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('radius-5km');
  const [showRadiusRings, setShowRadiusRings] = useState<boolean>(true);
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

  const popoverLandmarks = useMemo(() => {
    if (!popoverCategory) return [];
    return MAP_3D_LANDMARKS.filter((l) => l.category === popoverCategory);
  }, [popoverCategory]);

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
  const ringsGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    updateAtmosphereRef.current?.(skyMode);
  }, [skyMode]);

  useEffect(() => {
    if (ringsGroupRef.current) {
      ringsGroupRef.current.visible = showRadiusRings;
    }
  }, [showRadiusRings]);

  useEffect(() => {
    rebuildRouteRef.current?.(selectedLandmark);
    if (selectedLandmark && flyCameraToRef.current) {
      const [lx, ly, lz] = selectedLandmark.coords;
      const dist = Math.hypot(lx, lz);
      const midX = lx * 0.48;
      const midZ = lz * 0.48;
      const camLift = Math.max(16, Math.min(82, dist * 0.62 + 12));
      const camOffsetX = lx >= 0 ? -Math.max(14, dist * 0.28) : Math.max(14, dist * 0.28);
      const camOffsetZ = Math.max(20, dist * 0.68);
      flyCameraToRef.current(
        [midX + camOffsetX, camLift, midZ + camOffsetZ],
        [midX, Math.max(1.2, ly * 0.35), midZ]
      );
    }
  }, [selectedLandmark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(skyModeRef.current === 'sunset' ? 0x16111c : 0x9dc2df);
    scene.fog = new THREE.FogExp2(
      skyModeRef.current === 'sunset' ? 0x1e1526 : 0xb4d1e6,
      skyModeRef.current === 'sunset' ? 0.0018 : 0.00135
    );

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 1300);
    camera.position.set(...CAMERA_PRESETS['radius-5km'].pos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS['radius-5km'].target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI * 0.468;
    controls.minPolarAngle = 0.12;
    controls.minDistance = 8;
    controls.maxDistance = 420;
    controls.update();

    const hemiLight = new THREE.HemisphereLight(0xf3f8ff, 0x3b4d3e, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.9);
    sunLight.position.set(55, 86, 48);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 512;
    sunLight.shadow.mapSize.height = 512;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 220;
    const sd = 48;
    sunLight.shadow.camera.left = -sd;
    sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd;
    sunLight.shadow.camera.bottom = -sd;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9ac6ff, 0.52);
    rimLight.position.set(-70, 38, -64);
    scene.add(rimLight);

    // Smooth Horizon Sky Dome
    const skyUniforms = {
      topColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0x141021 : 0x5c94c8) },
      midColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0x5a2f4b : 0x98c2e3) },
      horizonColor: { value: new THREE.Color(skyModeRef.current === 'sunset' ? 0xea934c : 0xd5e6f2) },
    };
    const skyGeo = new THREE.SphereGeometry(780, 48, 24);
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
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.25, h));
          col = mix(col, topColor, smoothstep(0.22, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Wide 21 km x 21 km Landmass Base
    let terrainTex = createTerrainCanvasTexture(skyModeRef.current === 'sunset');
    terrainTex.repeat.set(0.12, 0.12);

    const createSaltpanTexture = (isSunset: boolean) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = isSunset ? '#252d36' : '#536d6a';
        ctx.fillRect(0, 0, 256, 256);
        const cells = 6;
        const step = 256 / cells;
        for (let r = 0; r < cells; r++) {
          for (let col = 0; col < cells; col++) {
            const p = (r * 3 + col * 5) % 4;
            ctx.fillStyle = isSunset
              ? p === 0
                ? '#2d3743'
                : p === 1
                  ? '#28323d'
                  : '#222b34'
              : p === 0
                ? '#5f7c79'
                : p === 1
                  ? '#68837c'
                  : p === 2
                    ? '#526f72'
                    : '#6c7a69';
            ctx.fillRect(col * step + 2, r * step + 2, step - 4, step - 4);
          }
        }
        ctx.strokeStyle = isSunset ? 'rgba(90, 82, 70, 0.55)' : 'rgba(82, 74, 60, 0.72)';
        ctx.lineWidth = 2.5;
        for (let i = 0; i <= cells; i++) {
          ctx.beginPath();
          ctx.moveTo(i * step, 0);
          ctx.lineTo(i * step, 256);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i * step);
          ctx.lineTo(256, i * step);
          ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(0.45, 0.45);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    // Ocean, Vasai Creek, Bhayandar Khadi & Gorai-Manori Estuary Base (880 x 880 = 44 km x 44 km)
    let waterTex = createWaterCanvasTexture(skyModeRef.current === 'sunset');
    waterTex.repeat.set(16, 16);
    const waterMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      color: skyModeRef.current === 'sunset' ? 0x203549 : 0x288ca3,
      roughness: 0.16,
      metalness: 0.56,
      emissive: new THREE.Color(skyModeRef.current === 'sunset' ? 0x241928 : 0x082e3d),
      emissiveIntensity: 0.28,
    });
    const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(880, 880), waterMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.y = 0;
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // Coastal Bathymetric Shelves & Tidal Flats (Arabian Sea & Creek Shoals)
    const shoalMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x28475a : 0x46b0ba,
      roughness: 0.28,
      metalness: 0.34,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    SHOAL_POLYGONS.forEach((poly) => {
      const geo = new THREE.ShapeGeometry(buildPolygonShape(poly));
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, shoalMat);
      mesh.position.y = 0.018;
      scene.add(mesh);
    });

    // Calibrated Landmasses: Salsette Island, Mira-Bhayandar, Dharavi Bet (Uttan-Gorai-Manori), Panju Island, Vasai-Naigaon-Nagla
    const landBankMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      color: skyModeRef.current === 'sunset' ? 0x2a352f : 0x80a46d,
      roughness: 0.9,
      metalness: 0.03,
    });
    LAND_MASS_POLYGONS.forEach((poly) => {
      const geo = new THREE.ShapeGeometry(buildPolygonShape(poly));
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, landBankMat);
      mesh.position.y = 0.045;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });

    // Coastal Beaches & Creek Sandbars (Bhuigaon, Suruchi, Uttan, Aksa/Gorai, Manori, Aksa/Marve)
    const shoreSandMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x5e4a38 : 0xcfa978,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    SHORE_BEACH_POLYGONS.forEach((poly) => {
      const geo = new THREE.ShapeGeometry(buildPolygonShape(poly));
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, shoreSandMat);
      mesh.position.y = 0.056;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });

    // Evaporative Saltpans (Rai-Morva, Bhayandar West, Jesal Park, Panju & Naigaon Khadi Flats)
    let saltpanTex = createSaltpanTexture(skyModeRef.current === 'sunset');
    const saltpanMat = new THREE.MeshStandardMaterial({
      map: saltpanTex,
      roughness: 0.34,
      metalness: 0.22,
      side: THREE.DoubleSide,
    });
    SALTPAN_ZONES.forEach((zone) => {
      const geo = new THREE.ShapeGeometry(buildPolygonShape(zone.polygon));
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, saltpanMat);
      mesh.position.y = 0.064;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });

    // Inland & Forest Lakes (Tulsi Lake, Vihar Lake, Vaijnath Talao, Satkari / Lotus Talao)
    const lakeMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x24425c : 0x2da5c9,
      roughness: 0.14,
      metalness: 0.62,
      emissive: new THREE.Color(skyModeRef.current === 'sunset' ? 0x1b1526 : 0x093142),
      emissiveIntensity: 0.3,
      side: THREE.DoubleSide,
    });
    LAKE_POLYGONS.forEach((lake) => {
      const geo = new THREE.ShapeGeometry(buildPolygonShape(lake.polygon));
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, lakeMat);
      mesh.position.y = lake.surfaceY;
      scene.add(mesh);
    });

    // Sculpted Continuous DEM Terrain Relief (Yeoor/SGNP, Nagla/Tungareshwar, Uttan-Dongri-Gorai Ridge, Ghodbunder Fort Spur)
    const hillGeo = new THREE.PlaneGeometry(780, 780, 96, 96);
    hillGeo.rotateX(-Math.PI / 2);
    const hillPos = hillGeo.attributes.position as THREE.BufferAttribute;
    const hillColors = new Float32Array(hillPos.count * 3);
    for (let i = 0; i < hillPos.count; i++) {
      const vx = hillPos.getX(i);
      const vz = hillPos.getZ(i);
      const elev = getTerrainElevation(vx, vz);
      const blend = Math.max(0, Math.min(1, (elev - 0.08) / 0.2));
      const smoothY = -0.24 * (1 - blend) + elev * blend;
      hillPos.setY(i, smoothY);
    }
    hillPos.needsUpdate = true;
    hillGeo.computeVertexNormals();
    hillGeo.setAttribute('color', new THREE.BufferAttribute(hillColors, 3));

    const applyHillVertexColors = (isSunset: boolean) => {
      const cAttr = hillGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < hillPos.count; i++) {
        const vx = hillPos.getX(i);
        const vy = hillPos.getY(i);
        const h = Math.max(0, vy);
        const isWestCoast = vx < -90;
        if (isSunset) {
          if (h > 8.5) {
            cAttr.setXYZ(i, 0.13, 0.19, 0.16);
          } else if (h > 3.5) {
            cAttr.setXYZ(i, 0.08, 0.15, 0.12);
          } else {
            cAttr.setXYZ(i, isWestCoast ? 0.11 : 0.06, 0.13, 0.10);
          }
        } else if (h > 9.5) {
          cAttr.setXYZ(i, 0.42, 0.47, 0.36);
        } else if (h > 4.2) {
          cAttr.setXYZ(i, 0.24, 0.45, 0.25);
        } else if (isWestCoast) {
          cAttr.setXYZ(i, 0.36, 0.49, 0.30);
        } else {
          cAttr.setXYZ(i, 0.32, 0.52, 0.30);
        }
      }
      cAttr.needsUpdate = true;
    };
    applyHillVertexColors(skyModeRef.current === 'sunset');

    const hillMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    });
    const hillMesh = new THREE.Mesh(hillGeo, hillMat);
    hillMesh.castShadow = false;
    hillMesh.receiveShadow = true;
    scene.add(hillMesh);

    // Concentric 5 km (R = 100 units) & 8 km (R = 160 units) Regional Distance Rings
    const ringsGroup = new THREE.Group();
    [
      { r: 40, labelOpacity: 0.24 },  // 2 km
      { r: 100, labelOpacity: 0.48 }, // 5 km radius (10 km span)
      { r: 160, labelOpacity: 0.34 }, // 8 km radius (~16 km span)
    ].forEach(({ r, labelOpacity }) => {
      const ringGeo = new THREE.RingGeometry(r - 0.35, r + 0.35, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe2c07d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: labelOpacity,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.11;
      ringsGroup.add(ringMesh);
    });
    ringsGroup.visible = showRadiusRings;
    ringsGroupRef.current = ringsGroup;
    scene.add(ringsGroup);

    // Parks, Traffic Garden, SGNP Forest Canopy, Mangroves & Urban Street Trees
    const grassMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x284d30 : 0x5c9b5d,
      roughness: 0.88,
    });
    const mangroveMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1f3c29 : 0x3b7646,
      roughness: 0.9,
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x172b1d : 0x3c8246,
      roughness: 0.88,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4331, roughness: 0.9 });
    const terracottaWalkMat = new THREE.MeshStandardMaterial({ color: 0xc26e4b, roughness: 0.72 });
    const creamWalkMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.78 });

    const treeMatrices: THREE.Matrix4[] = [];
    const trunkMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const addTreeAt = (tx: number, tz: number, sc: number) => {
      const baseY = Math.max(0.05, getTerrainElevation(tx, tz));
      dummy.position.set(tx, baseY + 0.2 * sc, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      trunkMatrices.push(dummy.matrix.clone());

      dummy.position.set(tx, baseY + 0.56 * sc, tz);
      dummy.scale.set(sc * 1.15, sc * 1.25, sc * 1.15);
      dummy.updateMatrix();
      treeMatrices.push(dummy.matrix.clone());
    };

    const roadSegs = precomputeRoadSegments(0.32);

    MAP_PARKS.forEach((park) => {
      if (park.kind !== 'forest') {
        const shape = buildPolygonShape(park.polygon);
        const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
        extrudeGeo.rotateX(-Math.PI / 2);
        const parkMesh = new THREE.Mesh(
          extrudeGeo,
          park.kind === 'mangrove' ? mangroveMat : grassMat
        );
        parkMesh.position.y = 0.045;
        parkMesh.receiveShadow = true;
        scene.add(parkMesh);
      }

      if (park.id === 'traffic-garden') {
        const cx = 0.74;
        const cz = -1.12;
        const outerWalk = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.32, 28), terracottaWalkMat);
        outerWalk.rotation.x = -Math.PI / 2;
        outerWalk.position.set(cx, 0.145, cz);
        scene.add(outerWalk);

        const miniRoadTrack = new THREE.Mesh(
          new THREE.RingGeometry(0.14, 0.24, 28),
          new THREE.MeshStandardMaterial({ color: 0x333944, roughness: 0.75 })
        );
        miniRoadTrack.rotation.x = -Math.PI / 2;
        miniRoadTrack.position.set(cx, 0.15, cz);
        scene.add(miniRoadTrack);

        const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.135, 24), creamWalkMat);
        innerRing.rotation.x = -Math.PI / 2;
        innerRing.position.set(cx, 0.155, cz);
        scene.add(innerRing);

        const gazebo = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.16, 6), terracottaWalkMat);
        gazebo.position.set(cx, 0.23, cz);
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

      const targetTrees = park.id === 'traffic-garden' ? 14 : park.treeCount;
      let placed = 0;
      let tries = 0;
      let seed = park.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 31);
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      while (placed < targetTrees && tries < park.treeCount * 10) {
        tries++;
        const tx = minX + rand() * (maxX - minX);
        const tz = minZ + rand() * (maxZ - minZ);
        if (pointInPolygon(tx, tz, park.polygon)) {
          if (park.id === 'traffic-garden' && Math.hypot(tx - 0.74, tz + 1.12) < 0.37) continue;
          if (isNearRoadFast(tx, tz, roadSegs)) continue;
          const treeScale = park.id === 'traffic-garden' ? 0.26 + rand() * 0.14 : 0.45 + rand() * 0.45;
          addTreeAt(tx, tz, treeScale);
          placed++;
        }
      }
    });

    // Subtle landscaped rotary islands at calibrated Kanakia / Mira Road junctions
    [
      { x: 3.95, z: -0.15, r: 0.28 },  // Shehnai Banquet / Kanakia-Jangid rotary
      { x: 5.4, z: -2.25, r: 0.28 },   // Seven Eleven / Meenatai rotary
      { x: 2.45, z: 1.4, r: 0.22 },    // Kanakia - 18m DP junction
      { x: -1.45, z: 5.15, r: 0.26 },  // Kanakia - Sant Jalaram / Mari Gold
      { x: -30.5, z: -1.4, r: 0.56 },  // Golden Nest 5-Way Circle
    ].forEach(({ x, z, r }) => {
      const curb = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r * 1.06, 0.08, 20),
        creamWalkMat
      );
      curb.position.set(x, 0.14, z);
      scene.add(curb);

      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.72, r * 0.76, 0.11, 18),
        grassMat
      );
      core.position.set(x, 0.16, z);
      scene.add(core);
    });

    // Scatter regional greenery outside roads, water & saltpans
    let treeSeed = 8821;
    const tRand = () => {
      treeSeed = (treeSeed * 16807) % 2147483647;
      return (treeSeed - 1) / 2147483646;
    };
    const isNearSpecialSite = (tx: number, tz: number) => {
      const dxE = tx + 0.18;
      const dzE = tz - 0.24;
      const cosE = Math.cos(-0.64);
      const sinE = Math.sin(-0.64);
      const lxE = dxE * cosE - dzE * sinE;
      const lzE = dxE * sinE + dzE * cosE;
      if (Math.abs(lxE) < 0.92 && Math.abs(lzE) < 0.58) return true;

      return SURROUNDING_BUILDINGS.some((sb) => {
        if (sb.style === 'water-tank') {
          return Math.hypot(tx - sb.x, tz - sb.z) < 0.48;
        }
        const rot = sb.rotY ?? 0;
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const dx = tx - sb.x;
        const dz = tz - sb.z;
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        return Math.abs(lx) < sb.w * 0.62 + 0.2 && Math.abs(lz) < sb.d * 0.62 + 0.2;
      });
    };

    let cityTrees = 0;
    let treeTries = 0;
    while (cityTrees < 280 && treeTries < 2200) {
      treeTries++;
      const tx = -195 + tRand() * 415;
      const tz = -225 + tRand() * 470;
      if (Math.hypot(tx, tz) < 1.8) continue;
      if (isNonUrbanLand(tx, tz)) continue;
      if (isNearRoadFast(tx, tz, roadSegs)) continue;
      if (isNearSpecialSite(tx, tz)) continue;
      addTreeAt(tx, tz, 0.5 + tRand() * 0.55);
      cityTrees++;
    }

    // Lush courtyard & boulevard tree canopy in immediate Kanakia / Beverly / Ramdev Park neighborhood
    let localTrees = 0;
    let localTries = 0;
    while (localTrees < 220 && localTries < 2400) {
      localTries++;
      const tx = -16 + tRand() * 30;
      const tz = -15 + tRand() * 30;
      if (isNonUrbanLand(tx, tz)) continue;
      if (isNearRoadFast(tx, tz, roadSegs)) continue;
      if (isNearSpecialSite(tx, tz)) continue;
      addTreeAt(tx, tz, 0.38 + tRand() * 0.38);
      localTrees++;
    }

    if (treeMatrices.length > 0) {
      const canopyInst = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.42, 0),
        canopyMat,
        treeMatrices.length
      );
      const trunkInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.34, 5),
        trunkMat,
        trunkMatrices.length
      );
      treeMatrices.forEach((m, i) => canopyInst.setMatrixAt(i, m));
      trunkMatrices.forEach((m, i) => trunkInst.setMatrixAt(i, m));
      canopyInst.castShadow = false;
      scene.add(trunkInst);
      scene.add(canopyInst);
    }

    // Roads, Expressways, Metro Lines 9/7/2A, Western Railway, Flyovers, Bus Hubs & Creek Ferries
    const animatedMetroCars: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }[] = [];
    const animatedTrafficPulses: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }[] = [];
    const animatedBoats: {
      mesh: THREE.Group;
      start: THREE.Vector3;
      end: THREE.Vector3;
      speed: number;
      offset: number;
    }[] = [];

    const roadMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x232730 : 0x333944,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const dpRoadMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x2c323e : 0x3e4551,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const highwayMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x1e232c : 0x2a313a,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
    const metroViaductMat = new THREE.MeshStandardMaterial({
      color: skyModeRef.current === 'sunset' ? 0x625e57 : 0xc7c3b8,
      roughness: 0.52,
      metalness: 0.15,
      side: THREE.DoubleSide,
    });
    const metroRedStripMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
    const metroYellowStripMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
    const dividerMat = new THREE.MeshBasicMaterial({
      color: 0xe2c07d,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    const ballastMat = new THREE.MeshStandardMaterial({
      color: 0x5c554c,
      roughness: 0.92,
      side: THREE.DoubleSide,
    });
    const railSteelMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe, side: THREE.DoubleSide });

    const buildDrapedRibbon = (
      points: [number, number][],
      width: number,
      heightFn: (x: number, z: number) => number,
      subdivisionsPerSeg = 6
    ) => {
      const curve = new THREE.CatmullRomCurve3(
        points.map(([x, z]) => new THREE.Vector3(x, 0, z))
      );
      const steps = Math.max(14, (points.length - 1) * subdivisionsPerSeg);
      const sampled = curve.getPoints(steps);
      const half = width / 2;
      const positions: number[] = [];
      const indices: number[] = [];

      for (let i = 0; i < sampled.length; i++) {
        const p = sampled[i];
        const prev = sampled[Math.max(0, i - 1)];
        const next = sampled[Math.min(sampled.length - 1, i + 1)];
        let tx = next.x - prev.x;
        let tz = next.z - prev.z;
        const tLen = Math.hypot(tx, tz) || 1;
        tx /= tLen;
        tz /= tLen;
        const nx = -tz * half;
        const nz = tx * half;
        const py = Math.max(
          heightFn(p.x, p.z),
          heightFn(p.x - nx, p.z - nz),
          heightFn(p.x + nx, p.z + nz)
        );
        positions.push(p.x - nx, py, p.z - nz);
        positions.push(p.x + nx, py, p.z + nz);
        if (i > 0) {
          const base = (i - 1) * 2;
          indices.push(base, base + 2, base + 1);
          indices.push(base + 1, base + 2, base + 3);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    const getBridgeAwareHeight = (x: number, z: number, baseOffset: number) => {
      if (x > 50 && x < 60 && z > -2 && z < 17) return 0.65;
      return Math.max(baseOffset, getTerrainElevation(x, z) + baseOffset);
    };

    const metroPierMatrices: THREE.Matrix4[] = [];
    const railGantryMatrices: THREE.Matrix4[] = [];
    const bridgePierMatrices: THREE.Matrix4[] = [];
    const infDummy = new THREE.Object3D();

    MAP_ROADS.forEach((road) => {
      if (road.kind === 'metro' || road.kind === 'metro-yellow') {
        const baseDeckY = road.elevatedY ?? 0.9;
        const isYellow = road.kind === 'metro-yellow';
        const stripMat = isYellow ? metroYellowStripMat : metroRedStripMat;
        const accentHex = isYellow ? 0xfacc15 : 0xef4444;
        const metroHeightFn = (rx: number, rz: number) =>
          Math.max(baseDeckY, getTerrainElevation(rx, rz) + 0.72);

        const curve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, metroHeightFn(x, z), z))
        );
        scene.add(
          new THREE.Mesh(
            buildDrapedRibbon(road.points, road.width, metroHeightFn, 6),
            metroViaductMat
          )
        );
        scene.add(
          new THREE.Mesh(
            buildDrapedRibbon(road.points, 0.14, (rx, rz) => metroHeightFn(rx, rz) + 0.04, 6),
            stripMat
          )
        );

        const pierPoints = curve.getPoints(isYellow ? 20 : 38);
        pierPoints.forEach((pt, idx) => {
          if (idx % 2 !== 0) return;
          const groundY = Math.max(0.02, getTerrainElevation(pt.x, pt.z));
          const pierH = Math.max(0.45, pt.y - groundY);
          infDummy.position.set(pt.x, groundY + pierH / 2, pt.z);
          infDummy.scale.set(1, pierH, 1);
          infDummy.rotation.set(0, 0, 0);
          infDummy.updateMatrix();
          metroPierMatrices.push(infDummy.matrix.clone());
        });

        const trainOffsets = isYellow ? [0.16, 0.62] : [0.06, 0.31, 0.56, 0.81];
        trainOffsets.forEach((offset) => {
          const train = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.32, 1.9),
            new THREE.MeshStandardMaterial({
              color: 0xf8fafc,
              emissive: new THREE.Color(accentHex),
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
        const railHeightFn = (rx: number, rz: number) => {
          const onSouthBridge = rx > -48 && rx < -41 && rz > -73 && rz < -45;
          const onNorthBridge = rx > -52 && rx < -44 && rz > -106 && rz < -86;
          if (onSouthBridge || onNorthBridge) return 0.58;
          return Math.max(0.09, getTerrainElevation(rx, rz) + 0.09);
        };
        scene.add(
          new THREE.Mesh(buildDrapedRibbon(road.points, road.width, railHeightFn, 6), ballastMat)
        );
        scene.add(
          new THREE.Mesh(
            buildDrapedRibbon(road.points, 0.22, (rx, rz) => railHeightFn(rx, rz) + 0.04, 6),
            railSteelMat
          )
        );

        if (road.id === 'rail-western-main') {
          const railCurve = new THREE.CatmullRomCurve3(
            road.points.map(([x, z]) => new THREE.Vector3(x, railHeightFn(x, z) + 0.16, z))
          );
          railCurve.getPoints(24).forEach((pt, idx) => {
            if (idx === 0 || idx === 24) return;
            infDummy.position.set(pt.x, pt.y + 0.34, pt.z);
            infDummy.scale.set(1, 1, 1);
            infDummy.rotation.set(0, 0, 0);
            infDummy.updateMatrix();
            railGantryMatrices.push(infDummy.matrix.clone());
          });

          // Animated Mumbai Western Railway suburban EMU local trains
          [0.14, 0.58].forEach((offset) => {
            const emu = new THREE.Mesh(
              new THREE.BoxGeometry(0.42, 0.28, 2.75),
              new THREE.MeshStandardMaterial({
                color: 0xe2e8f0,
                emissive: new THREE.Color(0x6366f1),
                emissiveIntensity: 0.55,
                roughness: 0.28,
              })
            );
            scene.add(emu);
            animatedTrafficPulses.push({ mesh: emu, curve: railCurve, offset });
          });
        }
        return;
      }

      const baseY = road.kind === 'highway' ? 0.11 : road.kind === 'dp-road' ? 0.08 : 0.07;
      const roadHeightFn = (rx: number, rz: number) => getBridgeAwareHeight(rx, rz, baseY);
      const mat =
        road.kind === 'highway' ? highwayMat : road.kind === 'dp-road' ? dpRoadMat : roadMat;
      const roadMesh = new THREE.Mesh(
        buildDrapedRibbon(road.points, road.width, roadHeightFn, 6),
        mat
      );
      roadMesh.receiveShadow = true;
      scene.add(roadMesh);

      if (road.kind === 'highway' || road.kind === 'arterial' || road.kind === 'dp-road') {
        scene.add(
          new THREE.Mesh(
            buildDrapedRibbon(
              road.points,
              road.kind === 'highway' ? 0.13 : 0.06,
              (rx, rz) => roadHeightFn(rx, rz) + 0.025,
              6
            ),
            dividerMat
          )
        );
      }

      if (road.id === 'weh-nh48') {
        const curve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, roadHeightFn(x, z) + 0.12, z))
        );
        [0.08, 0.26, 0.44, 0.64, 0.84].forEach((offset) => {
          const car = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.18, 0.72),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
          );
          scene.add(car);
          animatedTrafficPulses.push({ mesh: car, curve, offset });
        });
      }

      if (road.id === 'rd-mira-bhayandar-link') {
        const busCurve = new THREE.CatmullRomCurve3(
          road.points.map(([x, z]) => new THREE.Vector3(x, roadHeightFn(x, z) + 0.14, z))
        );
        [0.12, 0.46, 0.78].forEach((offset, bIdx) => {
          const bus = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.22, 0.72),
            new THREE.MeshStandardMaterial({
              color: bIdx % 2 === 0 ? 0xdc2626 : 0x0d9488,
              emissive: new THREE.Color(bIdx % 2 === 0 ? 0xef4444 : 0x14b8a6),
              emissiveIntensity: 0.45,
              roughness: 0.35,
            })
          );
          scene.add(bus);
          animatedTrafficPulses.push({ mesh: bus, curve: busCurve, offset });
        });
      }
    });

    if (metroPierMatrices.length > 0) {
      const mPierInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.14, 0.2, 1, 6),
        metroViaductMat,
        metroPierMatrices.length
      );
      metroPierMatrices.forEach((m, i) => mPierInst.setMatrixAt(i, m));
      scene.add(mPierInst);
    }
    if (railGantryMatrices.length > 0) {
      const gantryInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.95, 0.06, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55 }),
        railGantryMatrices.length
      );
      railGantryMatrices.forEach((m, i) => gantryInst.setMatrixAt(i, m));
      scene.add(gantryInst);
    }

    // Calibrated Flyovers, NH-48 Twin Bridges & Panju Island Steel Rail Bridges
    const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48 });
    const bridgePylonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 });
    const steelTrussMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.42,
      metalness: 0.55,
    });

    FLYOVER_BRIDGES.forEach((bridge) => {
      const deckGeo = buildDrapedRibbon(bridge.points, bridge.width, () => bridge.deckY, 8);
      const deckMesh = new THREE.Mesh(deckGeo, bridgeDeckMat);
      deckMesh.receiveShadow = true;
      scene.add(deckMesh);

      const bridgeCurve = new THREE.CatmullRomCurve3(
        bridge.points.map(([x, z]) => new THREE.Vector3(x, bridge.deckY, z))
      );
      bridgeCurve.getPoints(6).forEach((pt, idx) => {
        if (idx === 0 || idx === 6) return;
        const pierH = Math.max(0.35, bridge.deckY);
        infDummy.position.set(pt.x, pierH / 2, pt.z);
        infDummy.scale.set(1, pierH, 1);
        infDummy.rotation.set(0, 0, 0);
        infDummy.updateMatrix();
        bridgePierMatrices.push(infDummy.matrix.clone());
      });

      if (bridge.kind === 'highway-bridge') {
        const midPt = bridgeCurve.getPointAt(0.5);
        const tan = bridgeCurve.getTangentAt(0.5);
        const rotY = Math.atan2(tan.x, tan.z);
        const pylonRig = new THREE.Group();
        pylonRig.position.set(midPt.x, bridge.deckY, midPt.z);
        pylonRig.rotation.y = rotY;
        [-4.2, 4.2].forEach((pz) => {
          [-0.85, 0.85].forEach((px) => {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 3.4, 8), bridgePylonMat);
            p.position.set(px, 1.7, pz);
            pylonRig.add(p);
          });
          const arch = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 0.24), bridgePylonMat);
          arch.position.set(0, 3.3, pz);
          pylonRig.add(arch);
        });
        scene.add(pylonRig);
      }

      if (bridge.kind === 'rail-bridge') {
        const midPt = bridgeCurve.getPointAt(0.5);
        const endA = bridge.points[0];
        const endB = bridge.points[bridge.points.length - 1];
        const spanLen = Math.hypot(endB[0] - endA[0], endB[1] - endA[1]);
        const rotY = Math.atan2(endB[0] - endA[0], endB[1] - endA[1]);
        const trussGroup = new THREE.Group();
        trussGroup.position.set(midPt.x, bridge.deckY + 0.45, midPt.z);
        trussGroup.rotation.y = rotY;
        [-0.48, 0.48].forEach((gx) => {
          const trussRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, spanLen), steelTrussMat);
          trussRail.position.set(gx, 0.2, 0);
          trussGroup.add(trussRail);
        });
        scene.add(trussGroup);
      }
    });

    if (bridgePierMatrices.length > 0) {
      const bPierInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.16, 0.22, 1, 6),
        bridgePylonMat,
        bridgePierMatrices.length
      );
      bridgePierMatrices.forEach((m, i) => bPierInst.setMatrixAt(i, m));
      scene.add(bPierInst);
    }

    // Western Railway Stations (Platforms, Canopies & Foot-Overbridges)
    const railPlatformMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
    const railCanopyMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      emissive: new THREE.Color(0x3b82f6),
      emissiveIntensity: 0.25,
      roughness: 0.38,
    });
    RAILWAY_STATION_NODES.forEach((stn) => {
      const stnGroup = new THREE.Group();
      const baseY = Math.max(0.08, getTerrainElevation(stn.x, stn.z));
      stnGroup.position.set(stn.x, baseY, stn.z);
      stnGroup.rotation.y = ((stn.rotDeg ?? 0) * Math.PI) / 180;
      const len = stn.isMajor ? 4.2 : 2.8;
      [-0.78, 0.78].forEach((px) => {
        const plat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, len), railPlatformMat);
        plat.position.set(px, 0.11, 0);
        stnGroup.add(plat);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, len * 0.84), railCanopyMat);
        roof.position.set(px, 0.56, 0);
        stnGroup.add(roof);
      });
      const fob = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.42), railPlatformMat);
      fob.position.set(0, 0.68, 0);
      stnGroup.add(fob);
      scene.add(stnGroup);
    });

    // Elevated Mumbai Metro Stations & Dongri Metro Car Shed/Depot
    METRO_STATION_NODES.forEach((node) => {
      const groundY = Math.max(0.04, getTerrainElevation(node.x, node.z));
      const rot = ((node.rotDeg ?? 0) * Math.PI) / 180;
      if (node.line === 'depot') {
        const depotGroup = new THREE.Group();
        depotGroup.position.set(node.x, groundY, node.z);
        depotGroup.rotation.y = rot;
        const apron = new THREE.Mesh(
          new THREE.BoxGeometry(6.8, 0.14, 4.4),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 })
        );
        apron.position.y = 0.07;
        depotGroup.add(apron);
        [-1.35, -0.45, 0.45, 1.35].forEach((bz) => {
          const bayRoof = new THREE.Mesh(
            new THREE.BoxGeometry(5.6, 0.56, 0.72),
            new THREE.MeshStandardMaterial({
              color: 0xe2e8f0,
              emissive: new THREE.Color(0xef4444),
              emissiveIntensity: 0.14,
              roughness: 0.42,
            })
          );
          bayRoof.position.set(0.1, 0.42, bz);
          depotGroup.add(bayRoof);
        });
        scene.add(depotGroup);
        return;
      }

      const isYellow = node.line === 'metro-yellow-2a';
      const yDeck = Math.max(isYellow ? 0.86 : 0.92, groundY + 0.72);
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(node.isMajor ? 1.5 : 1.25, 0.48, node.isMajor ? 3.1 : 2.3),
        new THREE.MeshStandardMaterial({
          color: 0x334155,
          emissive: new THREE.Color(isYellow ? 0xfacc15 : 0xef4444),
          emissiveIntensity: 0.34,
          roughness: 0.35,
        })
      );
      canopy.position.set(node.x, yDeck + 0.36, node.z);
      canopy.rotation.y = rot;
      scene.add(canopy);
    });

    // Ferry Wharves & MBMC/BEST Bus Terminals
    const pierWoodMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.84 });
    const busShelterMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      emissive: new THREE.Color(0x14b8a6),
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    TRANSIT_HUB_NODES.forEach((hub) => {
      const groundY = Math.max(0.05, getTerrainElevation(hub.x, hub.z));
      const hGroup = new THREE.Group();
      hGroup.position.set(hub.x, groundY, hub.z);
      hGroup.rotation.y = ((hub.rotDeg ?? 0) * Math.PI) / 180;
      if (hub.line === 'ferry') {
        const jetty = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 2.2), pierWoodMat);
        jetty.position.set(0, 0.08, 0.4);
        hGroup.add(jetty);
        const kiosk = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 0.44, 0.85),
          new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            emissive: new THREE.Color(0x0ea5e9),
            emissiveIntensity: 0.3,
            roughness: 0.4,
          })
        );
        kiosk.position.set(0, 0.34, -0.45);
        hGroup.add(kiosk);
      } else {
        const bay = new THREE.Mesh(
          new THREE.BoxGeometry(hub.isMajor ? 2.8 : 2.0, 0.14, 1.5),
          railPlatformMat
        );
        bay.position.y = 0.07;
        hGroup.add(bay);
        const shed = new THREE.Mesh(
          new THREE.BoxGeometry(hub.isMajor ? 2.2 : 1.5, 0.42, 0.85),
          busShelterMat
        );
        shed.position.set(0, 0.34, -0.2);
        hGroup.add(shed);
      }
      scene.add(hGroup);
    });

    // Calibrated Coastal Ferry Traffic (Gorai Creek, Manori-Marve, Bhayandar Wharf & Vasai Creek)
    const boatPaths = [
      { a: [-103.5, 0.15, 136.5] as const, b: [-122.5, 0.15, 143.5] as const, speed: 0.016 },
      { a: [-161.0, 0.15, 198.0] as const, b: [-149.5, 0.15, 212.5] as const, speed: 0.018 },
      { a: [-31.0, 0.15, -55.0] as const, b: [-42.0, 0.15, -72.0] as const, speed: 0.015 },
      { a: [-133.0, 0.15, -76.0] as const, b: [-68.0, 0.15, -66.0] as const, speed: 0.013 },
      { a: [14.0, 0.15, -28.0] as const, b: [56.0, 0.15, -4.0] as const, speed: 0.014 },
    ];
    boatPaths.forEach((bp, idx) => {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.3, 2.2),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xf8fafc : 0x334155, roughness: 0.45 })
      );
      boat.add(hull);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.32, 0.8),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 })
      );
      cabin.position.set(0, 0.28, -0.2);
      boat.add(cabin);
      scene.add(boat);
      animatedBoats.push({
        mesh: boat,
        start: new THREE.Vector3(...bp.a),
        end: new THREE.Vector3(...bp.b),
        speed: bp.speed,
        offset: idx * 0.23,
      });
    });

    // =========================================================================
    // DENSE 5-10 KM PROCEDURAL INSTANCED URBAN FABRIC (~2,800 buildings @ 60fps!)
    // =========================================================================
    let facadeTex = createFacadeCanvasTexture(skyModeRef.current === 'sunset');
    const instBuildingMat = new THREE.MeshLambertMaterial({
      map: facadeTex,
    });

    const buildingTransforms: {
      x: number;
      z: number;
      w: number;
      h: number;
      d: number;
      rotY: number;
      tone: number;
    }[] = [];
    let bSeed = 9157;
    const bRand = () => {
      bSeed = (bSeed * 16807) % 2147483647;
      return (bSeed - 1) / 2147483646;
    };

    const parkPolys = MAP_PARKS.map((p) => p.polygon);
    const fineRoadSegs = precomputeRoadSegments(0.24);

    const staticBlockers: BuildingFootprint[] = [
      { x: -0.18, z: 0.24, w: 1.42, d: 0.76, rotY: -0.64 },
      ...SURROUNDING_BUILDINGS.map((sb) =>
        sb.style === 'water-tank'
          ? { x: sb.x, z: sb.z, w: 0.7, d: 0.7, rotY: sb.rotY ?? 0 }
          : { x: sb.x, z: sb.z, w: sb.w, d: sb.d, rotY: sb.rotY ?? 0 }
      ),
      ...RAILWAY_STATION_NODES.map((stn) => ({
        x: stn.x,
        z: stn.z,
        w: 2.3,
        d: stn.isMajor ? 4.4 : 3.0,
        rotY: ((stn.rotDeg ?? 0) * Math.PI) / 180,
      })),
      ...METRO_STATION_NODES.map((node) =>
        node.line === 'depot'
          ? { x: node.x, z: node.z, w: 7.0, d: 4.6, rotY: ((node.rotDeg ?? 0) * Math.PI) / 180 }
          : {
              x: node.x,
              z: node.z,
              w: node.isMajor ? 1.6 : 1.35,
              d: node.isMajor ? 3.2 : 2.4,
              rotY: ((node.rotDeg ?? 0) * Math.PI) / 180,
            }
      ),
      ...TRANSIT_HUB_NODES.map((hub) =>
        hub.line === 'ferry'
          ? { x: hub.x, z: hub.z, w: 1.1, d: 2.6, rotY: ((hub.rotDeg ?? 0) * Math.PI) / 180 }
          : { x: hub.x, z: hub.z, w: hub.isMajor ? 2.9 : 2.1, d: 1.7, rotY: ((hub.rotDeg ?? 0) * Math.PI) / 180 }
      ),
      { x: -139.9, z: 148.5, w: 5.4, d: 5.4, rotY: 0 },
      { x: 32.4, z: -2.2, w: 3.4, d: 3.4, rotY: 0 },
      { x: -123.0, z: -78.7, w: 6.0, d: 6.0, rotY: 0 },
    ];

    const GRID_CELL = 5.0;
    const MAX_PROC_RADIUS = 1.9;
    const buildingGrid = new Map<string, BuildingFootprint[]>();
    const addBuildingToGrid = (fp: BuildingFootprint) => {
      const span = Math.hypot(fp.w, fp.d) * 0.5 + MAX_PROC_RADIUS;
      const minCx = Math.floor((fp.x - span) / GRID_CELL);
      const maxCx = Math.floor((fp.x + span) / GRID_CELL);
      const minCz = Math.floor((fp.z - span) / GRID_CELL);
      const maxCz = Math.floor((fp.z + span) / GRID_CELL);
      for (let cx = minCx; cx <= maxCx; cx++) {
        for (let cz = minCz; cz <= maxCz; cz++) {
          const key = `${cx},${cz}`;
          let bucket = buildingGrid.get(key);
          if (!bucket) {
            bucket = [];
            buildingGrid.set(key, bucket);
          }
          bucket.push(fp);
        }
      }
    };
    staticBlockers.forEach(addBuildingToGrid);

    CITY_DENSITY_ZONES.forEach((zone) => {
      let placed = 0;
      let attempts = 0;
      const maxAttempts = zone.count * 30;
      const isLocalCore = zone.radiusX <= 22;
      const minBuildingGap = isLocalCore ? 0.16 : 0.24;

      while (placed < zone.count && attempts < maxAttempts) {
        attempts++;
        const bx = zone.centerX + (bRand() * 2 - 1) * zone.radiusX;
        const bz = zone.centerZ + (bRand() * 2 - 1) * zone.radiusZ;
        const w = isLocalCore ? 0.65 + bRand() * 0.45 : 1.25 + bRand() * 1.15;
        const d = isLocalCore ? 0.6 + bRand() * 0.42 : 1.05 + bRand() * 0.98;
        const uH = bRand();
        const rotY = zone.rotY + (bRand() - 0.5) * (isLocalCore ? 0.16 : 0.45);
        const tone = bRand();

        const cand: BuildingFootprint = { x: bx, z: bz, w, d, rotY };
        const cellKey = `${Math.floor(bx / GRID_CELL)},${Math.floor(bz / GRID_CELL)}`;
        const nearby = buildingGrid.get(cellKey);
        let hitsOtherBuilding = false;
        if (nearby) {
          for (let k = 0; k < nearby.length; k++) {
            if (doObbOverlapSAT(cand, nearby[k], minBuildingGap)) {
              hitsOtherBuilding = true;
              break;
            }
          }
        }
        if (hitsOtherBuilding) continue;

        // Reject if ANY corner or edge hits water, saltpans, hills, or parks
        if (!isFootprintClearOfPolysAndWater(bx, bz, w, d, rotY, parkPolys, 0.12)) continue;

        // Reject if ANY corner or edge overlaps ANY curved street, highway, rail, flyover, or metro corridor
        if (!isFootprintClearOfRoads(bx, bz, w, d, rotY, 0.22, fineRoadSegs)) continue;

        const hFrac =
          uH < 0.72
            ? uH * 0.32
            : uH < 0.94
              ? 0.34 + (uH - 0.72) * 1.4
              : 0.72 + (uH - 0.94) * 4.5;
        const h = zone.minH + Math.min(1, hFrac) * (zone.maxH - zone.minH);
        addBuildingToGrid(cand);
        buildingTransforms.push({ x: bx, z: bz, w, h, d, rotY, tone });
        placed++;
      }
    });

    const instBodies = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      instBuildingMat,
      Math.max(1, buildingTransforms.length)
    );
    instBodies.castShadow = false;
    instBodies.receiveShadow = true;

    const instRoofMat = new THREE.MeshLambertMaterial({
      color: skyModeRef.current === 'sunset' ? 0x5c6373 : 0xdad3c6,
    });
    const instRoofs = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      instRoofMat,
      Math.max(1, buildingTransforms.length)
    );
    instRoofs.castShadow = false;
    instRoofs.receiveShadow = true;

    const bDummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const morningPalette = [0xf4eee2, 0xe8d9be, 0xd4e2ce, 0xe6cbb5, 0xd4dce6, 0xf2e8be];
    const sunsetPalette = [0xd8cbb8, 0xcab9a4, 0xb8c5bd, 0xcfb29e, 0xbac4d4, 0xd8c89e];
    const applyInstancedColors = (sunset: boolean) => {
      const pal = sunset ? sunsetPalette : morningPalette;
      buildingTransforms.forEach((b, i) => {
        const idx = Math.min(pal.length - 1, Math.floor(b.tone * pal.length));
        tmpColor.setHex(pal[idx]);
        instBodies.setColorAt(i, tmpColor);
      });
      if (instBodies.instanceColor) instBodies.instanceColor.needsUpdate = true;
    };

    buildingTransforms.forEach((b, i) => {
      const groundY = Math.max(0.04, getTerrainElevation(b.x, b.z));
      bDummy.position.set(b.x, groundY + b.h / 2, b.z);
      bDummy.rotation.set(0, b.rotY, 0);
      bDummy.scale.set(b.w, b.h, b.d);
      bDummy.updateMatrix();
      instBodies.setMatrixAt(i, bDummy.matrix);

      bDummy.position.set(b.x, groundY + b.h + 0.028, b.z);
      bDummy.scale.set(b.w * 0.9, 0.056, b.d * 0.9);
      bDummy.updateMatrix();
      instRoofs.setMatrixAt(i, bDummy.matrix);
    });
    applyInstancedColors(skyModeRef.current === 'sunset');
    scene.add(instBodies);
    scene.add(instRoofs);

    // Hero & Civic Named Landmark Blocks
    const contextWallMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: skyModeRef.current === 'sunset' ? 0x9ea7b8 : 0xfaf7f2,
      roughness: 0.62,
      metalness: 0.08,
    });
    const contextCommercialMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: skyModeRef.current === 'sunset' ? 0x8c8276 : 0xdccbb8,
      roughness: 0.52,
      metalness: 0.18,
    });

    SURROUNDING_BUILDINGS.forEach((b) => {
      const buildingGroup = new THREE.Group();
      const baseY = Math.max(0.04, getTerrainElevation(b.x, b.z));
      buildingGroup.position.set(b.x, baseY, b.z);
      if (b.rotY) buildingGroup.rotation.y = b.rotY;

      if (b.style === 'water-tank') {
        // Circular MBMC elevated overhead water tank in concrete stilts + blue drum
        const legMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.78 });
        const tankBlueMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.32,
          metalness: 0.15,
        });
        const drumBodyMat = new THREE.MeshStandardMaterial({ color: 0xe6e2d8, roughness: 0.62 });
        const coreShaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, b.h * 0.72, 10),
          legMat
        );
        coreShaft.position.y = b.h * 0.36;
        buildingGroup.add(coreShaft);
        for (let l = 0; l < 6; l++) {
          const ang = (l / 6) * Math.PI * 2;
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.038, b.h * 0.72, 6),
            legMat
          );
          col.position.set(Math.cos(ang) * 0.2, b.h * 0.36, Math.sin(ang) * 0.2);
          buildingGroup.add(col);
        }
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.24, b.h * 0.32, 18),
          drumBodyMat
        );
        bowl.position.y = b.h * 0.84;
        bowl.castShadow = true;
        buildingGroup.add(bowl);
        const blueBand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.332, 0.332, b.h * 0.16, 18),
          tankBlueMat
        );
        blueBand.position.y = b.h * 0.91;
        buildingGroup.add(blueBand);
        const blueLid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.27, 0.33, 0.04, 18),
          tankBlueMat
        );
        blueLid.position.y = b.h * 1.01;
        buildingGroup.add(blueLid);
      } else if (b.style === 'cleared-plot') {
        // Unpaved construction plot with perimeter blue hoarding & site shed
        const earthPad = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, 0.06, b.d),
          new THREE.MeshStandardMaterial({ color: 0xb59b78, roughness: 0.94 })
        );
        earthPad.position.y = 0.03;
        earthPad.receiveShadow = true;
        buildingGroup.add(earthPad);
        const fenceMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 });
        const fN = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.11, 0.04), fenceMat);
        fN.position.set(0, 0.07, -b.d / 2);
        const fS = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.11, 0.04), fenceMat);
        fS.position.set(0, 0.07, b.d / 2);
        const fW = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, b.d), fenceMat);
        fW.position.set(-b.w / 2, 0.07, 0);
        buildingGroup.add(fN, fS, fW);
        const siteShed = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.16, 0.18),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
        );
        siteShed.position.set(-b.w * 0.28, 0.1, b.d * 0.22);
        buildingGroup.add(siteShed);
        if (b.w > 1.5) {
          const pond = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.34, 0.04, 14),
            new THREE.MeshStandardMaterial({ color: 0x2c6f58, roughness: 0.25 })
          );
          pond.position.set(b.w * 0.22, 0.055, -b.d * 0.15);
          buildingGroup.add(pond);
        }
      } else if (b.style === 'under-construction') {
        // Exposed concrete core with slab ribbing, brown top shuttering & crane jib
        const concreteMat = new THREE.MeshStandardMaterial({ color: 0x777d85, roughness: 0.8 });
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.92, b.h * 0.86, b.d * 0.92),
          concreteMat
        );
        body.position.y = (b.h * 0.86) / 2;
        body.castShadow = true;
        buildingGroup.add(body);
        const slabCount = Math.max(4, Math.floor(b.h / 0.28));
        const slabMat = new THREE.MeshStandardMaterial({ color: 0x525861, roughness: 0.85 });
        for (let s = 1; s < slabCount; s++) {
          const ledge = new THREE.Mesh(
            new THREE.BoxGeometry(b.w, 0.04, b.d),
            slabMat
          );
          ledge.position.y = (s / slabCount) * (b.h * 0.86);
          buildingGroup.add(ledge);
        }
        const formwork = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 1.02, b.h * 0.16, b.d * 1.02),
          new THREE.MeshStandardMaterial({ color: 0x8f5b34, roughness: 0.72 })
        );
        formwork.position.y = b.h * 0.92;
        formwork.castShadow = true;
        buildingGroup.add(formwork);
        const mast = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.68, 0.08),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
        );
        mast.position.set(0, b.h + 0.34, 0);
        buildingGroup.add(mast);
        const jib = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.06, 0.06),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
        );
        jib.position.set(0.28, b.h + 0.62, 0);
        buildingGroup.add(jib);
      } else if (b.style === 'striped-tower') {
        const creamShaft = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0xf2ece0, roughness: 0.55 })
        );
        creamShaft.position.y = b.h / 2;
        creamShaft.castShadow = true;
        buildingGroup.add(creamShaft);
        const espressoMat = new THREE.MeshStandardMaterial({ color: 0x6b4d37, roughness: 0.62 });
        [-b.w * 0.38, b.w * 0.38].forEach((ox) => {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.16, b.h * 0.98, b.d * 1.04), espressoMat);
          fin.position.set(ox, (b.h * 0.98) / 2, 0);
          buildingGroup.add(fin);
        });
      } else if (b.style === 'slender-landmark') {
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h * 0.92, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0xf5f1e8, roughness: 0.46 })
        );
        base.position.y = (b.h * 0.92) / 2;
        base.castShadow = true;
        buildingGroup.add(base);
        const crown = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.72, b.h * 0.12, b.d * 0.72),
          new THREE.MeshStandardMaterial({ color: 0xdad4c6, roughness: 0.4 })
        );
        crown.position.y = b.h * 0.94;
        buildingGroup.add(crown);
      } else if (b.style === 'yellow-lowrise') {
        const yMat = new THREE.MeshStandardMaterial({ map: facadeTex, color: 0xe6c16b, roughness: 0.68 });
        [-b.w * 0.28, b.w * 0.28].forEach((ox) => {
          const blk = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.42, b.h, b.d), yMat);
          blk.position.set(ox, b.h / 2, 0);
          blk.castShadow = true;
          buildingGroup.add(blk);
        });
      } else if (b.style === 'shweta') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), contextWallMat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
        const turf = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.56, 0.05, b.d * 0.74),
          new THREE.MeshStandardMaterial({ color: 0x3eb858, roughness: 0.85 })
        );
        turf.position.set(-b.w * 0.12, b.h + 0.025, 0);
        buildingGroup.add(turf);
      } else if (b.style === 'hermitage-tower') {
        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0xe3dcd0, roughness: 0.68 })
        );
        podium.position.y = b.h / 2;
        buildingGroup.add(podium);
        const azurePool = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.36, 0.05, b.d * 0.48),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 })
        );
        azurePool.position.set(b.w * 0.18, b.h + 0.03, -b.d * 0.16);
        buildingGroup.add(azurePool);
      } else if (b.style === 'cinema-mall') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.48 })
        );
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
        const redCanopy = new THREE.Mesh(
          new THREE.CylinderGeometry(b.w * 0.34, b.w * 0.36, 0.24, 16, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
        );
        redCanopy.position.set(0, b.h * 0.72, b.d * 0.14);
        buildingGroup.add(redCanopy);
      } else if (b.style === 'hospital') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), contextWallMat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
        const crossMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.36, 0.06, 0.14), crossMat);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, b.d * 0.42), crossMat);
        c1.position.y = b.h + 0.03;
        c2.position.y = b.h + 0.03;
        buildingGroup.add(c1, c2);
      } else if (b.style === 'school') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ color: 0xf0e4d2, roughness: 0.65 })
        );
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
        const pitch = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.65, 0.04, b.d * 0.62),
          new THREE.MeshStandardMaterial({ color: 0x4ca657, roughness: 0.85 })
        );
        pitch.position.set(0, b.h + 0.02, 0);
        buildingGroup.add(pitch);
      } else if (b.style === 'twin-tall') {
        const wingA = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.44, b.h, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0xd8dce3, roughness: 0.55 })
        );
        wingA.position.set(-b.w * 0.26, b.h / 2, 0);
        wingA.castShadow = true;
        buildingGroup.add(wingA);
        const wingB = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.44, b.h * 0.92, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0x646e7c, roughness: 0.58 })
        );
        wingB.position.set(b.w * 0.26, (b.h * 0.92) / 2, 0);
        wingB.castShadow = true;
        buildingGroup.add(wingB);
      } else if (b.style === 'brown-tower') {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: 0x6e594a, roughness: 0.6 })
        );
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
      } else {
        const mat = b.style === 'commercial' ? contextCommercialMat : contextWallMat;
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat);
        body.position.y = b.h / 2;
        body.castShadow = true;
        buildingGroup.add(body);
      }
      scene.add(buildingGroup);
    });

    // Global Vipassana Pagoda (Gorai Peninsula Heritage Monument)
    const pagodaGroup = new THREE.Group();
    const pagodaBaseY = Math.max(0.2, getTerrainElevation(-139.9, 148.5));
    pagodaGroup.position.set(-139.9, pagodaBaseY, 148.5);
    const pagodaPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.5, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.62 })
    );
    pagodaPlinth.position.y = 0.28;
    pagodaGroup.add(pagodaPlinth);
    const pagodaGoldMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.72,
      roughness: 0.22,
      emissive: new THREE.Color(0x854d0e),
      emissiveIntensity: 0.22,
    });
    const pagodaDome = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.55, 1.1, 16), pagodaGoldMat);
    pagodaDome.position.y = 1.1;
    pagodaGroup.add(pagodaDome);
    const pagodaSpire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 16), pagodaGoldMat);
    pagodaSpire.position.y = 2.55;
    pagodaGroup.add(pagodaSpire);
    scene.add(pagodaGroup);

    // Historic Forts (Ghodbunder Fort on Creek Spur & Vasai Fort North Shore)
    const fortStoneMat = new THREE.MeshStandardMaterial({ color: 0x7c624d, roughness: 0.88 });
    const gFortGroup = new THREE.Group();
    gFortGroup.position.set(32.4, Math.max(0.5, getTerrainElevation(32.4, -2.2)), -2.2);
    const gWall = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.65, 6), fortStoneMat);
    gWall.position.y = 0.3;
    gFortGroup.add(gWall);
    const gBastion = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.05, 8), fortStoneMat);
    gBastion.position.set(0.4, 0.52, -0.3);
    gFortGroup.add(gBastion);
    scene.add(gFortGroup);

    const vFortGroup = new THREE.Group();
    vFortGroup.position.set(-123.0, Math.max(0.08, getTerrainElevation(-123.0, -78.7)), -78.7);
    const vBastion = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.55, 7), fortStoneMat);
    vBastion.position.y = 0.28;
    vFortGroup.add(vBastion);
    const vTower = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.8), fortStoneMat);
    vTower.position.set(0.5, 0.6, 0.2);
    vFortGroup.add(vTower);
    scene.add(vFortGroup);

    // Hero Salasar Ekaanta Tower at GPS Origin [0, 0]
    let ekaantaGroup = buildEkaantaElevationMesh(skyModeRef.current === 'sunset');
    scene.add(ekaantaGroup);

    // Dynamic Luminous Route Ribbon + Animated Orb (Rustomjee style!)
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

      const pts = landmark.routePoints.map(
        ([rx, ry, rz]) => new THREE.Vector3(rx, Math.max(ry + 0.16, getTerrainElevation(rx, rz) + 0.22), rz)
      );
      const curve = new THREE.CatmullRomCurve3(pts);
      activeRouteCurve = curve;

      routeGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 90, 0.22, 8, false),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 })
        )
      );
      routeGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 90, 0.52, 8, false),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.34 })
        )
      );

      routePulseOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0xf4c465 })
      );
      routeGroup.add(routePulseOrb);

      const [dx, , dz] = landmark.coords;
      const destRing = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 1.75, 32),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        })
      );
      destRing.rotation.x = -Math.PI / 2;
      destRing.position.set(dx, Math.max(0.2, getTerrainElevation(dx, dz) + 0.16), dz);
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
    let isInteracting = false;
    let lastRenderTime = -1;

    const onControlStart = () => {
      camAnim = null;
      isInteracting = true;
      lastRenderTime = -1;
    };
    const onControlEnd = () => {
      isInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    flyCameraToRef.current = (pos, target) => {
      camAnim = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(...pos),
        startTarget: controls.target.clone(),
        endTarget: new THREE.Vector3(...target),
        progress: 0,
      };
      lastRenderTime = -1;
    };

    updateAtmosphereRef.current = (mode: 'morning' | 'sunset') => {
      const sunset = mode === 'sunset';
      scene.background = new THREE.Color(sunset ? 0x16111c : 0x9dc2df);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.set(sunset ? 0x1e1526 : 0xb4d1e6);
        scene.fog.density = sunset ? 0.0018 : 0.00135;
      }
      skyUniforms.topColor.value.set(sunset ? 0x141021 : 0x5c94c8);
      skyUniforms.midColor.value.set(sunset ? 0x5a2f4b : 0x98c2e3);
      skyUniforms.horizonColor.value.set(sunset ? 0xea934c : 0xd5e6f2);

      hemiLight.color.set(sunset ? 0xfda477 : 0xf3f8ff);
      hemiLight.groundColor.set(sunset ? 0x1b1523 : 0x3b4d3e);
      hemiLight.intensity = sunset ? 0.88 : 1.15;

      sunLight.color.set(sunset ? 0xffa652 : 0xfff5e0);
      sunLight.intensity = sunset ? 1.55 : 1.9;
      sunLight.position.set(sunset ? -48 : 55, sunset ? 32 : 86, sunset ? -28 : 48);

      const oldTerrain = terrainTex;
      terrainTex = createTerrainCanvasTexture(sunset);
      terrainTex.repeat.set(0.12, 0.12);
      landBankMat.map = terrainTex;
      landBankMat.color.set(sunset ? 0x2a352f : 0x80a46d);
      landBankMat.needsUpdate = true;
      oldTerrain.dispose();

      const oldWater = waterTex;
      waterTex = createWaterCanvasTexture(sunset);
      waterTex.repeat.set(16, 16);
      waterMat.map = waterTex;
      waterMat.color.set(sunset ? 0x203549 : 0x288ca3);
      waterMat.emissive.set(sunset ? 0x241928 : 0x082e3d);
      waterMat.needsUpdate = true;
      oldWater.dispose();

      const oldSaltpan = saltpanTex;
      saltpanTex = createSaltpanTexture(sunset);
      saltpanMat.map = saltpanTex;
      saltpanMat.needsUpdate = true;
      oldSaltpan.dispose();

      shoalMat.color.set(sunset ? 0x28475a : 0x46b0ba);
      lakeMat.color.set(sunset ? 0x24425c : 0x2da5c9);
      lakeMat.emissive.set(sunset ? 0x1b1526 : 0x093142);
      applyHillVertexColors(sunset);

      const oldFacade = facadeTex;
      facadeTex = createFacadeCanvasTexture(sunset);
      instBuildingMat.map = facadeTex;
      instBuildingMat.needsUpdate = true;
      instRoofMat.color.set(sunset ? 0x5c6373 : 0xdad3c6);
      contextWallMat.map = facadeTex;
      contextWallMat.color.set(sunset ? 0x9ea7b8 : 0xfaf7f2);
      contextWallMat.needsUpdate = true;
      contextCommercialMat.map = facadeTex;
      contextCommercialMat.color.set(sunset ? 0x8c8276 : 0xdccbb8);
      contextCommercialMat.needsUpdate = true;
      oldFacade.dispose();

      applyInstancedColors(sunset);
      shoreSandMat.color.set(sunset ? 0x5e4a38 : 0xcfa978);
      grassMat.color.set(sunset ? 0x284d30 : 0x5c9b5d);
      mangroveMat.color.set(sunset ? 0x1f3c29 : 0x3b7646);
      canopyMat.color.set(sunset ? 0x172b1d : 0x3c8246);
      roadMat.color.set(sunset ? 0x232730 : 0x333944);
      dpRoadMat.color.set(sunset ? 0x2c323e : 0x3e4551);
      highwayMat.color.set(sunset ? 0x1e232c : 0x2a313a);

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
      renderer.shadowMap.needsUpdate = true;
      lastRenderTime = -1;
    };

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      lastRenderTime = -1;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastPinSync = -1;
    let lastCamKey = '';
    let adaptiveIdleGap = 0.085;
    let lastRenderCostMs = 0;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();

    const animate = () => {
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.25);
      const elapsed = clock.getElapsedTime();

      if (camAnim) {
        camAnim.progress = Math.min(1, camAnim.progress + dt * (lastRenderCostMs > 80 ? 2.2 : 1.45));
        const t = 1 - Math.pow(1 - camAnim.progress, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
        if (camAnim.progress >= 1) camAnim = null;
      }

      const prevCamX = camera.position.x;
      const prevCamY = camera.position.y;
      const prevCamZ = camera.position.z;
      controls.update();

      const cameraMoving =
        isInteracting ||
        camAnim !== null ||
        Math.abs(camera.position.x - prevCamX) > 1e-4 ||
        Math.abs(camera.position.y - prevCamY) > 1e-4 ||
        Math.abs(camera.position.z - prevCamZ) > 1e-4;

      if (!cameraMoving && lastRenderTime >= 0 && elapsed - lastRenderTime < adaptiveIdleGap) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastRenderTime = elapsed;

      const beaconRing = ekaantaGroup.getObjectByName('ekaanta-beacon-ring');
      if (beaconRing) {
        const s = 1 + Math.sin(elapsed * 2.2) * 0.06;
        beaconRing.scale.set(1.42 * s, 0.74 * s, 1);
      }

      animatedMetroCars.forEach(({ mesh, curve, offset }) => {
        const u = (elapsed * 0.025 + offset) % 1;
        const p = curve.getPointAt(u);
        const nextP = curve.getPointAt(Math.min(0.999, u + 0.01));
        mesh.position.set(p.x, p.y + 0.24, p.z);
        mesh.lookAt(nextP.x, nextP.y + 0.24, nextP.z);
      });

      animatedTrafficPulses.forEach(({ mesh, curve, offset }) => {
        const u = (elapsed * 0.032 + offset) % 1;
        const p = curve.getPointAt(u);
        const nextP = curve.getPointAt(Math.min(0.999, u + 0.01));
        mesh.position.set(p.x, p.y, p.z);
        mesh.lookAt(nextP.x, nextP.y, nextP.z);
      });

      animatedBoats.forEach(({ mesh, start, end, speed, offset }) => {
        const ping = 0.5 + 0.5 * Math.sin(elapsed * speed * 6 + offset * Math.PI * 2);
        mesh.position.lerpVectors(start, end, ping);
        mesh.lookAt(end);
      });

      if (activeRouteCurve && routePulseOrb) {
        const u = (elapsed * 0.34) % 1;
        const p = activeRouteCurve.getPointAt(u);
        routePulseOrb.position.set(p.x, p.y + 0.16, p.z);
      }

      const renderStart = performance.now();
      renderer.render(scene, camera);
      const renderCostMs = performance.now() - renderStart;
      lastRenderCostMs = renderCostMs;
      adaptiveIdleGap = renderCostMs > 45 ? Math.min(1.2, (renderCostMs / 1000) * 4.5) : 0.085;
      if (renderCostMs > 95 && renderer.getPixelRatio() > 0.85) {
        renderer.setPixelRatio(renderCostMs > 180 ? 0.75 : 1);
      }

      if (elapsed - lastPinSync > 0.05) {
        lastPinSync = elapsed;
        const cw = container.clientWidth || window.innerWidth;
        const ch = container.clientHeight || window.innerHeight;
        const allowed = visibleLandmarkIdsRef.current;
        const selectedId = selectedLandmarkIdRef.current;
        const camKey = `${Math.round(camera.position.x * 10)},${Math.round(camera.position.y * 10)},${Math.round(camera.position.z * 10)},${Math.round(controls.target.x * 10)},${Math.round(controls.target.z * 10)},${allowed.size},${selectedId ?? ''},${cw}x${ch}`;

        if (camKey !== lastCamKey) {
          lastCamKey = camKey;
          const nextPins: Record<string, ProjectedPin> = {};
          const occupied: Array<{ l: number; t: number; r: number; b: number }> = [];
          const overlaps = (box: { l: number; t: number; r: number; b: number }) =>
            occupied.some((o) => box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t);

          const dirX = controls.target.x - camera.position.x;
          const dirZ = controls.target.z - camera.position.z;
          const bearingRad = Math.atan2(dirX, -dirZ);
          setNorthAngleDeg(Math.round((-bearingRad * 180) / Math.PI));

          // Hero Ekaanta Project Tag (highest visual priority)
          tempVec.set(-0.18, 9.9, 0.24).project(camera);
          const heroX = (tempVec.x * 0.5 + 0.5) * cw;
          const rawHeroY = (-tempVec.y * 0.5 + 0.5) * ch;
          const heroY = Math.max(176, Math.min(ch - 115, rawHeroY));
          const heroVis = tempVec.z > 0 && tempVec.z < 1 && rawHeroY > 36;
          nextPins.ekaanta = { id: 'ekaanta', x: heroX, y: heroY, visible: heroVis };
          if (heroVis) {
            occupied.push({ l: heroX - 94, t: heroY - 78, r: heroX + 94, b: heroY - 12 });
          }

          // Landmark Pins clipped neatly & de-cluttered in priority order
          const prioritizedLandmarks = MAP_3D_LANDMARKS.filter((lm) => allowed.has(lm.id)).sort(
            (a, b) => {
              if (a.id === selectedId) return -1;
              if (b.id === selectedId) return 1;
              if (a.id === 'pk-traffic-garden') return -1;
              if (b.id === 'pk-traffic-garden') return 1;
              return a.pinPriority - b.pinPriority;
            }
          );

          prioritizedLandmarks.forEach((lm) => {
            tempVec.set(...lm.coords).project(camera);
            const px = (tempVec.x * 0.5 + 0.5) * cw;
            const py = (-tempVec.y * 0.5 + 0.5) * ch;
            const inSafeBounds =
              tempVec.z > 0 &&
              tempVec.z < 1 &&
              px > 54 &&
              px < cw - 54 &&
              py > 88 &&
              py < ch - 102;
            const box = { l: px - 88, t: py - 30, r: px + 88, b: py + 4 };
            const isSel = lm.id === selectedId;
            const visible = inSafeBounds && (isSel || !overlaps(box));
            if (visible) occupied.push(box);
            nextPins[lm.id] = { id: lm.id, x: px, y: py, visible };
          });

          // District Labels suppressed where colliding with Hero or active pins
          DISTRICT_LABELS.forEach((lbl) => {
            tempVec.set(...lbl.coords).project(camera);
            const px = (tempVec.x * 0.5 + 0.5) * cw;
            const py = (-tempVec.y * 0.5 + 0.5) * ch;
            const dBox = { l: px - 60, t: py - 10, r: px + 60, b: py + 10 };
            const ok =
              tempVec.z > 0 &&
              tempVec.z < 1 &&
              px > 70 &&
              px < cw - 70 &&
              py > 80 &&
              py < ch - 110 &&
              !overlaps(dBox);
            if (ok) occupied.push(dBox);
            nextPins[lbl.id] = { id: lbl.id, x: px, y: py, visible: ok };
          });

          setPinPositions(nextPins);
        }
      }
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      terrainTex.dispose();
      waterTex.dispose();
      saltpanTex.dispose();
      facadeTex.dispose();
      oceanMesh.geometry.dispose();
      hillGeo.dispose();
      hillMat.dispose();
      instBodies.geometry.dispose();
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
        background: skyMode === 'sunset' ? '#16111c' : '#9dc2df',
      }}
    >
      {/* Full-Bleed Three.js Canvas */}
      <div
        ref={mountRef}
        id="neighborhood-3d-canvas-host"
        data-cursor="DRAG"
        style={{ width: '100%', height: '100%', cursor: 'grab' }}
      />

      {/* District Watermark Labels Layer */}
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
                fontSize: '9.5px',
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: skyMode === 'sunset' ? 'rgba(244, 240, 230, 0.54)' : 'rgba(18, 28, 36, 0.62)',
                textShadow:
                  skyMode === 'sunset'
                    ? '0 1px 6px rgba(0,0,0,0.85)'
                    : '0 1px 6px rgba(255,255,255,0.8)',
                whiteSpace: 'nowrap',
              }}
            >
              {lbl.name}
            </span>
          );
        })}
      </div>

      {/* Floating Hero Project Badge (Rustomjee-style Crisp Tag) & Landmark Pins */}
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
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              zIndex: 9,
            }}
          >
            <div
              style={{
                padding: '7px 14px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.94)',
                color: '#171a20',
                boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
                textAlign: 'center',
                border: '1px solid rgba(184, 145, 70, 0.45)',
              }}
            >
              <div
                style={{
                  fontSize: '8.5px',
                  fontWeight: 600,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#8c6522',
                }}
              >
                Salasar Group &amp; Maxus
              </div>
              <div
                className="font-geometric"
                style={{
                  fontSize: '12.5px',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  lineHeight: 1.15,
                  marginTop: '1px',
                }}
              >
                SALASAR EKAANTA
              </div>
              <div style={{ fontSize: '8.5px', color: '#4e535e', letterSpacing: '0.08em' }}>
                KANAKIA · MIRA ROAD (E)
              </div>
            </div>
            <span
              style={{
                width: '2px',
                height: '20px',
                background: 'linear-gradient(180deg, rgba(255,255,255,0.94), transparent)',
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
                padding: isSelected ? '6px 12px' : '4px 9px',
                borderRadius: '6px',
                background: isSelected ? 'rgba(255, 255, 255, 0.96)' : 'rgba(18, 22, 26, 0.78)',
                color: isSelected ? '#14171c' : '#f4f0e6',
                border: isSelected
                  ? '1px solid rgba(184, 145, 70, 0.85)'
                  : '1px solid rgba(255,255,255,0.18)',
                backdropFilter: 'blur(10px)',
                fontSize: isSelected ? '11px' : '10px',
                fontWeight: isSelected ? 700 : 500,
                boxShadow: '0 6px 18px rgba(0,0,0,0.32)',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                zIndex: isSelected ? 10 : 5,
              }}
            >
              <span
                style={{
                  width: '6.5px',
                  height: '6.5px',
                  borderRadius: '50%',
                  background: isSelected ? '#b89146' : catColor,
                  flexShrink: 0,
                }}
              />
              <span>{lm.name}</span>
              <span
                style={{
                  opacity: isSelected ? 0.78 : 0.68,
                  fontSize: '9.5px',
                  paddingLeft: '4px',
                  borderLeft: `1px solid ${
                    isSelected ? 'rgba(20,23,28,0.2)' : 'rgba(255,255,255,0.22)'
                  }`,
                }}
              >
                {lm.driveTime}
              </span>
            </button>
          );
        })}
      </div>

      {/* Top-Left Compact Controls Strip (leaves 90%+ 3D city view clean like Rustomjee) */}
      <div
        style={{
          position: 'absolute',
          top: '74px',
          left: '22px',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '6px',
          zIndex: 14,
          maxWidth: 'calc(100vw - 260px)',
        }}
      >
        <div
          className="glass-pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px',
            borderRadius: '999px',
            background: 'rgba(14, 17, 20, 0.78)',
            border: '1px solid rgba(255,255,255,0.16)',
          }}
        >
          {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pid) => (
            <button
              key={pid}
              type="button"
              id={`camera-preset-${pid}`}
              onClick={() => handlePresetClick(pid)}
              style={{
                padding: '5px 11px',
                borderRadius: '999px',
                border: 'none',
                background: activePreset === pid ? '#e2c07d' : 'transparent',
                color: activePreset === pid ? '#14171c' : 'rgba(244,240,230,0.84)',
                fontSize: '10.5px',
                fontWeight: activePreset === pid ? 600 : 400,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {CAMERA_PRESETS[pid].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          id="btn-toggle-radius-rings"
          onClick={() => setShowRadiusRings((r) => !r)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 11px',
            borderRadius: '999px',
            background: showRadiusRings ? 'rgba(14, 17, 20, 0.88)' : 'rgba(14, 17, 20, 0.72)',
            border: showRadiusRings
              ? '1px solid rgba(226, 192, 125, 0.65)'
              : '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px)',
            color: showRadiusRings ? '#e2c07d' : 'rgba(244, 240, 230, 0.76)',
            fontSize: '10.5px',
            fontWeight: showRadiusRings ? 600 : 400,
            cursor: 'pointer',
          }}
        >
          <Compass size={12} color="#e2c07d" />
          <span>5 &amp; 8 km Rings</span>
        </button>

        <button
          type="button"
          id="btn-3d-sky-toggle"
          onClick={() => setSkyMode((m) => (m === 'morning' ? 'sunset' : 'morning'))}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 11px',
            borderRadius: '999px',
            background: 'rgba(14, 17, 20, 0.76)',
            border: '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px)',
            color: '#f4f0e6',
            fontSize: '10.5px',
            cursor: 'pointer',
          }}
        >
          {skyMode === 'morning' ? (
            <>
              <Sun size={12} color="#e2c07d" /> Morning
            </>
          ) : (
            <>
              <Sunset size={12} color="#f59e0b" /> Sunset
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
            gap: '5px',
            padding: '6px 11px',
            borderRadius: '999px',
            background: 'rgba(14, 17, 20, 0.76)',
            border: '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px)',
            color: '#e2c07d',
            fontSize: '10.5px',
            textDecoration: 'none',
          }}
        >
          <ExternalLink size={11} /> Maps
        </a>

        <button
          type="button"
          onClick={handleCopyAddress}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 11px',
            borderRadius: '999px',
            background: 'rgba(14, 17, 20, 0.76)',
            border: '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px)',
            color: '#f4f0e6',
            fontSize: '10.5px',
            cursor: 'pointer',
          }}
        >
          {copiedAddress ? <Check size={11} color="#4ade80" /> : <Copy size={11} />}
          {copiedAddress ? 'Copied' : 'Address'}
        </button>

        <button
          type="button"
          id="btn-reset-3d-camera"
          onClick={() => {
            setSelectedLandmarkId('traffic-garden-3d');
            setActiveCategory('overview');
            setPopoverCategory(null);
            handlePresetClick('radius-5km');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 11px',
            borderRadius: '999px',
            background: 'rgba(14, 17, 20, 0.76)',
            border: '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px)',
            color: '#f4f0e6',
            fontSize: '10.5px',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={11} /> Reset
        </button>
      </div>

      {/* Top-Right Compact Compass & Scale Pill */}
      <div
        style={{
          position: 'absolute',
          top: '74px',
          right: '22px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          borderRadius: '999px',
          background: 'rgba(14, 17, 20, 0.76)',
          border: '1px solid rgba(255,255,255,0.16)',
          backdropFilter: 'blur(12px)',
          color: '#f4f0e6',
          fontSize: '10.5px',
          zIndex: 14,
        }}
      >
        <span style={{ color: '#e2c07d', fontWeight: 600, letterSpacing: '0.1em' }}>
          5–10 KM MAP
        </span>
        <span style={{ opacity: 0.35 }}>|</span>
        <span
          id="compass-north-indicator"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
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

      {/* Selected Route Card (Compact Bottom-Left above Disclaimer) */}
      {selectedLandmark && (
        <div
          id="selected-3d-landmark-card"
          style={{
            position: 'absolute',
            left: '22px',
            bottom: '92px',
            width: 'min(310px, calc(100vw - 44px))',
            background: 'rgba(14, 17, 20, 0.84)',
            border: '1px solid rgba(226, 192, 125, 0.4)',
            backdropFilter: 'blur(18px)',
            borderRadius: '14px',
            padding: '12px 14px',
            color: '#f4f0e6',
            boxShadow: '0 14px 36px rgba(0,0,0,0.42)',
            zIndex: 15,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <div>
              <span
                style={{
                  fontSize: '9.5px',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#e2c07d',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Sparkles size={10} /> {selectedLandmark.uiCategoryLabel}
              </span>
              <h4
                style={{
                  margin: '3px 0 2px',
                  fontFamily: 'var(--font-display)',
                  fontSize: '18.5px',
                  fontWeight: 500,
                  lineHeight: 1.15,
                }}
              >
                {selectedLandmark.name}
              </h4>
              <p style={{ margin: 0, fontSize: '11.5px', color: 'rgba(244,240,230,0.72)' }}>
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
                width: '24px',
                height: '24px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={12} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '10px',
              paddingTop: '8px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', gap: '6px', fontSize: '11px' }}>
              <span
                style={{
                  padding: '3px 9px',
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
                  padding: '3px 9px',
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
                  [lx * 0.48 + 14, Math.max(16, dist * 0.56), lz * 0.48 + Math.max(18, dist * 0.58)],
                  [lx * 0.48, Math.max(1.2, ly * 0.35), lz * 0.48]
                );
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '999px',
                background: '#e2c07d',
                color: '#121413',
                border: 'none',
                fontSize: '10.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Navigation size={10} /> Focus
            </button>
          </div>
        </div>
      )}

      {/* Rustomjee-Style Upward Smoked-Glass Place Menu Above Active Bottom Tab */}
      {popoverCategory && popoverLandmarks.length > 0 && (
        <div
          id="dock-category-popover"
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '92px',
            transform: 'translateX(-50%)',
            minWidth: '250px',
            maxWidth: 'min(330px, calc(100vw - 32px))',
            background: 'rgba(18, 22, 26, 0.84)',
            border: '1px solid rgba(255,255,255,0.16)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            borderRadius: '10px',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            boxShadow: '0 18px 46px rgba(0,0,0,0.52)',
            zIndex: 17,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 8px 6px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              marginBottom: '2px',
            }}
          >
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: 600,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#e2c07d',
              }}
            >
              {CATEGORIES.find((c) => c.id === popoverCategory)?.label} ({popoverLandmarks.length})
            </span>
            <button
              type="button"
              aria-label="Close category menu"
              onClick={() => setPopoverCategory(null)}
              style={{ color: 'rgba(255,255,255,0.55)', padding: '2px', cursor: 'pointer' }}
            >
              <X size={12} />
            </button>
          </div>
          {popoverLandmarks.map((lm) => {
            const isSel = selectedLandmarkId === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                id={`popover-landmark-${lm.id}`}
                onClick={() => setSelectedLandmarkId(lm.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  width: '100%',
                  textAlign: 'center',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  background: isSel ? 'rgba(226, 192, 125, 0.2)' : 'transparent',
                  border: isSel
                    ? '1px solid rgba(226, 192, 125, 0.45)'
                    : '1px solid transparent',
                  color: isSel ? '#fff' : 'rgba(255,255,255,0.88)',
                  fontSize: '12px',
                  fontWeight: isSel ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                <span style={{ textAlign: 'left', flex: 1 }}>{lm.name}</span>
                <span style={{ fontSize: '10.5px', color: '#e2c07d', flexShrink: 0 }}>
                  {lm.distance}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom-Center Rustomjee-Style Smoked-Glass Category Dock */}
      <div
        id="location-3d-category-dock"
        className="no-scrollbar"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '18px',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '6px',
          borderRadius: '8px',
          background: 'rgba(22, 26, 30, 0.78)',
          border: '1px solid rgba(255,255,255,0.18)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 18px 44px rgba(0,0,0,0.48)',
          maxWidth: 'calc(100vw - 32px)',
          overflowX: 'auto',
          zIndex: 18,
        }}
      >
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              id={`category-filter-${cat.id}`}
              onClick={() => {
                if (cat.id === 'overview') {
                  setActiveCategory('overview');
                  setPopoverCategory(null);
                  return;
                }
                if (active && popoverCategory === cat.id) {
                  setPopoverCategory(null);
                } else {
                  setActiveCategory(cat.id);
                  setPopoverCategory(cat.id);
                  const first = MAP_3D_LANDMARKS.find((l) => l.category === cat.id);
                  if (first) setSelectedLandmarkId(first.id);
                }
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                minWidth: '72px',
                height: '52px',
                padding: '6px 10px',
                borderRadius: '6px',
                border: 'none',
                background: active ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                color: active ? '#ffffff' : 'rgba(244,240,230,0.78)',
                fontSize: '9px',
                fontWeight: active ? 600 : 500,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={17} strokeWidth={1.6} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom-Right Subtle Disclaimer & Credit Note */}
      <div
        style={{
          position: 'absolute',
          right: '22px',
          bottom: '22px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '5px 10px',
          borderRadius: '6px',
          background: 'rgba(14, 17, 20, 0.56)',
          backdropFilter: 'blur(10px)',
          fontSize: '9.5px',
          color: 'rgba(244, 240, 230, 0.72)',
          zIndex: 12,
        }}
      >
        <Building2 size={11} color="#e2c07d" />
        <span>Conceptual 5–10 km Surroundings · Dhaworld Studio</span>
      </div>
    </div>
  );
};

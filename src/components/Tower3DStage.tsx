import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getFloorMetadata, type FloorMetadata } from '../data/projectData';

export type LightingMode = 'daylight' | 'golden';
export type CameraPreset = 'hero' | 'podium' | 'crown' | 'aerial';

interface Tower3DStageProps {
  lighting: LightingMode;
  cameraPreset: CameraPreset;
  resetSignal: number;
  selectedFloor: FloorMetadata | null;
  paused?: boolean;
  onSelectFloor: (floor: FloorMetadata | null) => void;
}

const PRESET_VIEWS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [28, 17, 36], target: [0, 14.5, 0] },
  podium: { pos: [20, 6.2, 23], target: [0, 3.2, 0] },
  crown: { pos: [21, 31, 24], target: [0, 26.5, 0] },
  aerial: { pos: [38, 36, 38], target: [0, 13, 0] },
};

export const Tower3DStage: React.FC<Tower3DStageProps> = ({
  lighting,
  cameraPreset,
  resetSignal,
  selectedFloor,
  paused = false,
  onSelectFloor,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredFloor, setHoveredFloor] = useState<{
    meta: FloorMetadata;
    x: number;
    y: number;
  } | null>(null);

  const lightingRef = useRef<LightingMode>(lighting);
  lightingRef.current = lighting;

  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  const selectedLevelRef = useRef<number | null>(selectedFloor?.level ?? null);
  selectedLevelRef.current = selectedFloor?.level ?? null;

  const targetCamRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  // Trigger camera interpolation on preset or reset change
  useEffect(() => {
    const view = PRESET_VIEWS[cameraPreset];
    targetCamRef.current = {
      pos: new THREE.Vector3(...view.pos),
      target: new THREE.Vector3(...view.target),
    };
  }, [cameraPreset, resetSignal]);

  // Smoothly focus vertically when user selects a floor
  useEffect(() => {
    if (!selectedFloor) return;
    const y = selectedFloor.level <= 3 ? selectedFloor.level * 1.1 : 3.6 + (selectedFloor.level - 3) * 0.72;
    targetCamRef.current = {
      pos: new THREE.Vector3(24, Math.min(Math.max(y + 4, 6), 34), 29),
      target: new THREE.Vector3(0, y, 0),
    };
  }, [selectedFloor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xdce6f0, 0.0085);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 320);
    camera.position.set(...PRESET_VIEWS.hero.pos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...PRESET_VIEWS.hero.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 16;
    controls.maxDistance = 72;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.36;

    const cancelAutoTransition = () => {
      targetCamRef.current = null;
      controls.autoRotate = false;
    };
    controls.addEventListener('start', cancelAutoTransition);

    // Procedural Sky Dome Shader
    const skyUniforms = {
      topColor: { value: new THREE.Color('#6fa6d6') },
      horizonColor: { value: new THREE.Color('#f2e7d8') },
      bottomColor: { value: new THREE.Color('#d8cec0') },
    };
    const skyGeo = new THREE.SphereGeometry(160, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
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
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(horizonColor, topColor, pow(max(h, 0.0), 0.55));
          col = mix(col, bottomColor, pow(max(-h, 0.0), 0.7));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // Lighting Setup
    const hemiLight = new THREE.HemisphereLight(0xfdf8ef, 0x4b4238, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sunLight.position.set(34, 48, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 140;
    const d = 32;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d + 10;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x9bb8d8, 0.75);
    fillLight.position.set(-28, 18, -24);
    scene.add(fillLight);

    // Ground & Site Context
    const groundGeo = new THREE.CircleGeometry(145, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x26292e,
      roughness: 0.92,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Kanakia Avenue Roadway & Traffic Garden Greenery Patch
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0x35322e, roughness: 0.85 });
    const sitePlinth = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 19), plazaMat);
    sitePlinth.position.set(0, 0.12, 0);
    sitePlinth.receiveShadow = true;
    scene.add(sitePlinth);

    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x334d35, roughness: 0.95 });
    const trafficGarden = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.18, 32), lawnMat);
    trafficGarden.position.set(-20, 0.09, 17);
    trafficGarden.receiveShadow = true;
    scene.add(trafficGarden);

    // Distant Vasai Creek shimmer band
    const creekMat = new THREE.MeshStandardMaterial({
      color: 0x5c7f99,
      roughness: 0.2,
      metalness: 0.65,
    });
    const creek = new THREE.Mesh(new THREE.PlaneGeometry(240, 26), creekMat);
    creek.rotation.x = -Math.PI / 2;
    creek.position.set(0, 0.05, -72);
    scene.add(creek);

    // Context Urban Neighborhood Massing (subtle background silhouettes)
    const contextMat = new THREE.MeshStandardMaterial({
      color: 0x454341,
      roughness: 0.85,
      metalness: 0.1,
    });
    const contextCoords: [number, number, number, number, number][] = [
      [-26, -14, 7, 13, 6],
      [-34, 2, 8, 17, 7],
      [25, -12, 8, 15, 7],
      [33, 6, 7, 11, 7],
      [18, -28, 9, 19, 8],
      [-16, -29, 8, 14, 7],
      [29, 24, 7, 10, 6],
      [-28, 30, 8, 12, 6],
    ];
    contextCoords.forEach(([cx, cz, w, h, dep]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dep), contextMat);
      m.position.set(cx, h / 2, cz);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    });

    // Shared Architectural Materials
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xe6ddd0,
      roughness: 0.42,
      metalness: 0.08,
    });
    const champagneFinMat = new THREE.MeshStandardMaterial({
      color: 0xcab08c,
      roughness: 0.32,
      metalness: 0.45,
    });
    const bronzeTrimMat = new THREE.MeshStandardMaterial({
      color: 0x9b7a52,
      roughness: 0.28,
      metalness: 0.65,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x7693ab,
      roughness: 0.12,
      metalness: 0.35,
      transmission: 0.15,
      transparent: true,
      opacity: 0.88,
    });
    const retailGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe4be,
      emissive: 0xffb973,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const poolWaterMat = new THREE.MeshStandardMaterial({
      color: 0x2ba9c8,
      emissive: 0x105b73,
      emissiveIntensity: 0.3,
      roughness: 0.14,
      metalness: 0.45,
    });

    const towerGroup = new THREE.Group();
    scene.add(towerGroup);

    // Interactive Floor Registry for Raycasting & Highlighting
    interface FloorEntry {
      level: number;
      hitMeshes: THREE.Mesh[];
      highlightMeshes: THREE.Mesh[];
      baseColor: number;
      windowMat: THREE.MeshStandardMaterial;
      slabMat: THREE.MeshStandardMaterial;
    }
    const floorEntries: FloorEntry[] = [];
    const interactiveMeshes: THREE.Mesh[] = [];

    // Helper to add a palm tree cluster around podium / arrival plaza
    const addPalm = (px: number, py: number, pz: number, scale = 1) => {
      const palm = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08 * scale, 0.14 * scale, 2.2 * scale, 6),
        new THREE.MeshStandardMaterial({ color: 0x6b5644, roughness: 0.9 })
      );
      trunk.position.y = 1.1 * scale;
      palm.add(trunk);

      const canopyMat = new THREE.MeshStandardMaterial({ color: 0x3b633c, roughness: 0.85 });
      for (let i = 0; i < 5; i++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.55 * scale, 1.45 * scale, 5), canopyMat);
        const angle = (i / 5) * Math.PI * 2;
        frond.position.set(Math.cos(angle) * 0.42 * scale, 2.15 * scale, Math.sin(angle) * 0.42 * scale);
        frond.rotation.z = -Math.cos(angle) * 0.9;
        frond.rotation.x = Math.sin(angle) * 0.9;
        palm.add(frond);
      }
      palm.position.set(px, py, pz);
      towerGroup.add(palm);
    };

    [
      [-9.5, 0.25, 8.2, 1.05],
      [-7.2, 0.25, 8.8, 0.9],
      [7.4, 0.25, 8.4, 1.0],
      [9.8, 0.25, 7.6, 1.15],
      [-9.2, 0.25, -7.8, 1.0],
      [9.2, 0.25, -7.6, 0.95],
    ].forEach(([x, y, z, s]) => addPalm(x, y, z, s));

    // 1. Chamfered 3-Level Retail & Podium Base (Levels 1-3)
    const podiumGroup = new THREE.Group();
    towerGroup.add(podiumGroup);

    for (let lvl = 1; lvl <= 3; lvl++) {
      const y = (lvl - 1) * 1.1 + 0.25;
      const w = 16.4 - (lvl - 1) * 0.45;
      const dep = 11.4 - (lvl - 1) * 0.25;
      const slabMat = stoneMat.clone();
      const winMat = lvl <= 2 ? retailGlowMat.clone() : new THREE.MeshStandardMaterial({
        color: 0x3b5842,
        roughness: 0.75,
        metalness: 0.08,
      });

      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.26, dep), slabMat);
      slab.position.set(0, y + 0.95, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      slab.userData.floorLevel = lvl;

      const core = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.8, 0.9, dep - 0.8),
        lvl <= 2 ? winMat : stoneMat
      );
      core.position.set(0, y + 0.45, 0);
      core.castShadow = true;
      core.receiveShadow = true;
      core.userData.floorLevel = lvl;

      podiumGroup.add(slab, core);
      interactiveMeshes.push(slab, core);
      floorEntries.push({
        level: lvl,
        hitMeshes: [slab, core],
        highlightMeshes: [slab],
        baseColor: 0xe6ddd0,
        windowMat: winMat,
        slabMat,
      });
    }

    // Slanted Architectural Side Piers framing the Retail Plaza (matches EKAANTA_RETAIL_04.jpg)
    [-7.85, 7.85].forEach((xPos, idx) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 11.1), stoneMat);
      pier.position.set(xPos, 1.9, 0);
      pier.rotation.z = idx === 0 ? -0.14 : 0.14;
      pier.castShadow = true;
      podiumGroup.add(pier);
    });

    // Arrival Portico Canopy
    const portico = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.28, 3.2), stoneMat);
    portico.position.set(1.2, 1.45, 6.2);
    portico.castShadow = true;
    podiumGroup.add(portico);

    // Podium Rooftop Aqua Pool (Level 3 Deck)
    const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 3.2), poolWaterMat);
    poolBasin.position.set(-4.3, 3.68, 3.1);
    podiumGroup.add(poolBasin);

    const poolDeck = new THREE.Mesh(
      new THREE.BoxGeometry(5.3, 0.08, 4.0),
      new THREE.MeshStandardMaterial({ color: 0x8f6745, roughness: 0.78 })
    );
    poolDeck.position.set(-4.3, 3.62, 3.1);
    podiumGroup.add(poolDeck);

    // Podium Palms
    addPalm(-6.6, 3.6, 4.2, 0.68);
    addPalm(6.4, 3.6, 4.1, 0.72);
    addPalm(5.1, 3.6, -3.5, 0.65);

    // 2. Central Glazed Spine Core (Levels 4 to 35)
    const towerBaseY = 3.6;
    const floorH = 0.72;
    const resFloors = 32; // Levels 4..35 (35 storeys total)
    const spineHeight = resFloors * floorH + 0.6;

    const spineGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, spineHeight, 7.3),
      glassMat
    );
    spineGlass.position.set(0, towerBaseY + spineHeight / 2, 0);
    spineGlass.castShadow = true;
    towerGroup.add(spineGlass);

    // Vertical Champagne Mullions along the Central Spine
    [-0.95, -0.32, 0.32, 0.95].forEach((mx) => {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, spineHeight + 0.4, 7.45),
        bronzeTrimMat
      );
      mullion.position.set(mx, towerBaseY + spineHeight / 2, 0);
      towerGroup.add(mullion);
    });

    // 3. Individual Interactive Floors (Levels 4 to 35) — Twin Splayed Curved Wings (Shared Geometries)
    const sharedSlabGeo = new THREE.BoxGeometry(4.15, 0.16, 6.95);
    const sharedNoseGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.16, 12);
    const sharedFacadeGeo = new THREE.BoxGeometry(3.55, floorH - 0.18, 6.1);
    const sharedRailGeo = new THREE.BoxGeometry(4.08, 0.24, 6.85);

    for (let lvl = 4; lvl <= 35; lvl++) {
      const idx = lvl - 4;
      const y = towerBaseY + idx * floorH;
      const isTopClub = lvl >= 33;

      const slabMat = (isTopClub ? champagneFinMat : stoneMat).clone();
      const windowMat = new THREE.MeshStandardMaterial({
        color: isTopClub ? 0xa3c2d9 : 0x5c7c96,
        emissive: 0xffc785,
        emissiveIntensity: lvl % 3 === 0 ? 0.35 : 0.18,
        roughness: 0.16,
        metalness: 0.45,
      });

      const wingMeshes: THREE.Mesh[] = [];
      const highlightMeshes: THREE.Mesh[] = [];

      // Left Wing & Right Wing (matching the splayed curved twin wings of Salasar Ekaanta)
      [-1, 1].forEach((side) => {
        const wingGroup = new THREE.Group();
        wingGroup.position.set(side * 3.15, y, 0);
        wingGroup.rotation.y = side * -0.14;

        const slab = new THREE.Mesh(sharedSlabGeo, slabMat);
        slab.position.set(0, 0.08, 0);
        slab.castShadow = lvl % 2 === 0;
        slab.receiveShadow = true;
        slab.userData.floorLevel = lvl;

        const noseSlab = new THREE.Mesh(sharedNoseGeo, slabMat);
        noseSlab.scale.set(1.1, 1, 2.8);
        noseSlab.position.set(side * 1.45, 0.08, 0);
        noseSlab.userData.floorLevel = lvl;

        const facade = new THREE.Mesh(sharedFacadeGeo, windowMat);
        facade.position.set(-side * 0.12, floorH / 2 + 0.04, 0);
        facade.castShadow = lvl % 2 === 0;
        facade.userData.floorLevel = lvl;

        const rail = new THREE.Mesh(sharedRailGeo, glassMat);
        rail.position.set(0, 0.27, 0);
        rail.userData.floorLevel = lvl;

        wingGroup.add(slab, noseSlab, facade, rail);
        towerGroup.add(wingGroup);

        wingMeshes.push(slab, noseSlab, facade, rail);
        highlightMeshes.push(slab, noseSlab);
        interactiveMeshes.push(slab, noseSlab, facade);
      });

      floorEntries.push({
        level: lvl,
        hitMeshes: wingMeshes,
        highlightMeshes,
        baseColor: isTopClub ? 0xcab08c : 0xe6ddd0,
        windowMat,
        slabMat,
      });
    }

    // 4. Signature Rooftop Parapets & Octagonal Crown Cupola Spire
    const roofY = towerBaseY + resFloors * floorH;
    [-1, 1].forEach((side) => {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.35, 7.2), stoneMat);
      parapet.position.set(side * 3.15, roofY + 0.65, 0);
      parapet.rotation.y = side * -0.14;
      parapet.castShadow = true;
      towerGroup.add(parapet);
    });

    const cupolaBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 1.5, 8), stoneMat);
    cupolaBase.position.set(0, roofY + 1.0, 0);
    cupolaBase.castShadow = true;
    towerGroup.add(cupolaBase);

    const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(1.72, 2.35, 8), champagneFinMat);
    cupolaRoof.position.set(0, roofY + 2.9, 0);
    cupolaRoof.castShadow = true;
    towerGroup.add(cupolaRoof);

    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.85, 8), bronzeTrimMat);
    finial.position.set(0, roofY + 4.7, 0);
    towerGroup.add(finial);

    // Raycasting Setup
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredLevel: number | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && typeof hits[0].object.userData.floorLevel === 'number') {
        const lvl = hits[0].object.userData.floorLevel as number;
        hoveredLevel = lvl;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredFloor({
          meta: getFloorMetadata(lvl),
          x: e.clientX,
          y: e.clientY,
        });
      } else {
        hoveredLevel = null;
        renderer.domElement.style.cursor = 'grab';
        setHoveredFloor(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Dragged orbit, ignore click

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && typeof hits[0].object.userData.floorLevel === 'number') {
        const lvl = hits[0].object.userData.floorLevel as number;
        onSelectFloor(getFloorMetadata(lvl));
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Smooth Theme Colors for Interpolation
    const dayTop = new THREE.Color('#5a98cf');
    const dayHorizon = new THREE.Color('#f4eadb');
    const dayBottom = new THREE.Color('#c8bfb2');
    const dayFog = new THREE.Color('#d8e2ec');
    const daySun = new THREE.Color('#fff4e2');

    const goldTop = new THREE.Color('#192138');
    const goldHorizon = new THREE.Color('#d8804a');
    const goldBottom = new THREE.Color('#2a1d19');
    const goldFog = new THREE.Color('#47312a');
    const goldSun = new THREE.Color('#ffa25b');

    let animId = 0;
    let pauseTimer = 0;
    let lastLightingMode: LightingMode = lightingRef.current;
    let shadowRefreshFrames = 0;
    const clock = new THREE.Clock();

    // Initial render so scene is ready before intro fades
    renderer.render(scene, camera);

    const animate = () => {
      if (pausedRef.current) {
        clock.getDelta();
        pauseTimer = window.setTimeout(() => {
          animId = requestAnimationFrame(animate);
        }, 160);
        return;
      }

      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const isGolden = lightingRef.current === 'golden';
      if (lightingRef.current !== lastLightingMode) {
        lastLightingMode = lightingRef.current;
        shadowRefreshFrames = 18;
      }
      if (shadowRefreshFrames > 0) {
        shadowRefreshFrames--;
        if (shadowRefreshFrames % 3 === 0) {
          renderer.shadowMap.needsUpdate = true;
        }
      }

      const lerpSpeed = delta * 2.8;

      // Smoothly interpolate sky & sun lighting
      skyUniforms.topColor.value.lerp(isGolden ? goldTop : dayTop, lerpSpeed);
      skyUniforms.horizonColor.value.lerp(isGolden ? goldHorizon : dayHorizon, lerpSpeed);
      skyUniforms.bottomColor.value.lerp(isGolden ? goldBottom : dayBottom, lerpSpeed);
      (scene.fog as THREE.FogExp2).color.lerp(isGolden ? goldFog : dayFog, lerpSpeed);
      sunLight.color.lerp(isGolden ? goldSun : daySun, lerpSpeed);

      sunLight.intensity += ((isGolden ? 2.5 : 2.15) - sunLight.intensity) * lerpSpeed;
      hemiLight.intensity += ((isGolden ? 0.65 : 1.08) - hemiLight.intensity) * lerpSpeed;

      const targetSunPos = isGolden ? new THREE.Vector3(-38, 16, 26) : new THREE.Vector3(34, 48, 28);
      sunLight.position.lerp(targetSunPos, lerpSpeed);

      // Update Floor Highlights & Golden Hour Interior Window Warmth
      const selectedLvl = selectedLevelRef.current;
      floorEntries.forEach((entry) => {
        const isHighlighted = entry.level === hoveredLevel || entry.level === selectedLvl;
        const targetSlab = isHighlighted ? new THREE.Color('#e3b87a') : new THREE.Color(entry.baseColor);
        entry.slabMat.color.lerp(targetSlab, delta * 8);
        entry.slabMat.emissive.lerp(
          isHighlighted ? new THREE.Color('#9a6d32') : new THREE.Color('#000000'),
          delta * 8
        );
        entry.slabMat.emissiveIntensity = isHighlighted ? 0.6 : 0;

        if (entry.level <= 2) {
          const targetGlow = isGolden ? 1.15 : 0.42;
          entry.windowMat.emissiveIntensity += (targetGlow - entry.windowMat.emissiveIntensity) * lerpSpeed;
        } else if (entry.level >= 4) {
          const baseGlow = entry.level % 3 === 0 ? 0.25 : 0.08;
          const targetGlow = isGolden ? (entry.level % 2 === 0 ? 0.85 : 0.45) : baseGlow;
          entry.windowMat.emissiveIntensity += (targetGlow - entry.windowMat.emissiveIntensity) * lerpSpeed;
        }
      });

      // Smooth Camera Preset / Selection Transitions
      if (targetCamRef.current) {
        camera.position.lerp(targetCamRef.current.pos, delta * 3.4);
        controls.target.lerp(targetCamRef.current.target, delta * 3.4);
        if (camera.position.distanceTo(targetCamRef.current.pos) < 0.25) {
          targetCamRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (pauseTimer) window.clearTimeout(pauseTimer);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('start', cancelAutoTransition);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onSelectFloor]);

  return (
    <>
      <div ref={mountRef} className="stage-canvas" aria-label="Interactive 3D architectural tower model of Salasar Ekaanta" />
      {hoveredFloor && (
        <div
          className="floor-hover-tip glass-panel"
          style={{
            left: Math.min(hoveredFloor.x, window.innerWidth - 260),
            top: Math.max(80, hoveredFloor.y),
          }}
        >
          <div className="eyebrow" style={{ fontSize: 10 }}>
            {hoveredFloor.meta.zone}
          </div>
          <div style={{ fontWeight: 600, fontSize: 13, marginTop: 2 }}>
            {hoveredFloor.meta.label}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>
            {hoveredFloor.meta.configs.join(' · ')}
          </div>
          <div style={{ fontSize: 10, color: 'var(--accent-gold)', marginTop: 5 }}>
            Click to inspect level →
          </div>
        </div>
      )}
    </>
  );
};

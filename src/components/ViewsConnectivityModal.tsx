import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  X,
  Compass,
  MapPin,
  Eye,
  Globe,
  PlayCircle,
  Pause,
  Play,
  RotateCcw,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Sofa,
} from 'lucide-react';
import { projectData } from '../data/projectData';
import { Neighborhood3DMap } from './Neighborhood3DMap';

export type ViewsModalTab = 'drone360' | 'livetours' | 'interior360' | 'walkthrough' | 'connectivity';

interface ViewsConnectivityModalProps {
  initialTab?: ViewsModalTab;
  initialSkyMode?: 'morning' | 'sunset';
  onClose: () => void;
}

function getCardinalDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export const ViewsConnectivityModal: React.FC<ViewsConnectivityModalProps> = ({
  initialTab = 'drone360',
  initialSkyMode = 'morning',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ViewsModalTab>(initialTab);
  const [interiorConfig, setInteriorConfig] = useState<'2bhk' | '3bhk'>('2bhk');
  const [panoIdx, setPanoIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [videoIdx, setVideoIdx] = useState(0);
  const [bearingDeg, setBearingDeg] = useState<number>(projectData.panoramas360[0]?.compassOffset ?? 245);

  const panoContainerRef = useRef<HTMLDivElement | null>(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const zoomFnRef = useRef<((delta: number) => void) | null>(null);
  const resetFnRef = useRef<(() => void) | null>(null);

  const pano = projectData.panoramas360[panoIdx] ?? projectData.panoramas360[0];
  const interiorKuulaUrl =
    projectData.project.virtualTours.interiorKuulaByConfig?.[interiorConfig] ??
    projectData.project.virtualTours.interiorKuula;
  const siteVideos = projectData.project.siteVideos ?? [
    {
      id: 'walkthrough',
      title: projectData.project.walkthroughVideo.title,
      subtitle: 'Official Architectural Walkthrough',
      kind: 'youtube' as const,
      embedUrl: projectData.project.walkthroughVideo.embedUrl,
      watchUrl: projectData.project.walkthroughVideo.watchUrl,
    },
  ];
  const activeVideo = siteVideos[videoIdx] ?? siteVideos[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (activeTab !== 'drone360') return;
    const container = panoContainerRef.current;
    if (!container) return;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(68, w / h, 0.1, 100);
    camera.position.set(0, 0, 0.01);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const texLoader = new THREE.TextureLoader();
    const texture = texLoader.load(pano.src);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;

    const geo = pano.isEquirectangular
      ? new THREE.SphereGeometry(24, 64, 40)
      : new THREE.CylinderGeometry(16, 16, 14, 64, 1, true);
    geo.scale(-1, 1, 1);

    const mat = new THREE.MeshBasicMaterial({ map: texture });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let lon = pano.compassOffset;
    let lat = pano.isEquirectangular ? -8 : 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startLon = 0;
    let startLat = 0;

    setBearingDeg(((Math.round(lon) % 360) + 360) % 360);

    zoomFnRef.current = (deltaFov: number) => {
      camera.fov = Math.max(32, Math.min(84, camera.fov + deltaFov));
      camera.updateProjectionMatrix();
    };

    resetFnRef.current = () => {
      lon = pano.compassOffset;
      lat = pano.isEquirectangular ? -8 : 0;
      camera.fov = 68;
      camera.updateProjectionMatrix();
      setBearingDeg(((Math.round(lon) % 360) + 360) % 360);
    };

    const maxPitch = pano.isEquirectangular ? 75 : 14;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startLon = lon;
      startLat = lat;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      lon = startLon + (startX - e.clientX) * 0.16;
      lat = Math.max(-maxPitch, Math.min(maxPitch, startLat + (e.clientY - startY) * 0.14));
      setBearingDeg(((Math.round(lon) % 360) + 360) % 360);
    };

    const onUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.fov = Math.max(32, Math.min(84, camera.fov + e.deltaY * 0.04));
      camera.updateProjectionMatrix();
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch);
      }
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    let frameCount = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging && autoRotateRef.current) {
        lon += 0.04;
        frameCount++;
        if (frameCount % 12 === 0) {
          setBearingDeg(((Math.round(lon) % 360) + 360) % 360);
        }
      }
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon);
      camera.lookAt(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      geo.dispose();
      mat.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activeTab, pano.src, pano.isEquirectangular, pano.compassOffset]);

  const renderTabBar = () => (
    <div className="lighting-toggle glass-pill" role="tablist" aria-label="360 views, films and location tabs">
      <button
        id="tab-360-panorama"
        type="button"
        role="tab"
        data-cursor="360°"
        aria-selected={activeTab === 'drone360'}
        className={`lighting-toggle__opt ${activeTab === 'drone360' ? 'active' : ''}`}
        onClick={() => setActiveTab('drone360')}
      >
        <Eye size={13} />
        <span>Drone 360°</span>
      </button>
      <button
        id="tab-live-tours"
        type="button"
        role="tab"
        data-cursor="360°"
        aria-selected={activeTab === 'livetours'}
        className={`lighting-toggle__opt ${activeTab === 'livetours' ? 'active' : ''}`}
        onClick={() => setActiveTab('livetours')}
      >
        <Globe size={13} />
        <span>Exterior 360° (Pixeldo)</span>
      </button>
      <button
        id="tab-interior-360"
        type="button"
        role="tab"
        data-cursor="360°"
        aria-selected={activeTab === 'interior360'}
        className={`lighting-toggle__opt ${activeTab === 'interior360' ? 'active' : ''}`}
        onClick={() => setActiveTab('interior360')}
      >
        <Sofa size={13} />
        <span>Interior 360°</span>
      </button>
      <button
        id="tab-walkthrough"
        type="button"
        role="tab"
        data-cursor="PLAY"
        aria-selected={activeTab === 'walkthrough'}
        className={`lighting-toggle__opt ${activeTab === 'walkthrough' ? 'active' : ''}`}
        onClick={() => setActiveTab('walkthrough')}
      >
        <PlayCircle size={13} />
        <span>Films &amp; Site Videos</span>
      </button>
      <button
        id="tab-connectivity-map"
        type="button"
        role="tab"
        aria-selected={activeTab === 'connectivity'}
        className={`lighting-toggle__opt ${activeTab === 'connectivity' ? 'active' : ''}`}
        onClick={() => setActiveTab('connectivity')}
      >
        <MapPin size={13} />
        <span>Location</span>
      </button>
    </div>
  );

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="views-connectivity-modal"
        className="fullscreen-modal dark-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="360 Views, Walkthrough Film, and Connectivity"
      >
        {/* Drone 360° Full-Bleed Edge-to-Edge Viewport (matching Rustomjee 360° frame) */}
        {activeTab === 'drone360' ? (
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#05070a' }}>
            <div ref={panoContainerRef} data-cursor="DRAG" style={{ width: '100%', height: '100%' }} />

            {/* Top Floating Bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                padding: '16px 22px 28px',
                background: 'linear-gradient(to bottom, rgba(4,5,8,0.72) 0%, transparent 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
                pointerEvents: 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto', flexWrap: 'wrap' }}>
                <span
                  style={{
                    padding: '7px 14px',
                    borderRadius: 6,
                    background: 'rgba(255, 255, 255, 0.94)',
                    color: '#17191f',
                    fontFamily: 'var(--font-geometric)',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                  }}
                >
                  360° VIEW
                </span>

                {renderTabBar()}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto' }}>
                <div
                  className="glass-pill"
                  style={{
                    padding: '7px 12px',
                    borderRadius: 999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 11.5,
                  }}
                >
                  <Compass size={14} style={{ color: 'var(--accent-gold)' }} />
                  <span>
                    {bearingDeg}° {getCardinalDirection(bearingDeg)} · {pano.elevation}
                  </span>
                </div>
                <button type="button" className="close-btn" onClick={onClose} aria-label="Close views and connectivity">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Bottom-Left Drag Badge + Note */}
            <div
              style={{
                position: 'absolute',
                left: 22,
                bottom: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 8,
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: 5,
                  background: 'rgba(255, 255, 255, 0.92)',
                  color: '#17191f',
                  fontFamily: 'var(--font-geometric)',
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                }}
              >
                DRAG TO EXPLORE
              </span>
              <p
                className="glass-pill"
                style={{
                  padding: '7px 12px',
                  borderRadius: 8,
                  fontSize: 11.5,
                  color: 'var(--text-secondary)',
                  maxWidth: 420,
                }}
              >
                {pano.title} — {pano.note}
              </p>
            </div>

            {/* Bottom-Center Time-of-Day Switcher Pill (matching Rustomjee DAY | SUNSET dock) */}
            <div
              style={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 4,
                maxWidth: 'calc(100vw - 40px)',
              }}
            >
              <div
                className="no-scrollbar glass-panel"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: 4,
                  borderRadius: 8,
                  overflowX: 'auto',
                }}
              >
                {projectData.panoramas360.map((p, idx) => (
                  <button
                    key={p.id}
                    id={`pano-select-${p.id}`}
                    type="button"
                    onClick={() => setPanoIdx(idx)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 5,
                      fontFamily: 'var(--font-geometric)',
                      fontSize: 10.5,
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      background: panoIdx === idx ? '#37465d' : 'rgba(255,255,255,0.9)',
                      color: panoIdx === idx ? '#ffffff' : '#262930',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {p.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom-Right Orbit & Zoom Controls */}
            <div
              style={{
                position: 'absolute',
                right: 22,
                bottom: 20,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <button
                type="button"
                className="cta-secondary glass-pill"
                style={{ padding: '7px 11px', fontSize: 11.5 }}
                onClick={() => setAutoRotate((a) => !a)}
              >
                {autoRotate ? <Pause size={13} /> : <Play size={13} />}
                <span>{autoRotate ? 'Pause' : 'Orbit'}</span>
              </button>
              <button
                type="button"
                aria-label="Zoom in 360"
                className="cta-secondary glass-pill"
                style={{ padding: 7 }}
                onClick={() => zoomFnRef.current?.(-8)}
              >
                <ZoomIn size={14} />
              </button>
              <button
                type="button"
                aria-label="Zoom out 360"
                className="cta-secondary glass-pill"
                style={{ padding: 7 }}
                onClick={() => zoomFnRef.current?.(8)}
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                aria-label="Reset 360 camera"
                className="cta-secondary glass-pill"
                style={{ padding: 7 }}
                onClick={() => resetFnRef.current?.()}
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        ) : activeTab === 'connectivity' ? (
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
            <Neighborhood3DMap initialSkyMode={initialSkyMode} />

            {/* Top Floating Bar matching Drone 360° & Rustomjee 3D Location View */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                padding: '16px 22px 26px',
                background: 'linear-gradient(to bottom, rgba(4,5,8,0.74) 0%, transparent 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
                pointerEvents: 'none',
                zIndex: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto', flexWrap: 'wrap' }}>
                <span
                  style={{
                    padding: '7px 14px',
                    borderRadius: 6,
                    background: 'rgba(255, 255, 255, 0.94)',
                    color: '#17191f',
                    fontFamily: 'var(--font-geometric)',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                  }}
                >
                  3D LOCATION
                </span>

                {renderTabBar()}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto' }}>
                <div
                  className="glass-pill"
                  style={{
                    padding: '7px 12px',
                    borderRadius: 999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 11.5,
                  }}
                >
                  <Compass size={14} style={{ color: 'var(--accent-gold)' }} />
                  <span>19°17&apos;40.5&quot;N · 72°52&apos;25.3&quot;E · Kanakia Rd</span>
                </div>
                <button type="button" className="close-btn" onClick={onClose} aria-label="Close views and connectivity">
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <header className="modal-header">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <span className="eyebrow">Drstih — 360° Aerial Drone, Exterior &amp; Interior 360° Tours &amp; Site Films</span>
                  <h2 className="modal-title">360° Views, Films &amp; Site Videos</h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto', flexWrap: 'wrap' }}>
                  {renderTabBar()}

                  <button type="button" className="close-btn" onClick={onClose} aria-label="Close views and connectivity">
                    <X size={18} />
                  </button>
                </div>
              </div>
            </header>

            <div className="modal-body thin-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {activeTab === 'livetours' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div className="eyebrow" style={{ fontSize: 10 }}>
                        Exterior &amp; Neighborhood Site Context
                      </div>
                      <h3 className="font-display" style={{ fontSize: 22, marginTop: 2 }}>
                        Pixeldo Interactive Exterior &amp; Aerial 360° Tour
                      </h3>
                    </div>

                    <a
                      href={projectData.project.virtualTours.exteriorPixeldo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cta-primary"
                      style={{ padding: '8px 14px', fontSize: 12 }}
                    >
                      <span>Open Full Window</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minHeight: 420,
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      background: '#050608',
                    }}
                  >
                    <iframe
                      title="Salasar Ekaanta Aerial Virtual Tour (Pixeldo)"
                      src={projectData.project.virtualTours.exteriorPixeldo}
                      allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', minHeight: 420, border: 'none' }}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'interior360' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div className="eyebrow" style={{ fontSize: 10 }}>
                        Kuula Interactive Interior Residences
                      </div>
                      <h3 className="font-display" style={{ fontSize: 22, marginTop: 2 }}>
                        {interiorConfig.toUpperCase()} Residence · Interactive Interior 360° Tour
                      </h3>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <div
                        className="lighting-toggle glass-pill"
                        role="tablist"
                        aria-label="Interior 360 residence configuration"
                      >
                        <button
                          id="views-interior-360-2bhk"
                          type="button"
                          role="tab"
                          aria-selected={interiorConfig === '2bhk'}
                          className={`lighting-toggle__opt ${interiorConfig === '2bhk' ? 'active' : ''}`}
                          onClick={() => setInteriorConfig('2bhk')}
                        >
                          2 BHK
                        </button>
                        <button
                          id="views-interior-360-3bhk"
                          type="button"
                          role="tab"
                          aria-selected={interiorConfig === '3bhk'}
                          className={`lighting-toggle__opt ${interiorConfig === '3bhk' ? 'active' : ''}`}
                          onClick={() => setInteriorConfig('3bhk')}
                        >
                          3 BHK
                        </button>
                      </div>

                      <a
                        id="views-interior-360-open-window"
                        href={interiorKuulaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cta-primary"
                        style={{ padding: '8px 14px', fontSize: 12 }}
                      >
                        <span>Open Full Window</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>

                  <div
                    id="views-interior-kuula-360-embed"
                    style={{
                      flex: 1,
                      minHeight: 420,
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      background: '#050608',
                    }}
                  >
                    <iframe
                      id="views-interior-kuula-360-iframe"
                      key={interiorKuulaUrl}
                      title={`Salasar Ekaanta ${interiorConfig.toUpperCase()} Interactive Interior 360° Virtual Tour (Kuula)`}
                      src={interiorKuulaUrl}
                      allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', minHeight: 420, border: 'none' }}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'walkthrough' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, minHeight: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div>
                        <div className="eyebrow" style={{ fontSize: 10 }}>Experience Ekaanta in Motion</div>
                        <h3 className="font-display" style={{ fontSize: 24, marginTop: 2 }}>
                          {activeVideo.title}
                        </h3>
                      </div>
                      <div className="no-scrollbar" style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                        {siteVideos.map((vid, idx) => (
                          <button
                            key={vid.id}
                            id={`video-select-${vid.id}`}
                            type="button"
                            className={`chip ${videoIdx === idx ? 'active' : ''}`}
                            onClick={() => setVideoIdx(idx)}
                          >
                            {vid.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    {activeVideo.kind === 'youtube' && activeVideo.watchUrl && (
                      <a
                        href={activeVideo.watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cta-secondary"
                        style={{ padding: '8px 14px', fontSize: 12 }}
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minHeight: 420,
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      background: '#000',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {activeVideo.kind === 'youtube' ? (
                      <iframe
                        title={activeVideo.title}
                        src={activeVideo.embedUrl}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        style={{ width: '100%', height: '100%', minHeight: 420, border: 'none' }}
                      />
                    ) : (
                      <video
                        key={activeVideo.src}
                        id={`site-video-player-${activeVideo.id}`}
                        controls
                        playsInline
                        preload="metadata"
                        poster={activeVideo.poster}
                        style={{ width: '100%', height: '100%', maxHeight: '72vh', background: '#000', objectFit: 'contain' }}
                      >
                        <source src={activeVideo.src} type="video/mp4" />
                      </video>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

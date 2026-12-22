import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  X,
  Compass,
  MapPin,
  Train,
  GraduationCap,
  HeartPulse,
  ShoppingBag,
  Eye,
  Globe,
  PlayCircle,
  Pause,
  Play,
  RotateCcw,
  ExternalLink,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { projectData, type ConnectivityLandmark } from '../data/projectData';

export type ViewsModalTab = 'drone360' | 'livetours' | 'walkthrough' | 'connectivity';

interface ViewsConnectivityModalProps {
  initialTab?: ViewsModalTab;
  onClose: () => void;
}

const CATEGORY_ICON: Record<ConnectivityLandmark['category'], React.ComponentType<{ size?: number }>> = {
  Transit: Train,
  Education: GraduationCap,
  Healthcare: HeartPulse,
  Lifestyle: ShoppingBag,
};

function getCardinalDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export const ViewsConnectivityModal: React.FC<ViewsConnectivityModalProps> = ({
  initialTab = 'drone360',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ViewsModalTab>(initialTab);
  const [panoIdx, setPanoIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [liveTourMode, setLiveTourMode] = useState<'exterior' | 'interior'>('exterior');
  const [category, setCategory] = useState<string>('All');
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>(projectData.connectivity[0].id);
  const [bearingDeg, setBearingDeg] = useState<number>(projectData.panoramas360[0]?.compassOffset ?? 245);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const panoContainerRef = useRef<HTMLDivElement | null>(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const zoomFnRef = useRef<((delta: number) => void) | null>(null);
  const resetFnRef = useRef<(() => void) | null>(null);

  const pano = projectData.panoramas360[panoIdx] ?? projectData.panoramas360[0];

  const categories = ['All', 'Transit', 'Education', 'Healthcare', 'Lifestyle'];
  const filteredLandmarks = useMemo(
    () =>
      category === 'All'
        ? projectData.connectivity
        : projectData.connectivity.filter((l) => l.category === category),
    [category]
  );

  const selectedLandmark =
    projectData.connectivity.find((l) => l.id === selectedLandmarkId) ?? filteredLandmarks[0];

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

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`Salasar Ekaanta, ${projectData.project.location}`);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const activeLiveTourUrl =
    liveTourMode === 'exterior'
      ? projectData.project.virtualTours.exteriorPixeldo
      : projectData.project.virtualTours.interiorKuula;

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
            <div ref={panoContainerRef} style={{ width: '100%', height: '100%' }} />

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

                <div className="lighting-toggle glass-pill" role="tablist">
                  <button
                    id="tab-360-panorama"
                    type="button"
                    className="lighting-toggle__opt active"
                    onClick={() => setActiveTab('drone360')}
                  >
                    <Eye size={13} />
                    <span>Drone 360°</span>
                  </button>
                  <button
                    id="tab-live-tours"
                    type="button"
                    className="lighting-toggle__opt"
                    onClick={() => setActiveTab('livetours')}
                  >
                    <Globe size={13} />
                    <span>Live Virtual Tours</span>
                  </button>
                  <button
                    id="tab-walkthrough"
                    type="button"
                    className="lighting-toggle__opt"
                    onClick={() => setActiveTab('walkthrough')}
                  >
                    <PlayCircle size={13} />
                    <span>Film</span>
                  </button>
                  <button
                    id="tab-connectivity-map"
                    type="button"
                    className="lighting-toggle__opt"
                    onClick={() => setActiveTab('connectivity')}
                  >
                    <MapPin size={13} />
                    <span>Location</span>
                  </button>
                </div>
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
                  <span className="eyebrow">Drstih — 360° Aerial Drone, Live Virtual Tours &amp; Film</span>
                  <h2 className="modal-title">360° Views, Film &amp; Location</h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto', flexWrap: 'wrap' }}>
                  <div className="lighting-toggle glass-pill" role="tablist">
                    <button
                      id="tab-360-panorama"
                      type="button"
                      className="lighting-toggle__opt"
                      onClick={() => setActiveTab('drone360')}
                    >
                      <Eye size={13} />
                      <span>Drone 360°</span>
                    </button>
                    <button
                      id="tab-live-tours"
                      type="button"
                      className={`lighting-toggle__opt ${activeTab === 'livetours' ? 'active' : ''}`}
                      onClick={() => setActiveTab('livetours')}
                    >
                      <Globe size={13} />
                      <span>Live Virtual Tours</span>
                    </button>
                    <button
                      id="tab-walkthrough"
                      type="button"
                      className={`lighting-toggle__opt ${activeTab === 'walkthrough' ? 'active' : ''}`}
                      onClick={() => setActiveTab('walkthrough')}
                    >
                      <PlayCircle size={13} />
                      <span>Film</span>
                    </button>
                    <button
                      id="tab-connectivity-map"
                      type="button"
                      className={`lighting-toggle__opt ${activeTab === 'connectivity' ? 'active' : ''}`}
                      onClick={() => setActiveTab('connectivity')}
                    >
                      <MapPin size={13} />
                      <span>Location</span>
                    </button>
                  </div>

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
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        id="live-tour-exterior"
                        type="button"
                        className={`chip ${liveTourMode === 'exterior' ? 'active' : ''}`}
                        onClick={() => setLiveTourMode('exterior')}
                      >
                        Exterior &amp; Aerial 360° (Pixeldo)
                      </button>
                      <button
                        id="live-tour-interior"
                        type="button"
                        className={`chip ${liveTourMode === 'interior' ? 'active' : ''}`}
                        onClick={() => setLiveTourMode('interior')}
                      >
                        Interior 360° Tour (Kuula)
                      </button>
                    </div>

                    <a
                      href={activeLiveTourUrl}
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
                      title={
                        liveTourMode === 'exterior'
                          ? 'Salasar Ekaanta Aerial Virtual Tour (Pixeldo)'
                          : 'Salasar Ekaanta Interactive Interior 360 Tour (Kuula)'
                      }
                      src={activeLiveTourUrl}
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
                    <div>
                      <div className="eyebrow" style={{ fontSize: 10 }}>Experience Ekaanta in Motion</div>
                      <h3 className="font-display" style={{ fontSize: 24, marginTop: 2 }}>
                        {projectData.project.walkthroughVideo.title}
                      </h3>
                    </div>
                    <a
                      href={projectData.project.walkthroughVideo.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cta-secondary"
                      style={{ padding: '8px 14px', fontSize: 12 }}
                    >
                      <span>Watch on YouTube</span>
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
                      background: '#000',
                    }}
                  >
                    <iframe
                      title={projectData.project.walkthroughVideo.title}
                      src={projectData.project.walkthroughVideo.embedUrl}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', minHeight: 420, border: 'none' }}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'connectivity' && (
                <div className="split-right-schedule" style={{ flex: 1, minHeight: 0 }}>
                  <div
                    style={{
                      position: 'relative',
                      borderRadius: 16,
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      background: 'radial-gradient(circle at 48% 50%, #161d28 0%, #0b0e14 82%)',
                      minHeight: 420,
                    }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                    >
                      <path d="M0 14 Q28 19 52 12 T100 16 L100 0 L0 0 Z" fill="rgba(76, 134, 178, 0.22)" />
                      <circle cx="48" cy="52" r="14" fill="none" stroke="rgba(213,174,130,0.14)" strokeDasharray="1 1.5" strokeWidth="0.3" />
                      <circle cx="48" cy="52" r="28" fill="none" stroke="rgba(213,174,130,0.11)" strokeDasharray="1 1.5" strokeWidth="0.3" />
                      <circle cx="48" cy="52" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="1 1.5" strokeWidth="0.25" />
                      <path d="M84 0 L74 100" stroke="rgba(213,174,130,0.34)" strokeWidth="0.9" fill="none" />
                      <path d="M60 0 L68 100" stroke="rgba(125,180,224,0.35)" strokeWidth="0.6" strokeDasharray="1.5 1" fill="none" />
                      <path d="M18 46 Q46 52 79 52" stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" fill="none" />
                      <path d="M22 25 L24 95" stroke="rgba(255,255,255,0.16)" strokeWidth="0.7" fill="none" />
                      {selectedLandmark && (
                        <line
                          x1="48"
                          y1="52"
                          x2={selectedLandmark.x}
                          y2={selectedLandmark.y}
                          stroke="rgba(213,174,130,0.7)"
                          strokeWidth="0.65"
                          strokeDasharray="1.2 1"
                        />
                      )}
                    </svg>

                    <span style={{ position: 'absolute', top: '4%', left: '6%', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7faed4' }}>
                      Vasai Creek &amp; Sanctuary Greens
                    </span>
                    <span style={{ position: 'absolute', top: '12%', right: '8%', fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>
                      WEH (NH-48)
                    </span>
                    <span style={{ position: 'absolute', bottom: '6%', left: '12%', fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                      Western Rail Corridor
                    </span>

                    <div
                      style={{
                        position: 'absolute',
                        left: '48%',
                        top: '52%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 4,
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          margin: '0 auto',
                          borderRadius: '50%',
                          background: 'var(--accent-gold)',
                          border: '3px solid #120d09',
                          boxShadow: '0 0 24px rgba(213,174,130,0.75)',
                        }}
                      />
                      <div
                        className="glass-panel"
                        style={{
                          marginTop: 6,
                          padding: '4px 10px',
                          borderRadius: 8,
                          fontSize: 10.5,
                          fontWeight: 600,
                          color: 'var(--accent-gold)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Salasar Ekaanta
                      </div>
                    </div>

                    {filteredLandmarks.map((lm) => {
                      const isActive = selectedLandmark?.id === lm.id;
                      const Icon = CATEGORY_ICON[lm.category];
                      return (
                        <button
                          key={lm.id}
                          type="button"
                          onClick={() => setSelectedLandmarkId(lm.id)}
                          title={`${lm.landmark} (${lm.driveTime})`}
                          style={{
                            position: 'absolute',
                            left: `${lm.x}%`,
                            top: `${lm.y}%`,
                            transform: 'translate(-50%, -50%)',
                            zIndex: isActive ? 5 : 3,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: isActive ? '6px 11px' : '5px 8px',
                            borderRadius: 999,
                            background: isActive ? 'var(--accent-gold)' : 'rgba(15, 18, 25, 0.88)',
                            color: isActive ? '#120d09' : 'var(--text-primary)',
                            border: `1px solid ${isActive ? 'var(--accent-gold)' : 'rgba(255,255,255,0.2)'}`,
                            fontSize: 10.5,
                            fontWeight: 500,
                            boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <Icon size={12} />
                          <span>{lm.driveTime}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <a
                        href={projectData.project.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cta-primary"
                        style={{ flex: 1, padding: '9px 12px', fontSize: 12 }}
                      >
                        <MapPin size={14} />
                        <span>Open in Google Maps</span>
                      </a>
                      <button
                        type="button"
                        className="cta-secondary"
                        style={{ padding: '9px 12px', fontSize: 12 }}
                        onClick={() => void handleCopyAddress()}
                      >
                        {copiedAddr ? <Check size={14} style={{ color: 'var(--accent-gold)' }} /> : <Copy size={14} />}
                        <span>{copiedAddr ? 'Copied' : 'Copy Address'}</span>
                      </button>
                    </div>

                    <div className="no-scrollbar" style={{ display: 'flex', gap: 6, overflowX: 'auto', flexShrink: 0 }}>
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`chip ${category === cat ? 'active' : ''}`}
                          style={{ padding: '6px 12px', fontSize: 11.5 }}
                          onClick={() => setCategory(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {selectedLandmark && (
                      <div
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          background: 'rgba(213, 174, 130, 0.1)',
                          border: '1px solid var(--border-gold)',
                        }}
                      >
                        <div className="eyebrow" style={{ fontSize: 10 }}>{selectedLandmark.category}</div>
                        <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{selectedLandmark.landmark}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                          Travel Time: <strong style={{ color: 'var(--accent-gold)' }}>{selectedLandmark.driveTime}</strong> · Distance: {selectedLandmark.distance}
                        </div>
                      </div>
                    )}

                    <div
                      className="thin-scrollbar"
                      style={{
                        flex: 1,
                        overflowY: 'auto',
                        borderRadius: 12,
                        border: '1px solid var(--border-subtle)',
                        background: 'rgba(255,255,255,0.025)',
                      }}
                    >
                      {filteredLandmarks.map((lm) => {
                        const isSelected = selectedLandmark?.id === lm.id;
                        const Icon = CATEGORY_ICON[lm.category];
                        return (
                          <button
                            key={lm.id}
                            type="button"
                            onClick={() => setSelectedLandmarkId(lm.id)}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 10,
                              padding: '10px 14px',
                              textAlign: 'left',
                              borderBottom: '1px solid rgba(255,255,255,0.06)',
                              background: isSelected ? 'rgba(213, 174, 130, 0.14)' : 'transparent',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                              <span style={{ color: 'var(--accent-gold)', display: 'inline-flex' }}>
                                <Icon size={15} />
                              </span>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                                  {lm.landmark}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                  {lm.category} · {lm.distance}
                                </div>
                              </div>
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-gold)', whiteSpace: 'nowrap' }}>
                              {lm.driveTime}
                            </span>
                          </button>
                        );
                      })}
                    </div>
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

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { X, Compass, MapPin, Train, GraduationCap, HeartPulse, ShoppingBag, Eye } from 'lucide-react';
import { projectData, type ConnectivityLandmark } from '../data/projectData';

interface ViewsConnectivityModalProps {
  onClose: () => void;
}

const CATEGORY_ICON: Record<ConnectivityLandmark['category'], React.ComponentType<{ size?: number }>> = {
  Transit: Train,
  Education: GraduationCap,
  Healthcare: HeartPulse,
  Lifestyle: ShoppingBag,
};

export const ViewsConnectivityModal: React.FC<ViewsConnectivityModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'panorama' | 'connectivity'>('panorama');
  const [category, setCategory] = useState<string>('All');
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>(projectData.connectivity[0].id);
  const [bearingDeg, setBearingDeg] = useState<number>(28);

  const panoContainerRef = useRef<HTMLDivElement | null>(null);
  const pano = projectData.panoramas360[0];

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

  // Interactive Three.js Cylindrical / Spherical Panorama Viewer
  useEffect(() => {
    if (activeTab !== 'panorama') return;
    const container = panoContainerRef.current;
    if (!container) return;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(62, w / h, 0.1, 100);
    camera.position.set(0, 0, 0.01);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const texLoader = new THREE.TextureLoader();
    const texture = texLoader.load(pano.src);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;

    // Wide curved panorama cylinder (gives distortion-free horizon wrap even on wide aerial shots)
    const geo = new THREE.CylinderGeometry(16, 16, 14, 64, 1, true);
    geo.scale(-1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: texture });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let lon = 15;
    let lat = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startLon = 0;
    let startLat = 0;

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
      lon = startLon + (startX - e.clientX) * 0.18;
      lat = Math.max(-14, Math.min(14, startLat + (e.clientY - startY) * 0.1));
      setBearingDeg(((Math.round(lon) % 360) + 360) % 360);
    };

    const onUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.fov = Math.max(36, Math.min(76, camera.fov + e.deltaY * 0.04));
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
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        lon += 0.035;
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
  }, [activeTab, pano.src]);

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="views-connectivity-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="360 Views and Neighborhood Connectivity"
      >
        <header className="modal-header">
          <div>
            <span className="eyebrow">Drstih — The Open View &amp; Kanakia Micro-Market</span>
            <h2 className="modal-title">360° Views &amp; Connectivity</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="lighting-toggle glass-pill">
              <button
                id="tab-360-panorama"
                type="button"
                className={`lighting-toggle__opt ${activeTab === 'panorama' ? 'active' : ''}`}
                onClick={() => setActiveTab('panorama')}
              >
                <Eye size={13} />
                <span>360° Horizon</span>
              </button>
              <button
                id="tab-connectivity-map"
                type="button"
                className={`lighting-toggle__opt ${activeTab === 'connectivity' ? 'active' : ''}`}
                onClick={() => setActiveTab('connectivity')}
              >
                <MapPin size={13} />
                <span>Neighborhood Map</span>
              </button>
            </div>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close views and connectivity">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="modal-body thin-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activeTab === 'panorama' ? (
            <div
              style={{
                position: 'relative',
                flex: 1,
                minHeight: 400,
                borderRadius: 20,
                overflow: 'hidden',
                border: '1px solid var(--border-subtle)',
                background: '#05070a',
              }}
            >
              <div ref={panoContainerRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />

              <div
                className="glass-panel"
                style={{
                  position: 'absolute',
                  top: 16,
                  left: 16,
                  padding: '10px 14px',
                  borderRadius: 14,
                  pointerEvents: 'none',
                }}
              >
                <div className="eyebrow" style={{ fontSize: 9.5 }}>{pano.elevation}</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{pano.title}</div>
              </div>

              <div
                className="glass-pill"
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  padding: '8px 13px',
                  borderRadius: 999,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.5,
                  pointerEvents: 'none',
                }}
              >
                <Compass size={14} style={{ color: 'var(--accent-gold)' }} />
                <span>Bearing {bearingDeg}° · Drag to orbit · Scroll to zoom</span>
              </div>

              <div
                className="glass-panel"
                style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  right: 16,
                  padding: '12px 16px',
                  borderRadius: 14,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 680 }}>
                  {pano.note}
                </p>
                <button
                  type="button"
                  className="cta-primary"
                  style={{ padding: '8px 14px', fontSize: 12 }}
                  onClick={() => setActiveTab('connectivity')}
                >
                  Open Connectivity Map
                </button>
              </div>
            </div>
          ) : (
            <div className="split-right-schedule" style={{ flex: 1, minHeight: 0 }}>
              {/* Left Styled Architectural Map */}
              <div
                style={{
                  position: 'relative',
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  background: 'radial-gradient(circle at 48% 50%, #161d28 0%, #0b0e14 82%)',
                  minHeight: 390,
                }}
              >
                {/* Geographic Stylised Corridors SVG */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                >
                  {/* Vasai Creek Silhouette Top */}
                  <path
                    d="M0 14 Q28 19 52 12 T100 16 L100 0 L0 0 Z"
                    fill="rgba(76, 134, 178, 0.22)"
                  />
                  {/* Concentric Distance Rings */}
                  <circle cx="48" cy="52" r="14" fill="none" stroke="rgba(213,174,130,0.14)" strokeDasharray="1 1.5" strokeWidth="0.3" />
                  <circle cx="48" cy="52" r="28" fill="none" stroke="rgba(213,174,130,0.11)" strokeDasharray="1 1.5" strokeWidth="0.3" />
                  <circle cx="48" cy="52" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="1 1.5" strokeWidth="0.25" />

                  {/* Western Express Highway */}
                  <path d="M84 0 L74 100" stroke="rgba(213,174,130,0.34)" strokeWidth="0.9" fill="none" />
                  {/* Metro Line 9 */}
                  <path d="M60 0 L68 100" stroke="rgba(125,180,224,0.35)" strokeWidth="0.6" strokeDasharray="1.5 1" fill="none" />
                  {/* Kanakia Road & Mira-Bhayandar Road */}
                  <path d="M18 46 Q46 52 79 52" stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" fill="none" />
                  <path d="M22 25 L24 95" stroke="rgba(255,255,255,0.16)" strokeWidth="0.7" fill="none" />
                </svg>

                {/* Corridor Labels */}
                <span style={{ position: 'absolute', top: '4%', left: '6%', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7faed4' }}>
                  Vasai Creek &amp; Sanctuary Greens
                </span>
                <span style={{ position: 'absolute', top: '12%', right: '8%', fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>
                  WEH (NH-48)
                </span>
                <span style={{ position: 'absolute', bottom: '6%', left: '12%', fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Western Rail Corridor
                </span>

                {/* Central Project Pin — Salasar Ekaanta */}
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
                      position: 'relative',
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

                {/* Landmark Pins */}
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

              {/* Right Landmark Directory */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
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
                      padding: 14,
                      borderRadius: 14,
                      background: 'rgba(213, 174, 130, 0.1)',
                      border: '1px solid var(--border-gold)',
                    }}
                  >
                    <div className="eyebrow" style={{ fontSize: 10 }}>{selectedLandmark.category}</div>
                    <div style={{ fontSize: 16, fontWeight: 600, marginTop: 3 }}>
                      {selectedLandmark.landmark}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                      Travel Time: <strong style={{ color: 'var(--accent-gold)' }}>{selectedLandmark.driveTime}</strong> · Distance: {selectedLandmark.distance}
                    </div>
                  </div>
                )}

                <div
                  className="thin-scrollbar"
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    borderRadius: 14,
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
                          padding: '11px 14px',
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
      </section>
    </div>
  );
};

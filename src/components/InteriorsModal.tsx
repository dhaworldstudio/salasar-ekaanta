import React, { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, LayoutGrid, Eye, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { projectData } from '../data/projectData';

interface InteriorsModalProps {
  initialConfig?: '2bhk' | '3bhk';
  initialRoomFilter?: string;
  initialViewMode?: 'renders' | 'tour360';
  onClose: () => void;
  onOpenFloorPlan: (config: '2bhk' | '3bhk') => void;
}

export const InteriorsModal: React.FC<InteriorsModalProps> = ({
  initialConfig = '2bhk',
  initialRoomFilter = 'All',
  initialViewMode = 'renders',
  onClose,
  onOpenFloorPlan,
}) => {
  const [viewMode, setViewMode] = useState<'renders' | 'tour360'>(initialViewMode);
  const [config, setConfig] = useState<'2bhk' | '3bhk'>(initialConfig);
  const [selectedIdx, setSelectedIdx] = useState(() => {
    if (initialRoomFilter && initialRoomFilter !== 'All') {
      const idx = projectData.interiors[initialConfig].findIndex(
        (item) => item.roomType === initialRoomFilter
      );
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  const sectionRef = useRef<HTMLElement | null>(null);
  const wheelAccumRef = useRef(0);
  const lastWheelAtRef = useRef(0);
  const wheelLockUntilRef = useRef(0);

  const items = projectData.interiors[config];
  const filtered = items;

  const handleConfigSelect = (nextConfig: '2bhk' | '3bhk') => {
    setConfig(nextConfig);
    setSelectedIdx(0);
  };

  const active = filtered[selectedIdx] ?? filtered[0] ?? items[0];
  const kuulaUrl =
    projectData.project.virtualTours.interiorKuulaByConfig?.[config] ??
    projectData.project.virtualTours.interiorKuula;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (viewMode === 'renders' && filtered.length > 0) {
        if (e.key === 'ArrowRight') setSelectedIdx((i) => (i + 1) % filtered.length);
        if (e.key === 'ArrowLeft') setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered.length, onClose, viewMode]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || viewMode !== 'renders' || filtered.length <= 1) return;

    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.filmstrip-scroll') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;

      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 2) return;

      if (
        now - lastWheelAtRef.current > 180 ||
        (wheelAccumRef.current !== 0 && Math.sign(delta) !== Math.sign(wheelAccumRef.current))
      ) {
        wheelAccumRef.current = 0;
      }
      lastWheelAtRef.current = now;
      wheelAccumRef.current += delta;

      if (Math.abs(wheelAccumRef.current) >= 34) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        setSelectedIdx((i) => (i + dir + filtered.length) % filtered.length);
        wheelAccumRef.current = 0;
        wheelLockUntilRef.current = now + 260;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [filtered.length, viewMode]);

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        ref={sectionRef}
        id="interiors-modal"
        className="fullscreen-modal dark-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="2 BHK and 3 BHK Residence Interior Renders and 360° Virtual Tour"
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            background: '#050608',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Top Header */}
          <div
            style={{
              position: viewMode === 'tour360' ? 'absolute' : 'relative',
              top: 0,
              left: 0,
              right: 0,
              padding: viewMode === 'tour360' ? '18px 24px 36px' : '14px 24px',
              background:
                viewMode === 'tour360'
                  ? 'linear-gradient(to bottom, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.45) 68%, transparent 100%)'
                  : '#050608',
              borderBottom: viewMode === 'tour360' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              pointerEvents: viewMode === 'tour360' ? 'none' : 'auto',
              flexShrink: 0,
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', pointerEvents: 'auto' }}>
              {/* Renders vs Interior 360° Virtual Tour Mode Toggle */}
              <div className="lighting-toggle glass-pill" role="tablist" aria-label="Interior view mode">
                <button
                  id="interior-mode-renders"
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'renders'}
                  className={`lighting-toggle__opt ${viewMode === 'renders' ? 'active' : ''}`}
                  onClick={() => setViewMode('renders')}
                >
                  <ImageIcon size={13} />
                  <span>Interior Renders</span>
                </button>
                <button
                  id="interior-mode-tour360"
                  type="button"
                  role="tab"
                  data-cursor="360°"
                  aria-selected={viewMode === 'tour360'}
                  className={`lighting-toggle__opt ${viewMode === 'tour360' ? 'active' : ''}`}
                  onClick={() => setViewMode('tour360')}
                >
                  <Eye size={13} />
                  <span>Interior 360° Tour</span>
                </button>
              </div>

              {/* 2 BHK / 3 BHK Configuration Switcher for Both Renders and 360° Tour */}
              <div className="lighting-toggle glass-pill" role="tablist" aria-label="Residence configuration">
                <button
                  id="interior-config-2bhk"
                  type="button"
                  role="tab"
                  aria-selected={config === '2bhk'}
                  className={`lighting-toggle__opt ${config === '2bhk' ? 'active' : ''}`}
                  onClick={() => handleConfigSelect('2bhk')}
                >
                  {viewMode === 'tour360' ? '2 BHK' : `2 BHK (${projectData.interiors['2bhk'].length})`}
                </button>
                <button
                  id="interior-config-3bhk"
                  type="button"
                  role="tab"
                  aria-selected={config === '3bhk'}
                  className={`lighting-toggle__opt ${config === '3bhk' ? 'active' : ''}`}
                  onClick={() => handleConfigSelect('3bhk')}
                >
                  {viewMode === 'tour360' ? '3 BHK' : `3 BHK (${projectData.interiors['3bhk'].length})`}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto' }}>
              {viewMode === 'tour360' && (
                <a
                  id="interior-360-open-window"
                  href={kuulaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-primary"
                  style={{ padding: '7px 14px', fontSize: 11.5 }}
                >
                  <span>Open Full Window</span>
                  <ExternalLink size={13} />
                </a>
              )}
              <button
                type="button"
                className="cta-secondary glass-pill"
                style={{ padding: '7px 14px', fontSize: 11.5 }}
                onClick={() => onOpenFloorPlan(config)}
              >
                <LayoutGrid size={14} />
                <span>View {config.toUpperCase()} Plan &amp; Iso</span>
              </button>
              <button type="button" className="close-btn" onClick={onClose} aria-label="Close interiors gallery">
                <X size={18} />
              </button>
            </div>
          </div>

          {viewMode === 'tour360' ? (
            <div
              id="interior-kuula-360-embed"
              style={{
                position: 'absolute',
                top: '76px',
                left: 0,
                right: 0,
                bottom: 0,
                width: '100%',
                height: 'calc(100% - 76px)',
                background: '#050608',
              }}
            >
              <iframe
                id="interior-kuula-360-iframe"
                key={kuulaUrl}
                title={`Salasar Ekaanta ${config.toUpperCase()} Interactive Interior 360° Virtual Tour (Kuula)`}
                src={kuulaUrl}
                allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
                allowFullScreen
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'block',
                  background: '#050608',
                }}
              />
            </div>
          ) : (
            <>
              {/* Center Uncropped Render Showcase Stage */}
              <div
                id="interior-render-stage"
                style={{
                  position: 'relative',
                  flex: 1,
                  minHeight: 0,
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '12px clamp(58px, 6vw, 84px)',
                  overflow: 'hidden',
                }}
              >
                {active && (
                  <img
                    id="interior-render-active-img"
                    key={active.src}
                    src={active.src}
                    alt={active.title}
                    className="interior-render-img"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      display: 'block',
                      borderRadius: 4,
                      boxShadow: '0 22px 68px rgba(0, 0, 0, 0.72)',
                    }}
                  />
                )}

                <button
                  type="button"
                  aria-label="Previous interior render"
                  onClick={() => setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length)}
                  className="close-btn glass-pill"
                  style={{
                    position: 'absolute',
                    left: 'clamp(10px, 1.4vw, 20px)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 44,
                    height: 44,
                  }}
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  aria-label="Next interior render"
                  onClick={() => setSelectedIdx((i) => (i + 1) % filtered.length)}
                  className="close-btn glass-pill"
                  style={{
                    position: 'absolute',
                    right: 'clamp(10px, 1.4vw, 20px)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 44,
                    height: 44,
                  }}
                >
                  <ChevronRight size={22} />
                </button>
              </div>

              {/* Bottom Editorial Caption + Natural-Ratio Thumbnail Filmstrip */}
              <div
                style={{
                  flexShrink: 0,
                  padding: '12px 24px 16px',
                  background: '#07080c',
                  borderTop: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {active && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
                    <div>
                      <span className="eyebrow" style={{ fontSize: 10 }}>
                        {config.toUpperCase()} Residence · {active.roomType}
                      </span>
                      <h2
                        className="font-geometric"
                        style={{
                          fontSize: 'clamp(18px, 2vw, 26px)',
                          fontWeight: 500,
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          marginTop: 2,
                        }}
                      >
                        {active.title}
                      </h2>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.72 }}>
                        Scroll mouse · ← / →
                      </span>
                      <span style={{ color: '#fff', fontWeight: 500 }}>
                        {selectedIdx + 1} / {filtered.length}
                      </span>
                    </div>
                  </div>
                )}

                <div className="no-scrollbar filmstrip-scroll" style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                  {filtered.map((item, idx) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      style={{
                        height: 66,
                        width: 'auto',
                        padding: 0,
                        borderRadius: 6,
                        overflow: 'hidden',
                        flexShrink: 0,
                        background: '#0b0d12',
                        border: `2px solid ${idx === selectedIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.18)'}`,
                        opacity: idx === selectedIdx ? 1 : 0.62,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <img
                        src={item.src}
                        alt={item.title}
                        style={{ height: '100%', width: 'auto', display: 'block' }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  const [roomFilter, setRoomFilter] = useState<string>(initialRoomFilter);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const wheelAccumRef = useRef(0);
  const lastWheelAtRef = useRef(0);
  const wheelLockUntilRef = useRef(0);

  const items = projectData.interiors[config];
  const roomTypes = useMemo(
    () => ['All', ...Array.from(new Set(items.map((i) => i.roomType)))],
    [items]
  );

  const filtered = useMemo(
    () => (roomFilter === 'All' ? items : items.filter((i) => i.roomType === roomFilter)),
    [items, roomFilter]
  );

  useEffect(() => {
    if (!roomTypes.includes(roomFilter)) {
      setRoomFilter('All');
    }
    setSelectedIdx(0);
  }, [config, roomTypes, roomFilter]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [roomFilter]);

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
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#050608' }}>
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
            active && (
              <img
                key={active.src}
                src={active.src}
                alt={active.title}
                className="gallery-slide-img"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            )
          )}

          {/* Top Floating Header */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '18px 24px 36px',
              background: 'linear-gradient(to bottom, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.45) 68%, transparent 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              pointerEvents: 'none',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', pointerEvents: 'auto' }}>
              <span
                className="glass-pill font-geometric"
                style={{
                  padding: '7px 14px',
                  borderRadius: 6,
                  fontSize: 11,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#fff',
                }}
              >
                SUTRA INTERIORS
              </span>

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
                  onClick={() => setConfig('2bhk')}
                >
                  {viewMode === 'tour360' ? '2 BHK' : `2 BHK (${projectData.interiors['2bhk'].length})`}
                </button>
                <button
                  id="interior-config-3bhk"
                  type="button"
                  role="tab"
                  aria-selected={config === '3bhk'}
                  className={`lighting-toggle__opt ${config === '3bhk' ? 'active' : ''}`}
                  onClick={() => setConfig('3bhk')}
                >
                  {viewMode === 'tour360' ? '3 BHK' : `3 BHK (${projectData.interiors['3bhk'].length})`}
                </button>
              </div>

              {viewMode === 'renders' && (
                <div className="no-scrollbar" style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
                  {roomTypes.map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      className={`chip ${roomFilter === rt ? 'active' : ''}`}
                      onClick={() => setRoomFilter(rt)}
                    >
                      {rt}
                    </button>
                  ))}
                </div>
              )}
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

          {viewMode === 'renders' && (
            <>
              <button
                type="button"
                aria-label="Previous interior render"
                onClick={() => setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length)}
                className="close-btn glass-pill"
                style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', width: 46, height: 46 }}
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                aria-label="Next interior render"
                onClick={() => setSelectedIdx((i) => (i + 1) % filtered.length)}
                className="close-btn glass-pill"
                style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', width: 46, height: 46 }}
              >
                <ChevronRight size={22} />
              </button>

              {/* Bottom Editorial Caption + Thumbnail Filmstrip */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: '48px 24px 18px',
                  background: 'linear-gradient(to top, rgba(4,5,8,0.92) 0%, rgba(4,5,8,0.5) 60%, transparent 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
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
                          fontSize: 'clamp(20px, 2.2vw, 30px)',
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

                <div className="no-scrollbar filmstrip-scroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                  {filtered.map((item, idx) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      style={{
                        width: 128,
                        height: 74,
                        borderRadius: 8,
                        overflow: 'hidden',
                        flexShrink: 0,
                        border: `2px solid ${idx === selectedIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.18)'}`,
                        opacity: idx === selectedIdx ? 1 : 0.62,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <img
                        src={item.src}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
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

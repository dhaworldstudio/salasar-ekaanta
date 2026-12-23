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
  const kuulaHostRef = useRef<HTMLDivElement | null>(null);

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
  const kuulaUrl = projectData.project.virtualTours.interiorKuula;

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

  // Mount official Kuula embed.js script cleanly inside container when Interior 360 tab is active
  useEffect(() => {
    if (viewMode !== 'tour360') return;
    const host = kuulaHostRef.current;
    if (!host) return;

    host.innerHTML = '';
    const script = document.createElement('script');
    script.src = 'https://static.kuula.io/embed.js';
    script.async = false;
    script.setAttribute('data-kuula', kuulaUrl);
    script.setAttribute('data-width', '100%');
    script.setAttribute('data-height', '100%');

    const ensureIframeMounted = () => {
      if (!host.querySelector('iframe')) {
        const fallback = document.createElement('iframe');
        fallback.id = 'interior-kuula-360-iframe';
        fallback.title = 'Salasar Ekaanta Interactive Interior 360° Virtual Tour (Kuula)';
        fallback.src = kuulaUrl;
        fallback.allow = 'xr-spatial-tracking; gyroscope; accelerometer; fullscreen';
        fallback.allowFullscreen = true;
        fallback.style.width = '100%';
        fallback.style.height = '100%';
        fallback.style.border = 'none';
        host.appendChild(fallback);
      }
    };

    script.onload = () => {
      window.setTimeout(ensureIframeMounted, 150);
    };
    script.onerror = ensureIframeMounted;

    host.appendChild(script);
    const timer = window.setTimeout(ensureIframeMounted, 1800);

    return () => {
      window.clearTimeout(timer);
      host.innerHTML = '';
    };
  }, [viewMode, kuulaUrl]);

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="interiors-modal"
        className="fullscreen-modal dark-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="2 BHK and 3 BHK Residence Interior Renders and 360° Virtual Tour"
      >
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#050608' }}>
          {viewMode === 'tour360' ? (
            <div
              id="interior-kuula-360-embed"
              ref={kuulaHostRef}
              style={{
                position: 'absolute',
                top: '76px',
                left: 0,
                right: 0,
                bottom: 0,
                width: '100%',
                height: 'calc(100% - 76px)',
                minHeight: 'min(640px, calc(100% - 76px))',
                background: '#050608',
              }}
            />
          ) : (
            active && (
              <img
                src={active.src}
                alt={active.title}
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
                  className={`lighting-toggle__opt ${viewMode === 'renders' ? 'active' : ''}`}
                  onClick={() => setViewMode('renders')}
                >
                  <ImageIcon size={13} />
                  <span>Interior Renders</span>
                </button>
                <button
                  id="interior-mode-tour360"
                  type="button"
                  className={`lighting-toggle__opt ${viewMode === 'tour360' ? 'active' : ''}`}
                  onClick={() => setViewMode('tour360')}
                >
                  <Eye size={13} />
                  <span>Interior 360° Tour</span>
                </button>
              </div>

              {viewMode === 'renders' && (
                <>
                  <div className="lighting-toggle glass-pill">
                    <button
                      type="button"
                      className={`lighting-toggle__opt ${config === '2bhk' ? 'active' : ''}`}
                      onClick={() => setConfig('2bhk')}
                    >
                      2 BHK ({projectData.interiors['2bhk'].length})
                    </button>
                    <button
                      type="button"
                      className={`lighting-toggle__opt ${config === '3bhk' ? 'active' : ''}`}
                      onClick={() => setConfig('3bhk')}
                    >
                      3 BHK ({projectData.interiors['3bhk'].length})
                    </button>
                  </div>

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
                </>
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
                    <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {selectedIdx + 1} / {filtered.length}
                    </span>
                  </div>
                )}

                <div className="no-scrollbar" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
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

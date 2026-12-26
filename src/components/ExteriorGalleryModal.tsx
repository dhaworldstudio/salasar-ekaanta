import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Grid, Maximize } from 'lucide-react';
import { projectData } from '../data/projectData';

interface ExteriorGalleryModalProps {
  onClose: () => void;
}

export const ExteriorGalleryModal: React.FC<ExteriorGalleryModalProps> = ({ onClose }) => {
  const items = projectData.exteriorAndTerraceGallery;
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((i) => i.category)))],
    [items]
  );

  const [category, setCategory] = useState('All');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'lightbox' | 'grid'>('lightbox');

  const sectionRef = useRef<HTMLElement | null>(null);
  const wheelAccumRef = useRef(0);
  const lastWheelAtRef = useRef(0);
  const wheelLockUntilRef = useRef(0);

  const filtered = useMemo(
    () => (category === 'All' ? items : items.filter((i) => i.category === category)),
    [category, items]
  );

  useEffect(() => {
    setSelectedIdx(0);
  }, [category]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (viewMode === 'lightbox' && filtered.length > 0) {
        if (e.key === 'ArrowRight') setSelectedIdx((i) => (i + 1) % filtered.length);
        if (e.key === 'ArrowLeft') setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered.length, onClose, viewMode]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || viewMode !== 'lightbox' || filtered.length <= 1) return;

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

  const current = filtered[selectedIdx] ?? filtered[0];

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        ref={sectionRef}
        id="exterior-gallery-modal"
        className="fullscreen-modal dark-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Exterior, Podium, Retail and Terrace Amenities Gallery"
      >
        {viewMode === 'lightbox' && current ? (
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#050608' }}>
            <img
              key={current.src}
              src={current.src}
              alt={current.title}
              className="gallery-slide-img"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />

            {/* Top Floating Bar (Rustomjee full-bleed pattern) */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                padding: '18px 24px 36px',
                background: 'linear-gradient(to bottom, rgba(4,5,8,0.82) 0%, rgba(4,5,8,0.38) 65%, transparent 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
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
                  EXTERIOR, PODIUM &amp; TERRACE
                </span>

                <div className="no-scrollbar" style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`chip ${category === cat ? 'active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="cta-secondary glass-pill"
                  style={{ padding: '7px 13px', fontSize: 11.5 }}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid size={14} />
                  <span>All ({filtered.length})</span>
                </button>
                <button type="button" className="close-btn" onClick={onClose} aria-label="Close exterior gallery">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Prev / Next Navigation */}
            <button
              type="button"
              aria-label="Previous render"
              onClick={() => setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length)}
              className="close-btn glass-pill"
              style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', width: 46, height: 46 }}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              aria-label="Next render"
              onClick={() => setSelectedIdx((i) => (i + 1) % filtered.length)}
              className="close-btn glass-pill"
              style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', width: 46, height: 46 }}
            >
              <ChevronRight size={22} />
            </button>

            {/* Bottom Caption & Filmstrip */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '48px 24px 18px',
                background: 'linear-gradient(to top, rgba(4,5,8,0.92) 0%, rgba(4,5,8,0.52) 60%, transparent 100%)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <span className="eyebrow" style={{ fontSize: 10 }}>
                    {current.sanctuary ? `${current.sanctuary} · ` : ''}
                    {current.category}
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
                    {current.title}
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

              <div className="no-scrollbar filmstrip-scroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                {filtered.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      width: 124,
                      height: 70,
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
          </div>
        ) : (
          <>
            <header className="modal-header">
              <div>
                <span className="eyebrow">Podium, Retail &amp; Sky Terrace</span>
                <h2 className="modal-title">Exterior &amp; Terrace Amenities</h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="cta-secondary"
                  style={{ padding: '8px 13px', fontSize: 12 }}
                  onClick={() => setViewMode('lightbox')}
                >
                  <Maximize size={14} />
                  <span>Full-Bleed View</span>
                </button>
                <button type="button" className="close-btn" onClick={onClose} aria-label="Close exterior gallery">
                  <X size={18} />
                </button>
              </div>
            </header>

            <div
              className="no-scrollbar"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 28px',
                borderBottom: '1px solid var(--border-subtle)',
                overflowX: 'auto',
                flexShrink: 0,
              }}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="modal-body thin-scrollbar">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                  gap: 16,
                }}
              >
                {filtered.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setViewMode('lightbox');
                    }}
                    style={{
                      textAlign: 'left',
                      borderRadius: 12,
                      overflow: 'hidden',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                      <img
                        src={item.src}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                    <div style={{ padding: '12px 14px' }}>
                      <div className="eyebrow" style={{ fontSize: 9.5 }}>{item.category}</div>
                      <div style={{ fontSize: 14, fontWeight: 500, marginTop: 3 }}>{item.title}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

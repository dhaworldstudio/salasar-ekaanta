import React, { useEffect, useMemo, useState } from 'react';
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
      if (viewMode === 'lightbox') {
        if (e.key === 'ArrowRight') setSelectedIdx((i) => (i + 1) % filtered.length);
        if (e.key === 'ArrowLeft') setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered.length, onClose, viewMode]);

  const current = filtered[selectedIdx] ?? filtered[0];

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="exterior-gallery-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Exterior and Terrace Amenities Gallery"
      >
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
              onClick={() => setViewMode((m) => (m === 'lightbox' ? 'grid' : 'lightbox'))}
            >
              {viewMode === 'lightbox' ? <Grid size={14} /> : <Maximize size={14} />}
              <span>{viewMode === 'lightbox' ? 'Grid View' : 'Stage View'}</span>
            </button>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close exterior gallery">
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Category Filters */}
        <div
          className="no-scrollbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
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

        <div className="modal-body thin-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {viewMode === 'lightbox' && current ? (
            <>
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  minHeight: 340,
                  borderRadius: 18,
                  overflow: 'hidden',
                  background: '#050608',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <img
                  src={current.src}
                  alt={current.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />

                <div
                  style={{
                    position: 'absolute',
                    inset: 'auto 0 0 0',
                    padding: '44px 24px 18px',
                    background: 'linear-gradient(to top, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.45) 55%, transparent 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <div>
                    <span className="eyebrow" style={{ fontSize: 10 }}>
                      {current.sanctuary ? `${current.sanctuary} · ` : ''}{current.category}
                    </span>
                    <h3 className="font-display" style={{ fontSize: 28, fontWeight: 500, marginTop: 2 }}>
                      {current.title}
                    </h3>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                    {selectedIdx + 1} / {filtered.length}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Previous render"
                  onClick={() => setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length)}
                  className="close-btn glass-pill"
                  style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 42, height: 42 }}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next render"
                  onClick={() => setSelectedIdx((i) => (i + 1) % filtered.length)}
                  className="close-btn glass-pill"
                  style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', width: 42, height: 42 }}
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Thumbnail Strip */}
              <div
                className="no-scrollbar"
                style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4, flexShrink: 0 }}
              >
                {filtered.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      width: 128,
                      height: 76,
                      borderRadius: 12,
                      overflow: 'hidden',
                      flexShrink: 0,
                      border: `2px solid ${idx === selectedIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.12)'}`,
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
            </>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 14,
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
                    borderRadius: 16,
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
          )}
        </div>
      </section>
    </div>
  );
};

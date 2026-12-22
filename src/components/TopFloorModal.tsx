import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { projectData } from '../data/projectData';

interface TopFloorModalProps {
  onClose: () => void;
}

export const TopFloorModal: React.FC<TopFloorModalProps> = ({ onClose }) => {
  const amenities = projectData.topFloorIndoorAmenities;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = amenities[selectedIdx] ?? amenities[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSelectedIdx((i) => (i + 1) % amenities.length);
      if (e.key === 'ArrowLeft') setSelectedIdx((i) => (i - 1 + amenities.length) % amenities.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [amenities.length, onClose]);

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="top-floor-modal"
        className="fullscreen-modal dark-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Top-Floor Indoor Amenities Sky Club"
      >
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#050608' }}>
          <img
            src={active.src}
            alt={active.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />

          {/* Top Floating Bar */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '18px 24px 36px',
              background: 'linear-gradient(to bottom, rgba(4,5,8,0.82) 0%, rgba(4,5,8,0.34) 65%, transparent 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div>
              <span
                className="glass-pill font-geometric"
                style={{
                  padding: '7px 14px',
                  borderRadius: 6,
                  fontSize: 11,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Sparkles size={13} style={{ color: 'var(--accent-gold)' }} />
                <span>TOP-FLOOR INDOOR SKY CLUB · LEVELS 33–34</span>
              </span>
            </div>

            <button type="button" className="close-btn" onClick={onClose} aria-label="Close top-floor showcase">
              <X size={18} />
            </button>
          </div>

          {/* Left / Right Nav */}
          <button
            type="button"
            aria-label="Previous amenity"
            onClick={() => setSelectedIdx((i) => (i - 1 + amenities.length) % amenities.length)}
            className="close-btn glass-pill"
            style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', width: 46, height: 46 }}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            aria-label="Next amenity"
            onClick={() => setSelectedIdx((i) => (i + 1) % amenities.length)}
            className="close-btn glass-pill"
            style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', width: 46, height: 46 }}
          >
            <ChevronRight size={22} />
          </button>

          {/* Bottom Editorial Caption + Interactive Sanctuary Pill Dock */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              padding: '54px 24px 18px',
              background: 'linear-gradient(to top, rgba(4,5,8,0.92) 0%, rgba(4,5,8,0.52) 60%, transparent 100%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <span className="eyebrow" style={{ fontSize: 10 }}>{active.sanctuary}</span>
                <h2
                  className="font-geometric"
                  style={{
                    fontSize: 'clamp(22px, 2.4vw, 32px)',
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
                {selectedIdx + 1} / {amenities.length}
              </span>
            </div>

            <div className="no-scrollbar" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
              {amenities.map((item, idx) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 6,
                    paddingRight: 14,
                    borderRadius: 10,
                    flexShrink: 0,
                    background: idx === selectedIdx ? 'rgba(213, 174, 130, 0.22)' : 'rgba(18, 20, 26, 0.72)',
                    border: `1.5px solid ${idx === selectedIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.16)'}`,
                    backdropFilter: 'blur(12px)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.title}
                    style={{ width: 64, height: 42, borderRadius: 6, objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ textAlign: 'left' }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: idx === selectedIdx ? 'var(--accent-gold)' : '#fff',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {item.sanctuary}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

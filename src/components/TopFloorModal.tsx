import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { projectData } from '../data/projectData';

interface TopFloorModalProps {
  onClose: () => void;
}

export const TopFloorModal: React.FC<TopFloorModalProps> = ({ onClose }) => {
  const amenities = projectData.topFloorIndoorAmenities;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = amenities[selectedIdx] ?? amenities[0];

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="top-floor-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Top-Floor Indoor Amenities Sky Club"
      >
        <header className="modal-header">
          <div>
            <span className="eyebrow">Levels 33–34 · Rooftop Lifestyle Clubhouse</span>
            <h2 className="modal-title">Top-Floor Indoor Amenities</h2>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close top-floor showcase">
            <X size={18} />
          </button>
        </header>

        <div
          className="modal-body thin-scrollbar split-left-nav"
        >
          {/* Left Index List */}
          <div
            className="thin-scrollbar"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              overflowY: 'auto',
              paddingRight: 4,
            }}
          >
            {amenities.map((item, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 10,
                    borderRadius: 14,
                    textAlign: 'left',
                    border: `1px solid ${isSelected ? 'var(--border-gold)' : 'var(--border-subtle)'}`,
                    background: isSelected ? 'rgba(213, 174, 130, 0.14)' : 'rgba(255,255,255,0.03)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.title}
                    style={{ width: 58, height: 42, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: isSelected ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.sanctuary}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Showcase Stage */}
          <div
            style={{
              position: 'relative',
              borderRadius: 20,
              overflow: 'hidden',
              background: '#050608',
              border: '1px solid var(--border-subtle)',
              minHeight: 360,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <img
              src={active.src}
              alt={active.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', flex: 1 }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 'auto 0 0 0',
                padding: '48px 26px 22px',
                background: 'linear-gradient(to top, rgba(4,5,8,0.9) 0%, rgba(4,5,8,0.48) 60%, transparent 100%)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent-gold)', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
                  <Sparkles size={13} />
                  <span>{active.sanctuary}</span>
                </div>
                <h3 className="font-display" style={{ fontSize: 32, fontWeight: 500, marginTop: 4 }}>
                  {active.title}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  aria-label="Previous amenity"
                  onClick={() => setSelectedIdx((i) => (i - 1 + amenities.length) % amenities.length)}
                  className="close-btn glass-pill"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next amenity"
                  onClick={() => setSelectedIdx((i) => (i + 1) % amenities.length)}
                  className="close-btn glass-pill"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

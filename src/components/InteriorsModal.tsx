import React, { useEffect, useMemo, useState } from 'react';
import { X, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { projectData } from '../data/projectData';

interface InteriorsModalProps {
  initialConfig?: '2bhk' | '3bhk';
  initialRoomFilter?: string;
  onClose: () => void;
  onOpenFloorPlan: (config: '2bhk' | '3bhk') => void;
}

export const InteriorsModal: React.FC<InteriorsModalProps> = ({
  initialConfig = '2bhk',
  initialRoomFilter = 'All',
  onClose,
  onOpenFloorPlan,
}) => {
  const [config, setConfig] = useState<'2bhk' | '3bhk'>(initialConfig);
  const [roomFilter, setRoomFilter] = useState<string>(initialRoomFilter);
  const [selectedIdx, setSelectedIdx] = useState(0);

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

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="interiors-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="2 BHK and 3 BHK Interior Renders"
      >
        <header className="modal-header">
          <div>
            <span className="eyebrow">Sutra — The Signature Finish</span>
            <h2 className="modal-title">Residence Interiors</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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
            <button
              type="button"
              className="cta-secondary"
              style={{ padding: '8px 14px', fontSize: 12 }}
              onClick={() => onOpenFloorPlan(config)}
            >
              <LayoutGrid size={14} />
              <span>View {config.toUpperCase()} Plan</span>
            </button>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close interiors gallery">
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Room Filter Chips */}
        <div
          className="no-scrollbar"
          style={{
            display: 'flex',
            gap: 8,
            padding: '12px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            overflowX: 'auto',
            flexShrink: 0,
          }}
        >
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

        <div className="modal-body thin-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {active && (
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
                src={active.src}
                alt={active.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto 0 0 0',
                  padding: '44px 24px 18px',
                  background: 'linear-gradient(to top, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.4) 55%, transparent 100%)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                }}
              >
                <div>
                  <span className="eyebrow" style={{ fontSize: 10 }}>
                    {config.toUpperCase()} Residence · {active.roomType}
                  </span>
                  <h3 className="font-display" style={{ fontSize: 28, fontWeight: 500, marginTop: 2 }}>
                    {active.title}
                  </h3>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {selectedIdx + 1} / {filtered.length}
                </span>
              </div>

              <button
                type="button"
                aria-label="Previous interior render"
                onClick={() => setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length)}
                className="close-btn glass-pill"
                style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 42, height: 42 }}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next interior render"
                onClick={() => setSelectedIdx((i) => (i + 1) % filtered.length)}
                className="close-btn glass-pill"
                style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', width: 42, height: 42 }}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          <div className="no-scrollbar" style={{ display: 'flex', gap: 10, overflowX: 'auto', flexShrink: 0 }}>
            {filtered.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                style={{
                  width: 134,
                  height: 80,
                  borderRadius: 12,
                  overflow: 'hidden',
                  flexShrink: 0,
                  border: `2px solid ${idx === selectedIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.12)'}`,
                  opacity: idx === selectedIdx ? 1 : 0.62,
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
      </section>
    </div>
  );
};

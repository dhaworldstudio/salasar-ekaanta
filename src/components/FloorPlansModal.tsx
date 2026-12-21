import React, { useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Compass, ArrowUpRight } from 'lucide-react';
import { projectData } from '../data/projectData';

interface FloorPlansModalProps {
  initialConfig?: '2bhk' | '3bhk';
  onClose: () => void;
  onInspectRoomRender: (config: '2bhk' | '3bhk', roomCategory: string) => void;
}

export const FloorPlansModal: React.FC<FloorPlansModalProps> = ({
  initialConfig = '2bhk',
  onClose,
  onInspectRoomRender,
}) => {
  const [config, setConfig] = useState<'2bhk' | '3bhk'>(initialConfig);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [selectedRoomIdx, setSelectedRoomIdx] = useState<number>(0);
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  const plan = projectData.floorPlans.find((p) => p.id === config) ?? projectData.floorPlans[0];
  const zones = ['All', ...Array.from(new Set(plan.rooms.map((r) => r.zone)))];
  const filteredRooms = zoneFilter === 'All' ? plan.rooms : plan.rooms.filter((r) => r.zone === zoneFilter);

  const resetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const switchPlan = (id: '2bhk' | '3bhk') => {
    setConfig(id);
    setZoneFilter('All');
    setSelectedRoomIdx(0);
    resetView();
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.18 : -0.18;
    setZoom((z) => {
      const next = Math.min(Math.max(z + factor, 1), 3.6);
      if (next === 1) setOffset({ x: 0, y: 0 });
      return Number(next.toFixed(2));
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, origX: offset.x, origY: offset.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setOffset({
      x: dragStartRef.current.origX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.origY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="floor-plans-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Interactive Floor Plans and Room Dimensions"
      >
        <header className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow">Nivāsa — Residences of Ekaanta</span>
              <h2 className="modal-title">Interactive Floor Plans</h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
              <div className="lighting-toggle glass-pill">
                <button
                  id="plan-tab-2bhk"
                  type="button"
                  className={`lighting-toggle__opt ${config === '2bhk' ? 'active' : ''}`}
                  onClick={() => switchPlan('2bhk')}
                >
                  2 BHK · 500+
                </button>
                <button
                  id="plan-tab-3bhk"
                  type="button"
                  className={`lighting-toggle__opt ${config === '3bhk' ? 'active' : ''}`}
                  onClick={() => switchPlan('3bhk')}
                >
                  3 BHK · 825+
                </button>
              </div>

              <button id="close-floorplans-btn" type="button" className="close-btn" onClick={onClose} aria-label="Close floor plans">
                <X size={18} />
              </button>
            </div>
          </div>
        </header>

        <div className="modal-body thin-scrollbar split-right-schedule">
          {/* High-Res Interactive Zoom/Pan Plan Canvas */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '100%',
              borderRadius: 18,
              overflow: 'hidden',
              background: '#f7f4ef',
              border: '1px solid var(--border-subtle)',
              minHeight: 280,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
              touchAction: 'none',
            }}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onClick={() => {
              if (zoom === 1) setZoom(1.75);
            }}
          >
            <img
              src={plan.image}
              alt={`${plan.label} architectural floor plan`}
              draggable={false}
              style={{
                width: '100%',
                height: 'auto',
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                display: 'block',
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
                transition: dragging ? 'none' : 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            {/* Top-Left Carpet Badge */}
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                padding: '7px 12px',
                borderRadius: 12,
                pointerEvents: 'none',
              }}
            >
              <div className="eyebrow" style={{ fontSize: 9.5 }}>{plan.label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{plan.carpetAreaSqFt}</div>
            </div>

            {/* Bottom-Left North Orientation Badge (desktop/tablet) */}
            <div
              className="glass-pill plan-pan-hint"
              style={{
                position: 'absolute',
                bottom: 14,
                left: 14,
                padding: '7px 12px',
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                pointerEvents: 'none',
              }}
            >
              <Compass size={14} style={{ color: 'var(--accent-gold)' }} />
              <span>Scroll or drag to inspect dimensions</span>
            </div>

            {/* Bottom-Right Zoom Controls */}
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                bottom: 14,
                right: 14,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: 5,
                borderRadius: 12,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  setZoom((z) => {
                    const next = Math.max(1, Number((z - 0.35).toFixed(2)));
                    if (next === 1) setOffset({ x: 0, y: 0 });
                    return next;
                  });
                }}
                style={{ padding: 6, borderRadius: 8 }}
              >
                <ZoomOut size={15} />
              </button>
              <span style={{ fontSize: 11.5, minWidth: 42, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(3.6, Number((z + 0.35).toFixed(2))))}
                style={{ padding: 6, borderRadius: 8 }}
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                aria-label="Reset zoom"
                onClick={resetView}
                style={{ padding: 6, borderRadius: 8 }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          {/* Right Interactive Room Dimension Schedule */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              minHeight: 0,
            }}
          >
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="eyebrow" style={{ fontSize: 10 }}>Configuration Brief</div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.55 }}>
                {plan.tagline}
              </p>
            </div>

            {/* Zone Filter */}
            <div className="no-scrollbar" style={{ display: 'flex', gap: 6, overflowX: 'auto', flexShrink: 0 }}>
              {zones.map((z) => (
                <button
                  key={z}
                  type="button"
                  className={`chip ${zoneFilter === z ? 'active' : ''}`}
                  style={{ padding: '5px 11px', fontSize: 11 }}
                  onClick={() => {
                    setZoneFilter(z);
                    setSelectedRoomIdx(0);
                  }}
                >
                  {z}
                </button>
              ))}
            </div>

            {/* Dimension Table */}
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
              {filteredRooms.map((room, idx) => {
                const isSelected = idx === selectedRoomIdx;
                return (
                  <div
                    key={`${room.name}-${room.dimensions}`}
                    onClick={() => setSelectedRoomIdx(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 14px',
                      cursor: 'pointer',
                      borderBottom: '1px solid rgba(255,255,255,0.06)',
                      background: isSelected ? 'rgba(213, 174, 130, 0.14)' : 'transparent',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: isSelected ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                        {room.name}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{room.zone}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>
                        {room.dimensions}
                      </span>
                      {room.renderCategory && (
                        <button
                          type="button"
                          title={`View ${room.name} interior render`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectRoomRender(config, room.renderCategory!);
                          }}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 8,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(213, 174, 130, 0.16)',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          <ArrowUpRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              *A.P. denotes Attached Balcony / Deck projection. Dimensions shown in feet &amp; inches as per architectural plan.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

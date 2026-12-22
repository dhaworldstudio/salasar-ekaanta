import React, { useRef, useState } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
  ArrowUpRight,
  Box,
  Layers,
  Building,
  Columns2,
} from 'lucide-react';
import { projectData } from '../data/projectData';

export type PlanModalMode = 'unit' | 'master' | 'compare';
export type UnitRenderStyle = 'plan2d' | 'isometric';

interface FloorPlansModalProps {
  initialConfig?: '2bhk' | '3bhk';
  initialMode?: PlanModalMode;
  initialUnitStyle?: UnitRenderStyle;
  onClose: () => void;
  onInspectRoomRender: (config: '2bhk' | '3bhk', roomCategory: string) => void;
}

export const FloorPlansModal: React.FC<FloorPlansModalProps> = ({
  initialConfig = '2bhk',
  initialMode = 'unit',
  initialUnitStyle = 'plan2d',
  onClose,
  onInspectRoomRender,
}) => {
  const [mode, setMode] = useState<PlanModalMode>(initialMode);
  const [config, setConfig] = useState<'2bhk' | '3bhk'>(initialConfig);
  const [unitStyle, setUnitStyle] = useState<UnitRenderStyle>(initialUnitStyle);
  const [masterId, setMasterId] = useState<'typical' | 'ground' | 'podium' | 'terrace'>('typical');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [selectedRoomIdx, setSelectedRoomIdx] = useState<number>(0);
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  const plan = projectData.floorPlans.find((p) => p.id === config) ?? projectData.floorPlans[0];
  const masterPlan =
    projectData.masterPlans.find((m) => m.id === masterId) ?? projectData.masterPlans[0];

  const zones = ['All', ...Array.from(new Set(plan.rooms.map((r) => r.zone)))];
  const filteredRooms =
    zoneFilter === 'All' ? plan.rooms : plan.rooms.filter((r) => r.zone === zoneFilter);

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

  const switchMaster = (id: 'typical' | 'ground' | 'podium' | 'terrace') => {
    setMasterId(id);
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

  const activeImage =
    mode === 'master'
      ? masterPlan.image
      : unitStyle === 'isometric'
        ? plan.isometricImage
        : plan.image;

  const isDarkCanvas = mode === 'unit' && unitStyle === 'isometric';

  const bhk2 = projectData.floorPlans.find((p) => p.id === '2bhk')!;
  const bhk3 = projectData.floorPlans.find((p) => p.id === '3bhk')!;

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="floor-plans-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Unit Plans, 3D Isometric Views, and Master Plans"
      >
        <header className="modal-header">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <span className="eyebrow">Nivāsa — Unit Plans, 3D Isometric &amp; Master Plates</span>
              <h2 className="modal-title">Plans &amp; Isometric Views</h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto', flexWrap: 'wrap' }}>
              <div className="lighting-toggle glass-pill" role="tablist" aria-label="Plan category">
                <button
                  id="plan-mode-unit"
                  type="button"
                  className={`lighting-toggle__opt ${mode === 'unit' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('unit');
                    resetView();
                  }}
                >
                  <Layers size={13} />
                  <span>Unit Plans</span>
                </button>
                <button
                  id="plan-mode-master"
                  type="button"
                  className={`lighting-toggle__opt ${mode === 'master' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('master');
                    resetView();
                  }}
                >
                  <Building size={13} />
                  <span>Master Plans</span>
                </button>
                <button
                  id="plan-mode-compare"
                  type="button"
                  className={`lighting-toggle__opt ${mode === 'compare' ? 'active' : ''}`}
                  onClick={() => setMode('compare')}
                >
                  <Columns2 size={13} />
                  <span>Compare</span>
                </button>
              </div>

              <button
                id="close-floorplans-btn"
                type="button"
                className="close-btn"
                onClick={onClose}
                aria-label="Close floor plans"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Sub-bar for Unit or Master Plan Selector */}
        {mode !== 'compare' && (
          <div
            className="no-scrollbar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '10px 24px',
              borderBottom: '1px solid var(--border-subtle)',
              overflowX: 'auto',
              flexShrink: 0,
            }}
          >
            {mode === 'unit' ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    id="plan-tab-2bhk"
                    type="button"
                    className={`chip ${config === '2bhk' ? 'active' : ''}`}
                    onClick={() => switchPlan('2bhk')}
                  >
                    2 BHK · 500 sqft+++
                  </button>
                  <button
                    id="plan-tab-3bhk"
                    type="button"
                    className={`chip ${config === '3bhk' ? 'active' : ''}`}
                    onClick={() => switchPlan('3bhk')}
                  >
                    3 BHK · 825 sqft+++
                  </button>
                </div>

                <div className="lighting-toggle glass-pill">
                  <button
                    id="unit-style-2d"
                    type="button"
                    className={`lighting-toggle__opt ${unitStyle === 'plan2d' ? 'active' : ''}`}
                    onClick={() => {
                      setUnitStyle('plan2d');
                      resetView();
                    }}
                  >
                    <Layers size={12} />
                    <span>2D Unit Plan</span>
                  </button>
                  <button
                    id="unit-style-iso"
                    type="button"
                    className={`lighting-toggle__opt ${unitStyle === 'isometric' ? 'active' : ''}`}
                    onClick={() => {
                      setUnitStyle('isometric');
                      resetView();
                    }}
                  >
                    <Box size={12} />
                    <span>3D Isometric</span>
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {projectData.masterPlans.map((m) => (
                  <button
                    key={m.id}
                    id={`master-tab-${m.id}`}
                    type="button"
                    className={`chip ${masterId === m.id ? 'active' : ''}`}
                    onClick={() => switchMaster(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'compare' ? (
          <div className="modal-body thin-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="split-equal">
              {[bhk2, bhk3].map((p) => (
                <div
                  key={p.id}
                  style={{
                    borderRadius: 18,
                    padding: 16,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                    <div>
                      <div className="eyebrow" style={{ fontSize: 10 }}>{p.carpetAreaSqFt}</div>
                      <h3 className="font-display" style={{ fontSize: 26 }}>{p.label}</h3>
                    </div>
                    <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                      {p.id === '2bhk' ? 'Units 01 & 02' : 'Units 03 & 04'}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: '#f7f4ef',
                        aspectRatio: '4 / 3',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <img
                        src={p.image}
                        alt={`${p.label} 2D Plan`}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </div>
                    <div
                      style={{
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: '#161412',
                        aspectRatio: '4 / 3',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <img
                        src={p.isometricImage}
                        alt={`${p.label} 3D Isometric`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  </div>

                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{p.tagline}</p>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="cta-secondary"
                      style={{ flex: 1, padding: '9px 12px', fontSize: 12 }}
                      onClick={() => {
                        switchPlan(p.id);
                        setUnitStyle('plan2d');
                        setMode('unit');
                      }}
                    >
                      <span>2D Unit Plan</span>
                    </button>
                    <button
                      type="button"
                      className="cta-primary"
                      style={{ flex: 1, padding: '9px 12px', fontSize: 12 }}
                      onClick={() => {
                        switchPlan(p.id);
                        setUnitStyle('isometric');
                        setMode('unit');
                      }}
                    >
                      <span>3D Isometric</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Structured Comparison Table */}
            <div
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid var(--border-subtle)',
                background: 'rgba(255,255,255,0.02)',
              }}
            >
              {[
                ['Brochure Floor Plan Area', bhk2.carpetAreaSqFt, bhk3.carpetAreaSqFt],
                ['Typical Floor Placement', 'Units 01 & 02 (North Wing)', 'Units 03 & 04 (Corner Wings)'],
                ['Private Decks (W.S.)', bhk2.decksSummary, bhk3.decksSummary],
                ['Living & Dining', "10'0\" × 18'4\" + 4'6\" × 11'4\" Dining", "18'0\" × 14'6\" + 9'6\" × 11'6\" Dining"],
                ['Kitchen', "8'0\" × 12'0\"", "8'0\" × 11'0\""],
                ['Master Suite', "10'0\" × 13'10\" + 5'0\" × 7'6\" Bath", "11'0\" × 14'0\" + 5'6\" × 8'0\" WIW + 5'0\" × 8'0\" Bath"],
                ['Additional Spaces', bhk2.additionalSpaces, bhk3.additionalSpaces],
              ].map(([metric, val2, val3]) => (
                <div
                  key={metric}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1.1fr 1fr 1fr',
                    gap: 12,
                    padding: '11px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    fontSize: 12.5,
                  }}
                >
                  <div style={{ color: 'var(--accent-gold)', fontWeight: 500 }}>{metric}</div>
                  <div style={{ color: 'var(--text-primary)' }}>{val2}</div>
                  <div style={{ color: 'var(--text-primary)' }}>{val3}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="modal-body thin-scrollbar split-right-schedule">
            {/* High-Res Interactive Zoom/Pan Plan Canvas */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '100%',
                borderRadius: 18,
                overflow: 'hidden',
                background: isDarkCanvas ? '#181512' : '#f7f4ef',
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
                src={activeImage}
                alt={
                  mode === 'master'
                    ? `${masterPlan.label} architectural drawing`
                    : `${plan.label} ${unitStyle === 'isometric' ? '3D Isometric Cutaway' : 'Dimensioned Unit Plan'}`
                }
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

              {/* Top-Left Badge */}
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
                <div className="eyebrow" style={{ fontSize: 9.5 }}>
                  {mode === 'master'
                    ? masterPlan.label
                    : `${plan.label} · ${unitStyle === 'isometric' ? '3D Isometric' : 'Dimensioned Plan'}`}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                  {mode === 'master' ? masterPlan.subtitle : plan.carpetAreaSqFt}
                </div>
              </div>

              {/* Bottom-Left Orientation Hint (desktop/tablet) */}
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
                <span>Scroll or drag to inspect details</span>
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

            {/* Right Schedule / Legend Panel */}
            {mode === 'unit' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="eyebrow" style={{ fontSize: 10 }}>Unit Specifications</div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.55 }}>
                    {plan.tagline}
                  </p>
                  <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--accent-gold)' }}>
                    {plan.decksSummary} · {plan.additionalSpaces}
                  </div>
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
                  *W.S. denotes Balcony / Deck space per updated unit drawings. Confirm sanctioned RERA carpet area against agreement.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="eyebrow" style={{ fontSize: 10 }}>{masterPlan.subtitle}</div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.55 }}>
                    {masterPlan.description}
                  </p>
                </div>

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
                  {masterPlan.legend.map((entry) => (
                    <div
                      key={`${entry.code}-${entry.label}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 14px',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                      }}
                    >
                      <span
                        style={{
                          minWidth: 32,
                          height: 24,
                          borderRadius: 7,
                          background: 'rgba(213, 174, 130, 0.16)',
                          border: '1px solid var(--border-gold)',
                          color: 'var(--accent-gold)',
                          fontSize: 11,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {entry.code}
                      </span>
                      <span style={{ fontSize: 12.5, color: 'var(--text-primary)' }}>{entry.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

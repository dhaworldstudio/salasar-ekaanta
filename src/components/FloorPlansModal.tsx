import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Trees,
  Store,
  Sofa,
  Eye,
} from 'lucide-react';
import { projectData } from '../data/projectData';
import { BUILDING_ZONES, type BuildingZone } from '../data/buildingZones';
import { TowerMiniHighlightSvg } from './TowerElevationStage';

export type PlanModalMode = 'unit' | 'master' | 'compare' | 'renders';
export type UnitRenderStyle = 'plan2d' | 'isometric';
export type LinkedRenderDeck = 'podium' | 'terrace' | 'topfloor' | 'retail';

interface FloorPlansModalProps {
  initialZone?: BuildingZone | null;
  initialConfig?: '2bhk' | '3bhk';
  initialMode?: PlanModalMode;
  initialUnitStyle?: UnitRenderStyle;
  initialMasterId?: 'typical' | 'ground' | 'podium' | 'terrace';
  initialRenderDeck?: LinkedRenderDeck;
  onClose: () => void;
  onInspectRoomRender: (config: '2bhk' | '3bhk', roomCategory: string) => void;
  onOpenViews360?: () => void;
  onEnquireZone?: (zoneLabel: string) => void;
}

interface DeckMediaItem {
  title: string;
  subtitle: string;
  src: string;
}

export const FloorPlansModal: React.FC<FloorPlansModalProps> = ({
  initialZone = null,
  initialConfig = '2bhk',
  initialMode = 'unit',
  initialUnitStyle = 'plan2d',
  initialMasterId = 'typical',
  initialRenderDeck = 'podium',
  onClose,
  onInspectRoomRender,
  onOpenViews360,
  onEnquireZone,
}) => {
  const defaultZone =
    initialZone ??
    BUILDING_ZONES.find((z) => z.id === 'floor-17') ??
    BUILDING_ZONES[0];

  const [currentZone, setCurrentZone] = useState<BuildingZone>(defaultZone);
  const [mode, setMode] = useState<PlanModalMode>(initialMode);
  const [config, setConfig] = useState<'2bhk' | '3bhk'>(initialConfig);
  const [unitStyle, setUnitStyle] = useState<UnitRenderStyle>(initialUnitStyle);
  const [masterId, setMasterId] = useState<'typical' | 'ground' | 'podium' | 'terrace'>(initialMasterId);
  const [renderDeck, setRenderDeck] = useState<LinkedRenderDeck>(initialRenderDeck);
  const [renderIdx, setRenderIdx] = useState(0);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [selectedRoomIdx, setSelectedRoomIdx] = useState<number>(0);
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const plan = projectData.floorPlans.find((p) => p.id === config) ?? projectData.floorPlans[0];
  const masterPlan =
    projectData.masterPlans.find((m) => m.id === masterId) ?? projectData.masterPlans[0];

  const zones = ['All', ...Array.from(new Set(plan.rooms.map((r) => r.zone)))];
  const filteredRooms =
    zoneFilter === 'All' ? plan.rooms : plan.rooms.filter((r) => r.zone === zoneFilter);

  const linkedMediaMap: Record<LinkedRenderDeck, { label: string; items: DeckMediaItem[] }> = useMemo(() => {
    const podiumItems: DeckMediaItem[] = projectData.exteriorAndTerraceGallery
      .filter((g) => g.category !== 'Terrace' && g.category !== 'Retail')
      .map((g) => ({
        title: g.title,
        subtitle: `${g.sanctuary ?? g.category} · Podium Level`,
        src: g.src,
      }));
    const terraceItems: DeckMediaItem[] = projectData.exteriorAndTerraceGallery
      .filter((g) => g.category === 'Terrace')
      .map((g) => ({
        title: g.title,
        subtitle: `${g.sanctuary ?? 'Gagana Sanctuary'} · Sky Terrace`,
        src: g.src,
      }));
    const topFloorItems: DeckMediaItem[] = projectData.topFloorIndoorAmenities.map((t) => ({
      title: t.title,
      subtitle: `${t.sanctuary} · Top-Floor Indoor Club`,
      src: t.src,
    }));
    const retailItems: DeckMediaItem[] = [
      ...projectData.exteriorAndTerraceGallery
        .filter((g) => g.category === 'Retail')
        .map((g) => ({
          title: g.title,
          subtitle: 'High-Street Retail Promenade · Ground & Arcade',
          src: g.src,
        })),
      {
        title: 'Salasar Ekaanta Grand Arrival Boulevard',
        subtitle: 'Full Elevation · Opposite Traffic Garden, Kanakia',
        src: './assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE.jpg',
      },
    ];
    return {
      podium: { label: 'Podium Amenity Renders', items: podiumItems },
      terrace: { label: 'Terrace Amenity Renders', items: terraceItems },
      topfloor: { label: 'Top-Floor Indoor Club', items: topFloorItems },
      retail: { label: 'Retail & Ground Arrival', items: retailItems },
    };
  }, []);

  const currentMediaSet = linkedMediaMap[renderDeck];
  const activeMedia = currentMediaSet.items[renderIdx] ?? currentMediaSet.items[0];

  const resetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const syncModalToZone = (z: BuildingZone) => {
    setCurrentZone(z);
    resetView();
    setRenderIdx(0);
    if (z.kind === 'podium') {
      setMode('master');
      setMasterId('podium');
      setRenderDeck('podium');
    } else if (z.kind === 'terrace') {
      setMode('master');
      setMasterId('terrace');
      setRenderDeck('terrace');
    } else if (z.kind === 'topfloor') {
      setMode('renders');
      setRenderDeck('topfloor');
    } else if (z.kind === 'ground' || z.kind === 'retail') {
      setMode(z.kind === 'retail' ? 'renders' : 'master');
      setMasterId('ground');
      setRenderDeck('retail');
    } else {
      // Residential floor
      setMode('unit');
      setUnitStyle('plan2d');
      setMasterId('typical');
    }
  };

  const zoneIdx = BUILDING_ZONES.findIndex((z) => z.id === currentZone.id);
  const stepZone = (delta: number) => {
    if (zoneIdx < 0) return;
    const nextIdx = (zoneIdx + delta + BUILDING_ZONES.length) % BUILDING_ZONES.length;
    syncModalToZone(BUILDING_ZONES[nextIdx]);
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
      : mode === 'renders' && activeMedia
        ? activeMedia.src
        : unitStyle === 'isometric'
          ? plan.isometricImage
          : plan.image;

  const isDarkCanvas =
    (mode === 'unit' && unitStyle === 'isometric') || mode === 'renders';

  const stageTagLabel =
    mode === 'master'
      ? masterPlan.label.toUpperCase()
      : mode === 'renders'
        ? currentMediaSet.label.toUpperCase()
        : mode === 'compare'
          ? '2 BHK & 3 BHK COMPARISON'
          : unitStyle === 'isometric'
            ? `${config.toUpperCase()} 3D ISOMETRIC`
            : `${config.toUpperCase()} UNIT PLAN`;

  const bhk2 = projectData.floorPlans.find((p) => p.id === '2bhk')!;
  const bhk3 = projectData.floorPlans.find((p) => p.id === '3bhk')!;

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="floor-plans-modal"
        className="fullscreen-modal paper-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Unit Plans, 3D Isometric Views, Master Plans and Linked Amenities"
      >
        {/* Top Rustomjee-Matched Header: Huge FLOOR Label + Inline Pill Switcher + Stepper + Close */}
        <header className="paper-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2
                className="font-geometric"
                style={{
                  fontSize: 'clamp(20px, 2vw, 28px)',
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-primary)',
                }}
              >
                {currentZone.label}
              </h2>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <button
                  id="zone-step-next"
                  type="button"
                  title="Step Up One Level"
                  aria-label="Step Up One Level"
                  className="paper-pill"
                  style={{ padding: '4px 7px' }}
                  onClick={() => stepZone(-1)}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  id="zone-step-prev"
                  type="button"
                  title="Step Down One Level"
                  aria-label="Step Down One Level"
                  className="paper-pill"
                  style={{ padding: '4px 7px' }}
                  onClick={() => stepZone(1)}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Mode Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                id="plan-mode-unit"
                type="button"
                className={`paper-pill ${mode === 'unit' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => {
                  setMode('unit');
                  resetView();
                }}
              >
                <Layers size={12} />
                <span>Unit Plans &amp; Iso</span>
              </button>
              <button
                id="plan-mode-master"
                type="button"
                className={`paper-pill ${mode === 'master' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => {
                  setMode('master');
                  resetView();
                }}
              >
                <Building size={12} />
                <span>Master Plans</span>
              </button>
              <button
                id="plan-mode-renders"
                type="button"
                className={`paper-pill ${mode === 'renders' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => {
                  setMode('renders');
                  resetView();
                }}
              >
                <Sparkles size={12} />
                <span>Amenity Renders</span>
              </button>
              <button
                id="plan-mode-compare"
                type="button"
                className={`paper-pill ${mode === 'compare' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setMode('compare')}
              >
                <Columns2 size={12} />
                <span>Compare</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto', flexWrap: 'wrap' }}>
            {mode === 'unit' && (
              <>
                <div style={{ display: 'inline-flex', gap: 4 }}>
                  <button
                    id="plan-tab-2bhk"
                    type="button"
                    className={`paper-pill ${config === '2bhk' ? 'active' : ''}`}
                    onClick={() => switchPlan('2bhk')}
                  >
                    2 BHK · 500+
                  </button>
                  <button
                    id="plan-tab-3bhk"
                    type="button"
                    className={`paper-pill ${config === '3bhk' ? 'active' : ''}`}
                    onClick={() => switchPlan('3bhk')}
                  >
                    3 BHK · 825+
                  </button>
                </div>

                <div style={{ display: 'inline-flex', gap: 4 }}>
                  <button
                    id="unit-style-2d"
                    type="button"
                    className={`paper-pill ${unitStyle === 'plan2d' ? 'active' : ''}`}
                    onClick={() => {
                      setUnitStyle('plan2d');
                      resetView();
                    }}
                  >
                    2D Plan
                  </button>
                  <button
                    id="unit-style-iso"
                    type="button"
                    className={`paper-pill ${unitStyle === 'isometric' ? 'active' : ''}`}
                    onClick={() => {
                      setUnitStyle('isometric');
                      resetView();
                    }}
                  >
                    3D Isometric
                  </button>
                </div>
              </>
            )}

            {mode === 'master' && (
              <div style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
                {(
                  [
                    { id: 'typical', label: 'Typical Floor' },
                    { id: 'podium', label: 'Podium Plan' },
                    { id: 'ground', label: 'Ground & Retail' },
                    { id: 'terrace', label: 'Terrace Plan' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    id={`master-tab-${m.id}`}
                    type="button"
                    className={`paper-pill ${masterId === m.id ? 'active' : ''}`}
                    onClick={() => switchMaster(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}

            {mode === 'renders' && (
              <div style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
                {(
                  [
                    { id: 'podium', label: 'Podium Renders' },
                    { id: 'terrace', label: 'Terrace Amenities' },
                    { id: 'topfloor', label: 'Top-Floor Indoor Club' },
                    { id: 'retail', label: 'Retail & Ground' },
                  ] as const
                ).map((dk) => (
                  <button
                    key={dk.id}
                    id={`render-deck-${dk.id}`}
                    type="button"
                    className={`paper-pill ${renderDeck === dk.id ? 'active' : ''}`}
                    onClick={() => {
                      setRenderDeck(dk.id);
                      setRenderIdx(0);
                      resetView();
                    }}
                  >
                    {dk.label}
                  </button>
                ))}
              </div>
            )}

            <button
              id="close-floorplans-btn"
              type="button"
              className="paper-close-btn"
              onClick={onClose}
              aria-label="Close floor plans and amenities"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Main Body: Rustomjee 2-Column Asymmetric Split (Large Framed Sheet Left + Stacked Tower Highlight & Linked Panel Right) */}
        <div className="paper-body thin-scrollbar">
          <div className="rustomjee-floor-grid">
            {/* LEFT PRIMARY GOLD-BORDERED CANVAS */}
            <div
              className="paper-frame"
              style={{
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                minHeight: 440,
                background: mode === 'compare' ? '#f9f7f2' : '#fffef9',
              }}
            >
              {/* Top-Left Gold Pill Tag */}
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 14,
                  zIndex: 6,
                  padding: '5px 11px',
                  borderRadius: 4,
                  background: '#b78d3c',
                  color: '#ffffff',
                  fontFamily: 'var(--font-geometric)',
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                }}
              >
                {stageTagLabel}
              </div>

              {/* Compare View */}
              {mode === 'compare' ? (
                <div
                  className="thin-scrollbar"
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '48px 20px 20px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: 16,
                  }}
                >
                  {[bhk2, bhk3].map((item) => (
                    <div
                      key={item.id}
                      style={{
                        borderRadius: 8,
                        border: '1px solid var(--border-paper-gold)',
                        background: '#ffffff',
                        padding: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <div>
                          <div className="eyebrow-paper" style={{ fontSize: 9.5 }}>{item.tagline}</div>
                          <h3 className="font-display" style={{ fontSize: 25, fontWeight: 600, color: 'var(--ink-primary)' }}>
                            {item.label}
                          </h3>
                        </div>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: 'rgba(184, 145, 70, 0.14)',
                            color: '#8c6522',
                            fontSize: 11.5,
                            fontWeight: 600,
                          }}
                        >
                          {item.carpetAreaSqFt}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div style={{ borderRadius: 6, overflow: 'hidden', border: '1px solid var(--border-paper-subtle)', background: '#f7f4ed', aspectRatio: '4 / 3' }}>
                          <img src={item.image} alt={`${item.label} 2D Plan`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ borderRadius: 6, overflow: 'hidden', border: '1px solid var(--border-paper-subtle)', background: '#111216', aspectRatio: '4 / 3' }}>
                          <img src={item.isometricImage} alt={`${item.label} 3D Isometric`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      </div>

                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        <div><strong>Decks:</strong> {item.decksSummary}</div>
                        <div style={{ marginTop: 2 }}><strong>Core Rooms:</strong> {item.additionalSpaces}</div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 'auto' }}>
                        <button
                          type="button"
                          className="paper-pill"
                          onClick={() => {
                            setConfig(item.id);
                            setUnitStyle('plan2d');
                            setMode('unit');
                            resetView();
                          }}
                        >
                          Inspect 2D Plan
                        </button>
                        <button
                          type="button"
                          className="paper-pill active"
                          onClick={() => {
                            setConfig(item.id);
                            setUnitStyle('isometric');
                            setMode('unit');
                            resetView();
                          }}
                        >
                          Inspect 3D Isometric
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : mode === 'renders' ? (
                /* Linked Renders Stage inside Left Gold Frame */
                <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', background: '#07080c' }}>
                  <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
                    <img
                      src={activeImage}
                      alt={activeMedia?.title ?? 'Render preview'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    {currentMediaSet.items.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous linked render"
                          onClick={() => setRenderIdx((i) => (i - 1 + currentMediaSet.items.length) % currentMediaSet.items.length)}
                          className="close-btn"
                          style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next linked render"
                          onClick={() => setRenderIdx((i) => (i + 1) % currentMediaSet.items.length)}
                          className="close-btn"
                          style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)' }}
                        >
                          <ChevronRight size={20} />
                        </button>
                      </>
                    )}
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        padding: '36px 20px 14px',
                        background: 'linear-gradient(to top, rgba(4,5,8,0.88), transparent)',
                        color: '#fff',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                      }}
                    >
                      <div>
                        <div className="eyebrow" style={{ fontSize: 10 }}>{activeMedia?.subtitle}</div>
                        <h3 className="font-display" style={{ fontSize: 26, fontWeight: 500 }}>
                          {activeMedia?.title}
                        </h3>
                      </div>
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
                        {renderIdx + 1} / {currentMediaSet.items.length}
                      </span>
                    </div>
                  </div>

                  {/* Filmstrip inside Renders View */}
                  <div
                    className="no-scrollbar"
                    style={{
                      display: 'flex',
                      gap: 8,
                      padding: '10px 14px',
                      background: '#111319',
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                      overflowX: 'auto',
                      flexShrink: 0,
                    }}
                  >
                    {currentMediaSet.items.map((item, idx) => (
                      <button
                        key={`${item.src}-${idx}`}
                        type="button"
                        onClick={() => setRenderIdx(idx)}
                        style={{
                          width: 112,
                          height: 64,
                          borderRadius: 6,
                          overflow: 'hidden',
                          flexShrink: 0,
                          border: `2px solid ${idx === renderIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.16)'}`,
                          opacity: idx === renderIdx ? 1 : 0.6,
                        }}
                      >
                        <img src={item.src} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Unit 2D / 3D Isometric / Master Plans Sheet (Matching frame_045.jpg Editorial Plate!) */
                <div
                  style={{
                    flex: 1,
                    display: 'grid',
                    gridTemplateColumns: 'minmax(230px, 310px) minmax(0, 1fr)',
                    minHeight: 0,
                  }}
                >
                  {/* Editorial Spec Column on Paper (frame_045 left column style!) */}
                  <div
                    className="thin-scrollbar"
                    style={{
                      padding: '50px 18px 18px',
                      borderRight: '1px solid var(--border-paper-subtle)',
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      background: '#fffdf8',
                    }}
                  >
                    <div>
                      <div className="font-geometric" style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: '0.14em', color: 'var(--ink-primary)' }}>
                        SALASAR EKAANTA
                      </div>
                      <div className="font-geometric" style={{ fontSize: 17, fontWeight: 400, letterSpacing: '0.06em', color: 'var(--ink-secondary)', marginTop: 2 }}>
                        {mode === 'master' ? masterPlan.label.toUpperCase() : `${plan.label.toUpperCase()}`}
                      </div>
                      <p style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 5, lineHeight: 1.5 }}>
                        {mode === 'master' ? masterPlan.description : plan.tagline}
                      </p>
                    </div>

                    {mode === 'unit' ? (
                      <>
                        {/* Compact Area Table */}
                        <div style={{ border: '1px solid var(--border-paper-subtle)', borderRadius: 6, overflow: 'hidden', fontSize: 11.5 }}>
                          <div style={{ background: '#ede8dd', padding: '6px 10px', fontWeight: 600, color: 'var(--ink-primary)', display: 'flex', justifyContent: 'space-between' }}>
                            <span>CARPET AREA</span>
                            <span>{plan.carpetAreaSqFt}</span>
                          </div>
                          <div style={{ padding: '6px 10px', color: 'var(--ink-secondary)', borderTop: '1px solid var(--border-paper-subtle)' }}>
                            {plan.decksSummary}
                          </div>
                        </div>

                        {/* Room Zone Filter */}
                        <div className="no-scrollbar" style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
                          {zones.map((z) => (
                            <button
                              key={z}
                              type="button"
                              className={`paper-pill ${zoneFilter === z ? 'active' : ''}`}
                              style={{ padding: '4px 9px', fontSize: 10 }}
                              onClick={() => setZoneFilter(z)}
                            >
                              {z}
                            </button>
                          ))}
                        </div>

                        {/* Room Schedule */}
                        <div className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', border: '1px solid var(--border-paper-subtle)', borderRadius: 6 }}>
                          {filteredRooms.map((room, idx) => {
                            const isSelected = selectedRoomIdx === idx;
                            return (
                              <div
                                key={`${room.name}-${idx}`}
                                onClick={() => setSelectedRoomIdx(idx)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                  padding: '7px 10px',
                                  cursor: 'pointer',
                                  fontSize: 11.5,
                                  borderBottom: '1px solid var(--border-paper-subtle)',
                                  background: isSelected ? 'rgba(184, 145, 70, 0.14)' : 'transparent',
                                }}
                              >
                                <span style={{ color: 'var(--ink-primary)', fontWeight: isSelected ? 600 : 400 }}>
                                  {room.name}
                                </span>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontWeight: 600, color: '#7a591e', fontVariantNumeric: 'tabular-nums' }}>
                                    {room.dimensions}
                                  </span>
                                  {room.renderCategory && (
                                    <button
                                      type="button"
                                      title={`View ${room.name} render`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onInspectRoomRender(config, room.renderCategory!);
                                      }}
                                      style={{
                                        padding: 3,
                                        borderRadius: 4,
                                        background: 'rgba(184, 145, 70, 0.2)',
                                        color: '#7a591e',
                                        display: 'inline-flex',
                                      }}
                                    >
                                      <ArrowUpRight size={11} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      /* Master Plan Zone Legend */
                      <div className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', border: '1px solid var(--border-paper-subtle)', borderRadius: 6 }}>
                        {masterPlan.legend.map((item) => (
                          <div
                            key={item.code}
                            style={{
                              display: 'flex',
                              gap: 8,
                              padding: '7px 10px',
                              fontSize: 11.5,
                              borderBottom: '1px solid var(--border-paper-subtle)',
                              color: 'var(--ink-primary)',
                            }}
                          >
                            <span style={{ fontWeight: 700, color: '#8c6522', minWidth: 24 }}>{item.code}</span>
                            <span>{item.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Interactive Pan & Zoom Plan Canvas */}
                  <div
                    onWheel={handleWheel}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    style={{
                      position: 'relative',
                      background: isDarkCanvas ? '#111216' : '#ffffff',
                      overflow: 'hidden',
                      cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 380,
                    }}
                    onClick={() => {
                      if (zoom === 1) setZoom(1.55);
                    }}
                  >
                    <img
                      src={activeImage}
                      alt={stageTagLabel}
                      draggable={false}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
                        transition: dragging ? 'none' : 'transform 0.2s cubic-bezier(0.22,1,0.36,1)',
                        pointerEvents: 'none',
                        padding: 16,
                      }}
                    />

                    {/* Top-Right Rustomjee Zoom Circle Stack */}
                    <div
                      style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 5 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label="Zoom in"
                        className="paper-pill"
                        style={{ width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() => setZoom((z) => Math.min(Number((z + 0.35).toFixed(2)), 3.6))}
                      >
                        <ZoomIn size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Zoom out"
                        className="paper-pill"
                        style={{ width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() =>
                          setZoom((z) => {
                            const next = Math.max(Number((z - 0.35).toFixed(2)), 1);
                            if (next === 1) setOffset({ x: 0, y: 0 });
                            return next;
                          })
                        }
                      >
                        <ZoomOut size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Reset zoom"
                        className="paper-pill"
                        style={{ width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={resetView}
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>

                    {/* Bottom-Left Zoom Percentage + Bottom-Right Compass */}
                    <span
                      style={{
                        position: 'absolute',
                        left: 14,
                        bottom: 10,
                        fontSize: 11,
                        fontWeight: 500,
                        color: isDarkCanvas ? 'rgba(255,255,255,0.6)' : 'var(--ink-muted)',
                      }}
                    >
                      {Math.round(zoom * 100)}%
                    </span>
                    <div
                      style={{
                        position: 'absolute',
                        right: 14,
                        bottom: 10,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 10.5,
                        color: isDarkCanvas ? 'rgba(255,255,255,0.68)' : 'var(--ink-secondary)',
                      }}
                    >
                      <Compass size={13} style={{ color: '#b89146' }} />
                      <span>Vastu Grid · North</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Two Stacked Cards (Top-Right Mini Tower Highlighter + Bottom-Right Linked Views) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
              {/* TOP-RIGHT: Live Interactive Mini-Tower with Selected Floor/Zone in Gold */}
              <div
                className="paper-frame"
                style={{
                  height: '48%',
                  minHeight: 220,
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <TowerMiniHighlightSvg
                  activeZoneId={currentZone.id}
                  onSelectZone={(z) => syncModalToZone(z)}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 10,
                    bottom: 10,
                    padding: '5px 10px',
                    borderRadius: 6,
                    background: 'rgba(18, 20, 26, 0.84)',
                    color: '#ffffff',
                    fontSize: 10.5,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  Active: <strong style={{ color: '#f2ca68' }}>{currentZone.label}</strong> · Click tower to switch
                </div>
              </div>

              {/* BOTTOM-RIGHT: Linked Plans, Isometrics, Podium, Terrace, Indoor Club & Views */}
              <div
                className="paper-frame thin-scrollbar"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div>
                  <div className="eyebrow-paper" style={{ fontSize: 9.5 }}>{currentZone.eyebrow}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2, lineHeight: 1.45 }}>
                    {currentZone.subtitle}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      setMode('unit');
                      setUnitStyle('plan2d');
                      resetView();
                    }}
                  >
                    <Layers size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>2D Unit Plans</span>
                  </button>

                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      setMode('unit');
                      setUnitStyle('isometric');
                      resetView();
                    }}
                  >
                    <Box size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>3D Isometric</span>
                  </button>

                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      setMode('renders');
                      setRenderDeck('podium');
                      setRenderIdx(0);
                    }}
                  >
                    <Trees size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>Podium Renders</span>
                  </button>

                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      setMode('renders');
                      setRenderDeck('terrace');
                      setRenderIdx(0);
                    }}
                  >
                    <Sparkles size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>Terrace Amenities</span>
                  </button>

                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      setMode('renders');
                      setRenderDeck('topfloor');
                      setRenderIdx(0);
                    }}
                  >
                    <Building size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>Top-Floor Club</span>
                  </button>

                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      setMode('renders');
                      setRenderDeck('retail');
                      setRenderIdx(0);
                    }}
                  >
                    <Store size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>Retail &amp; Ground</span>
                  </button>

                  <button
                    type="button"
                    className="paper-pill"
                    style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => onInspectRoomRender(config, 'All')}
                  >
                    <Sofa size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                    <span>Interiors</span>
                  </button>

                  {onOpenViews360 && (
                    <button
                      type="button"
                      className="paper-pill"
                      style={{ padding: '9px 10px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                      onClick={onOpenViews360}
                    >
                      <Eye size={13} style={{ color: '#9c752b', flexShrink: 0 }} />
                      <span>360° Views</span>
                    </button>
                  )}
                </div>

                {onEnquireZone && (
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{
                      marginTop: 'auto',
                      padding: '11px 16px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                    onClick={() => onEnquireZone(currentZone.label)}
                  >
                    <span>Enquire About {currentZone.label}</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

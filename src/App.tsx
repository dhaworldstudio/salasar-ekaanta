import React, { useCallback, useState } from 'react';
import {
  Sun,
  Sunset,
  Maximize2,
  Minimize2,
  Layers,
  ChevronUp,
} from 'lucide-react';
import { projectData } from './data/projectData';
import { BUILDING_ZONES, type BuildingZone } from './data/buildingZones';
import { ambientAudio } from './utils/ambientAudio';
import { EntryGate } from './components/EntryGate';
import { CinematicIntro } from './components/CinematicIntro';
import {
  TowerElevationStage,
  type LightingMode,
  type ZoneFilterMode,
} from './components/TowerElevationStage';
import { BottomDock, type DockTab } from './components/BottomDock';
import { OverviewDrawer } from './components/OverviewDrawer';
import { ExteriorGalleryModal } from './components/ExteriorGalleryModal';
import { TopFloorModal } from './components/TopFloorModal';
import { InteriorsModal } from './components/InteriorsModal';
import {
  FloorPlansModal,
  type LinkedRenderDeck,
  type PlanModalMode,
  type UnitRenderStyle,
} from './components/FloorPlansModal';
import { ViewsConnectivityModal, type ViewsModalTab } from './components/ViewsConnectivityModal';
import { BrochureEnquiryModal } from './components/BrochureEnquiryModal';
import { CustomCursor } from './components/CustomCursor';

type StagePhase = 'gate' | 'intro' | 'main';

export function App() {
  const [phase, setPhase] = useState<StagePhase>('gate');
  const [gateMounted, setGateMounted] = useState(true);
  const [lighting, setLighting] = useState<LightingMode>('daylight');
  const [zoneFilter, setZoneFilter] = useState<ZoneFilterMode>('none');
  const [tierMenuOpen, setTierMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DockTab>('home');
  const [selectedZone, setSelectedZone] = useState<BuildingZone | null>(null);
  const [audioOn, setAudioOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Cross-modal deep link state
  const [interiorInit, setInteriorInit] = useState<{ config: '2bhk' | '3bhk'; room: string }>({
    config: '2bhk',
    room: 'All',
  });
  const [floorPlanInit, setFloorPlanInit] = useState<{
    key: number;
    zone: BuildingZone | null;
    config: '2bhk' | '3bhk';
    mode: PlanModalMode;
    unitStyle: UnitRenderStyle;
    masterId: 'typical' | 'ground' | 'podium' | 'terrace';
    renderDeck: LinkedRenderDeck;
  }>({
    key: 0,
    zone: null,
    config: '2bhk',
    mode: 'unit',
    unitStyle: 'plan2d',
    masterId: 'typical',
    renderDeck: 'podium',
  });
  const [viewsTabInit, setViewsTabInit] = useState<{ key: number; tab: ViewsModalTab }>({
    key: 0,
    tab: 'drone360',
  });
  const [enquiryFloorNote, setEnquiryFloorNote] = useState('');

  React.useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTab('home');
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleResetHome = useCallback(() => {
    setActiveTab('home');
    setSelectedZone(null);
    setZoneFilter('none');
  }, []);

  const handleSelectZone = useCallback((zone: BuildingZone) => {
    setSelectedZone(zone);
    if (zone.kind === 'podium') {
      setFloorPlanInit((prev) => ({
        key: prev.key + 1,
        zone,
        config: '2bhk',
        mode: 'master',
        unitStyle: 'plan2d',
        masterId: 'podium',
        renderDeck: 'podium',
      }));
    } else if (zone.kind === 'terrace') {
      setFloorPlanInit((prev) => ({
        key: prev.key + 1,
        zone,
        config: '3bhk',
        mode: 'master',
        unitStyle: 'plan2d',
        masterId: 'terrace',
        renderDeck: 'terrace',
      }));
    } else if (zone.kind === 'topfloor') {
      setFloorPlanInit((prev) => ({
        key: prev.key + 1,
        zone,
        config: '3bhk',
        mode: 'renders',
        unitStyle: 'plan2d',
        masterId: 'terrace',
        renderDeck: 'topfloor',
      }));
    } else if (zone.kind === 'retail') {
      setFloorPlanInit((prev) => ({
        key: prev.key + 1,
        zone,
        config: '2bhk',
        mode: 'renders',
        unitStyle: 'plan2d',
        masterId: 'ground',
        renderDeck: 'retail',
      }));
    } else if (zone.kind === 'ground') {
      setFloorPlanInit((prev) => ({
        key: prev.key + 1,
        zone,
        config: '2bhk',
        mode: 'master',
        unitStyle: 'plan2d',
        masterId: 'ground',
        renderDeck: 'retail',
      }));
    } else {
      setFloorPlanInit((prev) => ({
        key: prev.key + 1,
        zone,
        config: prev.config,
        mode: 'unit',
        unitStyle: 'plan2d',
        masterId: 'typical',
        renderDeck: 'podium',
      }));
    }
    setActiveTab('floorplans');
  }, []);

  const handleDockSelect = (tab: DockTab) => {
    if (tab === 'home') {
      handleResetHome();
      return;
    }
    if (tab === 'views360') {
      setViewsTabInit((v) => ({ key: v.key + 1, tab: 'drone360' }));
    }
    if (tab === 'location') {
      setViewsTabInit((v) => ({ key: v.key + 1, tab: 'connectivity' }));
    }
    if (tab === 'interiors') {
      setInteriorInit({ config: '2bhk', room: 'All' });
    }
    if (tab === 'floorplans' && !floorPlanInit.zone) {
      const def = BUILDING_ZONES.find((z) => z.id === 'floor-17') ?? BUILDING_ZONES[0];
      setFloorPlanInit((prev) => ({
        ...prev,
        key: prev.key + 1,
        zone: def,
      }));
    }
    setActiveTab(tab);
  };

  const handleToggleAudio = () => {
    const playing = ambientAudio.toggle();
    setAudioOn(playing);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if environment denies fullscreen
    }
  };

  const closeOverlay = () => setActiveTab('home');

  const isViewsOpen = activeTab === 'views360' || activeTab === 'location';
  const showMainStage = phase === 'main' || (phase === 'intro' && !gateMounted);

  return (
    <>
      <main className="stage-shell">
      {/* Phase 1: Fullscreen Entry Gate (stays mounted over Intro during curtain + slide-out) */}
      {gateMounted && (
        <EntryGate
          onUnlockAudio={() => {
            const playing = ambientAudio.start();
            setAudioOn(playing);
          }}
          onStartTransition={() => setPhase((prev) => (prev === 'gate' ? 'intro' : prev))}
          onEnter={() => setGateMounted(false)}
        />
      )}

      {/* Phase 2: Dual-Video Welcome & Approach Sequence */}
      {phase === 'intro' && (
        <CinematicIntro
          interactive={!gateMounted}
          onComplete={() => setPhase('main')}
        />
      )}

      {/* Phase 3: Main Interactive Elevation + HUD (only mounted once EntryGate finishes leaving) */}
      {showMainStage && (
        <>
          <TowerElevationStage
            lighting={lighting}
            activeZone={selectedZone}
            zoneFilter={zoneFilter}
            onSelectZone={handleSelectZone}
          />

      {/* Top-Left HUD: Atmospheric Mood Toggle */}
      <div className="hud-top-left">
        <div className="lighting-toggle glass-pill" role="group" aria-label="Lighting mood">
          <button
            id="lighting-daylight"
            type="button"
            className={`lighting-toggle__opt ${lighting === 'daylight' ? 'active' : ''}`}
            onClick={() => setLighting('daylight')}
          >
            <Sun size={12} />
            <span>Morning</span>
          </button>
          <button
            id="lighting-golden"
            type="button"
            className={`lighting-toggle__opt ${lighting === 'golden' ? 'active' : ''}`}
            onClick={() => setLighting('golden')}
          >
            <Sunset size={12} />
            <span>Sunset</span>
          </button>
        </div>
      </div>

      {/* Top-Center HUD: Rustomjee-style Masthead Centered Above Spire */}
      <div className="hud-top-center">
        <button
          id="hud-brand-reset"
          type="button"
          className={`hud-masthead-btn ${lighting === 'golden' ? 'is-sunset' : ''}`}
          onClick={handleResetHome}
          title="Salasar Ekaanta — Return to Home View"
        >
          <span className="hud-masthead__dev">Salasar Group &amp; Maxus Realty</span>
          <span className="hud-masthead__title">SALASAR EKAANTA</span>
          <span className="hud-masthead__sub">Kanakia, Mira Road (East)</span>
        </button>
      </div>

      {/* Top-Right HUD: Compact MahaRERA Strip + Fullscreen Toggle */}
      <div className="hud-top-right">
        <a
          href={projectData.project.reraPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`rera-compact ${lighting === 'golden' ? 'is-sunset' : ''}`}
          title={projectData.project.reraDisclaimer}
        >
          <div className="rera-compact__text">
            <span className="rera-compact__launch">{projectData.project.launchTimeline}</span>
            <span className="rera-compact__num">{projectData.project.reraNumber}</span>
          </div>
          <div className="rera-compact__qr" aria-label="MahaRERA QR Placeholder">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="#141414" aria-hidden="true">
              <path d="M3 3h7v7H3V3zm2 2v3h3V5H5zm9-2h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5zm10-2h2v2h-2v-2zm3 0h3v2h-3v-2zm-3 3h2v4h-2v-4zm3 2h3v2h-3v-2zm-1-2h2v2h-2v-2z" />
            </svg>
          </div>
        </a>

        <button
          id="toggle-fullscreen-btn"
          type="button"
          className="hud-icon-btn glass-pill"
          onClick={() => void handleToggleFullscreen()}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>

      {/* Bottom-Left Compact Tier Highlighter Trigger + Upward Popover */}
      <div
        className="hud-bottom-left"
        onMouseEnter={() => setTierMenuOpen(true)}
        onMouseLeave={() => setTierMenuOpen(false)}
      >
        {tierMenuOpen && (
          <div className="zone-filter-dock" role="group" aria-label="Highlight tower tiers">
            {(
              [
                { id: 'none', label: 'Explore' },
                { id: 'residential', label: 'Floors' },
                { id: 'podium', label: 'Podium' },
                { id: 'retail', label: 'Retails' },
                { id: 'ground', label: 'Ground' },
                { id: 'topfloor', label: 'Sky Club' },
                { id: 'terrace', label: 'Terrace' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                id={`zone-filter-${item.id}`}
                type="button"
                className={`zone-filter-btn ${zoneFilter === item.id ? 'active' : ''}`}
                onClick={() => setZoneFilter((prev) => (prev === item.id ? 'none' : item.id))}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <button
          id="zone-filter-trigger"
          type="button"
          className={`zone-filter-trigger ${zoneFilter !== 'none' ? 'has-filter' : ''}`}
          aria-expanded={tierMenuOpen}
          onClick={() => setTierMenuOpen((o) => !o)}
        >
          <Layers size={13} />
          <span>
            {zoneFilter === 'none'
              ? 'Highlight Tiers'
              : `Tier: ${zoneFilter === 'topfloor' ? 'Sky Club' : zoneFilter}`}
          </span>
          <ChevronUp
            size={12}
            style={{
              transform: tierMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.18s ease',
            }}
          />
        </button>
      </div>

      {/* Bottom-Right HUD: Dhaworld Credit + Equalizer Audio Button */}
      <div className="hud-bottom-right">
        <div className="credit-minimal">
          <span>Visualized by</span>
          <strong>Dhaworld Studio</strong>
        </div>

        <button
          id="toggle-audio-btn"
          type="button"
          className="audio-wave-btn"
          onClick={handleToggleAudio}
          aria-label={audioOn ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
          title={audioOn ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
          style={{
            borderColor: audioOn ? 'var(--border-gold)' : undefined,
            color: audioOn ? 'var(--accent-gold)' : undefined,
          }}
        >
          <span className={`eq-bars ${audioOn ? 'playing' : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      {/* Bottom-Center Floating Glassmorphic Navigation Dock */}
      <BottomDock activeTab={activeTab} onSelect={handleDockSelect} />

      {/* Full-Screen Feature Popups (100vw x 100vh) */}
      {activeTab === 'overview' && (
        <OverviewDrawer onClose={closeOverlay} onNavigate={handleDockSelect} />
      )}
      {activeTab === 'exterior' && <ExteriorGalleryModal onClose={closeOverlay} />}
      {activeTab === 'topfloor' && <TopFloorModal onClose={closeOverlay} />}
      {activeTab === 'interiors' && (
        <InteriorsModal
          initialConfig={interiorInit.config}
          initialRoomFilter={interiorInit.room}
          onClose={closeOverlay}
          onOpenFloorPlan={(cfg) => {
            setFloorPlanInit((prev) => ({
              ...prev,
              key: prev.key + 1,
              config: cfg,
              mode: 'unit',
              unitStyle: 'plan2d',
            }));
            setActiveTab('floorplans');
          }}
        />
      )}
      {activeTab === 'floorplans' && (
        <FloorPlansModal
          key={floorPlanInit.key}
          initialZone={floorPlanInit.zone}
          initialConfig={floorPlanInit.config}
          initialMode={floorPlanInit.mode}
          initialUnitStyle={floorPlanInit.unitStyle}
          initialMasterId={floorPlanInit.masterId}
          initialRenderDeck={floorPlanInit.renderDeck}
          onClose={closeOverlay}
          onInspectRoomRender={(cfg, roomCat) => {
            setInteriorInit({ config: cfg, room: roomCat });
            setActiveTab('interiors');
          }}
          onOpenViews360={() => {
            setViewsTabInit((v) => ({ key: v.key + 1, tab: 'drone360' }));
            setActiveTab('views360');
          }}
          onEnquireZone={(zoneLabel) => {
            setEnquiryFloorNote(`Interested in ${zoneLabel} (Salasar Ekaanta)`);
            setActiveTab('brochure');
          }}
        />
      )}
      {isViewsOpen && (
        <ViewsConnectivityModal
          key={viewsTabInit.key}
          initialTab={viewsTabInit.tab}
          initialSkyMode={lighting === 'golden' ? 'sunset' : 'morning'}
          onClose={closeOverlay}
        />
      )}
      {activeTab === 'brochure' && (
        <BrochureEnquiryModal
          initialFloorNote={enquiryFloorNote}
          onClose={closeOverlay}
        />
      )}
        </>
      )}
      </main>
      <CustomCursor />
    </>
  );
}

export default App;

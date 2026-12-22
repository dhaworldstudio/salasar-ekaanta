import React, { useCallback, useState } from 'react';
import {
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  X,
  ArrowUpRight,
  Layers,
  Sparkles,
  Box,
} from 'lucide-react';
import { projectData, type FloorMetadata } from './data/projectData';
import { ambientAudio } from './utils/ambientAudio';
import { EntryGate } from './components/EntryGate';
import { CinematicIntro } from './components/CinematicIntro';
import { Tower3DStage, type CameraPreset, type LightingMode } from './components/Tower3DStage';
import { BottomDock, type DockTab } from './components/BottomDock';
import { OverviewDrawer } from './components/OverviewDrawer';
import { ExteriorGalleryModal } from './components/ExteriorGalleryModal';
import { TopFloorModal } from './components/TopFloorModal';
import { InteriorsModal } from './components/InteriorsModal';
import {
  FloorPlansModal,
  type PlanModalMode,
  type UnitRenderStyle,
} from './components/FloorPlansModal';
import { ViewsConnectivityModal } from './components/ViewsConnectivityModal';
import { BrochureEnquiryModal } from './components/BrochureEnquiryModal';

type StagePhase = 'gate' | 'intro' | 'main';

export function App() {
  const [phase, setPhase] = useState<StagePhase>('gate');
  const [lighting, setLighting] = useState<LightingMode>('daylight');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [resetSignal, setResetSignal] = useState(0);
  const [activeTab, setActiveTab] = useState<DockTab>('home');
  const [selectedFloor, setSelectedFloor] = useState<FloorMetadata | null>(null);
  const [audioOn, setAudioOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Cross-modal deep link state
  const [interiorInit, setInteriorInit] = useState<{ config: '2bhk' | '3bhk'; room: string }>({
    config: '2bhk',
    room: 'All',
  });
  const [floorPlanInit, setFloorPlanInit] = useState<{
    config: '2bhk' | '3bhk';
    mode: PlanModalMode;
    unitStyle: UnitRenderStyle;
  }>({
    config: '2bhk',
    mode: 'unit',
    unitStyle: 'plan2d',
  });
  const [enquiryFloorNote, setEnquiryFloorNote] = useState('');

  React.useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTab('home');
        setSelectedFloor(null);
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
    setSelectedFloor(null);
    setCameraPreset('hero');
    setResetSignal((n) => n + 1);
  }, []);

  const handleDockSelect = (tab: DockTab) => {
    if (tab === 'home') {
      handleResetHome();
      return;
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

  return (
    <main className="stage-shell">
      {/* Phase 1: Fullscreen Entry Gate */}
      {phase === 'gate' && <EntryGate onEnter={() => setPhase('intro')} />}

      {/* Phase 2: 3-Scene Cinematic Intro */}
      {phase === 'intro' && <CinematicIntro onComplete={() => setPhase('main')} />}

      {/* Phase 3: Interactive 3D Stage (Pauses WebGL loop behind overlays) */}
      <Tower3DStage
        lighting={lighting}
        cameraPreset={cameraPreset}
        resetSignal={resetSignal}
        selectedFloor={selectedFloor}
        paused={phase !== 'main' || activeTab !== 'home'}
        onSelectFloor={setSelectedFloor}
      />

      {/* Top-Left HUD: Logo + Lighting Toggle + Camera Presets */}
      <div className="hud-top-left">
        <button
          id="hud-brand-reset"
          type="button"
          className="hud-brand-btn glass-pill"
          onClick={handleResetHome}
          title="Reset 3D View"
        >
          <img src={projectData.branding.projectLogoPng} alt="Salasar Ekaanta" />
          <div className="hud-brand-text">
            <span className="hud-brand-title">SALASAR EKAANTA</span>
            <span className="hud-brand-sub">Kanakia · Mira Road (E)</span>
          </div>
        </button>

        <div className="lighting-toggle glass-pill" role="group" aria-label="Lighting mood">
          <button
            id="lighting-daylight"
            type="button"
            className={`lighting-toggle__opt ${lighting === 'daylight' ? 'active' : ''}`}
            onClick={() => setLighting('daylight')}
          >
            <Sun size={13} />
            <span>Daylight</span>
          </button>
          <button
            id="lighting-golden"
            type="button"
            className={`lighting-toggle__opt ${lighting === 'golden' ? 'active' : ''}`}
            onClick={() => setLighting('golden')}
          >
            <Sunset size={13} />
            <span>Golden Hour</span>
          </button>
        </div>

        <div className="camera-presets glass-pill" role="group" aria-label="Camera angles">
          {(
            [
              { id: 'hero', label: 'Tower' },
              { id: 'podium', label: 'Podium' },
              { id: 'crown', label: 'Sky Club' },
              { id: 'aerial', label: 'Aerial' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              className={`camera-presets__btn ${cameraPreset === p.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedFloor(null);
                setCameraPreset(p.id);
                setResetSignal((n) => n + 1);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top-Right HUD: MahaRERA Badge + QR + Fullscreen Toggle */}
      <div className="hud-top-right">
        <a
          href={projectData.project.reraPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rera-badge glass-pill"
          title={projectData.project.reraDisclaimer}
        >
          <div className="rera-badge__info">
            <span className="rera-badge__label">{projectData.project.launchTimeline}</span>
            <span className="rera-badge__number">{projectData.project.reraNumber}</span>
          </div>
          <div className="rera-badge__qr" aria-label="MahaRERA QR Placeholder">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="#141414" aria-hidden="true">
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
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>

      {/* Bottom-Left Subtle Stage Guide */}
      <div className="hud-bottom-left">
        <div className="stage-caption glass-pill">
          <div className="eyebrow" style={{ fontSize: 9.5 }}>
            Interactive 35-Storey Elevation
          </div>
          <div className="stage-caption__title">Ekānte sukham āsyate</div>
          <p className="stage-caption__desc">
            Drag to orbit · Scroll to zoom · Click any floor to explore unit plans, 3D isometric cutaways &amp; master plates.
          </p>
        </div>
      </div>

      {/* Selected Floor Inspector Card */}
      {selectedFloor && activeTab === 'home' && (
        <aside id="floor-inspector-card" className="floor-inspector glass-panel" aria-label="Selected Floor Details">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <span className="eyebrow" style={{ fontSize: 10 }}>{selectedFloor.zone}</span>
              <h3 className="font-display" style={{ fontSize: 24, fontWeight: 500, marginTop: 2 }}>
                {selectedFloor.label}
              </h3>
            </div>
            <button
              type="button"
              className="close-btn"
              style={{ width: 30, height: 30 }}
              onClick={() => setSelectedFloor(null)}
              aria-label="Close floor details"
            >
              <X size={14} />
            </button>
          </div>

          <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 10, lineHeight: 1.55 }}>
            {selectedFloor.highlights}
          </p>

          <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {selectedFloor.configs.map((cfg) => (
              <span
                key={cfg}
                style={{
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: 'var(--accent-gold-soft)',
                  border: '1px solid var(--border-gold)',
                  color: 'var(--accent-gold)',
                }}
              >
                {cfg}
              </span>
            ))}
          </div>

          <div style={{ marginTop: 12, fontSize: 11.5, color: 'var(--text-muted)' }}>
            Orientation: <span style={{ color: 'var(--text-primary)' }}>{selectedFloor.exposure}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 }}>
            {selectedFloor.zone === 'Residential Residences' ? (
              <>
                <button
                  type="button"
                  className="cta-secondary"
                  style={{ padding: '9px 10px', fontSize: 12 }}
                  onClick={() => {
                    setFloorPlanInit({ config: '2bhk', mode: 'unit', unitStyle: 'plan2d' });
                    setActiveTab('floorplans');
                  }}
                >
                  <Layers size={13} />
                  <span>2 BHK Plan</span>
                </button>
                <button
                  type="button"
                  className="cta-secondary"
                  style={{ padding: '9px 10px', fontSize: 12 }}
                  onClick={() => {
                    setFloorPlanInit({ config: '3bhk', mode: 'unit', unitStyle: 'plan2d' });
                    setActiveTab('floorplans');
                  }}
                >
                  <Layers size={13} />
                  <span>3 BHK Plan</span>
                </button>
                <button
                  type="button"
                  className="cta-secondary"
                  style={{ padding: '9px 10px', fontSize: 12 }}
                  onClick={() => {
                    setFloorPlanInit({ config: '3bhk', mode: 'unit', unitStyle: 'isometric' });
                    setActiveTab('floorplans');
                  }}
                >
                  <Box size={13} />
                  <span>3D Isometric</span>
                </button>
                <button
                  type="button"
                  className="cta-secondary"
                  style={{ padding: '9px 10px', fontSize: 12 }}
                  onClick={() => {
                    setFloorPlanInit({ config: '2bhk', mode: 'master', unitStyle: 'plan2d' });
                    setActiveTab('floorplans');
                  }}
                >
                  <Layers size={13} />
                  <span>Floor Plate</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="cta-secondary"
                style={{ gridColumn: 'span 2', padding: '9px 12px', fontSize: 12 }}
                onClick={() =>
                  setActiveTab(
                    selectedFloor.zone === 'Top-Floor Indoor Club' ? 'topfloor' : 'exterior'
                  )
                }
              >
                <Sparkles size={13} />
                <span>Explore {selectedFloor.zone} Renders</span>
              </button>
            )}

            <button
              type="button"
              className="cta-primary"
              style={{ gridColumn: 'span 2', padding: '10px 14px', fontSize: 12.5 }}
              onClick={() => {
                setEnquiryFloorNote(`Interested in ${selectedFloor.label} (${selectedFloor.configs.join(', ')})`);
                setActiveTab('brochure');
              }}
            >
              <span>Enquire About Level {selectedFloor.level}</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </aside>
      )}

      {/* Bottom-Right HUD: Dhaworld Studio Credit + Ambient Audio Toggle */}
      <div className="hud-bottom-right">
        <div className="credit-pill glass-pill">
          <span>Visualized by</span>
          <strong>Dhaworld Studio</strong>
        </div>

        <button
          id="toggle-audio-btn"
          type="button"
          className="hud-icon-btn glass-pill"
          onClick={handleToggleAudio}
          aria-label={audioOn ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
          title={audioOn ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
          style={{
            borderColor: audioOn ? 'var(--border-gold)' : undefined,
            color: audioOn ? 'var(--accent-gold)' : undefined,
          }}
        >
          {audioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>

      {/* Bottom-Center Floating Glassmorphic Navigation Dock */}
      <BottomDock activeTab={activeTab} onSelect={handleDockSelect} />

      {/* Active Feature Panels / Overlays */}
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
            setFloorPlanInit({ config: cfg, mode: 'unit', unitStyle: 'plan2d' });
            setActiveTab('floorplans');
          }}
        />
      )}
      {activeTab === 'floorplans' && (
        <FloorPlansModal
          initialConfig={floorPlanInit.config}
          initialMode={floorPlanInit.mode}
          initialUnitStyle={floorPlanInit.unitStyle}
          onClose={closeOverlay}
          onInspectRoomRender={(cfg, roomCat) => {
            setInteriorInit({ config: cfg, room: roomCat });
            setActiveTab('interiors');
          }}
        />
      )}
      {activeTab === 'views360' && <ViewsConnectivityModal onClose={closeOverlay} />}
      {activeTab === 'brochure' && (
        <BrochureEnquiryModal
          initialFloorNote={enquiryFloorNote}
          onClose={closeOverlay}
        />
      )}
    </main>
  );
}

export default App;

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  MapPin,
  Building2,
  Layers,
  Award,
  Sparkles,
  ArrowUpRight,
  Phone,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { projectData } from '../data/projectData';
import type { DockTab } from './BottomDock';

interface OverviewDrawerProps {
  onClose: () => void;
  onNavigate: (tab: DockTab) => void;
}

type OverviewChapterId =
  | 'vision'
  | 'partners'
  | 'architecture'
  | 'interiors'
  | 'sanctuaries'
  | 'skyline'
  | 'perfected'
  | 'finishes'
  | 'connectivity'
  | 'legacy';

interface ChapterMeta {
  id: OverviewChapterId;
  code: string;
  label: string;
  shortTitle: string;
}

const CHAPTERS: ChapterMeta[] = [
  { id: 'vision', code: '01', label: 'Vision & Manifesto', shortTitle: 'Vision' },
  { id: 'partners', code: '02', label: 'Pillars of Partnership', shortTitle: 'Partnership' },
  { id: 'architecture', code: '03', label: 'Tower Architecture', shortTitle: 'Architecture' },
  { id: 'interiors', code: '04', label: 'Nivāsa Residences', shortTitle: 'Residences' },
  { id: 'sanctuaries', code: '05', label: '11 Sanctuaries', shortTitle: 'Sanctuaries' },
  { id: 'skyline', code: '06', label: 'Skyline Address', shortTitle: 'Skyline' },
  { id: 'perfected', code: '07', label: 'Architecture, Perfected', shortTitle: 'Tower Specs' },
  { id: 'finishes', code: '08', label: 'Sutra Finishes & Facts', shortTitle: 'Materials' },
  { id: 'connectivity', code: '09', label: 'Connectivity Map (5–10 km)', shortTitle: 'Connectivity' },
  { id: 'legacy', code: '10', label: 'The Pinnacle Journey', shortTitle: 'Legacy' },
];

const SANCTUARY_MEDIA: Record<string, string> = {
  aqua: './assets/02_Exterior/EKANTA_01_POOL01A.jpg',
  prana: './assets/02_Exterior/EXT_YOGA_DECK_01.jpg',
  kreeda: './assets/02_Exterior/EXT_MULTISPORTS_01.jpg',
  vana: './assets/02_Exterior/TERRACE_AMENITIES_03.jpg',
  sama: './assets/02_Exterior/Multi Purpose Hall_02.jpeg',
  ullasa: './assets/02_Exterior/EXT_TODDLER_01.jpg',
  ananda: './assets/08_Indoor_Amenities_Top_Floor/MINI THEATRE_01.jpg',
  gagana: './assets/02_Exterior/TERRACE_AMENITIES_02.jpg',
  antara: './assets/08_Indoor_Amenities_Top_Floor/READING LOUNGE_01.jpg',
  sutra: './assets/03_Interior/3BHK/Ekaanta_3BHK_Master Bedroom_01.jpg',
  drstih: './assets/02_Exterior/EKANTA_Aerial01.jpg',
};

const ARCHITECTURAL_FEATURES = [
  {
    id: 'decks',
    title: 'Curved Perimeter Decks (W.S.)',
    summary:
      'Outward-projected wraparound balcony decks with clear glass balustrades framing Kanakia Traffic Garden and Vasai Creek vistas.',
    detail:
      '2 BHK residences feature 3 continuous decks; 3 BHK corner residences expand to 5 wide perimeter decks across Living, Dining, and all three suites.',
    thumb: './assets/02_Exterior/Balcony CLoseup.jpg',
    highlightTop: '24%',
    highlightHeight: '42%',
  },
  {
    id: 'core',
    title: '4-Residence Y-Wing Core & Lifts',
    summary:
      'Only 4 corner-free residences per floor arranged around a 2.45m central lobby with zero wasted corridor space.',
    detail:
      'Served by 3 high-speed passenger lifts (2.45m × 2.90m), 1 dedicated service lift (1.90m × 1.90m), and dual enclosed fire staircases.',
    thumb: './assets/04_Floor_Plans/Ekanta Typical FloorPlan.jpg.jpeg',
    highlightTop: '34%',
    highlightHeight: '30%',
  },
  {
    id: 'sanctuaries',
    title: 'Triple-Realm Sky & Podium Amenities',
    summary:
      '19-zone open-air podium recreation deck, twin climate-controlled indoor Sky Club levels (33–34), and Level 35 Gagana Sky Terrace.',
    detail:
      'Linked by a skylit spiral atrium stair, bringing leisure swimming, multiplay sports, mini theatre, spa, herb grove, and fireside pit together.',
    thumb: './assets/02_Exterior/TERRACE_AMENITIES_02.jpg',
    highlightTop: '8%',
    highlightHeight: '18%',
  },
  {
    id: 'arrival',
    title: 'Double-Height Lobby & 6 Retail Bays',
    summary:
      'Boutique high-street retail promenade facing the 18.00m D.P. Road with separated pedestrian drop-off portico and automated car lifts.',
    detail:
      'Dedicated perimeter vehicular driveway, landscaped arrival sculptures, and dual-entry circulation keep daily living peaceful above the retail plinth.',
    thumb: './assets/02_Exterior/EKAANTA_RETAIL_04.jpg',
    highlightTop: '72%',
    highlightHeight: '22%',
  },
] as const;

export const OverviewDrawer: React.FC<OverviewDrawerProps> = ({ onClose, onNavigate }) => {
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [activeSanctuary, setActiveSanctuary] = useState<string>(projectData.sanctuaries[0].id);
  const [interiorPreview, setInteriorPreview] = useState<'3bhk' | '2bhk' | 'kitchen'>('3bhk');
  const [activeArchFeatureId, setActiveArchFeatureId] = useState<string>(ARCHITECTURAL_FEATURES[0].id);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wheelAccumRef = useRef<number>(0);
  const wheelLastEventRef = useRef<number>(0);
  const wheelLockUntilRef = useRef<number>(0);

  const currentChapter = CHAPTERS[chapterIndex] ?? CHAPTERS[0];

  const jumpToIndex = useCallback((nextIdx: number, explicitDir?: 'next' | 'prev') => {
    setChapterIndex((prev) => {
      if (nextIdx === prev || nextIdx < 0 || nextIdx >= CHAPTERS.length) return prev;
      setSlideDir(explicitDir ?? (nextIdx > prev ? 'next' : 'prev'));
      return nextIdx;
    });
  }, []);

  const selectChapterById = useCallback(
    (id: OverviewChapterId) => {
      const idx = CHAPTERS.findIndex((c) => c.id === id);
      if (idx >= 0) jumpToIndex(idx);
    },
    [jumpToIndex],
  );

  const goPrev = useCallback(() => {
    setSlideDir('prev');
    setChapterIndex((prev) => (prev > 0 ? prev - 1 : CHAPTERS.length - 1));
  }, []);

  const goNext = useCallback(() => {
    setSlideDir('next');
    setChapterIndex((prev) => (prev < CHAPTERS.length - 1 ? prev + 1 : 0));
  }, []);

  // Reset inner vertical scroll position on sub-menu switch
  useEffect(() => {
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
    }
  }, [chapterIndex]);

  // Keyboard Arrow navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  // Mouse wheel & trackpad gesture sub-menu navigation
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 1) return;

      const stage = stageRef.current;
      if (stage && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        const hasOverflow = stage.scrollHeight > stage.clientHeight + 8;
        if (hasOverflow) {
          const atTop = stage.scrollTop <= 4;
          const atBottom = stage.scrollTop + stage.clientHeight >= stage.scrollHeight - 4;
          if ((delta > 0 && !atBottom) || (delta < 0 && !atTop)) {
            return;
          }
        }
      }

      e.preventDefault();
      const now = performance.now();
      if (now < wheelLockUntilRef.current) {
        return;
      }
      if (now - wheelLastEventRef.current > 200 || Math.sign(delta) !== Math.sign(wheelAccumRef.current)) {
        wheelAccumRef.current = 0;
      }
      wheelLastEventRef.current = now;
      wheelAccumRef.current += delta;

      if (Math.abs(wheelAccumRef.current) >= 44) {
        const forward = wheelAccumRef.current > 0;
        wheelAccumRef.current = 0;
        wheelLockUntilRef.current = now + 460;
        setChapterIndex((prev) => {
          const target = forward ? Math.min(CHAPTERS.length - 1, prev + 1) : Math.max(0, prev - 1);
          if (target !== prev) {
            setSlideDir(forward ? 'next' : 'prev');
          }
          return target;
        });
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`Salasar Ekaanta, ${projectData.project.location}`);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const activeSanctuaryObj =
    projectData.sanctuaries.find((x) => x.id === activeSanctuary) ?? projectData.sanctuaries[0];

  const activeArchFeature =
    ARCHITECTURAL_FEATURES.find((f) => f.id === activeArchFeatureId) ?? ARCHITECTURAL_FEATURES[0];

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <section
        ref={sectionRef}
        id="overview-drawer"
        className="overview-drawer paper-modal overview-cloud-canvas"
        onClick={(e) => e.stopPropagation()}
        aria-label="Salasar Ekaanta Features and Overview Storybook"
      >
        {/* Global SVG Filter Definition for Monochrome Graphite Pencil-Sketch Rendering */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
        >
          <defs>
            <filter id="ekaanta-pencil-sketch" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
              <feColorMatrix type="saturate" values="0" in="SourceGraphic" result="gray" />
              <feGaussianBlur stdDeviation="2.0" in="gray" result="blurred" />
              <feComposite
                in="gray"
                in2="blurred"
                operator="arithmetic"
                k1="0"
                k2="3.2"
                k3="-3.2"
                k4="0.96"
                result="inkLines"
              />
              <feComponentTransfer in="gray" result="paperShading">
                <feFuncR type="linear" slope="0.54" intercept="0.42" />
                <feFuncG type="linear" slope="0.54" intercept="0.42" />
                <feFuncB type="linear" slope="0.54" intercept="0.42" />
              </feComponentTransfer>
              <feBlend in="paperShading" in2="inkLines" mode="multiply" result="sketchComp" />
              <feComponentTransfer in="sketchComp" result="finalSketch">
                <feFuncR type="linear" slope="0.96" intercept="0.04" />
                <feFuncG type="linear" slope="0.955" intercept="0.038" />
                <feFuncB type="linear" slope="0.94" intercept="0.032" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>

        {/* Top Bar with Chapter Quick-Jump Pills + Utilities + Rustomjee Circular Close */}
        <header
          className="paper-header"
          style={{
            borderBottom: '1px solid var(--border-paper-subtle)',
            padding: '11px 24px',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <img
              src={projectData.branding.projectLogoPng}
              alt="Salasar Ekaanta"
              style={{
                height: 32,
                width: 'auto',
                padding: 4,
                borderRadius: 6,
                background: '#1c1f24',
                filter: 'grayscale(100%) contrast(1.1)',
              }}
            />
            <div>
              <span className="eyebrow-paper" style={{ fontSize: 10, color: '#4e535e' }}>
                Features &amp; Overview · {projectData.project.launchTimeline}
              </span>
              <h2
                className="font-geometric"
                style={{ fontSize: 18, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' }}
              >
                {projectData.project.name}
              </h2>
            </div>
          </div>

          <nav className="overview-chapter-bar no-scrollbar" aria-label="Overview chapters">
            {CHAPTERS.map((ch, idx) => {
              const isActive = idx === chapterIndex;
              const explicitId =
                ch.id === 'vision'
                  ? 'overview-tab-vision'
                  : ch.id === 'connectivity'
                    ? 'overview-tab-connectivity'
                    : `overview-tab-${ch.id}`;
              return (
                <button
                  key={ch.id}
                  id={explicitId}
                  type="button"
                  className={`overview-chapter-pill ${isActive ? 'active' : ''}`}
                  onClick={() => jumpToIndex(idx)}
                >
                  {ch.shortTitle}
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <a
              href={projectData.project.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="paper-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 11px' }}
            >
              <ExternalLink size={12} />
              <span>Maps</span>
            </a>
            <button
              type="button"
              className="paper-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 11px' }}
              onClick={() => void handleCopyAddress()}
            >
              {copiedAddr ? <Check size={12} style={{ color: '#171a20' }} /> : <Copy size={12} />}
              <span>{copiedAddr ? 'Copied' : 'Address'}</span>
            </button>
            <button
              id="close-overview-btn"
              type="button"
              className="paper-close-btn"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close overview"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Main Chapter Viewport */}
        <div ref={stageRef} className="overview-slide-stage thin-scrollbar">
          {/* 01 · VISION & DEVELOPER MANIFESTO */}
          {currentChapter.id === 'vision' && (
            <div
              key="vision"
              id="overview-chapter-vision"
              className={`overview-slide-inner split-equal ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(280px, 38%) minmax(0, 1fr)',
                gap: 'clamp(24px, 4vw, 64px)',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="overview-sketch-frame">
                  <img
                    src="./assets/02_Exterior/EKAANTA_LONGSHOT_01.jpg"
                    alt="Salasar Ekaanta Signature 35-Storey Tower Sketch"
                    className="overview-sketch-media"
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 4.6',
                      maxHeight: '58vh',
                      objectFit: 'cover',
                      objectPosition: 'center 25%',
                      display: 'block',
                      borderRadius: 3,
                    }}
                  />
                </div>
                <span style={{ fontSize: 11, color: 'var(--ink-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Opp. Traffic Garden · Kanakia, Mira Road (E)
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 22, textAlign: 'right', paddingLeft: 12 }}>
                <div style={{ alignSelf: 'flex-end' }}>
                  <span className="eyebrow-paper" style={{ color: '#4e535e' }}>
                    Grham Śānte Nivāsa · {projectData.project.launchTimeline}
                  </span>
                  <h3
                    className="font-display"
                    style={{ fontSize: 'clamp(28px, 3vw, 40px)', fontStyle: 'italic', color: '#171a20', marginTop: 4 }}
                  >
                    &ldquo;{projectData.project.sanskritMotto}&rdquo; — A Quiet Luxury
                  </h3>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gap: 15,
                    fontSize: 'clamp(13.5px, 1.12vw, 15px)',
                    color: 'var(--ink-primary)',
                    lineHeight: 1.72,
                    maxWidth: 660,
                    marginLeft: 'auto',
                  }}
                >
                  <p>
                    Some addresses change the way a neighborhood lives. Opposite Kanakia Traffic Garden is one of them.
                    <br />
                    In a city that moves relentlessly, peaceful openness is rare — and that rarity asks for thoughtful restraint. Every decision at Salasar Ekaanta has been composed, edited, and intentional.
                  </p>
                  <p>
                    Three realms come together seamlessly — <strong>architecture</strong>, <strong>Sutra interior finishes</strong>, and <strong>11 contemplative sanctuaries</strong> across a 19-zone podium aqua deck, twin top-floor sky club levels, and the 13-zone Gagana Sky Terrace. By limiting every residential plate to just <strong>four corner-free homes per floor</strong>, privacy becomes a founding principle.
                  </p>
                  <p style={{ color: 'var(--ink-secondary)' }}>
                    Not a home of excess, but of space, clarity, and quiet luxury — anchored in four decades of shared trust since 1982.
                  </p>
                </div>

                <div
                  style={{
                    marginTop: 8,
                    paddingTop: 14,
                    borderTop: '1px solid var(--border-paper-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 3,
                  }}
                >
                  <div
                    className="font-display"
                    style={{ fontSize: 22, fontStyle: 'italic', color: 'var(--ink-primary)', lineHeight: 1.1 }}
                  >
                    Salasar Group &amp; Maxus Realty
                  </div>
                  <div
                    className="font-geometric"
                    style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#4e535e', fontWeight: 600 }}
                  >
                    {projectData.project.developerLegacy} · Strategic Partner NAAUV
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 02 · PILLARS OF PARTNERSHIP */}
          {currentChapter.id === 'partners' && (
            <div
              key="partners"
              id="overview-chapter-partners"
              className={`overview-slide-inner split-left-nav ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(240px, 28%) minmax(0, 1fr)',
                gap: 'clamp(24px, 3vw, 48px)',
                alignItems: 'start',
              }}
            >
              <div style={{ paddingTop: 6 }}>
                <span className="eyebrow-paper" style={{ color: '#4e535e' }}>Since 1982 · Kanakia, Mira Road (E)</span>
                <h3
                  className="font-geometric"
                  style={{
                    fontSize: 'clamp(20px, 2vw, 26px)',
                    fontWeight: 500,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-primary)',
                    lineHeight: 1.38,
                    marginTop: 10,
                  }}
                >
                  A Legacy Address,
                  <br />
                  Pillars of Partnership
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 14, lineHeight: 1.68 }}>
                  Forty years of partnership unite Salasar Group&apos;s residential legacy, Maxus Realty&apos;s multi-asset
                  scale, NAAUV&apos;s dedicated advisory, and Dhaworld Studio&apos;s architectural craftsmanship.
                </p>
                <div style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => selectChapterById('architecture')}
                  >
                    <span>Explore Architectural Craft</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>

              <div className="overview-partner-grid">
                {[
                  {
                    name: 'SALASAR GROUP',
                    role: 'DEVELOPMENT LEGACY · SINCE 1982',
                    img: './assets/02_Exterior/EKAANTA_RETAIL_04.jpg',
                    bio: 'Over four decades of shaping thoughtfully planned residential landmarks across Mira Road and the Mumbai Metropolitan Region, anchored in structural integrity, balanced geometry, and community trust.',
                  },
                  {
                    name: 'MAXUS REALTY',
                    role: 'JOINT DEVELOPMENT & SCALE',
                    img: './assets/02_Exterior/EKANTA_Aerial01.jpg',
                    bio: 'Bringing destination commercial acumen, deep regional market insight, and the institutional execution strength of the wider Maxus Group to deliver Ekaanta’s 35-storey landmark opposite Traffic Garden.',
                  },
                  {
                    name: 'NAAUV & DHAWORLD',
                    role: 'ADVISORY & VISUALIZATION PARTNERS',
                    img: './assets/02_Exterior/Balcony CLoseup.jpg',
                    bio: `Strategic Selling Partner NAAUV (Maxpress Services Pvt. Ltd., ${projectData.project.enquiryPhones.join(' / ')}) and Architectural Visualization Partner Dhaworld Studio.`,
                  },
                ].map((partner) => (
                  <article key={partner.name} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="overview-sketch-frame">
                      <img
                        src={partner.img}
                        alt={partner.name}
                        className="overview-sketch-media"
                        style={{ width: '100%', aspectRatio: '4 / 4.2', objectFit: 'cover', display: 'block', borderRadius: 2 }}
                      />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div
                        className="font-geometric"
                        style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: '0.14em', color: 'var(--ink-primary)' }}
                      >
                        {partner.name}
                      </div>
                      <div
                        style={{
                          fontSize: 9.5,
                          letterSpacing: '0.14em',
                          textTransform: 'uppercase',
                          color: '#4e535e',
                          fontWeight: 600,
                          marginTop: 2,
                        }}
                      >
                        {partner.role}
                      </div>
                    </div>
                    <p style={{ fontSize: 12.2, color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
                      {partner.bio}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 03 · TOWER ARCHITECTURE */}
          {currentChapter.id === 'architecture' && (
            <div
              key="architecture"
              id="overview-chapter-architecture"
              className={`overview-slide-inner split-equal ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(300px, 52%) minmax(0, 1fr)',
                gap: 'clamp(24px, 4vw, 56px)',
                alignItems: 'center',
              }}
            >
              <div className="overview-sketch-frame">
                <img
                  src="./assets/02_Exterior/Balcony CLoseup.jpg"
                  alt="Salasar Ekaanta Curved Facade and Wraparound Balcony Sketch"
                  className="overview-sketch-media"
                  style={{ width: '100%', aspectRatio: '16 / 10.8', objectFit: 'cover', display: 'block', borderRadius: 2 }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 28, textAlign: 'right' }}>
                <div>
                  <div
                    className="font-geometric"
                    style={{ fontSize: 15, fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-primary)' }}
                  >
                    SALASAR EKAANTA
                  </div>
                  <div
                    className="font-geometric"
                    style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#4e535e', fontWeight: 600, marginTop: 3 }}
                  >
                    GRHAM ŚĀNTE NIVĀSA · ARCHITECTURAL FORM
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 14, fontSize: 13.8, color: 'var(--ink-secondary)', lineHeight: 1.72 }}>
                  <p>
                    Salasar Ekaanta is conceived as a serene vertical response to light, height, and coastal horizon. Positioned
                    along an 18.00m D.P. Road directly opposite Kanakia Traffic Garden, the architecture opens onto uninterrupted
                    views of parkland greenery, Vasai Creek, and the Yeoor-SGNP hills.
                  </p>
                  <p>
                    The Y-wing floor geometry evolves from a balanced footprint hosting just <strong style={{ color: 'var(--ink-primary)' }}>four corner-free residences per floor</strong> (two North-facing 2 BHKs &amp; two 3 BHKs) around a <strong style={{ color: 'var(--ink-primary)' }}>2.45m wide central lobby</strong> with 3 passenger lifts and 1 service lift.
                  </p>
                  <p>
                    Continuous curved wraparound decks (W.S.) lift everyday living above the city streetscape, paired with six
                    street-front retail bays at Ground level and twin sky club crowns soaring to Level 35.
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => selectChapterById('perfected')}
                  >
                    Inspect Tower Cutaway
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('floorplans');
                    }}
                  >
                    Open Typical Floor Plate
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 04 · NIVĀSA RESIDENCES & INTERIORS */}
          {currentChapter.id === 'interiors' && (
            <div
              key="interiors"
              id="overview-chapter-interiors"
              className={`overview-slide-inner split-equal ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(280px, 44%) minmax(0, 1fr)',
                gap: 'clamp(24px, 3.6vw, 48px)',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <div
                    className="font-geometric"
                    style={{ fontSize: 15, fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-primary)' }}
                  >
                    NIVĀSA · RESIDENCES OF EKAANTA
                  </div>
                  <div
                    className="font-geometric"
                    style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#4e535e', fontWeight: 600, marginTop: 3 }}
                  >
                    2 BHK (500 SQFT+++) &amp; 3 BHK (825 SQFT+++)
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 13, fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                  <p>
                    Crafted around the art of comfortable living, Ekaanta&apos;s interior spaces balance expansive family gathering zones
                    with peaceful private retreats. Separate entry foyers preserve quiet privacy as you step inside.
                  </p>
                  <p>
                    Our <strong style={{ color: 'var(--ink-primary)' }}>2 BHK Residences</strong> combine a generous{' '}
                    <code>10&apos;0&quot; × 18&apos;4&quot;</code> Living &amp; Dining span with 3 bathrooms and 3 curved decks,
                    while the <strong style={{ color: 'var(--ink-primary)' }}>3 BHK Corner Suites</strong> offer an{' '}
                    <code>18&apos;0&quot; × 14&apos;6&quot;</code> living salon, Walk-In Wardrobe, Powder Room, dedicated
                    Servant Suite, and 5 perimeter decks.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(
                    [
                      { id: '3bhk', label: '3 BHK Living Salon' },
                      { id: '2bhk', label: '2 BHK Living & Dining' },
                      { id: 'kitchen', label: '3 BHK Culinary Kitchen' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      className={`paper-pill ${interiorPreview === btn.id ? 'active' : ''}`}
                      style={interiorPreview === btn.id ? { background: '#171a20', borderColor: '#171a20' } : undefined}
                      onClick={() => setInteriorPreview(btn.id)}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => {
                      onClose();
                      onNavigate('interiors');
                    }}
                  >
                    <span>Explore 2 &amp; 3 BHK Interiors + 360°</span>
                    <ArrowUpRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('floorplans');
                    }}
                  >
                    Plans &amp; Isometric
                  </button>
                </div>
              </div>

              <div className="overview-sketch-frame">
                <img
                  src={
                    interiorPreview === '2bhk'
                      ? './assets/03_Interior/2BHK/Ekaanta_2BHK_Living RM.jpg'
                      : interiorPreview === 'kitchen'
                        ? './assets/03_Interior/3BHK/Ekaanta_3BHK_Kitchen.jpg'
                        : './assets/03_Interior/3BHK/Ekaanta_3BHK_Living RM.jpg'
                  }
                  alt="Salasar Ekaanta Residence Interior Sketch"
                  className="overview-sketch-media"
                  style={{ width: '100%', aspectRatio: '16 / 10.6', objectFit: 'cover', display: 'block', borderRadius: 2 }}
                />
              </div>
            </div>
          )}

          {/* 05 · PŪRNATVĀYA KALPITAM — 11 SANCTUARIES */}
          {currentChapter.id === 'sanctuaries' && (
            <div
              key="sanctuaries"
              id="overview-chapter-sanctuaries"
              className={`overview-slide-inner split-equal ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(300px, 46%) minmax(0, 1fr)',
                gap: 'clamp(24px, 3.2vw, 44px)',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="overview-sketch-frame">
                  <img
                    src={SANCTUARY_MEDIA[activeSanctuaryObj.id] ?? './assets/02_Exterior/EKANTA_01_POOL01A.jpg'}
                    alt={`${activeSanctuaryObj.name} — ${activeSanctuaryObj.subtitle}`}
                    className="overview-sketch-media"
                    style={{ width: '100%', aspectRatio: '16 / 10.6', objectFit: 'cover', display: 'block', borderRadius: 2 }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-muted)' }}>
                  <span>Beyond the Residence · Spaces to restore, gather &amp; belong</span>
                  <span>Podium + Sky Club + Level 35</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <span className="eyebrow-paper" style={{ color: '#4e535e' }}>
                    Pūrnatvāya Kalpitam · Conceived for Wholeness
                  </span>
                  <h3
                    className="font-geometric"
                    style={{ fontSize: 22, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 4 }}
                  >
                    11 Contemplative Sanctuaries · 30+ Zones
                  </h3>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {projectData.sanctuaries.map((s) => (
                    <button
                      key={s.id}
                      id={`sanctuary-pill-${s.id}`}
                      type="button"
                      className={`paper-pill ${activeSanctuary === s.id ? 'active' : ''}`}
                      style={activeSanctuary === s.id ? { background: '#171a20', borderColor: '#171a20' } : undefined}
                      onClick={() => setActiveSanctuary(s.id)}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>

                <div className="paper-frame" style={{ padding: 18, borderColor: 'rgba(23, 26, 32, 0.16)' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                    <span className="font-display" style={{ fontSize: 28, fontWeight: 600, color: '#171a20' }}>
                      {activeSanctuaryObj.name}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#4e535e' }}>
                      {activeSanctuaryObj.subtitle}
                    </span>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 6, lineHeight: 1.6 }}>
                    {activeSanctuaryObj.description}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                    {activeSanctuaryObj.items.map((item) => (
                      <span
                        key={item}
                        style={{
                          fontSize: 11,
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: 'rgba(23, 26, 32, 0.05)',
                          border: '1px solid rgba(23, 26, 32, 0.2)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => {
                      onClose();
                      onNavigate('exterior');
                    }}
                  >
                    Open Podium &amp; Terrace Amenities
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('topfloor');
                    }}
                  >
                    Explore Top-Floor Sky Club
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 06 · AN ADDRESS THE SKYLINE WILL REMEMBER */}
          {currentChapter.id === 'skyline' && (
            <div
              key="skyline"
              id="overview-chapter-skyline"
              className={`overview-slide-inner split-left-nav ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(240px, 31%) minmax(0, 1fr)',
                gap: 'clamp(24px, 3.2vw, 44px)',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <h3
                  className="font-geometric"
                  style={{
                    fontSize: 'clamp(22px, 2.2vw, 30px)',
                    fontWeight: 500,
                    letterSpacing: '0.13em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-primary)',
                    lineHeight: 1.32,
                  }}
                >
                  An Address The Skyline
                  <br />
                  Will Remember
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.68 }}>
                  Rising gracefully above Kanakia opposite Traffic Garden, Salasar Ekaanta commands uninterrupted horizons
                  across Vasai Creek to the north and the lush ridges of Sanjay Gandhi National Park to the east.
                </p>
                <div className="paper-frame" style={{ padding: '12px 16px', display: 'grid', gap: 7, fontSize: 12.2, borderColor: 'rgba(23, 26, 32, 0.16)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tower Elevation</span>
                    <strong style={{ color: '#171a20' }}>35 Storeys + Crown</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Foreground Park</span>
                    <strong style={{ color: '#171a20' }}>Traffic Garden (Opp.)</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Creek &amp; Forest Views</span>
                    <strong style={{ color: '#171a20' }}>Vasai Creek &amp; SGNP</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => {
                      onClose();
                      onNavigate('views360');
                    }}
                  >
                    <span>Explore 360° Horizon Panoramas</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>

              <div className="overview-sketch-frame">
                <img
                  src="./assets/02_Exterior/EKANTA_Aerial02.jpg"
                  alt="Salasar Ekaanta Skyline Panorama Sketch"
                  className="overview-sketch-media"
                  style={{ width: '100%', aspectRatio: '16 / 9.8', objectFit: 'cover', display: 'block', borderRadius: 2 }}
                />
                {/* Monochrome Architectural Callout Pointer */}
                <div
                  style={{
                    position: 'absolute',
                    top: '14%',
                    left: '51%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      padding: '5px 12px',
                      borderRadius: 3,
                      background: 'rgba(23, 26, 32, 0.88)',
                      color: '#f6f4ef',
                      textAlign: 'center',
                      border: '1px solid rgba(255,255,255,0.45)',
                    }}
                  >
                    <div style={{ fontSize: 8.5, letterSpacing: '0.2em', color: 'rgba(246,244,239,0.72)' }}>
                      SALASAR GROUP &amp; MAXUS
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.16em' }}>SALASAR EKAANTA</div>
                    <div style={{ fontSize: 8.5, opacity: 0.82, letterSpacing: '0.12em' }}>KANAKIA · MIRA ROAD (E)</div>
                  </div>
                  <div style={{ width: 1.5, height: 68, background: '#171a20' }} />
                  <div
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#171a20',
                      border: '2px solid #ffffff',
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 07 · ARCHITECTURE, PERFECTED — TECHNICAL TOWER CUTAWAY */}
          {currentChapter.id === 'perfected' && (
            <div
              key="perfected"
              id="overview-chapter-perfected"
              className={`overview-slide-inner overview-perfected-grid ${slideDir === 'prev' ? 'is-prev' : ''}`}
            >
              {/* Left: 4 Interactive Technical Vignettes (Monochrome Sketch Thumbnails) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {ARCHITECTURAL_FEATURES.map((feat) => {
                  const active = feat.id === activeArchFeature.id;
                  return (
                    <button
                      key={feat.id}
                      id={`arch-feature-${feat.id}`}
                      type="button"
                      onClick={() => setActiveArchFeatureId(feat.id)}
                      className="paper-frame"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '64px minmax(0, 1fr)',
                        gap: 12,
                        padding: 10,
                        textAlign: 'left',
                        alignItems: 'center',
                        background: active ? '#fffef9' : 'rgba(255, 255, 255, 0.52)',
                        borderColor: active ? '#171a20' : 'rgba(23, 26, 32, 0.16)',
                        boxShadow: active ? '0 8px 20px rgba(23, 26, 32, 0.1)' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <img
                        src={feat.thumb}
                        alt={feat.title}
                        className="overview-sketch-media"
                        style={{
                          width: 64,
                          height: 52,
                          objectFit: 'cover',
                          borderRadius: 3,
                          display: 'block',
                          border: '1px solid rgba(23, 26, 32, 0.14)',
                        }}
                      />
                      <div>
                        <div
                          className="font-geometric"
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            letterSpacing: '0.09em',
                            textTransform: 'uppercase',
                            color: '#171a20',
                          }}
                        >
                          {feat.title}
                        </div>
                        <p style={{ fontSize: 11, color: 'var(--ink-secondary)', marginTop: 3, lineHeight: 1.4 }}>
                          {feat.summary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Center: Monochrome Architectural Elevation Sketch Plate */}
              <div className="overview-sketch-frame">
                <img
                  src="./assets/02_Exterior/EKAANTA_LONGSHOT_01.jpg"
                  alt="Salasar Ekaanta Architectural Elevation Pencil Sketch"
                  className="overview-sketch-media"
                  style={{
                    width: '100%',
                    height: 'min(58vh, 490px)',
                    objectFit: 'cover',
                    objectPosition: 'center 22%',
                    borderRadius: 2,
                    display: 'block',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    top: activeArchFeature.highlightTop,
                    height: activeArchFeature.highlightHeight,
                    border: '1.5px dashed rgba(23, 26, 32, 0.85)',
                    background: 'rgba(23, 26, 32, 0.08)',
                    borderRadius: 4,
                    pointerEvents: 'none',
                    transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>

              {/* Right: Top Title + Focused Spec Detail + Summary Caption */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', minHeight: 360, textAlign: 'right' }}>
                <div>
                  <span className="eyebrow-paper" style={{ color: '#4e535e' }}>
                    Structural &amp; Facade Engineering
                  </span>
                  <h3
                    className="font-geometric"
                    style={{
                      fontSize: 'clamp(22px, 2.2vw, 28px)',
                      fontWeight: 500,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      marginTop: 6,
                    }}
                  >
                    ARCHITECTURE, PERFECTED
                  </h3>
                </div>

                <div className="paper-frame" style={{ padding: 18, textAlign: 'left', borderColor: 'rgba(23, 26, 32, 0.18)' }}>
                  <div className="eyebrow-paper" style={{ fontSize: 9.5, color: '#4e535e' }}>Selected System</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink-primary)', marginTop: 4 }}>
                    {activeArchFeature.title}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 8, lineHeight: 1.65 }}>
                    {activeArchFeature.detail}
                  </p>
                </div>

                <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
                  A double-height arrival portico, 6 boutique high-street retail bays, 19-zone elevated podium deck,
                  4-residence-per-floor Y-wing core, and Level 35 Gagana Sky Terrace ensure lasting comfort and quiet luxury.
                </p>
              </div>
            </div>
          )}

          {/* 08 · SUTRA FINISHES & KEY TOWER SPECIFICATIONS */}
          {currentChapter.id === 'finishes' && (
            <div
              key="finishes"
              id="overview-chapter-finishes"
              className={`overview-slide-inner split-equal ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(300px, 46%) minmax(0, 1fr)',
                gap: 'clamp(24px, 3.6vw, 48px)',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="overview-sketch-frame" style={{ gridColumn: '1 / -1' }}>
                  <img
                    src="./assets/03_Interior/3BHK/Ekaanta_3BHK_Master Bedroom_01.jpg"
                    alt="Warm Timber Fluted Millwork and Sutra Finish Sketch"
                    className="overview-sketch-media"
                    style={{ width: '100%', aspectRatio: '16 / 9.2', objectFit: 'cover', borderRadius: 2, display: 'block' }}
                  />
                </div>
                <div className="overview-sketch-frame">
                  <img
                    src="./assets/03_Interior/3BHK/Ekaanta_3BHK_Powder RM.jpg"
                    alt="Travertine & Brushed Bronze Powder Suite Sketch"
                    className="overview-sketch-media"
                    style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 2, display: 'block' }}
                  />
                </div>
                <div className="overview-sketch-frame">
                  <img
                    src="./assets/02_Exterior/TERRACE_AMENITIES_01.jpg"
                    alt="Gagana Sky Lounge Stone & Deck Sketch"
                    className="overview-sketch-media"
                    style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 2, display: 'block' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <span className="eyebrow-paper" style={{ color: '#4e535e' }}>
                    Sutra · The Signature Finish &amp; Specifications
                  </span>
                  <h3
                    className="font-geometric"
                    style={{
                      fontSize: 'clamp(22px, 2.1vw, 28px)',
                      fontWeight: 500,
                      letterSpacing: '0.11em',
                      textTransform: 'uppercase',
                      marginTop: 6,
                    }}
                  >
                    Tactile Palette &amp; Tower Matrix
                  </h3>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 8, lineHeight: 1.65 }}>
                    Crafted with travertine and marble-textured surfaces, warm fluted timber millwork, brushed bronze
                    bathware, and modular kitchens — paired below with key architectural specifications.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
                  {[
                    { icon: Building2, label: 'Elevation', value: '35 Storeys + Crown' },
                    { icon: Layers, label: 'Typical Plate', value: '4 Residences / Floor' },
                    { icon: Award, label: 'Configurations', value: '2 BHK (500+) & 3 BHK (825+)' },
                    { icon: Sparkles, label: 'Amenities', value: '30+ Lifestyle Zones' },
                    { icon: Calendar, label: 'Launch Window', value: projectData.project.launchTimeline },
                    { icon: Phone, label: 'Vertical Core', value: '3 Passenger + 1 Service Lift' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="paper-frame" style={{ padding: '12px 14px', borderColor: 'rgba(23, 26, 32, 0.16)' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          color: '#4e535e',
                          fontSize: 10,
                          fontWeight: 600,
                          letterSpacing: '0.14em',
                          textTransform: 'uppercase',
                        }}
                      >
                        <Icon size={13} />
                        <span>{label}</span>
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-primary)', marginTop: 5 }}>
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => {
                      onClose();
                      onNavigate('floorplans');
                    }}
                  >
                    <span>Explore Floor Plans &amp; Isometric</span>
                    <ArrowUpRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('brochure');
                    }}
                  >
                    Download E-Brochure (PDF)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 09 · SEAMLESSLY CONNECTED, SERENELY APART — MONOCHROME INK CARTOGRAPHY SKETCH */}
          {currentChapter.id === 'connectivity' && (
            <div
              key="connectivity"
              id="overview-connectivity-chapter"
              className={`overview-slide-inner split-left-nav ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(300px, 38%) minmax(0, 1fr)',
                gap: 32,
                alignItems: 'stretch',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <span className="eyebrow-paper" style={{ color: '#4e535e' }}>5–10 km MMR Growth Matrix</span>
                  <h3
                    className="font-geometric"
                    style={{
                      fontSize: 'clamp(22px, 2.3vw, 30px)',
                      fontWeight: 500,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-primary)',
                      marginTop: 8,
                      lineHeight: 1.25,
                    }}
                  >
                    Seamlessly Connected,
                    <br />
                    Serenely Apart
                  </h3>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 10, lineHeight: 1.65 }}>
                    Directly opposite Traffic Garden in Kanakia, Mira Road East anchors fast regional links across
                    Mumbai Metro Line 9, Western Express Highway (NH-48), Western Suburban Rail, Vasai Creek, and
                    Ghodbunder Road linking Thane, Borivali, and CSMIA.
                  </p>
                </div>

                <div className="paper-frame" style={{ padding: '14px 18px', display: 'grid', gap: 7, borderColor: 'rgba(23, 26, 32, 0.16)' }}>
                  {[
                    { label: 'Kanakia Traffic Garden', dist: '160 m · 1 min walk' },
                    { label: 'RBK School & MovieMax Hub', dist: '0.4–0.5 km · 2 mins' },
                    { label: 'Kashigaon Metro (Line 9)', dist: '2.0 km · 6 mins' },
                    { label: 'Western Express Highway (NH-48)', dist: '2.1 km · 5 mins' },
                    { label: 'Mira Road & Bhayandar Rail', dist: '2.4–3.5 km · 8–10 mins' },
                    { label: 'Dahisar Check Naka & Metro 7', dist: '3.5–4.3 km · 10 mins' },
                    { label: 'Sanjay Gandhi National Park / Borivali', dist: '6.8–7.6 km · 15 mins' },
                    { label: 'Ghodbunder Rd → Thane West', dist: '5.6–8.8 km · 15–18 mins' },
                    { label: 'CSMIA International Airport', dist: '26 km · ~38 mins' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: 12,
                        paddingBottom: 5,
                        borderBottom: '1px solid var(--border-paper-subtle)',
                        fontSize: 12.2,
                      }}
                    >
                      <span style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>{item.label}</span>
                      <span style={{ color: '#2b2e36', fontWeight: 600, whiteSpace: 'nowrap' }}>{item.dist}</span>
                    </div>
                  ))}
                </div>

                <div>
                  <button
                    id="overview-launch-3d-map-btn"
                    type="button"
                    className="paper-pill active"
                    style={{
                      padding: '10px 20px',
                      fontSize: 12,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: '#171a20',
                      borderColor: '#171a20',
                    }}
                    onClick={() => {
                      onClose();
                      onNavigate('location');
                    }}
                  >
                    <span>Explore 5–10 km 3D City Map</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>

              <div
                className="paper-frame"
                style={{
                  background: '#f2efe7',
                  borderColor: 'rgba(23, 26, 32, 0.22)',
                  padding: 0,
                  overflow: 'hidden',
                  position: 'relative',
                  minHeight: 410,
                  display: 'flex',
                }}
              >
                <svg
                  viewBox="0 0 800 620"
                  width="100%"
                  height="100%"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', flex: 1, background: '#f2efe7' }}
                  aria-label="Salasar Ekaanta 5 to 10 km Monochrome Ink Sketch Cartography Map"
                >
                  <defs>
                    <pattern id="sketchWaterHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
                      <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(23,26,32,0.14)" strokeWidth="1" />
                    </pattern>
                    <pattern id="sketchHillHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
                      <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(23,26,32,0.10)" strokeWidth="1" />
                    </pattern>
                  </defs>

                  {/* Land Base */}
                  <rect x="0" y="0" width="800" height="620" fill="#f3f0e8" />

                  {/* Arabian Sea & Vasai Creek with Sketched Hatching */}
                  <path
                    d="M 0 0 L 800 0 L 800 115 L 620 135 L 485 170 L 380 220 L 245 205 L 155 245 L 115 360 L 185 450 L 95 620 L 0 620 Z"
                    fill="#e3e0d6"
                  />
                  <path
                    d="M 0 0 L 800 0 L 800 115 L 620 135 L 485 170 L 380 220 L 245 205 L 155 245 L 115 360 L 185 450 L 95 620 L 0 620 Z"
                    fill="url(#sketchWaterHatch)"
                    stroke="#2b2f38"
                    strokeWidth="1.5"
                  />
                  {/* Coastline Contour Shadow */}
                  <path
                    d="M 800 122 L 624 142 L 488 177 L 382 227 L 247 212 L 161 251 L 122 361 L 192 451 L 103 620"
                    stroke="rgba(23,26,32,0.22)"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                    fill="none"
                  />

                  {/* Vasai-Naigaon North Shore */}
                  <path
                    d="M 220 0 L 800 0 L 800 88 L 625 95 L 470 120 L 320 65 L 220 0 Z"
                    fill="#f6f4ee"
                    stroke="#2b2f38"
                    strokeWidth="1.3"
                  />

                  {/* SGNP Forest Sketch Shading on East */}
                  <path
                    d="M 605 240 Q 675 305 715 445 L 800 480 L 800 225 Z"
                    fill="url(#sketchHillHatch)"
                    stroke="rgba(23,26,32,0.18)"
                    strokeDasharray="4 4"
                  />

                  {/* Secondary Local Road Sketch Grid */}
                  <g stroke="rgba(23,26,32,0.18)" strokeWidth="1" fill="none">
                    <path d="M 160 270 L 420 275 L 555 250" />
                    <path d="M 210 330 L 470 335 L 640 315" />
                    <path d="M 250 400 L 520 420 L 700 410" />
                    <path d="M 260 220 L 235 450 L 220 610" />
                    <path d="M 330 225 L 340 430 L 365 610" />
                    <path d="M 410 210 L 435 430 L 460 610" />
                  </g>

                  {/* Western Railway Corridor */}
                  <path
                    d="M 325 18 L 285 190 L 248 335 L 228 495 L 210 610"
                    stroke="#4a4e58"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    fill="none"
                  />
                  {/* Western Express Highway (NH-48) Double Ink Stroke */}
                  <path
                    d="M 650 18 L 615 110 L 575 185 L 505 260 L 472 375 L 448 490 L 432 612"
                    stroke="#171a20"
                    strokeWidth="4.2"
                    fill="none"
                  />
                  <path
                    d="M 650 18 L 615 110 L 575 185 L 505 260 L 472 375 L 448 490 L 432 612"
                    stroke="#f3f0e8"
                    strokeWidth="1.2"
                    fill="none"
                  />
                  {/* Ghodbunder Road to Thane West */}
                  <path d="M 575 185 Q 645 315 735 555" stroke="#1f232b" strokeWidth="2.8" fill="none" />

                  {/* Metro Line 9 Alignment */}
                  <path
                    d="M 432 612 L 452 465 L 472 355 L 375 290 L 265 240"
                    stroke="#2b2f38"
                    strokeWidth="2.2"
                    strokeDasharray="3 4"
                    fill="none"
                  />

                  {/* Compass Drafting Circles (5 km & 8 km) */}
                  <circle cx="388" cy="292" r="88" stroke="rgba(23,26,32,0.34)" strokeDasharray="4 4" fill="none" />
                  <circle cx="388" cy="292" r="185" stroke="rgba(23,26,32,0.22)" strokeDasharray="5 5" fill="none" />

                  {/* Monochrome Ink Cartography Labels */}
                  <text x="64" y="132" fill="#2c3038" fontSize="11.5" fontWeight="600" letterSpacing="3">ARABIAN SEA</text>
                  <text x="318" y="128" fill="#2c3038" fontSize="11" fontWeight="600" letterSpacing="2">VASAI CREEK</text>
                  <text x="455" y="45" fill="#171a20" fontSize="11" fontWeight="600" letterSpacing="2">VASAI · NAIGAON (6 KM)</text>
                  <text x="468" y="218" fill="#171a20" fontSize="10.5" fontWeight="600" letterSpacing="1.6">HOTEL FOUNTAIN · NH-48</text>
                  <text x="530" y="390" fill="#2c3038" fontSize="10.5" fontWeight="600" letterSpacing="1.6">SGNP HILLS · GHODBUNDER</text>
                  <text x="598" y="510" fill="#171a20" fontSize="10.5" fontWeight="600" letterSpacing="1.6">THANE WEST (8 KM)</text>
                  <text x="458" y="540" fill="#2c3038" fontSize="10.5" fontWeight="600" letterSpacing="1.6">DAHISAR · BORIVALI (5–7 KM)</text>
                  <text x="148" y="280" fill="#2c3038" fontSize="10.5" fontWeight="600" letterSpacing="1.6">BHAYANDAR · UTTAN</text>
                  <text x="242" y="368" fill="#3a3f4a" fontSize="10" fontWeight="500" letterSpacing="1.4">MIRA RD STN</text>
                  <text x="380" y="405" fill="#171a20" fontSize="10" fontWeight="600" letterSpacing="1.4">METRO LINE 9</text>

                  {/* Site Compass Pin */}
                  <circle cx="388" cy="292" r="14" fill="rgba(23,26,32,0.12)" stroke="#171a20" strokeWidth="1" />
                  <circle cx="388" cy="292" r="5.5" fill="#171a20" stroke="#f3f0e8" strokeWidth="2" />
                  <text x="404" y="287" fill="#4e535e" fontSize="9.5" fontWeight="600" letterSpacing="2">KANAKIA · TRAFFIC GARDEN</text>
                  <text x="404" y="304" fill="#171a20" fontSize="15.5" fontWeight="700" letterSpacing="2.4">SALASAR EKAANTA</text>
                </svg>
              </div>
            </div>
          )}

          {/* 10 · HERITAGE TRIPTYCH — "EVERY LANDMARK LEADS TO A RARER ONE" */}
          {currentChapter.id === 'legacy' && (
            <div
              key="legacy"
              id="overview-chapter-legacy"
              className={`overview-slide-inner split-right-schedule ${slideDir === 'prev' ? 'is-prev' : ''}`}
              style={{
                gridTemplateColumns: 'minmax(320px, 60%) minmax(0, 1fr)',
                gap: 'clamp(24px, 3.6vw, 48px)',
                alignItems: 'center',
              }}
            >
              <div className="overview-triptych">
                {[
                  {
                    title: 'SALASAR EKAANTA',
                    sub: 'OPP. TRAFFIC GARDEN',
                    img: './assets/02_Exterior/EKAANTA_LONGSHOT_01.jpg',
                  },
                  {
                    title: 'DRSTIH PANORAMA',
                    sub: 'VASAI CREEK & SGNP',
                    img: './assets/02_Exterior/EKANTA_Aerial01.jpg',
                  },
                  {
                    title: 'GAGANA SKY TERRACE',
                    sub: 'LEVEL 35 CROWN',
                    img: './assets/02_Exterior/TERRACE_AMENITIES_04.jpg',
                  },
                ].map((panel) => (
                  <div key={panel.title} className="overview-triptych__col">
                    <img src={panel.img} alt={panel.title} />
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        padding: '12px 10px 26px',
                        background: 'linear-gradient(to bottom, rgba(246,244,239,0.92), transparent)',
                        color: '#171a20',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em' }}>{panel.title}</div>
                      <div style={{ fontSize: 8.5, letterSpacing: '0.16em', color: '#4e535e', marginTop: 2 }}>{panel.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'right' }}>
                <div>
                  <span className="eyebrow-paper" style={{ color: '#4e535e' }}>
                    Since 1982 · {projectData.project.launchTimeline}
                  </span>
                  <h3
                    className="font-geometric"
                    style={{
                      fontSize: 'clamp(22px, 2.2vw, 30px)',
                      fontWeight: 500,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-primary)',
                      lineHeight: 1.38,
                      marginTop: 8,
                    }}
                  >
                    Every Landmark
                    <br />
                    Leads To A Rarer One
                  </h3>
                  <p
                    className="font-geometric"
                    style={{
                      fontSize: 13.5,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: '#343842',
                      fontWeight: 600,
                      marginTop: 10,
                      lineHeight: 1.5,
                    }}
                  >
                    Ekaanta Is The Pinnacle Of Our
                    <br />
                    40-Year Journey In Mira Road
                  </p>
                </div>

                <div className="paper-frame" style={{ padding: 16, textAlign: 'left', display: 'grid', gap: 8, borderColor: 'rgba(23, 26, 32, 0.16)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-secondary)' }}>
                    <MapPin size={13} style={{ color: '#171a20', flexShrink: 0 }} />
                    <span>{projectData.project.location}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    <strong>Developers:</strong> {projectData.project.developer} · <strong>Partner:</strong> NAAUV
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    <strong>Private Preview Desk:</strong>{' '}
                    <span style={{ color: '#171a20', fontWeight: 600 }}>
                      {projectData.project.enquiryPhones.join(' · ')}
                    </span>
                  </div>
                  <div>
                    <a
                      href={projectData.project.reraPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="paper-pill"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5 }}
                    >
                      <span>{projectData.project.reraNumber}</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className="paper-pill active"
                    style={{ background: '#171a20', borderColor: '#171a20' }}
                    onClick={() => {
                      onClose();
                      onNavigate('floorplans');
                    }}
                  >
                    Floor Plans &amp; Isometric
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('views360');
                    }}
                  >
                    360° Views &amp; Film
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('location');
                    }}
                  >
                    5–10 km 3D Map
                  </button>
                  <button
                    type="button"
                    className="paper-pill"
                    onClick={() => {
                      onClose();
                      onNavigate('brochure');
                    }}
                  >
                    Book Site Visit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Scrub Bar + Scroll Cue + Prev/Next Controls + 3 Monochrome Swatches */}
        <footer className="overview-bottom-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              id="overview-prev-btn"
              type="button"
              className="zoom-circle-btn"
              onClick={goPrev}
              aria-label="Previous chapter"
              title="Previous chapter (Scroll Up / Left arrow)"
            >
              <ChevronLeft size={15} />
            </button>
            <span
              className="font-geometric"
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--ink-primary)',
                whiteSpace: 'nowrap',
              }}
            >
              {currentChapter.code} / {String(CHAPTERS.length).padStart(2, '0')} · {currentChapter.label}
            </span>
            <button
              id="overview-next-btn"
              type="button"
              className="zoom-circle-btn"
              onClick={goNext}
              aria-label="Next chapter"
              title="Next chapter (Scroll Down / Right arrow)"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="overview-progress-segments" role="tablist" aria-label="Chapter progress">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === chapterIndex;
              const visited = idx < chapterIndex;
              return (
                <button
                  key={ch.id}
                  id={`overview-prog-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to ${ch.label}`}
                  title={`${ch.code} · ${ch.label}`}
                  className={`overview-progress-seg ${active ? 'active' : ''} ${visited ? 'visited' : ''}`}
                  onClick={() => jumpToIndex(idx)}
                >
                  <span className="overview-progress-seg__bar" />
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="overview-scroll-hint">Scroll Mouse · ← / →</span>
            <div className="overview-swatch-group" aria-label="Featured chapter shortcuts">
              {(
                [
                  { target: 'perfected' as const, label: 'Architecture, Perfected', src: './assets/02_Exterior/EKAANTA_LONGSHOT_01.jpg' },
                  { target: 'connectivity' as const, label: 'Connectivity Map (5–10 km)', src: './assets/02_Exterior/EKANTA_Aerial02.jpg' },
                  { target: 'legacy' as const, label: 'Legacy Journey', src: './assets/02_Exterior/TERRACE_AMENITIES_04.jpg' },
                ] as const
              ).map((swatch, sIdx) => {
                const active = currentChapter.id === swatch.target;
                return (
                  <button
                    key={swatch.target}
                    id={`overview-swatch-${sIdx}`}
                    type="button"
                    className={`overview-swatch-btn ${active ? 'active' : ''}`}
                    onClick={() => selectChapterById(swatch.target)}
                    title={swatch.label}
                    aria-label={swatch.label}
                  >
                    <img
                      src={swatch.src}
                      alt={swatch.label}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
};

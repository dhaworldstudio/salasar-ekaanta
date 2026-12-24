import React, { useState } from 'react';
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
} from 'lucide-react';
import { projectData } from '../data/projectData';
import type { DockTab } from './BottomDock';

interface OverviewDrawerProps {
  onClose: () => void;
  onNavigate: (tab: DockTab) => void;
}

export const OverviewDrawer: React.FC<OverviewDrawerProps> = ({ onClose, onNavigate }) => {
  const [activeSanctuary, setActiveSanctuary] = useState<string>(projectData.sanctuaries[0].id);
  const [overviewChapter, setOverviewChapter] = useState<'vision' | 'connectivity'>('vision');
  const [copiedAddr, setCopiedAddr] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`Salasar Ekaanta, ${projectData.project.location}`);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <section
        id="overview-drawer"
        className="overview-drawer paper-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Salasar Ekaanta Project Philosophy and Full Specifications"
      >
        {/* Top-Right Close Button (Rustomjee Circular Obsidian Close) */}
        <header className="paper-header" style={{ borderBottom: '1px solid var(--border-paper-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img
              src={projectData.branding.projectLogoPng}
              alt="Salasar Ekaanta"
              style={{
                height: 36,
                width: 'auto',
                padding: 4,
                borderRadius: 6,
                background: '#17191f',
              }}
            />
            <div>
              <span className="eyebrow-paper">Grham Śānte Nivāsa · {projectData.project.launchTimeline}</span>
              <h2
                className="font-geometric"
                style={{ fontSize: 22, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' }}
              >
                {projectData.project.name}
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', gap: 4, padding: 3, borderRadius: 999, background: 'rgba(23,26,32,0.06)' }}>
              <button
                id="overview-tab-vision"
                type="button"
                className={`paper-pill ${overviewChapter === 'vision' ? 'active' : ''}`}
                style={{ padding: '5px 12px', fontSize: 11.5 }}
                onClick={() => setOverviewChapter('vision')}
              >
                Vision &amp; Sanctuaries
              </button>
              <button
                id="overview-tab-connectivity"
                type="button"
                className={`paper-pill ${overviewChapter === 'connectivity' ? 'active' : ''}`}
                style={{ padding: '5px 12px', fontSize: 11.5 }}
                onClick={() => setOverviewChapter('connectivity')}
              >
                Connectivity Map (5–10 km)
              </button>
            </div>
            <a
              href={projectData.project.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="paper-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <ExternalLink size={12} />
              <span>Google Maps Pin</span>
            </a>
            <button
              type="button"
              className="paper-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              onClick={() => void handleCopyAddress()}
            >
              {copiedAddr ? <Check size={12} style={{ color: '#8f6922' }} /> : <Copy size={12} />}
              <span>{copiedAddr ? 'Address Copied' : 'Copy Address'}</span>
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

        {/* Full-Screen Editorial Split Matching Reference Layout */}
        {overviewChapter === 'connectivity' ? (
          <div
            id="overview-connectivity-chapter"
            className="paper-body thin-scrollbar split-left-nav"
            style={{
              gridTemplateColumns: 'minmax(300px, 38%) minmax(0, 1fr)',
              gap: 32,
              paddingTop: 22,
              paddingBottom: 24,
              alignItems: 'stretch',
            }}
          >
            {/* Left Editorial Distances Column (Matching Rustomjee Reference Video) */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
              <div>
                <span className="eyebrow-paper">5–10 km MMR Growth Matrix</span>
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
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 12, lineHeight: 1.65 }}>
                  Directly opposite Traffic Garden in Kanakia, Mira Road East anchors fast regional links across
                  Mumbai Metro Line 9, Western Express Highway (NH-48), Western Suburban Rail, Vasai Creek, and
                  Ghodbunder Road linking Thane, Borivali, and CSMIA.
                </p>
              </div>

              <div className="paper-frame" style={{ padding: '14px 18px', display: 'grid', gap: 7 }}>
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
                      paddingBottom: 6,
                      borderBottom: '1px solid var(--border-paper-subtle)',
                      fontSize: 12.5,
                    }}
                  >
                    <span style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>{item.label}</span>
                    <span style={{ color: '#8c6522', fontWeight: 600, whiteSpace: 'nowrap' }}>{item.dist}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  id="overview-launch-3d-map-btn"
                  type="button"
                  className="paper-pill active"
                  style={{ padding: '10px 20px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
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

            {/* Right Dark Stylized Cartographic Map (Rustomjee Reference) */}
            <div
              className="paper-frame"
              style={{
                background: '#131d28',
                padding: 0,
                overflow: 'hidden',
                position: 'relative',
                minHeight: 420,
                display: 'flex',
              }}
            >
              <svg
                viewBox="0 0 800 620"
                width="100%"
                height="100%"
                preserveAspectRatio="xMidYMid meet"
                style={{ display: 'block', flex: 1, background: '#131d28' }}
                aria-label="Salasar Ekaanta 5 to 10 km Coastal and Expressway Connectivity Vector Map"
              >
                <defs>
                  <radialGradient id="creekWaterGrad" cx="25%" cy="22%" r="75%">
                    <stop offset="0%" stopColor="#f3f1ea" />
                    <stop offset="100%" stopColor="#dfddd4" />
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="800" height="620" fill="#131d28" />
                <path
                  d="M 0 0 L 800 0 L 800 115 L 620 135 L 485 170 L 380 220 L 245 205 L 155 245 L 115 360 L 185 450 L 95 620 L 0 620 Z"
                  fill="url(#creekWaterGrad)"
                />
                <path d="M 220 0 L 800 0 L 800 88 L 625 95 L 470 120 L 320 65 L 220 0 Z" fill="#182534" />

                <g stroke="rgba(255,255,255,0.08)" strokeWidth="1" fill="none">
                  <path d="M 160 270 L 420 275 L 555 250" />
                  <path d="M 210 330 L 470 335 L 640 315" />
                  <path d="M 250 400 L 520 420 L 700 410" />
                  <path d="M 260 220 L 235 450 L 220 610" />
                  <path d="M 330 225 L 340 430 L 365 610" />
                  <path d="M 410 210 L 435 430 L 460 610" />
                </g>

                <path
                  d="M 325 18 L 285 190 L 248 335 L 228 495 L 210 610"
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                  strokeDasharray="6 5"
                  fill="none"
                />
                <path
                  d="M 650 18 L 615 110 L 575 185 L 505 260 L 472 375 L 448 490 L 432 612"
                  stroke="#d5ae82"
                  strokeWidth="3.5"
                  fill="none"
                />
                <path
                  d="M 575 185 Q 645 315 735 555"
                  stroke="#d5ae82"
                  strokeWidth="2.8"
                  fill="none"
                />
                <path
                  d="M 432 612 L 452 465 L 472 355 L 375 290 L 265 240"
                  stroke="#fb7185"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                  fill="none"
                />

                <circle cx="388" cy="292" r="88" stroke="rgba(213,174,130,0.34)" strokeDasharray="4 4" fill="none" />
                <circle cx="388" cy="292" r="185" stroke="rgba(213,174,130,0.22)" strokeDasharray="5 5" fill="none" />

                <text x="64" y="132" fill="#171a20" fontSize="12" fontWeight="600" letterSpacing="3">ARABIAN SEA</text>
                <text x="318" y="128" fill="#171a20" fontSize="11" fontWeight="600" letterSpacing="2">VASAI CREEK</text>
                <text x="455" y="45" fill="#d5ae82" fontSize="11" fontWeight="600" letterSpacing="2">VASAI · NAIGAON (6 KM)</text>
                <text x="468" y="218" fill="#f6f4ef" fontSize="10.5" fontWeight="600" letterSpacing="1.6">HOTEL FOUNTAIN · NH-48</text>
                <text x="530" y="390" fill="#f6f4ef" fontSize="10.5" fontWeight="600" letterSpacing="1.6">SGNP HILLS · GHODBUNDER</text>
                <text x="598" y="510" fill="#d5ae82" fontSize="10.5" fontWeight="600" letterSpacing="1.6">THANE WEST (8 KM)</text>
                <text x="458" y="540" fill="#f6f4ef" fontSize="10.5" fontWeight="600" letterSpacing="1.6">DAHISAR · BORIVALI (5–7 KM)</text>
                <text x="148" y="280" fill="#f6f4ef" fontSize="10.5" fontWeight="600" letterSpacing="1.6">BHAYANDAR · UTTAN</text>
                <text x="242" y="368" fill="#f6f4ef" fontSize="10" fontWeight="500" letterSpacing="1.4">MIRA RD STN</text>
                <text x="380" y="405" fill="#fb7185" fontSize="10" fontWeight="600" letterSpacing="1.4">METRO LINE 9</text>

                <circle cx="388" cy="292" r="14" fill="rgba(213,174,130,0.28)" />
                <circle cx="388" cy="292" r="6" fill="#ffffff" stroke="#d5ae82" strokeWidth="2.5" />
                <text x="404" y="287" fill="#d5ae82" fontSize="10" fontWeight="600" letterSpacing="2">KANAKIA · TRAFFIC GARDEN</text>
                <text x="404" y="304" fill="#ffffff" fontSize="16" fontWeight="700" letterSpacing="2.5">SALASAR EKAANTA</text>
              </svg>
            </div>
          </div>
        ) : (
        <div
          className="paper-body thin-scrollbar split-left-nav"
          style={{
            gridTemplateColumns: 'minmax(300px, 42%) minmax(0, 1fr)',
            gap: 36,
            paddingTop: 22,
            paddingBottom: 24,
            alignItems: 'center',
          }}
        >
          {/* Left: Full Tower Visual Plate + Partner Signature */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%', minHeight: 360 }}>
            <div
              className="paper-frame"
              style={{
                flex: 1,
                minHeight: 320,
                overflow: 'hidden',
                position: 'relative',
                padding: 8,
              }}
            >
              <img
                src="./assets/02_Exterior/EKAANTA_LONGSHOT_01.jpg"
                alt="Salasar Ekaanta Tower Elevation"
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4, display: 'block' }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 18,
                  right: 18,
                  bottom: 18,
                  padding: '12px 16px',
                  borderRadius: 6,
                  background: 'rgba(18, 20, 25, 0.78)',
                  backdropFilter: 'blur(12px)',
                  color: '#fff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#d5ae82' }}>
                    Opp. Traffic Garden · Kanakia
                  </div>
                  <div className="font-display" style={{ fontSize: 20 }}>
                    35 Storeys · {projectData.project.launchTimeline}
                  </div>
                </div>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>Mira Road (East)</span>
              </div>
            </div>

            <div
              className="paper-frame"
              style={{
                padding: '14px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div className="eyebrow-paper" style={{ fontSize: 9.5 }}>
                  {projectData.project.developerLegacy}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-primary)', marginTop: 2 }}>
                  {projectData.project.developer}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                  Strategic Partner: <strong>NAAUV</strong> ·{' '}
                  <span style={{ color: '#8c6522', fontWeight: 600 }}>{projectData.project.enquiryPhones[0]}</span>
                </div>
              </div>
              <a
                href={projectData.project.reraPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="paper-pill"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <span>{projectData.project.reraNumber}</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </div>

          {/* Right: Editorial Philosophy + Key Architecture Matrix + 11 Sanctuaries */}
          <div
            className="thin-scrollbar"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              height: '100%',
              overflowY: 'auto',
              paddingRight: 6,
            }}
          >
            <div>
              <p
                className="font-display"
                style={{ fontSize: 34, fontStyle: 'italic', color: '#8c6522', lineHeight: 1.15 }}
              >
                &ldquo;Ekānte sukham āsyate&rdquo;
              </p>
              <p style={{ fontSize: 14.5, color: 'var(--ink-secondary)', marginTop: 10, lineHeight: 1.7 }}>
                Not a home of excess, but of space, clarity, and quiet luxury. Opposite Traffic Garden in Kanakia,
                Mira Road East, Salasar Ekaanta brings together just{' '}
                <strong style={{ color: 'var(--ink-primary)' }}>4 corner-free residences per floor</strong>, a 6-bay
                high-street retail promenade, an elevated 19-zone podium aqua sanctuary, two climate-controlled top-floor
                club levels, and the 13-zone Gagana Sky Terrace crowned under the stars.
              </p>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={13} style={{ color: '#8c6522', flexShrink: 0 }} />
                <span>{projectData.project.location}</span>
              </p>
            </div>

            {/* Key Specs 3x2 Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              {[
                { icon: Building2, label: 'Elevation', value: '35 Storeys + Crown' },
                { icon: Layers, label: 'Typical Plate', value: '4 Residences / Floor' },
                { icon: Award, label: 'Configurations', value: '2 BHK (500+) & 3 BHK (825+)' },
                { icon: Sparkles, label: 'Amenities', value: '30+ Lifestyle Zones' },
                { icon: Calendar, label: 'Launch Window', value: projectData.project.launchTimeline },
                { icon: Phone, label: 'Vertical Core', value: '3 Passenger + 1 Service Lift' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="paper-frame" style={{ padding: '12px 14px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      color: '#8c6522',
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

            {/* 11 Amenity Sanctuaries Explorer */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                <span className="eyebrow-paper">Pūrnatvāya Kalpitam · 11 Sanctuaries</span>
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Select any sanctuary</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {projectData.sanctuaries.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`paper-pill ${activeSanctuary === s.id ? 'active' : ''}`}
                    onClick={() => setActiveSanctuary(s.id)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>

              {(() => {
                const s =
                  projectData.sanctuaries.find((x) => x.id === activeSanctuary) ?? projectData.sanctuaries[0];
                return (
                  <div className="paper-frame" style={{ padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                      <span className="font-display" style={{ fontSize: 24, fontWeight: 600, color: '#8c6522' }}>
                        {s.name}
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-primary)' }}>{s.subtitle}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 6, lineHeight: 1.55 }}>
                      {s.description}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {s.items.map((item) => (
                        <span
                          key={item}
                          style={{
                            fontSize: 11,
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: 'rgba(184, 145, 70, 0.1)',
                            border: '1px solid rgba(184, 145, 70, 0.35)',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Bottom Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
              <button
                type="button"
                className="paper-pill active"
                style={{ padding: '10px 20px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={() => {
                  onClose();
                  onNavigate('floorplans');
                }}
              >
                <span>Explore Floor Plans &amp; Isometric</span>
                <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                className="paper-pill"
                style={{ padding: '10px 18px', fontSize: 12 }}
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
                style={{ padding: '10px 18px', fontSize: 12 }}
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
                style={{ padding: '10px 18px', fontSize: 12 }}
                onClick={() => {
                  onClose();
                  onNavigate('brochure');
                }}
              >
                Documents &amp; Site Visit
              </button>
            </div>
          </div>
        </div>
        )}
      </section>
    </div>
  );
};

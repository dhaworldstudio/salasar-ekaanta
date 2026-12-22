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

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
                  onNavigate('brochure');
                }}
              >
                Documents &amp; Site Visit
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

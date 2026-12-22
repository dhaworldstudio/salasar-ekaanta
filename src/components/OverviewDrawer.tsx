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
      // ignore clipboard block
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        id="overview-drawer"
        className="overview-drawer glass-panel thin-scrollbar"
        onClick={(e) => e.stopPropagation()}
        aria-label="Salasar Ekaanta Project Overview and Specifications"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div>
            <span className="eyebrow">Grham Śānte Nivāsa · {projectData.project.launchTimeline}</span>
            <h2 className="font-display" style={{ fontSize: 34, fontWeight: 500, marginTop: 4 }}>
              {projectData.project.name}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
              <span>{projectData.project.location}</span>
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <a
                href={projectData.project.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-secondary"
                style={{ padding: '5px 10px', fontSize: 11 }}
              >
                <ExternalLink size={11} />
                <span>Google Maps Pin</span>
              </a>
              <button
                type="button"
                className="cta-secondary"
                style={{ padding: '5px 10px', fontSize: 11 }}
                onClick={() => void handleCopyAddress()}
              >
                {copiedAddr ? <Check size={11} style={{ color: 'var(--accent-gold)' }} /> : <Copy size={11} />}
                <span>{copiedAddr ? 'Address Copied' : 'Copy Address'}</span>
              </button>
            </div>
          </div>
          <button
            id="close-overview-btn"
            type="button"
            className="close-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close overview"
            style={{ position: 'relative', zIndex: 5 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Philosophy Banner */}
        <div
          style={{
            marginTop: 20,
            padding: 18,
            borderRadius: 16,
            background: 'linear-gradient(135deg, rgba(84,52,39,0.52), rgba(20,16,14,0.85))',
            border: '1px solid var(--border-gold)',
          }}
        >
          <p className="font-display" style={{ fontSize: 22, fontStyle: 'italic', color: 'var(--accent-gold)' }}>
            &ldquo;Ekānte sukham āsyate&rdquo;
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 6, lineHeight: 1.6 }}>
            Not a home of excess, but of space, clarity, and quiet luxury. A 35-storey signature tower featuring just 4 residences per floor (2 × 2 BHK &amp; 2 × 3 BHK), a 6-bay high-street retail boulevard, podium water sanctuaries, and a skyward rooftop club.
          </p>
        </div>

        {/* Key Tower Specifications Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 10,
            marginTop: 18,
          }}
        >
          {[
            { icon: Building2, label: 'Elevation', value: '35 Storeys + Crown' },
            { icon: Layers, label: 'Floor Plate', value: '4 Residences / Floor' },
            { icon: Sparkles, label: 'Lifestyle', value: '30+ Curated Amenities' },
            { icon: Calendar, label: 'Timeline', value: projectData.project.launchTimeline },
            { icon: Award, label: 'Residences', value: '2 BHK (500+) & 3 BHK (825+)' },
            { icon: Building2, label: 'Vertical Core', value: '3 Passenger + 1 Service Lift' },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              style={{
                padding: '12px 13px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-gold)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                <Icon size={13} />
                <span>{label}</span>
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 5 }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Developer, Partners & MahaRERA */}
        <div
          style={{
            marginTop: 18,
            padding: 16,
            borderRadius: 16,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="eyebrow" style={{ fontSize: 10 }}>Development Partners</div>
          <div style={{ marginTop: 8, fontSize: 14, fontWeight: 600 }}>
            {projectData.project.developer}
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 5, lineHeight: 1.55 }}>
            Salasar Group (Since 1982) contributes a 40-year legacy of thoughtfully planned homes, joined by Maxus Realty&apos;s market insight and scale.
          </p>
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>
              Strategic Partner: <strong style={{ color: 'var(--text-primary)' }}>NAAUV</strong>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent-gold)' }}>
              <Phone size={12} /> {projectData.project.enquiryPhones[0]}
            </span>
          </div>
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{projectData.project.reraNumber}</span>
            <a
              href={projectData.project.reraPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: 11.5, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <span>MahaRERA Portal</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </div>

        {/* 11 Amenity Sanctuaries Accordion */}
        <div style={{ marginTop: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
            <span className="eyebrow">Pūrnatvāya Kalpitam · 11 Sanctuaries</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>30+ Amenities</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {projectData.sanctuaries.map((s) => {
              const isOpen = activeSanctuary === s.id;
              return (
                <div
                  key={s.id}
                  style={{
                    borderRadius: 14,
                    border: `1px solid ${isOpen ? 'var(--border-gold)' : 'var(--border-subtle)'}`,
                    background: isOpen ? 'rgba(213, 174, 130, 0.08)' : 'rgba(255,255,255,0.03)',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSanctuary(isOpen ? '' : s.id)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <span className="font-display" style={{ fontSize: 20, color: 'var(--accent-gold)' }}>
                        {s.name}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 10 }}>
                        {s.subtitle}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 14px 14px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      <p style={{ lineHeight: 1.5, marginBottom: 8 }}>{s.description}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {s.items.map((item) => (
                          <span
                            key={item}
                            style={{
                              fontSize: 11,
                              padding: '4px 10px',
                              borderRadius: 999,
                              background: 'rgba(0,0,0,0.35)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Navigation CTAs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 22, paddingBottom: 12 }}>
          <button
            type="button"
            className="cta-primary"
            onClick={() => {
              onClose();
              onNavigate('floorplans');
            }}
          >
            <span>Plans &amp; Isometric</span>
            <ArrowUpRight size={15} />
          </button>
          <button
            type="button"
            className="cta-secondary"
            onClick={() => {
              onClose();
              onNavigate('views360');
            }}
          >
            <span>360° &amp; Walkthrough</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

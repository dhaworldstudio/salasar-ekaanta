import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  FileText,
  Phone,
  CheckCircle2,
  Calendar,
  Eye,
  MapPin,
  Copy,
  Check,
} from 'lucide-react';
import { projectData } from '../data/projectData';

interface BrochureEnquiryModalProps {
  initialFloorNote?: string;
  onClose: () => void;
}

export const BrochureEnquiryModal: React.FC<BrochureEnquiryModalProps> = ({
  initialFloorNote = '',
  onClose,
}) => {
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [config, setConfig] = useState<'2 BHK' | '3 BHK' | 'General Enquiry'>('3 BHK');
  const [visitDate, setVisitDate] = useState('');
  const [notes, setNotes] = useState(initialFloorNote);
  const [authorized, setAuthorized] = useState(true);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`Salasar Ekaanta, ${projectData.project.location}`);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !authorized) return;
    const refId = `EK-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      const existing = JSON.parse(localStorage.getItem('ekaanta_enquiries') || '[]');
      existing.push({
        refId,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        config,
        visitDate,
        notes: notes.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('ekaanta_enquiries', JSON.stringify(existing));
    } catch {
      // ignore storage restriction
    }
    setSubmittedRef(refId);
  };

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="brochure-enquiry-modal"
        className="fullscreen-modal paper-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Documents, Official E-Brochure and Private Site Visit Enquiry"
      >
        {/* Top Centered Rustomjee DOCUMENTS Masthead + Right Circular Close */}
        <header
          className="paper-header"
          style={{
            position: 'relative',
            justifyContent: 'center',
            paddingTop: 22,
            paddingBottom: 14,
            borderBottom: '1px solid var(--border-paper-subtle)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h2
              className="font-geometric"
              style={{
                fontSize: 'clamp(22px, 2.2vw, 30px)',
                fontWeight: 500,
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                color: 'var(--ink-primary)',
              }}
            >
              DOCUMENTS
            </h2>
            <div
              style={{
                width: 68,
                height: 2,
                background: '#b89146',
                margin: '6px auto 6px',
              }}
            />
            <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
              Official E-Brochure, {projectData.project.launchTimeline} Portfolio &amp; Private Site Visit Desk
            </p>
          </div>

          <button
            type="button"
            className="paper-close-btn"
            onClick={onClose}
            aria-label="Close documents and enquiry"
            style={{ position: 'absolute', right: 24, top: 18 }}
          >
            <X size={18} />
          </button>
        </header>

        <div className="paper-body thin-scrollbar" style={{ paddingTop: 22, paddingBottom: 24 }}>
          <div
            className="split-equal"
            style={{ maxWidth: 1320, margin: '0 auto', height: '100%', alignItems: 'stretch' }}
          >
            {/* Left: Documents & Inline PDF Viewer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                className="paper-frame"
                style={{
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  flex: showPdfPreview ? 1 : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        background: 'rgba(184, 145, 70, 0.12)',
                        border: '1px solid var(--border-paper-gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#9c752b',
                      }}
                    >
                      <FileText size={24} />
                    </div>
                    <div>
                      <div className="eyebrow-paper" style={{ fontSize: 10 }}>19-Page Collector Edition PDF</div>
                      <h3 className="font-display" style={{ fontSize: 25, fontWeight: 600, color: 'var(--ink-primary)' }}>
                        {projectData.brochure.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {showPdfPreview ? (
                  <iframe
                    title="Salasar Ekaanta Official Brochure Preview"
                    src={projectData.brochure.file}
                    style={{
                      width: '100%',
                      flex: 1,
                      minHeight: 380,
                      borderRadius: 8,
                      border: '1px solid var(--border-paper-subtle)',
                      background: '#202227',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      position: 'relative',
                      height: 260,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: '1px solid var(--border-paper-subtle)',
                    }}
                  >
                    <img
                      src="./assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE.jpg"
                      alt="Salasar Ekaanta Official Brochure Cover"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to top, rgba(16,18,22,0.88), transparent 60%)',
                        display: 'flex',
                        alignItems: 'flex-end',
                        padding: 18,
                      }}
                    >
                      <div style={{ fontSize: 13, color: '#f5efe6', lineHeight: 1.5 }}>
                        Includes complete amenity sanctuaries (Aqua to Drstih), dimensioned 2 BHK &amp; 3 BHK layouts,
                        podium &amp; terrace master plans, and Salasar × Maxus legacy.
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={projectData.brochure.file}
                    download="Salasar-Ekaanta-Brochure.pdf"
                    className="paper-pill active"
                    style={{
                      flex: 1,
                      minWidth: 180,
                      padding: '12px 18px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      fontSize: 12,
                    }}
                  >
                    <Download size={16} />
                    <span>Download E-Brochure</span>
                  </a>
                  <button
                    type="button"
                    className="paper-pill"
                    style={{
                      padding: '12px 18px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12,
                    }}
                    onClick={() => setShowPdfPreview((p) => !p)}
                  >
                    <Eye size={16} />
                    <span>{showPdfPreview ? 'Hide Preview' : 'Preview PDF'}</span>
                  </button>
                </div>
              </div>

              <div className="paper-frame" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="eyebrow-paper" style={{ fontSize: 10 }}>Official Sales Desk · Strategic Partner NAAUV</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {projectData.project.enquiryPhones.map((ph) => (
                    <a
                      key={ph}
                      href={`tel:${ph.replace(/\s+/g, '')}`}
                      className="paper-pill"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <Phone size={13} style={{ color: '#9c752b' }} />
                      <span>{ph}</span>
                    </a>
                  ))}
                  <a
                    href={projectData.project.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="paper-pill"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <MapPin size={13} style={{ color: '#9c752b' }} />
                    <span>Google Maps</span>
                  </a>
                  <button
                    type="button"
                    className="paper-pill"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={() => void handleCopyAddress()}
                  >
                    {copiedAddr ? <Check size={13} style={{ color: '#9c752b' }} /> : <Copy size={13} />}
                    <span>{copiedAddr ? 'Copied' : 'Copy Address'}</span>
                  </button>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  Site Address: {projectData.project.location}
                </div>
              </div>
            </div>

            {/* Right: Private Site Visit Reservation Form */}
            <div
              className="paper-frame"
              style={{
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              {submittedRef ? (
                <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                  <CheckCircle2 size={48} style={{ color: '#9c752b', margin: '0 auto' }} />
                  <div className="eyebrow-paper" style={{ marginTop: 14 }}>Private Invitation Confirmed</div>
                  <h3 className="font-display" style={{ fontSize: 32, marginTop: 6, color: 'var(--ink-primary)' }}>
                    Welcome to {projectData.project.name}
                  </h3>
                  <p style={{ fontSize: 14, color: 'var(--ink-secondary)', marginTop: 10, lineHeight: 1.65 }}>
                    Thank you, <strong>{name}</strong>. Your private gallery walkthrough request for{' '}
                    <strong>{config}</strong> has been logged under reference{' '}
                    <strong style={{ color: '#8c6522' }}>{submittedRef}</strong>. Our senior relationship advisor
                    will reach out on <strong>{phone}</strong>.
                  </p>
                  <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <button type="button" className="paper-pill" onClick={() => setSubmittedRef(null)}>
                      Modify Request
                    </button>
                    <button type="button" className="paper-pill active" onClick={onClose}>
                      Return to Elevation View
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <span className="eyebrow-paper" style={{ fontSize: 10 }}>Priority Walkthrough</span>
                    <h3 className="font-display" style={{ fontSize: 28, fontWeight: 600, color: 'var(--ink-primary)', marginTop: 2 }}>
                      Enquire About EKAANTA
                    </h3>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 6 }}>
                      Preferred Residence Configuration
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {(['2 BHK', '3 BHK', 'General Enquiry'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`paper-pill ${config === opt ? 'active' : ''}`}
                          style={{ flex: 1, textAlign: 'center', padding: '9px 10px' }}
                          onClick={() => setConfig(opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label htmlFor="enquiry-name" style={{ display: 'block', fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                        Full Name *
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: '#ffffff',
                          border: '1px solid var(--border-paper-subtle)',
                          color: 'var(--ink-primary)',
                          fontSize: 13.5,
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="enquiry-phone" style={{ display: 'block', fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                        Mobile Number *
                      </label>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98200 00000"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: '#ffffff',
                          border: '1px solid var(--border-paper-subtle)',
                          color: 'var(--ink-primary)',
                          fontSize: 13.5,
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label htmlFor="enquiry-email" style={{ display: 'block', fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                        Email Address
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: '#ffffff',
                          border: '1px solid var(--border-paper-subtle)',
                          color: 'var(--ink-primary)',
                          fontSize: 13.5,
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="enquiry-date" style={{ display: 'block', fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                        Preferred Date
                      </label>
                      <input
                        id="enquiry-date"
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: '#ffffff',
                          border: '1px solid var(--border-paper-subtle)',
                          color: 'var(--ink-primary)',
                          fontSize: 13.5,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-notes" style={{ display: 'block', fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                      Floor Preference / Notes
                    </label>
                    <textarea
                      id="enquiry-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Higher-floor creek view 3 BHK or request sanctioned pricing sheet"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        background: '#ffffff',
                        border: '1px solid var(--border-paper-subtle)',
                        color: 'var(--ink-primary)',
                        fontSize: 13.5,
                        resize: 'none',
                      }}
                    />
                  </div>

                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, color: 'var(--ink-secondary)', cursor: 'pointer', lineHeight: 1.45 }}>
                    <input
                      type="checkbox"
                      checked={authorized}
                      onChange={(e) => setAuthorized(e.target.checked)}
                      required
                      style={{ marginTop: 2, accentColor: '#b89146' }}
                    />
                    <span>
                      I authorize the developer&apos;s residential advisory team to contact me via phone, email, or
                      messaging regarding Salasar Ekaanta.
                    </span>
                  </label>

                  <button
                    id="submit-enquiry-btn"
                    type="submit"
                    className="paper-pill active"
                    style={{
                      padding: '13px 20px',
                      fontSize: 12.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                    }}
                  >
                    <Calendar size={16} />
                    <span>Submit Private Enquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

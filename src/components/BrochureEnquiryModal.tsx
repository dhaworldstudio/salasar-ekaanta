import React, { useState } from 'react';
import { X, Download, FileText, Phone, CheckCircle2, Calendar, Eye } from 'lucide-react';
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
  const [config, setConfig] = useState<'2 BHK' | '3 BHK' | 'Both'>('3 BHK');
  const [visitDate, setVisitDate] = useState('');
  const [notes, setNotes] = useState(initialFloorNote);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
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
      // ignore storage errors
    }
    setSubmittedRef(refId);
  };

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <section
        id="brochure-enquiry-modal"
        className="modal-shell glass-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Official E-Brochure and Private Site Visit Enquiry"
      >
        <header className="modal-header">
          <div>
            <span className="eyebrow">Private Concierge · Sales Gallery</span>
            <h2 className="modal-title">Official E-Brochure &amp; Site Visit</h2>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close brochure and enquiry">
            <X size={18} />
          </button>
        </header>

        <div className="modal-body thin-scrollbar split-equal">
          {/* Left: Official E-Brochure Card & Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                borderRadius: 18,
                overflow: 'hidden',
                border: '1px solid var(--border-gold)',
                background: 'linear-gradient(155deg, rgba(84,52,39,0.55), rgba(14,16,22,0.92))',
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                flex: showPdfPreview ? 1 : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: 'rgba(213, 174, 130, 0.18)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-gold)',
                    }}
                  >
                    <FileText size={22} />
                  </div>
                  <div>
                    <div className="eyebrow" style={{ fontSize: 10 }}>19-Page Collector Edition PDF</div>
                    <h3 className="font-display" style={{ fontSize: 22, fontWeight: 500 }}>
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
                    minHeight: 340,
                    borderRadius: 12,
                    border: '1px solid var(--border-subtle)',
                    background: '#1a1a1a',
                  }}
                />
              ) : (
                <div
                  style={{
                    position: 'relative',
                    height: 220,
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <img
                    src="./assets/02_Exterior/EKAANTA_TOWER_HERO.jpg"
                    alt="Salasar Ekaanta Official Brochure Cover"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(10,11,14,0.88), transparent 60%)',
                      display: 'flex',
                      alignItems: 'flex-end',
                      padding: 16,
                    }}
                  >
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      Includes complete amenity sanctuaries (Aqua to Drstih), 2 BHK &amp; 3 BHK layouts, and developer legacy.
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  href={projectData.brochure.file}
                  download="Salasar-Ekaanta-Brochure.pdf"
                  className="cta-primary"
                  style={{ flex: 1, minWidth: 180 }}
                >
                  <Download size={16} />
                  <span>Download E-Brochure</span>
                </a>
                <button
                  type="button"
                  className="cta-secondary"
                  onClick={() => setShowPdfPreview((p) => !p)}
                >
                  <Eye size={16} />
                  <span>{showPdfPreview ? 'Hide Preview' : 'Preview PDF'}</span>
                </button>
              </div>
            </div>

            {/* Direct Sales Gallery Contacts */}
            <div
              style={{
                padding: 16,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div className="eyebrow" style={{ fontSize: 10 }}>Official Sales Desk · Strategic Partner NAAUV</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                {projectData.project.enquiryPhones.map((ph) => (
                  <a
                    key={ph}
                    href={`tel:${ph.replace(/\s+/g, '')}`}
                    className="cta-secondary"
                    style={{ padding: '8px 14px', fontSize: 12.5 }}
                  >
                    <Phone size={13} style={{ color: 'var(--accent-gold)' }} />
                    <span>{ph}</span>
                  </a>
                ))}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Site Address: {projectData.project.location}
              </div>
            </div>
          </div>

          {/* Right: Private Site Visit Reservation Form */}
          <div
            style={{
              borderRadius: 18,
              border: '1px solid var(--border-subtle)',
              background: 'rgba(255,255,255,0.03)',
              padding: 22,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            {submittedRef ? (
              <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                <CheckCircle2 size={46} style={{ color: 'var(--accent-gold)', margin: '0 auto' }} />
                <div className="eyebrow" style={{ marginTop: 14 }}>Private Invitation Confirmed</div>
                <h3 className="font-display" style={{ fontSize: 30, marginTop: 6 }}>
                  Welcome to {projectData.project.name}
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 10, lineHeight: 1.6 }}>
                  Thank you, <strong>{name}</strong>. Your private gallery walkthrough request for{' '}
                  <strong>{config}</strong> has been logged under reference{' '}
                  <strong style={{ color: 'var(--accent-gold)' }}>{submittedRef}</strong>. Our senior relationship advisor will reach out on{' '}
                  <strong>{phone}</strong>.
                </p>
                <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="cta-secondary" onClick={() => setSubmittedRef(null)}>
                    Modify Request
                  </button>
                  <button type="button" className="cta-primary" onClick={onClose}>
                    Return to 3D Stage
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <span className="eyebrow" style={{ fontSize: 10 }}>Priority Walkthrough</span>
                  <h3 className="font-display" style={{ fontSize: 26, fontWeight: 500, marginTop: 2 }}>
                    Schedule a Private Site Visit
                  </h3>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Preferred Residence Configuration
                  </label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {(['2 BHK', '3 BHK', 'Both'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`chip ${config === opt ? 'active' : ''}`}
                        style={{ flex: 1, textAlign: 'center' }}
                        onClick={() => setConfig(opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label htmlFor="enquiry-name" style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 5 }}>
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
                        borderRadius: 10,
                        background: 'rgba(0,0,0,0.35)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="enquiry-phone" style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 5 }}>
                      Mobile Number *
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: 'rgba(0,0,0,0.35)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: 13,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label htmlFor="enquiry-email" style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 5 }}>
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
                        borderRadius: 10,
                        background: 'rgba(0,0,0,0.35)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="enquiry-date" style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 5 }}>
                      Preferred Date
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="enquiry-date"
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: 'rgba(0,0,0,0.35)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: 13,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="enquiry-notes" style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 5 }}>
                    Floor Preference / Notes
                  </label>
                  <textarea
                    id="enquiry-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Higher-floor creek view 3 BHK or evening site visit"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'rgba(0,0,0,0.35)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: 13,
                      resize: 'none',
                    }}
                  />
                </div>

                <button id="submit-enquiry-btn" type="submit" className="cta-primary" style={{ marginTop: 4 }}>
                  <Calendar size={16} />
                  <span>Confirm Private Visit Request</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

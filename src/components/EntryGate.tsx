import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { projectData } from '../data/projectData';

interface EntryGateProps {
  onStartTransition?: () => void;
  onEnter: () => void;
  onUnlockAudio?: () => void;
}

export const EntryGate: React.FC<EntryGateProps> = ({
  onStartTransition,
  onEnter,
  onUnlockAudio,
}) => {
  const [phase, setPhase] = useState<'idle' | 'curtain' | 'leaving'>('idle');

  const handleTrigger = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (phase !== 'idle') return;
    onUnlockAudio?.();
    onStartTransition?.();
    setPhase('curtain');

    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Sandboxed previews or restricted devices may block fullscreen; proceed smoothly anyway
    }

    window.setTimeout(() => {
      setPhase('leaving');
      window.setTimeout(onEnter, 560);
    }, 520);
  };

  return (
    <div
      id="entry-gate"
      className={`entry-gate ${phase === 'leaving' ? 'leaving' : ''}`}
      onClick={() => void handleTrigger()}
      role="button"
      tabIndex={0}
      aria-label="Click anywhere to enter Salasar Ekaanta presentation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          void handleTrigger();
        }
      }}
    >
      {phase === 'idle' ? (
        <div className="entry-gate__content">
          <div className="entry-gate__logos entry-gate__logos--stacked">
            <img
              src={projectData.branding.projectLogoPng}
              alt="Salasar Ekaanta"
              className="entry-gate__project-logo"
            />
            <span className="entry-gate__dev-eyebrow">{projectData.project.developer}</span>
          </div>

          <p className="entry-gate__prompt">CLICK ANYWHERE TO ENTER</p>
          <p className="entry-gate__subtitle">
            Fullscreen mode required for best experience
          </p>

          <button
            id="enter-fullscreen-btn"
            type="button"
            className="entry-gate__btn"
            onClick={(e) => void handleTrigger(e)}
          >
            <Maximize2 size={18} strokeWidth={1.75} />
            <span>Enter Fullscreen</span>
          </button>

          <p className="entry-gate__hint">
            Press F11 or click the button above
          </p>
        </div>
      ) : (
        <div className="entry-curtain-loader" aria-live="polite">
          <span className="entry-curtain-loader__label">Loading 100%</span>
          <div className="entry-curtain-loader__bar" />
          <span className="entry-curtain-loader__ring" aria-hidden="true" />
        </div>
      )}
    </div>
  );
};

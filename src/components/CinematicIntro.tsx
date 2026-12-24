import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronsDown } from 'lucide-react';
import { projectData } from '../data/projectData';

interface CinematicIntroProps {
  onComplete: () => void;
  interactive?: boolean;
}

type IntroStage = 'welcome' | 'reveal';

const WELCOME_VIDEO_SRC = './assets/06_Videos_and_Brochure/EKAANTA_Welcome_Site_Drone.mp4';
const WELCOME_POSTER_SRC = './assets/06_Videos_and_Brochure/EKAANTA_Welcome_Site_Drone_poster.jpg';
const REVEAL_VIDEO_SRC = './assets/06_Videos_and_Brochure/EKAANTA_Drone_Animation.mp4';
const REVEAL_POSTER_SRC = './assets/06_Videos_and_Brochure/EKAANTA_Drone_Animation_poster.jpg';

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  interactive = true,
}) => {
  const [stage, setStage] = useState<IntroStage>('welcome');
  const [exiting, setExiting] = useState(false);
  const [revealProgress, setRevealProgress] = useState(0);

  const welcomeVideoRef = useRef<HTMLVideoElement | null>(null);
  const revealVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const stageEnteredAtRef = useRef<number>(Date.now());
  const finishedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(onComplete, 550);
  }, [onComplete]);

  const startReveal = useCallback(() => {
    if (stage !== 'welcome' || finishedRef.current) return;
    stageEnteredAtRef.current = Date.now();
    setStage('reveal');

    const vid = revealVideoRef.current;
    if (vid) {
      vid.currentTime = 0;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If autoplay is ever restricted mid-transition, let fallback timer carry user cleanly into Main
        });
      }
    }
  }, [stage]);

  // Ensure welcome video starts cleanly as soon as Welcome Screen mounts
  useEffect(() => {
    const vid = welcomeVideoRef.current;
    if (!vid) return;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browsers keep muted playsInline ready; user scroll/click triggers reveal cleanly
      });
    }
  }, []);

  // Sync stage timer once entry curtain clears
  useEffect(() => {
    if (interactive) {
      stageEnteredAtRef.current = Date.now();
    }
  }, [interactive]);

  // Keyboard navigation (ArrowDown / PageDown / Space triggers scroll down -> Video 2, Escape skips to Main)
  useEffect(() => {
    if (!interactive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishIntro();
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        if (stage === 'welcome') {
          startReveal();
        } else if (Date.now() - stageEnteredAtRef.current > 1400) {
          finishIntro();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishIntro, interactive, stage, startReveal]);

  // Fallback timeout in case reveal video stalls without firing onEnded in constrained environments
  useEffect(() => {
    if (stage !== 'reveal') return;
    const safety = window.setTimeout(() => {
      finishIntro();
    }, 10500);
    return () => window.clearTimeout(safety);
  }, [finishIntro, stage]);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (e.deltaY <= 8) return;
      if (stage === 'welcome') {
        startReveal();
      } else if (Date.now() - stageEnteredAtRef.current > 1600) {
        finishIntro();
      }
    },
    [finishIntro, stage, startReveal]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const y = e.touches[0]?.clientY ?? touchStartYRef.current;
    const dy = touchStartYRef.current - y;
    if (dy > 28) {
      touchStartYRef.current = null;
      if (stage === 'welcome') {
        startReveal();
      } else if (Date.now() - stageEnteredAtRef.current > 1600) {
        finishIntro();
      }
    }
  };

  return (
    <div
      id="cinematic-intro"
      className="cinematic-intro intro-video-stage"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? 'none' : 'auto' }}
      aria-label="Welcome aerial showcase for Salasar Ekaanta"
    >
      {/* VIDEO 1: Welcome Screen — DJI Drone Footage from 10s Onwards (Color-Corrected) */}
      <video
        ref={welcomeVideoRef}
        id="intro-welcome-video"
        className={`intro-video-layer ${stage === 'welcome' ? 'is-active' : 'is-hidden'}`}
        src={WELCOME_VIDEO_SRC}
        poster={WELCOME_POSTER_SRC}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
      />

      {/* VIDEO 2: Scroll-Down Transition — Tower Drone Fly-In Animation */}
      <video
        ref={revealVideoRef}
        id="intro-reveal-video"
        className={`intro-video-layer ${stage === 'reveal' ? 'is-active' : 'is-hidden'}`}
        src={REVEAL_VIDEO_SRC}
        poster={REVEAL_POSTER_SRC}
        muted
        playsInline
        preload="auto"
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration > 0) {
            setRevealProgress(Math.min(100, Math.round((v.currentTime / v.duration) * 100)));
          }
        }}
        onEnded={finishIntro}
      />

      {/* Soft Cinematic Letterbox & Contrast Vignette */}
      <div className="intro-video-scrim" />

      {/* Welcome Screen Overlay Copy + Scroll Down Trigger */}
      {stage === 'welcome' ? (
        <div className="intro-welcome-overlay">
          <div className="intro-welcome-copy">
            <span className="intro-welcome-eyebrow">{projectData.project.developer}</span>
            <h1 className="intro-welcome-title">SALASAR EKAANTA</h1>
            <p className="intro-welcome-sub">
              A SANCTUARY IN MIRA ROAD &nbsp;·&nbsp; KANAKIA HORIZON
            </p>
          </div>

          <p
            id="intro-opening-tagline"
            className={`intro-opening-tagline ${interactive ? 'is-animating' : ''}`}
          >
            A New Horizon, Quietly Above It All
          </p>

          <button
            id="intro-scroll-down-btn"
            type="button"
            className="intro-scroll-down-btn"
            onClick={startReveal}
          >
            <span className="intro-scroll-down-btn__label">SCROLL DOWN</span>
            <ChevronsDown size={18} strokeWidth={1.65} className="intro-scroll-cue__icon" />
            <span className="intro-scroll-down-btn__hint">Scroll or click to approach the tower</span>
          </button>
        </div>
      ) : (
        <div className="intro-reveal-overlay">
          <span className="intro-welcome-eyebrow">AERIAL APPROACH · KANAKIA, MIRA ROAD (EAST)</span>
          <p className="intro-reveal-caption">Arriving at Salasar Ekaanta Residences</p>
        </div>
      )}

      {/* Bottom Controls Bar: Stage Readout & Skip to Main Interactive Screen */}
      <div className="cinematic-intro__controls">
        <div className="intro-progress-wrap">
          <div className="intro-progress-track">
            <div
              className="intro-progress-fill"
              style={{ width: stage === 'welcome' ? '45%' : `${Math.max(45, 45 + revealProgress * 0.55)}%` }}
            />
          </div>
          <span className="intro-progress-hint">
            {stage === 'welcome' ? '01 / 02 · Scroll Down to Continue' : '02 / 02 · Entering Interactive View'}
          </span>
        </div>

        <button
          id="skip-intro-btn"
          type="button"
          className="cinematic-intro__skip glass-pill"
          onClick={(e) => {
            e.stopPropagation();
            finishIntro();
          }}
        >
          <span>{stage === 'reveal' ? 'Enter Main Experience' : 'Skip Intro'}</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

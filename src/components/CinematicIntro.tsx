import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronsDown } from 'lucide-react';
import { projectData } from '../data/projectData';

interface CinematicIntroProps {
  onComplete: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const progressRef = useRef(0);
  const finishedRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(onComplete, 520);
  }, [onComplete]);

  // Smooth auto-glide from 0 -> 1 over ~7.2s while also allowing immediate wheel / touch / click scrubbing
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!finishedRef.current) {
        // Slightly linger at Beat 2 headline (~0.36..0.52), glide briskly everywhere else
        const p = progressRef.current;
        const speed = p > 0.34 && p < 0.56 ? 0.115 : 0.155;
        const next = clamp01(p + dt * speed);
        progressRef.current = next;
        setProgress(next);
        if (next >= 0.995) {
          finishIntro();
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishIntro]);

  const advanceBy = useCallback(
    (delta: number) => {
      if (finishedRef.current) return;
      const next = clamp01(progressRef.current + delta);
      progressRef.current = next;
      setProgress(next);
      if (next >= 0.995) {
        finishIntro();
      }
    },
    [finishIntro]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (Math.abs(e.deltaY) < 1) return;
      advanceBy(Math.sign(e.deltaY) * Math.min(0.11, Math.max(0.035, Math.abs(e.deltaY) / 900)));
    },
    [advanceBy]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const y = e.touches[0]?.clientY ?? touchStartYRef.current;
    const dy = touchStartYRef.current - y;
    touchStartYRef.current = y;
    advanceBy(dy / 420);
  };

  // Beat math matching Recording 180618:
  // 0.00 - 0.32: Dark horizon surf/mist cloudscape with centered "SCROLL v"
  // 0.30 - 0.64: Deep slate to white mist sky + centered uppercase statement
  // 0.58 - 1.00: Cloud parting reveal zoomed onto tower upper crown -> smooth pull-back to 1:1 Home hero
  const beat1Opacity = progress < 0.24 ? 1 : clamp01(1 - (progress - 0.24) / 0.16);
  const surfDriftY = -clamp01(progress / 0.36) * 24;

  const beat2Opacity =
    progress < 0.26
      ? clamp01((progress - 0.18) / 0.12)
      : progress < 0.55
        ? 1
        : clamp01(1 - (progress - 0.55) / 0.16);

  const taglineLift = clamp01((progress - 0.34) / 0.34) * -32;

  const towerPhase = clamp01((progress - 0.52) / 0.48);
  // Ease out cubic for ultra-fluid zoom pull-back onto Home elevation
  const easedTower = 1 - Math.pow(1 - towerPhase, 3);
  const towerScale = 2.18 - easedTower * 1.18;
  const towerTranslateY = (1 - easedTower) * 18;
  const towerOpacity = clamp01((progress - 0.50) / 0.14);
  const cloudVeilOpacity = clamp01(1 - (progress - 0.58) / 0.34);

  return (
    <div
      id="cinematic-intro"
      className="cinematic-intro intro-cloud-stage"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onClick={() => advanceBy(0.24)}
      style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? 'none' : 'auto' }}
    >
      {/* Layer 1 & 2: Deep Ocean-Slate Twilight -> Luminous Mist Gradient (bandra.jpg look) */}
      <div
        className="intro-sky-gradient"
        style={{
          transform: `translate3d(0, ${-clamp01(progress / 0.72) * 16}%, 0)`,
        }}
      />

      {/* Beat 1 Surf/Mist Texture along Top Crest (Rec 180618 02s-15s) */}
      <div
        className="intro-mist-crest"
        style={{
          opacity: beat1Opacity,
          transform: `translate3d(0, ${surfDriftY}%, 0) scale(${1 + progress * 0.14})`,
        }}
      />

      {/* Beat 1: Centered Minimal SCROLL + Double Chevron */}
      <div className="intro-scroll-cue" style={{ opacity: clamp01(1 - progress / 0.25) }}>
        <span>SCROLL</span>
        <ChevronsDown size={15} strokeWidth={1.6} className="intro-scroll-cue__icon" />
      </div>

      {/* Beat 2: Minimalist Geometric Uppercase Reveal Statement */}
      <div
        className="intro-statement"
        style={{
          opacity: beat2Opacity,
          transform: `translate3d(0, ${taglineLift}px, 0)`,
        }}
      >
        <p className="intro-statement__headline">A SANCTUARY IN MIRA ROAD</p>
        <p className="intro-statement__sub">
          {projectData.project.name.toUpperCase()} &nbsp;·&nbsp; {projectData.project.location.toUpperCase()}
        </p>
      </div>

      {/* Beat 3: Tower Crown Emerging Through Clouds -> Zooming Out to Full Hero Elevation */}
      <div
        className="intro-tower-emerge"
        style={{
          opacity: towerOpacity,
          transform: `translate3d(0, ${towerTranslateY}%, 0) scale(${towerScale})`,
        }}
      >
        <img
          src="./assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE.jpg"
          alt="Salasar Ekaanta Tower Emerging"
          className="intro-tower-emerge__img"
        />
      </div>

      {/* White Cloud Parting Veil over Beat 3 (Rec 180618 26s-38s) */}
      <div
        className="intro-cloud-veil"
        style={{
          opacity: towerOpacity * cloudVeilOpacity,
        }}
      />

      {/* Settling Masthead Appearing Near Hero Completion */}
      <div
        className="intro-settling-masthead"
        style={{
          opacity: clamp01((progress - 0.78) / 0.18),
        }}
      >
        <span className="hud-masthead__dev">{projectData.project.developer}</span>
        <span className="hud-masthead__title">SALASAR EKAANTA</span>
        <span className="hud-masthead__sub">Kanakia, Mira Road (East)</span>
      </div>

      {/* Minimal Bottom Progress & Skip Control */}
      <div className="cinematic-intro__controls">
        <div className="intro-progress-wrap" aria-hidden="true">
          <div className="intro-progress-track">
            <div className="intro-progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span className="intro-progress-hint">Scroll or click to glide through clouds</span>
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
          <span>Skip Intro</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

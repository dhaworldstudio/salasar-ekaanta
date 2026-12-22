import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { projectData } from '../data/projectData';

interface CinematicIntroProps {
  onComplete: () => void;
}

const SCENES = [
  {
    id: 'scene-1',
    image: './assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE.jpg',
    eyebrow: 'Salasar Group & Maxus Realty',
    title: 'Ekānte sukham āsyate',
    subtitle: 'A quiet luxury — 35 storeys rising where serenity meets the skyline.',
  },
  {
    id: 'scene-2',
    image: './assets/02_Exterior/EKAANTA_RETAIL_04.jpg',
    eyebrow: '40 Years of Partnership · Since 1982',
    title: 'Opp. Traffic Garden, Kanakia',
    subtitle: 'Mira Road (East) · 30+ amenities crafted for wholeness, balance, and quiet presence.',
  },
  {
    id: 'scene-3',
    image: './assets/05_360_Photos/ekaanta-360-sunset.jpg',
    eyebrow: 'Grham Śānte Nivāsa',
    title: 'Residences of Ekaanta',
    subtitle: 'Expansive 2 & 3 BHK homes opening onto creek, hill, and skyline horizons.',
  },
];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => {
        if (prev < SCENES.length - 1) return prev + 1;
        return prev;
      });
    }, 3600);

    const finishTimer = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(onComplete, 750);
    }, 10800);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onComplete, 450);
  };

  return (
    <div
      id="cinematic-intro"
      className="cinematic-intro"
      style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? 'none' : 'auto' }}
    >
      {SCENES.map((scene, idx) => (
        <div
          key={scene.id}
          className={`cinematic-intro__scene ${idx === sceneIdx ? 'active' : ''}`}
        >
          <img
            src={scene.image}
            alt={scene.title}
            className={`cinematic-intro__bg ${idx === sceneIdx ? 'animate-ken-burns' : ''}`}
          />
          <div className="cinematic-intro__vignette" />
          <div className="cinematic-intro__copy">
            {idx === 2 && (
              <img
                src={projectData.branding.projectLogoPng}
                alt="Salasar Ekaanta"
                style={{ height: 64, marginBottom: 18, opacity: 0.94 }}
              />
            )}
            <span className="eyebrow" style={{ marginBottom: 12 }}>
              {scene.eyebrow}
            </span>
            <h1 className="cinematic-intro__title">{scene.title}</h1>
            <p className="cinematic-intro__sub">{scene.subtitle}</p>
          </div>
        </div>
      ))}

      <div className="cinematic-intro__controls">
        <div className="cinematic-intro__dots" role="tablist" aria-label="Intro scenes">
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Scene ${idx + 1}`}
              className={`cinematic-intro__dot ${idx === sceneIdx ? 'active' : ''}`}
              onClick={() => setSceneIdx(idx)}
            />
          ))}
        </div>

        <button
          id="skip-intro-btn"
          type="button"
          className="cinematic-intro__skip glass-pill"
          onClick={handleSkip}
        >
          <span>Skip Intro</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

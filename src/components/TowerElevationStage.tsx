import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  BUILDING_IMAGE_SIZE,
  BUILDING_ZONES,
  type BuildingZone,
  type BuildingZoneKind,
} from '../data/buildingZones';

export type LightingMode = 'daylight' | 'golden';
export type ZoneFilterMode = 'none' | BuildingZoneKind;

interface TowerElevationStageProps {
  lighting: LightingMode;
  activeZone: BuildingZone | null;
  zoneFilter: ZoneFilterMode;
  onHoverZone?: (zone: BuildingZone | null) => void;
  onSelectZone: (zone: BuildingZone) => void;
}

function getZoneFill(zone: BuildingZone, isHighlighted: boolean, isDimFilter: boolean): string {
  if (!isHighlighted) {
    return isDimFilter ? 'rgba(18, 22, 28, 0.08)' : 'transparent';
  }
  switch (zone.kind) {
    case 'terrace':
    case 'topfloor':
      return 'rgba(213, 174, 130, 0.42)';
    case 'podium':
      return 'rgba(104, 198, 148, 0.38)';
    case 'retail':
    case 'ground':
      return 'rgba(222, 162, 74, 0.40)';
    case 'residential':
    default:
      // Crisp Rustomjee-style deep slate glass highlight
      return 'rgba(26, 36, 52, 0.46)';
  }
}

function getZoneStroke(zone: BuildingZone, isHighlighted: boolean): string {
  if (!isHighlighted) return 'transparent';
  switch (zone.kind) {
    case 'terrace':
    case 'topfloor':
    case 'retail':
    case 'ground':
      return 'rgba(248, 220, 164, 0.94)';
    case 'podium':
      return 'rgba(166, 240, 198, 0.92)';
    case 'residential':
    default:
      return 'rgba(255, 255, 255, 0.85)';
  }
}

function getPolygonCenterY(points: [number, number][]): number {
  const ys = points.map((p) => p[1]);
  return (Math.min(...ys) + Math.max(...ys)) / 2;
}

export const TowerElevationStage: React.FC<TowerElevationStageProps> = ({
  lighting,
  activeZone,
  zoneFilter,
  onSelectZone,
}) => {
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);

  const hoveredZone = useMemo(
    () => BUILDING_ZONES.find((z) => z.id === hoveredZoneId) ?? null,
    [hoveredZoneId]
  );

  // If no polygon hovered, fall back to selected zone or filtered preview
  const calloutZone = hoveredZone ?? activeZone;

  const calloutTopPercent = useMemo(() => {
    if (!calloutZone) return 44;
    const cy = getPolygonCenterY(calloutZone.points);
    const pct = (cy / BUILDING_IMAGE_SIZE.height) * 100;
    return Math.min(Math.max(pct, 16), 60);
  }, [calloutZone]);

  return (
    <div className="elevation-stage" aria-label="Interactive full-project still elevation">
      <svg
        id="tower-elevation-svg"
        viewBox={`0 0 ${BUILDING_IMAGE_SIZE.width} ${BUILDING_IMAGE_SIZE.height}`}
        preserveAspectRatio="xMidYMid slice"
        className="elevation-stage__svg"
        role="img"
        aria-label="Salasar Ekaanta full-tower exterior architectural still with interactive floor, podium, retail, ground, top-club, and terrace highlights"
      >
        <defs>
          <filter id="floorHighlightGlow" x="-8%" y="-25%" width="116%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#fff4d8" floodOpacity="0.45" />
          </filter>
          <linearGradient id="topSkyScrim" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={lighting === 'golden' ? 'rgba(14, 12, 20, 0.42)' : 'rgba(255, 255, 255, 0.26)'}
            />
            <stop
              offset="100%"
              stopColor={lighting === 'golden' ? 'rgba(14, 12, 20, 0)' : 'rgba(255, 255, 255, 0)'}
            />
          </linearGradient>
        </defs>

        {/* Master 16:9 Still Photographs (Morning daylight & Nano Banana Sunset) — exact pixel-locked 2560x1440 frames */}
        <image
          id="elevation-image-morning"
          href="./assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE.jpg"
          x={0}
          y={0}
          width={BUILDING_IMAGE_SIZE.width}
          height={BUILDING_IMAGE_SIZE.height}
          preserveAspectRatio="none"
          style={{
            opacity: lighting === 'daylight' ? 1 : 0,
            transition: 'opacity 0.55s ease',
          }}
        />
        <image
          id="elevation-image-sunset"
          href="./assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE_SUNSET.jpg"
          x={0}
          y={0}
          width={BUILDING_IMAGE_SIZE.width}
          height={BUILDING_IMAGE_SIZE.height}
          preserveAspectRatio="none"
          style={{
            opacity: lighting === 'golden' ? 1 : 0,
            transition: 'opacity 0.55s ease',
          }}
        />

        {/* Top subtle sky scrim so centered masthead reads effortlessly */}
        <rect
          x={0}
          y={0}
          width={BUILDING_IMAGE_SIZE.width}
          height={180}
          fill="url(#topSkyScrim)"
          style={{ pointerEvents: 'none' }}
        />

        {/* Interactive Polygons for Every Floor, Podium, Retail, Ground, Top Club & Terrace */}
        <g id="building-zone-polygons">
          {BUILDING_ZONES.map((zone) => {
            const isHovered = hoveredZoneId === zone.id;
            const isSelected = activeZone?.id === zone.id;
            const isFiltered = zoneFilter !== 'none' && zone.kind === zoneFilter;
            const isHighlighted = isHovered || isSelected || isFiltered;
            const isDim = zoneFilter !== 'none' && !isHighlighted;
            const pointsAttr = zone.points.map(([x, y]) => `${x},${y}`).join(' ');

            return (
              <polygon
                key={zone.id}
                id={`zone-poly-${zone.id}`}
                data-zone-id={zone.id}
                data-zone-kind={zone.kind}
                points={pointsAttr}
                fill={getZoneFill(zone, isHighlighted, isDim)}
                stroke={getZoneStroke(zone, isHighlighted)}
                strokeWidth={isHovered || isSelected ? 2.4 : isFiltered ? 1.5 : 0}
                strokeLinejoin="round"
                filter={isHovered || isSelected ? 'url(#floorHighlightGlow)' : undefined}
                style={{
                  cursor: 'pointer',
                  transition: 'fill 0.16s ease, stroke 0.16s ease, opacity 0.16s ease',
                }}
                onMouseEnter={() => setHoveredZoneId(zone.id)}
                onMouseLeave={() => setHoveredZoneId((prev) => (prev === zone.id ? null : prev))}
                onFocus={() => setHoveredZoneId(zone.id)}
                onBlur={() => setHoveredZoneId((prev) => (prev === zone.id ? null : prev))}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone(zone);
                }}
                role="button"
                tabIndex={0}
                aria-label={`${zone.label} — ${zone.eyebrow}. Click to open linked plans and amenities.`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectZone(zone);
                  }
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Rustomjee-style Large Sky Callout + Linked Zone Pill on Left of Tower */}
      {calloutZone && (
        <div
          id="floor-sky-callout"
          className="floor-sky-callout"
          style={{ top: `${calloutTopPercent}%` }}
        >
          <div
            className={`floor-sky-callout__num ${
              calloutZone.floorNumber ? '' : 'floor-sky-callout__num--word'
            }`}
          >
            {calloutZone.shortCode}
          </div>

          <button
            type="button"
            className="floor-sky-callout__card glass-pill"
            onClick={() => onSelectZone(calloutZone)}
          >
            <span className="floor-sky-callout__eyebrow">{calloutZone.eyebrow}</span>
            <span className="floor-sky-callout__title">{calloutZone.label}</span>
            <span className="floor-sky-callout__sub">{calloutZone.subtitle}</span>
            <span className="floor-sky-callout__cta">
              <span>
                {calloutZone.kind === 'residential'
                  ? 'Open Floor Plan, Isometric & Interiors'
                  : calloutZone.kind === 'podium'
                    ? 'Open Podium Plan & Amenity Renders'
                    : calloutZone.kind === 'topfloor'
                      ? 'Explore Top-Floor Indoor Club'
                      : calloutZone.kind === 'terrace'
                        ? 'Explore Terrace Plan & Sky Amenities'
                        : 'Open Ground Plan & Retail Showcase'}
              </span>
              <ArrowUpRight size={13} />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

interface TowerMiniHighlightSvgProps {
  activeZoneId: string;
  onSelectZone?: (zone: BuildingZone) => void;
}

/**
 * Top-right Mini Tower Highlighter Card inside full-screen Floor/Zone modal
 * Matches Rustomjee's live tower miniature with golden band highlight.
 */
export const TowerMiniHighlightSvg: React.FC<TowerMiniHighlightSvgProps> = ({
  activeZoneId,
  onSelectZone,
}) => {
  const [miniHoverId, setMiniHoverId] = useState<string | null>(null);

  return (
    <svg
      viewBox="700 40 1160 1380"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%', display: 'block', background: '#c9d9eb' }}
      aria-label="Key Elevation Highlight Locator"
    >
      <image
        href="./assets/02_Exterior/EKAANTA_LONGSHOT_LANDSCAPE.jpg"
        x={0}
        y={0}
        width={BUILDING_IMAGE_SIZE.width}
        height={BUILDING_IMAGE_SIZE.height}
      />
      {BUILDING_ZONES.map((zone) => {
        const isActive = zone.id === activeZoneId;
        const isHover = zone.id === miniHoverId;
        const pts = zone.points.map(([x, y]) => `${x},${y}`).join(' ');
        return (
          <polygon
            key={zone.id}
            points={pts}
            fill={
              isActive
                ? 'rgba(232, 184, 56, 0.72)'
                : isHover
                  ? 'rgba(232, 184, 56, 0.36)'
                  : 'transparent'
            }
            stroke={isActive ? '#fff3c4' : isHover ? 'rgba(255,255,255,0.7)' : 'transparent'}
            strokeWidth={isActive ? 4 : 2}
            style={{ cursor: onSelectZone ? 'pointer' : 'default', transition: 'all 0.14s ease' }}
            onMouseEnter={() => setMiniHoverId(zone.id)}
            onMouseLeave={() => setMiniHoverId((p) => (p === zone.id ? null : p))}
            onClick={() => onSelectZone?.(zone)}
          />
        );
      })}
    </svg>
  );
};

import React from 'react';
import {
  Home,
  Building2,
  Trees,
  Sparkles,
  Sofa,
  LayoutGrid,
  Compass,
  MapPin,
  FileText,
} from 'lucide-react';

export type DockTab =
  | 'home'
  | 'overview'
  | 'views360'
  | 'exterior'
  | 'floorplans'
  | 'topfloor'
  | 'interiors'
  | 'location'
  | 'brochure';

interface BottomDockProps {
  activeTab: DockTab;
  onSelect: (tab: DockTab) => void;
}

const DOCK_ITEMS: {
  id: DockTab;
  label: string;
  dataCursor?: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'overview', label: 'Features', icon: Building2 },
  { id: 'views360', label: '360° & Film', dataCursor: '360°', icon: Compass },
  { id: 'exterior', label: 'Amenities', icon: Trees },
  { id: 'floorplans', label: 'Plans & Iso', icon: LayoutGrid },
  { id: 'topfloor', label: 'Sky Club', icon: Sparkles },
  { id: 'interiors', label: 'Interiors', icon: Sofa },
  { id: 'location', label: 'Location', icon: MapPin },
  { id: 'brochure', label: 'Documents', icon: FileText },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onSelect }) => {
  return (
    <nav className="bottom-dock-wrap" aria-label="Primary architectural navigation">
      <div className="bottom-dock no-scrollbar">
        {DOCK_ITEMS.map(({ id, label, dataCursor, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              id={`dock-${id}`}
              type="button"
              className={`dock-item ${active ? 'active' : ''}`}
              data-cursor={dataCursor}
              onClick={() => onSelect(id)}
              aria-pressed={active}
              aria-label={label}
              title={label}
            >
              <Icon size={25} strokeWidth={1.65} />
              <span className="dock-item__label">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

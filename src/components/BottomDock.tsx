import React from 'react';
import {
  Home,
  Building2,
  Trees,
  Sparkles,
  Sofa,
  LayoutGrid,
  Compass,
  FileText,
} from 'lucide-react';

export type DockTab =
  | 'home'
  | 'overview'
  | 'exterior'
  | 'topfloor'
  | 'interiors'
  | 'floorplans'
  | 'views360'
  | 'brochure';

interface BottomDockProps {
  activeTab: DockTab;
  onSelect: (tab: DockTab) => void;
}

const DOCK_ITEMS: { id: DockTab; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'overview', label: 'Overview', icon: Building2 },
  { id: 'exterior', label: 'Exterior', icon: Trees },
  { id: 'topfloor', label: 'Sky Club', icon: Sparkles },
  { id: 'interiors', label: 'Interiors', icon: Sofa },
  { id: 'floorplans', label: 'Plans & Iso', icon: LayoutGrid },
  { id: 'views360', label: '360° & Film', icon: Compass },
  { id: 'brochure', label: 'Brochure', icon: FileText },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onSelect }) => {
  return (
    <nav className="bottom-dock-wrap" aria-label="Primary architectural navigation">
      <div className="bottom-dock glass-panel no-scrollbar">
        {DOCK_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              id={`dock-${id}`}
              type="button"
              className={`dock-item ${active ? 'active' : ''}`}
              onClick={() => onSelect(id)}
              aria-pressed={active}
            >
              <Icon size={18} strokeWidth={1.75} />
              <span className="dock-item__label">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

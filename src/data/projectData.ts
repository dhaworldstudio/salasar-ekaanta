import rawData from './project-data.json';

export interface RoomSpec {
  name: string;
  dimensions: string;
  zone: string;
  renderCategory?: string;
}

export interface FloorPlanSpec {
  id: '2bhk' | '3bhk';
  label: string;
  carpetAreaSqFt: string;
  tagline: string;
  image: string;
  rooms: RoomSpec[];
}

export interface GalleryItem {
  title: string;
  category: string;
  sanctuary?: string;
  src: string;
}

export interface TopFloorAmenity {
  title: string;
  sanctuary: string;
  src: string;
}

export interface InteriorItem {
  title: string;
  roomType: string;
  src: string;
}

export interface SanctuarySpec {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  items: string[];
}

export interface PanoramaItem {
  id: string;
  title: string;
  elevation: string;
  src: string;
  note: string;
}

export interface ConnectivityLandmark {
  id: string;
  landmark: string;
  category: 'Transit' | 'Education' | 'Healthcare' | 'Lifestyle';
  driveTime: string;
  distance: string;
  x: number;
  y: number;
}

export interface ProjectData {
  project: {
    name: string;
    sanskritMotto: string;
    developer: string;
    developerLegacy: string;
    sellingPartner: string;
    location: string;
    taglineOpening: string;
    taglineReveal: string;
    taglineSubtitle: string;
    reraNumber: string;
    reraDisclaimer: string;
    visualizationCredit: string;
    enquiryPhones: string[];
    website: string;
    configurations: string[];
    totalFloors: string;
    totalFloorCount: number;
    possessionDate: string;
  };
  branding: {
    projectLogoPng: string;
    projectLogoAltJpg: string;
    developerLogoPng: string;
    developerLogoJpg: string;
  };
  brochure: {
    title: string;
    file: string;
  };
  sanctuaries: SanctuarySpec[];
  floorPlans: FloorPlanSpec[];
  exteriorAndTerraceGallery: GalleryItem[];
  topFloorIndoorAmenities: TopFloorAmenity[];
  interiors: {
    '2bhk': InteriorItem[];
    '3bhk': InteriorItem[];
  };
  panoramas360: PanoramaItem[];
  connectivity: ConnectivityLandmark[];
}

export const projectData = rawData as ProjectData;

export interface FloorMetadata {
  level: number;
  label: string;
  zone: 'Retail Plaza' | 'Podium Amenity Deck' | 'Residential Residences' | 'Top-Floor Indoor Club' | 'Gagana Sky Lounge';
  configs: string[];
  highlights: string;
  exposure: string;
}

export function getFloorMetadata(level: number): FloorMetadata {
  if (level <= 2) {
    return {
      level,
      label: level === 1 ? 'Ground Retail Arcade' : 'Retail Level 02',
      zone: 'Retail Plaza',
      configs: ['Boutique High-Street Frontage', 'Arrival Portico'],
      highlights: 'Curated lifestyle retail promenade opposite Traffic Garden with architectural stone portal.',
      exposure: 'Kanakia Boulevard Frontage',
    };
  }
  if (level === 3) {
    return {
      level,
      label: 'Podium & Aqua Sanctuary',
      zone: 'Podium Amenity Deck',
      configs: ['Aqua Pool', 'Ullasa Kids Grove', 'Sama Lawn', 'Kreeda Multi-Court'],
      highlights: 'Elevated landscaped recreation podium with swimming pool, kids aqua bay, outdoor amphitheatre & multiplay court.',
      exposure: 'Open Podium Deck',
    };
  }
  if (level >= 33 && level <= 34) {
    return {
      level,
      label: `Level ${level} · Indoor Sky Club`,
      zone: 'Top-Floor Indoor Club',
      configs: ['Prana Wellness & Spa', 'Ananda Mini Theatre', 'Antara Reading Lounge'],
      highlights: 'Climate-controlled rooftop lifestyle levels featuring Fitness Center, Spa, Yoga Studio, Karaoke, Gaming Arcade & Reading Lounge.',
      exposure: '360° Elevated Horizon',
    };
  }
  if (level === 35) {
    return {
      level,
      label: 'Level 35 · Gagana Sky Terrace',
      zone: 'Gagana Sky Lounge',
      configs: ['Horizon Deck', 'Fireside Sunken Pit', 'Vana Stargazing Deck'],
      highlights: 'Open-sky rooftop deck with fireside sunken lounge, herb pavilion, fort view deck & stargazing terrace.',
      exposure: 'Panoramic Vasai Creek & Sanjay Gandhi National Park Hills',
    };
  }
  const tier = level >= 22 ? 'High-Rise Horizon Tier' : level >= 12 ? 'Mid-Rise Vista Tier' : 'Lower Sanctuary Tier';
  return {
    level,
    label: `Floor ${level} · ${tier}`,
    zone: 'Residential Residences',
    configs: ['2 BHK (500+ sq.ft.*)', '3 BHK (825+ sq.ft.*)'],
    highlights: 'Vastu-sensitive curved wing residences with cross-ventilated balconies (A.P.) and Sutra signature finishes.',
    exposure: level >= 16 ? 'Unobstructed Vasai Creek & Yeoor Hills Panorama' : 'Kanakia Avenue & Traffic Garden Greens',
  };
}

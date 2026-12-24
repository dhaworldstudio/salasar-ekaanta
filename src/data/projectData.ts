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
  decksSummary: string;
  additionalSpaces: string;
  tagline: string;
  image: string;
  isometricImage: string;
  rooms: RoomSpec[];
}

export interface MasterPlanLegendItem {
  code: string;
  label: string;
}

export interface MasterPlanSpec {
  id: 'typical' | 'ground' | 'podium' | 'terrace';
  label: string;
  subtitle: string;
  description: string;
  image: string;
  legend: MasterPlanLegendItem[];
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
  shortLabel: string;
  elevation: string;
  compassOffset: number;
  isEquirectangular: boolean;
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

export interface SiteVideoItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'youtube' | 'mp4';
  embedUrl?: string;
  watchUrl?: string;
  src?: string;
  poster?: string;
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
    launchTimeline: string;
    reraNumber: string;
    reraPortalUrl: string;
    reraDisclaimer: string;
    visualizationCredit: string;
    enquiryPhones: string[];
    website: string;
    googleMapsUrl: string;
    configurations: string[];
    totalFloors: string;
    totalFloorCount: number;
    possessionDate: string;
    walkthroughVideo: {
      title: string;
      youtubeId: string;
      embedUrl: string;
      watchUrl: string;
    };
    siteVideos: SiteVideoItem[];
    virtualTours: {
      exteriorPixeldo: string;
      interiorKuula: string;
      interiorKuulaByConfig: {
        '2bhk': string;
        '3bhk': string;
      };
    };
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
  masterPlans: MasterPlanSpec[];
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
      configs: ['6 High-Street Retail Bays', 'Arrival Portico & Car Lifts'],
      highlights: 'Curated lifestyle retail promenade opposite Traffic Garden with twin car lifts and double-height arrival lobby.',
      exposure: '18.00m D.P. Road & Boulevard Frontage',
    };
  }
  if (level === 3) {
    return {
      level,
      label: 'Podium & Aqua Sanctuary',
      zone: 'Podium Amenity Deck',
      configs: ['Leisure Pool & Kids Aqua Bay', 'Multiplay Court', 'Meditation Deck', 'Toddler Play Zone'],
      highlights: '19-zone elevated recreation deck featuring swimming pool, multiplay court, amphi seating, fitness centre & multi-purpose hall.',
      exposure: 'Open Podium Amenity Deck',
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
      configs: ['Sky Terrace & Horizon Deck', 'Fireside Sunken Lounge', 'Fort View & Gourmet Grill'],
      highlights: '13-zone rooftop sky sanctuary linked by a skylit spiral staircase with fireside pit lounge, cocoon pods, herb grove & garden pavilion.',
      exposure: 'Panoramic Vasai Creek & Sanjay Gandhi National Park Hills',
    };
  }
  const tier = level >= 22 ? 'High-Rise Horizon Tier' : level >= 12 ? 'Mid-Rise Vista Tier' : 'Lower Sanctuary Tier';
  return {
    level,
    label: `Floor ${level} · ${tier}`,
    zone: 'Residential Residences',
    configs: ['Units 01–02 · 2 BHK (500+ sq.ft.)', 'Units 03–04 · 3 BHK (825+ sq.ft.)'],
    highlights: '4 residences per floor around a 2.45m lift lobby with 3 passenger lifts + 1 service lift and curved wraparound balcony decks.',
    exposure: level >= 16 ? 'Unobstructed Vasai Creek & Yeoor Hills Panorama' : 'Kanakia Traffic Garden & Boulevard Greens',
  };
}

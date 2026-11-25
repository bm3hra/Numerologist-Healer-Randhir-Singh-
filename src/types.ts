export type Language = string;

export interface KuaDetails {
  kuaNumber: number;
  solarYear: number;
  isSolarYearAdjusted: boolean;
  gender: 'male' | 'female';
  lastTwoDigits: number;
  lastTwoDigitsSum: number;
  element: string;
  elementHi: string;
  trigram: string;
  trigramHi: string;
  direction: string;
  directionHi: string;
  group: 'East Group' | 'West Group';
  groupHi: string;
  formulaEn: string;
  formulaHi: string;
  favorableDirections: string[];
  favorableDirectionsHi: string[];
}

export interface NumerologyProfile {
  day: number;
  month: number;
  year: number;
  driverNumber: number; // Mulank (1-9)
  conductorNumber: number; // Bhagyank (1-9)
  kuaNumber: number;
  kuaDetails?: KuaDetails;
  loShuCounts: Record<number, number>; // counts of 1-9 in the grid
  presentNumbers: number[];
  missingNumbers: number[];
  strengths: string[];
  challenges: string[];
  remedies: string[];
  luckyDays: string[];
  luckyColors: string[];
  luckyGems: string[];
  friendlyNumbers: number[];
  enemyNumbers: number[];
  neutralNumbers: number[];
  digitSources?: Record<number, string[]>; // origins of each number in the grid (e.g. Day, Driver, Conductor, Kua)
  includeKua?: boolean;
  // Authentic Vedic Grid (शताब्दी अंक 19/20 निष्कासित) properties
  vedicCounts: Record<number, number>; // counts in the Vedic Grid without century digits
  vedicPresentNumbers: number[];
  vedicMissingNumbers: number[];
  vedicDigitSources?: Record<number, string[]>;
  vedicYearDigits: number[]; // Last 2 digits of the year (e.g. [7, 2] for 1972)
  excludedCenturyDigits: number[]; // Excluded century digits (e.g. [1, 9] for 1972 or [2, 0] for 2005)
}

export interface WatchAnalysisInput {
  dialShape: 'round' | 'square' | 'rectangle' | 'octagonal' | 'oval' | 'triangular';
  dialColor: 'white' | 'silver' | 'gold' | 'black' | 'blue' | 'green' | 'brown' | 'red';
  strapType: 'gold_metal' | 'silver_metal' | 'black_metal' | 'brown_leather' | 'black_leather' | 'silicone_rubber';
  secondHand: 'smooth_gold' | 'silver' | 'red' | 'ticking' | 'none';
  wornWrist: 'right' | 'left';
  condition: 'perfect' | 'scratched' | 'stopped_sometimes' | 'loose_fit';
  currentGoal: 'career_growth' | 'wealth_flow' | 'mental_peace' | 'relationship_harmony' | 'confidence';
}

export interface WatchTherapyResult {
  vibrationScore: number;
  energyAssessment: string;
  element: string;
  impactOnSubconscious: string[];
  keyStrengths: string[];
  cautionPoints: string[];
  therapyWatchPrescription: {
    recommendedShape: string;
    recommendedDialColor: string;
    recommendedStrap: string;
    recommendedWrist: string;
    activationTiming: string;
    specialTip: string;
  };
}

export interface SaltTherapyRitual {
  id: string;
  titleEn: string;
  titleHi: string;
  purpose: string;
  ingredients: string[];
  duration: string;
  idealTime: string;
  procedure: string[];
  benefits: string[];
  precautions: string[];
  consultantNote: string;
}

export interface CrystalItem {
  id: string;
  nameEn: string;
  nameHi: string;
  sanskritName?: string;
  category: 'wealth' | 'protection' | 'peace' | 'love' | 'health' | 'career';
  rulingNumber: number[];
  bestProfessions: string[];
  primaryBenefit: string;
  chakra: string;
  cleansingMethod: string;
  wearingMethod: string;
  affirmation: string;
}

export interface YantraItem {
  id: string;
  name: string;
  planetOrDeity: string;
  sumNumber: number;
  matrix: number[][]; // 3x3
  mantra: string;
  benefits: string;
  bestDay: string;
  placementDirection: string;
}

export interface SwitchwordItem {
  id: string;
  switchword: string;
  healingCode?: string;
  category: 'health' | 'wealth' | 'peace' | 'relationship' | 'success';
  purpose: string;
  howToChant: string;
}

export interface ServiceItem {
  id: number;
  titleEn: string;
  titleHi: string;
  category: 'numerology' | 'watch' | 'salt' | 'crystal' | 'yantra' | 'healing';
  shortDesc: string;
  fullDesc: string;
  badge?: string;
  iconName: string;
}

export type PageBlockType =
  | 'hero'
  | 'heading'
  | 'text'
  | 'image'
  | 'gallery'
  | 'video'
  | 'list'
  | 'button'
  | 'quote'
  | 'card-grid'
  | 'booking-card'
  | 'consultation'
  | 'features'
  | 'divider';

export interface PageBlock {
  id: string;
  type: PageBlockType;
  title?: string;
  subtitle?: string;
  content?: string;
  contentHi?: string;
  imageUrl?: string;
  imageAlt?: string;
  alignment?: 'center' | 'full' | 'left';
  columns?: 2 | 3 | 4;
  images?: Array<{ url: string; caption?: string; alt?: string }>;
  videoUrl?: string;
  videoCaption?: string;
  buttonText?: string;
  buttonLink?: string;
  buttonStyle?: 'primary' | 'secondary' | 'whatsapp' | 'call';
  items?: Array<{ title?: string; description?: string; icon?: string }>;
  accentColor?: string;
  price?: string;
  duration?: string;
}

export type CMSPageCategory = 'homepage' | 'dedicated' | 'service' | 'custom';

export interface CMSPage {
  id: string;
  slug: string;
  title: string;
  titleHi?: string;
  category?: CMSPageCategory;
  sectionId?: string;
  isSystemPage?: boolean;
  status: 'draft' | 'published';
  seoTitle?: string;
  seoDescription?: string;
  focusKeywords?: string;
  ogImage?: string;
  featuredImage?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  inSitemap?: boolean;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority?: number; // 0.1 to 1.0
  description?: string;
  blocks: PageBlock[];
  createdAt: string;
  updatedAt: string;
  authorEmail: string;
  authorUid?: string;
  showInNav?: boolean;
  navOrder?: number;
  viewCount?: number;
}

export interface SiteSeoConfig {
  siteName: string;
  siteTitle: string;
  metaDescription: string;
  canonicalHost: string;
  defaultOgImage: string;
  googleVerificationCode?: string;
  bingVerificationCode?: string;
  ga4MeasurementId?: string;
  cloudflareBeaconToken?: string;
  gtmId?: string;
  clarityId?: string;
  indexNowKey?: string;
  twitterHandle?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  enableDynamicSitemap?: boolean;
  enableIndexNow?: boolean;
  lastSitemapUpdate?: string;
}


export interface CMSMediaItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  size: number;
  alt: string;
  caption: string;
  createdAt: string;
  uploadedBy: string;
  uploadedByUid: string;
  width?: number;
  height?: number;
}

export interface ReviewItem {
  id: string;
  name: string;
  city: string;
  serviceName: string;
  rating: number; // 1 to 5
  reviewText: string;
  date: string;
  status?: 'pending' | 'approved' | 'rejected';
  approvedAt?: string;
  reviewedBy?: string;
  isVerified?: boolean;
  avatarColor?: string;
  helpfulCount?: number;
}

export interface VisitorAnalyticsStats {
  totalVisits: number;
  totalPageViews?: number;
  uniqueVisitors: number;
  todayVisits: number;
  weeklyVisits?: number;
  monthlyVisits?: number;
  activeNow: number;
  dailyTrend?: Array<{
    date: string;
    visits: number;
    pageViews: number;
  }>;
  countryBreakdown?: Record<string, number>;
  cityBreakdown?: Record<string, number>;
  pageViewsBreakdown?: Record<string, number>;
  landingPagesBreakdown?: Record<string, number>;
  referrerBreakdown?: Record<string, number>;
  browserBreakdown?: Record<string, number>;
  osBreakdown?: Record<string, number>;
  searchTermsBreakdown?: Record<string, number>;
  deviceBreakdown: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  languageBreakdown: Record<string, number>;
  lastVisitAt: string;
  recentVisits: Array<{
    id: string;
    timestamp: string;
    path: string;
    device: string;
    browser?: string;
    os?: string;
    country?: string;
    city?: string;
    lang: string;
    referrer: string;
    isLanding?: boolean;
  }>;
}



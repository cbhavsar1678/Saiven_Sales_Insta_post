export type ArtboardLayout =
  | 'editorial-bleed'
  | 'gallery-mat'
  | 'monograph-split'
  | 'architectural-frame'
  | 'floating-card'
  | 'arch-window'
  | 'swiss-band'
  | 'editorial-asymmetric';

export type LogoPosition = 'top-center' | 'top-left' | 'top-right';
export type LogoVariant = 'auto' | 'white' | 'dark';

export type FontFamilyId =
  | 'cormorant'
  | 'playfair'
  | 'bodoni'
  | 'fraunces'
  | 'lora'
  | 'baskerville'
  | 'prata'
  | 'cinzel'
  | 'jakarta'
  | 'manrope'
  | 'outfit'
  | 'dmsans';

export interface FontOption {
  id: FontFamilyId;
  name: string;
  category: string;
  cssFamily: string;
  supportsItalic: boolean;
  headlineScale: number; // Optical balance factor for 1080x1350 headlines
}

export interface TextStyleConfig {
  fontFamily: FontFamilyId;
  bold: boolean;
  italic: boolean;
  uppercase: boolean;
  color?: string; // Hex override; undefined uses layout auto-contrast color
}

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  tone: 'light' | 'dark';
}

export interface SmartLayoutSuggestion {
  id: string;
  name: string;
  bestFor: string;
  rationale: string;
  layout: ArtboardLayout;
  logoPosition: LogoPosition;
  logoVariant: LogoVariant;
  scrimStrength: number;
  backgroundColor?: string;
  titleStyle: TextStyleConfig;
  subtitleStyle: TextStyleConfig;
  eyebrowStyle?: TextStyleConfig;
  contentStyle?: TextStyleConfig;
}

export interface FooterContact {
  phone: string;
  website: string;
  handle: string;
}

export interface SlideDesign {
  id: string;
  label: string;
  layout: ArtboardLayout;
  backgroundColor?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  siteLine: string;
  highlights: string;
  imageUrl: string;
  imageAlt: string;
  logoPosition: LogoPosition;
  logoVariant: LogoVariant;
  logoScale: number; // 0.75 to 1.25
  scrimStrength: number; // 0.3 to 0.9
  showSlideCounter: boolean;
  ctaLabel?: string;
  titleStyle: TextStyleConfig;
  subtitleStyle: TextStyleConfig;
  eyebrowStyle: TextStyleConfig;
  contentStyle: TextStyleConfig;
}

export interface TitleRecommendation {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  eyebrow: string;
}

export interface PhotoAsset {
  id: string;
  name: string;
  room: string;
  url: string;
}

export interface CaptionTemplate {
  id: string;
  name: string;
  format: 'Carousel' | 'Feed Post';
  searchIntent: string;
  locationTag: string;
  altText: string;
  entities: string;
  body: string;
}

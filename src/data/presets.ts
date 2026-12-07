import {
  CaptionTemplate,
  ColorSwatch,
  FontFamilyId,
  FontOption,
  FooterContact,
  PhotoAsset,
  SlideDesign,
  SmartLayoutSuggestion,
  TextStyleConfig,
  TitleRecommendation,
} from '../types';

export const SAIVEN_LOGO_WHITE = '/assets/aistudio/Saiven-Logo_white_dab28219.png';
export const SAIVEN_LOGO_DARK = '/assets/aistudio/Saiven_Logo_64c287bc.png';

// Faithful vector fallback matching the attached Saiven Realty mark if static PNGs are absent
function buildSaivenLogoSvgDataUrl(textColor: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 390" width="360" height="390">
    <circle cx="180" cy="116" r="102" fill="none" stroke="#E87716" stroke-width="4" stroke-dasharray="140 8 75 6 190 10" opacity="0.85"/>
    <circle cx="180" cy="116" r="93" fill="#E87716"/>
    <circle cx="180" cy="116" r="61" fill="#D92727"/>
    <path d="M126 154 L180 105 L234 154" fill="none" stroke="#E87716" stroke-width="11" stroke-linejoin="miter"/>
    <g fill="#E87716">
      <rect x="171" y="146" width="7.5" height="7.5"/>
      <rect x="181.5" y="146" width="7.5" height="7.5"/>
      <rect x="171" y="156.5" width="7.5" height="7.5"/>
      <rect x="181.5" y="156.5" width="7.5" height="7.5"/>
    </g>
    <text x="180" y="308" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="84" font-weight="600" letter-spacing="8" fill="${textColor}">SAIVEN</text>
    <rect x="18" y="346" width="84" height="5" fill="#D92727"/>
    <text x="180" y="362" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="38" font-weight="500" letter-spacing="7" fill="${textColor}">REALTY</text>
    <rect x="258" y="346" width="84" height="5" fill="#D92727"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAIVEN_LOGO_WHITE_FALLBACK = buildSaivenLogoSvgDataUrl('#FFFFFF');
export const SAIVEN_LOGO_DARK_FALLBACK = buildSaivenLogoSvgDataUrl('#222220');

export const DEFAULT_FOOTER_CONTACT: FooterContact = {
  phone: '+91 99040 33396',
  website: 'saivenrealty.in',
  handle: '@saivenrealty',
};

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'cormorant',
    name: 'Cormorant Garamond',
    category: 'Editorial Serif',
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    supportsItalic: true,
    headlineScale: 1,
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    category: 'Luxury Serif',
    cssFamily: '"Playfair Display", Georgia, serif',
    supportsItalic: true,
    headlineScale: 0.84,
  },
  {
    id: 'bodoni',
    name: 'Bodoni Moda',
    category: 'Monograph Serif',
    cssFamily: '"Bodoni Moda", Georgia, serif',
    supportsItalic: true,
    headlineScale: 0.82,
  },
  {
    id: 'fraunces',
    name: 'Fraunces',
    category: 'Soft Display Serif',
    cssFamily: '"Fraunces", Georgia, serif',
    supportsItalic: true,
    headlineScale: 0.82,
  },
  {
    id: 'lora',
    name: 'Lora',
    category: 'Literary Serif',
    cssFamily: '"Lora", Georgia, serif',
    supportsItalic: true,
    headlineScale: 0.84,
  },
  {
    id: 'baskerville',
    name: 'Libre Baskerville',
    category: 'Classic Print Serif',
    cssFamily: '"Libre Baskerville", Georgia, serif',
    supportsItalic: true,
    headlineScale: 0.76,
  },
  {
    id: 'prata',
    name: 'Prata',
    category: 'High-Contrast Serif',
    cssFamily: '"Prata", Georgia, serif',
    supportsItalic: false,
    headlineScale: 0.82,
  },
  {
    id: 'cinzel',
    name: 'Cinzel',
    category: 'Architectural Capitals',
    cssFamily: '"Cinzel", Georgia, serif',
    supportsItalic: false,
    headlineScale: 0.72,
  },
  {
    id: 'jakarta',
    name: 'Plus Jakarta Sans',
    category: 'Geometric Sans',
    cssFamily: '"Plus Jakarta Sans", sans-serif',
    supportsItalic: true,
    headlineScale: 0.78,
  },
  {
    id: 'manrope',
    name: 'Manrope',
    category: 'Minimalist Sans',
    cssFamily: '"Manrope", sans-serif',
    supportsItalic: false,
    headlineScale: 0.78,
  },
  {
    id: 'outfit',
    name: 'Outfit',
    category: 'Architectural Sans',
    cssFamily: '"Outfit", sans-serif',
    supportsItalic: false,
    headlineScale: 0.8,
  },
  {
    id: 'dmsans',
    name: 'DM Sans',
    category: 'Editorial Grotesque',
    cssFamily: '"DM Sans", sans-serif',
    supportsItalic: true,
    headlineScale: 0.78,
  },
];

export const SMART_LAYOUT_SUGGESTIONS: SmartLayoutSuggestion[] = [
  {
    id: 'smart-cover-luxury',
    name: 'Architectural Cover Spotlight',
    bestFor: 'Carousel Slide 1 · Hero Feed Post',
    rationale:
      'Full-bleed interior photography with high-contrast Cormorant serif headline and balanced scrim for immediate feed impact.',
    layout: 'editorial-bleed',
    logoPosition: 'top-center',
    logoVariant: 'white',
    scrimStrength: 0.74,
    titleStyle: { fontFamily: 'cormorant', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'jakarta', bold: false, italic: false, uppercase: false },
  },
  {
    id: 'smart-floating-ad',
    name: 'Floating Editorial Card',
    bestFor: 'Bright Daylight Rooms · High Readability',
    rationale:
      'Matte ivory architectural card anchored over photography guarantees effortless legibility on bright living and kitchen scenes.',
    layout: 'floating-card',
    logoPosition: 'top-left',
    logoVariant: 'white',
    scrimStrength: 0.54,
    titleStyle: { fontFamily: 'playfair', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'dmsans', bold: false, italic: false, uppercase: false },
  },
  {
    id: 'smart-arch-gallery',
    name: 'Minimalist Arch Monograph',
    bestFor: 'Master Suite · Quiet Luxury Story',
    rationale:
      'Warm limestone canvas with an arched window crop and italic Bodoni Moda typography for calm, editorial elegance.',
    layout: 'arch-window',
    logoPosition: 'top-center',
    logoVariant: 'dark',
    scrimStrength: 0.5,
    titleStyle: { fontFamily: 'bodoni', bold: false, italic: true, uppercase: false },
    subtitleStyle: { fontFamily: 'manrope', bold: false, italic: false, uppercase: false },
  },
  {
    id: 'smart-obsidian-band',
    name: 'Obsidian Gallery Band',
    bestFor: 'Evening Terrace · Closing CTA Slide',
    rationale:
      'Deep obsidian monograph bands frame wide photography cleanly with bold engraved Cinzel capitals.',
    layout: 'swiss-band',
    logoPosition: 'top-center',
    logoVariant: 'white',
    scrimStrength: 0.65,
    titleStyle: { fontFamily: 'cinzel', bold: true, italic: false, uppercase: true },
    subtitleStyle: { fontFamily: 'outfit', bold: false, italic: false, uppercase: false },
  },
  {
    id: 'smart-asymmetric-mag',
    name: 'Magazine Asymmetric Spread',
    bestFor: 'Dining & Open Layout Feature',
    rationale:
      'Asymmetric bottom-left ivory panel creates magazine-grade visual rhythm across multi-slide carousels.',
    layout: 'editorial-asymmetric',
    logoPosition: 'top-right',
    logoVariant: 'white',
    scrimStrength: 0.62,
    titleStyle: { fontFamily: 'fraunces', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'jakarta', bold: false, italic: false, uppercase: false },
  },
  {
    id: 'smart-classic-print',
    name: 'Classic Print Mat Frame',
    bestFor: 'Property Value & Advisory Notes',
    rationale:
      'Museum-grade alabaster borders paired with Libre Baskerville and italic Lora communicate understated authority.',
    layout: 'gallery-mat',
    logoPosition: 'top-center',
    logoVariant: 'dark',
    scrimStrength: 0.5,
    titleStyle: { fontFamily: 'baskerville', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'lora', bold: false, italic: true, uppercase: false },
  },
];

export function getFontOption(id: FontFamilyId): FontOption {
  return FONT_OPTIONS.find((f) => f.id === id) || FONT_OPTIONS[0];
}

export const DEFAULT_TITLE_STYLE: TextStyleConfig = {
  fontFamily: 'cormorant',
  bold: false,
  italic: false,
  uppercase: false,
};

export const DEFAULT_SUBTITLE_STYLE: TextStyleConfig = {
  fontFamily: 'jakarta',
  bold: false,
  italic: false,
  uppercase: false,
};

export const DEFAULT_EYEBROW_STYLE: TextStyleConfig = {
  fontFamily: 'jakarta',
  bold: false,
  italic: false,
  uppercase: true,
};

export const DEFAULT_CONTENT_STYLE: TextStyleConfig = {
  fontFamily: 'jakarta',
  bold: false,
  italic: false,
  uppercase: false,
};

export const BACKGROUND_COLOR_PRESETS: ColorSwatch[] = [
  { id: 'bg-ivory', name: 'Pure Ivory', hex: '#FAF9F6', tone: 'light' },
  { id: 'bg-limestone', name: 'Warm Limestone', hex: '#F3F1EB', tone: 'light' },
  { id: 'bg-sand', name: 'Travertine Sand', hex: '#E8E2D5', tone: 'light' },
  { id: 'bg-champagne', name: 'Champagne Blush', hex: '#EFE7DF', tone: 'light' },
  { id: 'bg-sage', name: 'Soft Sage Stone', hex: '#E5EAE5', tone: 'light' },
  { id: 'bg-mist', name: 'Architectural Mist', hex: '#E8ECEF', tone: 'light' },
  { id: 'bg-obsidian', name: 'Obsidian Black', hex: '#131312', tone: 'dark' },
  { id: 'bg-charcoal', name: 'Charcoal Slate', hex: '#1F201E', tone: 'dark' },
  { id: 'bg-espresso', name: 'Warm Espresso', hex: '#261E19', tone: 'dark' },
  { id: 'bg-forest', name: 'Deep Forest', hex: '#16251F', tone: 'dark' },
  { id: 'bg-navy', name: 'Midnight Navy', hex: '#151E2E', tone: 'dark' },
  { id: 'bg-burgundy', name: 'Oxblood Velvet', hex: '#38191D', tone: 'dark' },
];

export const TEXT_COLOR_PRESETS: ColorSwatch[] = [
  { id: 'txt-white', name: 'Pure White', hex: '#FFFFFF', tone: 'light' },
  { id: 'txt-ivory', name: 'Warm Ivory', hex: '#F5F2EA', tone: 'light' },
  { id: 'txt-champagne', name: 'Champagne Gold', hex: '#DFC59B', tone: 'light' },
  { id: 'txt-sand', name: 'Warm Sand', hex: '#D8CFC0', tone: 'light' },
  { id: 'txt-stone', name: 'Muted Stone', hex: '#8A867D', tone: 'light' },
  { id: 'txt-slate', name: 'Charcoal Grey', hex: '#4F4D47', tone: 'dark' },
  { id: 'txt-ink', name: 'Obsidian Ink', hex: '#171715', tone: 'dark' },
  { id: 'txt-black', name: 'Deep Black', hex: '#0B0B0A', tone: 'dark' },
  { id: 'txt-crimson', name: 'Saiven Crimson', hex: '#C83226', tone: 'dark' },
  { id: 'txt-amber', name: 'Saiven Amber', hex: '#D96B16', tone: 'dark' },
  { id: 'txt-forest', name: 'Forest Green', hex: '#1B3B2E', tone: 'dark' },
  { id: 'txt-navy', name: 'Midnight Navy', hex: '#182A44', tone: 'dark' },
];

export const PHOTO_LIBRARY: PhotoAsset[] = [
  {
    id: 'living',
    name: 'Sunlit 3 BHK Living Room',
    room: 'Living Room',
    url: '/src/assets/images/interior_living_minimalist_1796620526250.jpg',
  },
  {
    id: 'master',
    name: 'Warm Oak Master Bedroom',
    room: 'Master Bedroom',
    url: '/src/assets/images/interior_master_suite_1796620526718.jpg',
  },
  {
    id: 'kitchen',
    name: 'Marble Island Modular Kitchen',
    room: 'Kitchen',
    url: '/src/assets/images/interior_kitchen_marble_1796620527224.jpg',
  },
  {
    id: 'balcony',
    name: 'Open Terrace Balcony View',
    room: 'Balcony Deck',
    url: '/src/assets/images/interior_balcony_lounge_1796620527665.jpg',
  },
  {
    id: 'dining',
    name: 'Open Dining & Stone Table',
    room: 'Dining Area',
    url: '/src/assets/images/interior_foyer_dining_1796620528837.jpg',
  },
  {
    id: 'bath',
    name: 'Limestone Ensuite Bathroom',
    room: 'Ensuite Bath',
    url: '/src/assets/images/interior_bathroom_spa_1796620531375.jpg',
  },
];

export const TITLE_RECOMMENDATIONS: TitleRecommendation[] = [
  {
    id: 'rec-ready-resale',
    category: 'Ready-to-Move Buyer Intent',
    eyebrow: '3 BHK Resale · Immediate Possession',
    title: 'Ready Today in Randesan.',
    subtitle: 'Walk through the actual 3 BHK home—natural light, layout, and society—before you decide.',
  },
  {
    id: 'rec-siddhraj-zoey',
    category: 'Project Entity Authority',
    eyebrow: 'Siddhraj Zoey · 3 BHK Resale',
    title: 'A Quiet 3 BHK That Feels Right.',
    subtitle: 'Well-proportioned rooms, open daylight, and an established Gandhinagar neighbourhood.',
  },
  {
    id: 'rec-no-wait',
    category: 'Resale vs. New Launch Value',
    eyebrow: 'OC-Ready Resale · Gandhinagar',
    title: 'Zero Wait. Real Space.',
    subtitle: 'Skip construction timelines and inspect the exact floor, ventilation, and finish today.',
  },
  {
    id: 'rec-gift-corridor',
    category: 'GIFT City Commute Intent',
    eyebrow: 'Randesan · Near GIFT City',
    title: 'Close to Work. Calm at Home.',
    subtitle: 'Direct access to GIFT City, Infocity, and PDPU Road from a peaceful 3 BHK address.',
  },
  {
    id: 'rec-interiors',
    category: 'Interior Quality Focus',
    eyebrow: '3 BHK Interior Walkthrough',
    title: 'Built Around Daylight.',
    subtitle: 'Full-height openings, stone textures, and clean minimalist lines made for daily family living.',
  },
  {
    id: 'rec-private-visit',
    category: 'Direct Advisory CTA',
    eyebrow: 'Verified Resale · Saiven Realty',
    title: 'See the Residence in Person.',
    subtitle: 'Book a private site visit at Siddhraj Zoey with complete title and pricing clarity.',
  },
];

export const INITIAL_CAROUSEL_SLIDES: SlideDesign[] = [
  {
    id: 'carousel-01',
    label: '01 · Cover',
    layout: 'editorial-bleed',
    eyebrow: '3 BHK Resale · Ready to Move',
    title: 'Ready Today in Randesan.',
    subtitle: 'A bright, well-kept 3 BHK resale residence in Siddhraj Zoey—inspect the real home, not a sample flat.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Immediate Possession  ·  Established Society  ·  Swipe →',
    imageUrl: PHOTO_LIBRARY[0].url,
    imageAlt: 'Sunlit 3 BHK resale apartment living room at Siddhraj Zoey, Randesan, Gandhinagar with travertine flooring and open balcony doors',
    logoPosition: 'top-center',
    logoVariant: 'auto',
    logoScale: 1,
    scrimStrength: 0.72,
    showSlideCounter: true,
    titleStyle: { ...DEFAULT_TITLE_STYLE },
    subtitleStyle: { ...DEFAULT_SUBTITLE_STYLE },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'carousel-02',
    label: '02 · Living & Dining',
    layout: 'floating-card',
    eyebrow: 'Usable Floor Plan · 3 BHK Resale',
    title: 'Room to Gather Properly.',
    subtitle: 'Clear separation between living and dining keeps family meals unhurried and hosting effortless.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Cross Ventilation  ·  Generous Natural Daylight',
    imageUrl: PHOTO_LIBRARY[4].url,
    imageAlt: 'Minimalist dining room with stone table, warm timber chairs, and natural side window light in a 3 BHK Gandhinagar residence',
    logoPosition: 'top-left',
    logoVariant: 'auto',
    logoScale: 0.95,
    scrimStrength: 0.52,
    showSlideCounter: true,
    titleStyle: { fontFamily: 'playfair', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'dmsans', bold: false, italic: false, uppercase: false },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'carousel-03',
    label: '03 · Master Suite',
    layout: 'arch-window',
    eyebrow: 'Private Bedrooms · Natural Light',
    title: 'Quiet Mornings, Real Space.',
    subtitle: 'Calm oak finishes, wide windows, and room to move freely without cramped corners.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: '3 Spacious Bedrooms  ·  Peaceful Green Outlook',
    imageUrl: PHOTO_LIBRARY[1].url,
    imageAlt: 'Quiet minimalist master bedroom with fluted oak wall and full-height window overlooking greenery in Randesan, Gandhinagar',
    logoPosition: 'top-center',
    logoVariant: 'auto',
    logoScale: 0.92,
    scrimStrength: 0.5,
    showSlideCounter: true,
    titleStyle: { fontFamily: 'bodoni', bold: false, italic: true, uppercase: false },
    subtitleStyle: { fontFamily: 'manrope', bold: false, italic: false, uppercase: false },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'carousel-04',
    label: '04 · Kitchen',
    layout: 'monograph-split',
    eyebrow: 'Everyday Utility · Clean Design',
    title: 'Designed for Daily Cooking.',
    subtitle: 'Full-height storage, generous marble counter run, and bright side lighting that works every day.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Practical Modular Layout  ·  Move-In Ready Finish',
    imageUrl: PHOTO_LIBRARY[2].url,
    imageAlt: 'Modern minimalist 3 BHK kitchen with honed marble island, handleless cabinetry, and large daylight window',
    logoPosition: 'top-left',
    logoVariant: 'auto',
    logoScale: 0.9,
    scrimStrength: 0.65,
    showSlideCounter: true,
    titleStyle: { ...DEFAULT_TITLE_STYLE },
    subtitleStyle: { ...DEFAULT_SUBTITLE_STYLE },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'carousel-05',
    label: '05 · Balcony & Visit',
    layout: 'swiss-band',
    eyebrow: 'Verified Resale · Private Viewing',
    title: 'See Siddhraj Zoey Yourself.',
    subtitle: '10–15 minutes to GIFT City & Infocity. Walk the residence with Saiven Realty this week.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Clear Title Guidance  ·  Direct Owner Coordination',
    imageUrl: PHOTO_LIBRARY[3].url,
    imageAlt: 'Open apartment balcony overlooking Gandhinagar green treeline at sunset from a 3 BHK residence in Randesan',
    logoPosition: 'top-center',
    logoVariant: 'auto',
    logoScale: 0.96,
    scrimStrength: 0.72,
    showSlideCounter: true,
    ctaLabel: 'Schedule a Private Visit',
    titleStyle: { fontFamily: 'cormorant', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'outfit', bold: false, italic: false, uppercase: false },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
];

export const INITIAL_FEED_POSTS: SlideDesign[] = [
  {
    id: 'feed-01',
    label: 'Ready Resale Hero',
    layout: 'editorial-bleed',
    eyebrow: '3 BHK Resale · Ready to Move',
    title: 'A Quiet 3 BHK That Feels Right.',
    subtitle: 'Immediate possession in an established Randesan community—close to GIFT City and PDPU Road.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'OC-Ready Resale  ·  Verified Paperwork  ·  Private Visits',
    imageUrl: PHOTO_LIBRARY[0].url,
    imageAlt: 'Ready-to-move 3 BHK resale living room at Siddhraj Zoey, Randesan, Gandhinagar listed by Saiven Realty',
    logoPosition: 'top-center',
    logoVariant: 'auto',
    logoScale: 1,
    scrimStrength: 0.74,
    showSlideCounter: false,
    titleStyle: { ...DEFAULT_TITLE_STYLE },
    subtitleStyle: { ...DEFAULT_SUBTITLE_STYLE },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'feed-02',
    label: 'Floating Card Study',
    layout: 'floating-card',
    eyebrow: '3 BHK Resale · Gandhinagar',
    title: 'Zero Wait. Real Space.',
    subtitle: 'Inspect the exact sunlight, ventilation, and neighbourhood before committing—available now at Siddhraj Zoey.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Ready Possession  ·  Randesan Residential Corridor',
    imageUrl: PHOTO_LIBRARY[1].url,
    imageAlt: 'Minimalist master bedroom interior in a 3 BHK resale apartment in Randesan, Gandhinagar',
    logoPosition: 'top-left',
    logoVariant: 'auto',
    logoScale: 0.95,
    scrimStrength: 0.54,
    showSlideCounter: false,
    titleStyle: { fontFamily: 'playfair', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'dmsans', bold: false, italic: false, uppercase: false },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'feed-03',
    label: 'Asymmetric Spread',
    layout: 'editorial-asymmetric',
    eyebrow: 'Randesan · Near GIFT City',
    title: 'Close to Work. Calm at Home.',
    subtitle: 'Live minutes from GIFT City, Infocity, and SG Highway without giving up quiet residential streets.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Open Balcony  ·  3 BHK Family Layout',
    imageUrl: PHOTO_LIBRARY[3].url,
    imageAlt: 'Private balcony deck overlooking green Gandhinagar skyline at sunset from Siddhraj Zoey',
    logoPosition: 'top-right',
    logoVariant: 'auto',
    logoScale: 0.92,
    scrimStrength: 0.62,
    showSlideCounter: false,
    titleStyle: { fontFamily: 'fraunces', bold: false, italic: false, uppercase: false },
    subtitleStyle: { fontFamily: 'jakarta', bold: false, italic: false, uppercase: false },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
  {
    id: 'feed-04',
    label: 'Arch Monograph',
    layout: 'arch-window',
    eyebrow: '3 BHK Resale · Interior Finish',
    title: 'Thoughtful in Every Detail.',
    subtitle: 'Clean stone surfaces, soft natural light, and move-in readiness at Siddhraj Zoey, Randesan.',
    siteLine: 'Siddhraj Zoey · Randesan, Gandhinagar',
    highlights: 'Verified Resale Listing  ·  Saiven Realty Advisory',
    imageUrl: PHOTO_LIBRARY[5].url,
    imageAlt: 'Minimalist limestone bathroom with walnut vanity in a 3 BHK resale apartment in Gandhinagar',
    logoPosition: 'top-center',
    logoVariant: 'auto',
    logoScale: 0.92,
    scrimStrength: 0.5,
    showSlideCounter: false,
    titleStyle: { fontFamily: 'bodoni', bold: false, italic: true, uppercase: false },
    subtitleStyle: { fontFamily: 'manrope', bold: false, italic: false, uppercase: false },
    eyebrowStyle: { ...DEFAULT_EYEBROW_STYLE },
    contentStyle: { ...DEFAULT_CONTENT_STYLE },
  },
];

export const INITIAL_CAPTION_TEMPLATES: CaptionTemplate[] = [
  {
    id: 'cap-carousel-guide',
    name: 'Carousel · Complete 3 BHK Buyer Guide',
    format: 'Carousel',
    searchIntent:
      '3 BHK resale flat in Siddhraj Zoey Randesan Gandhinagar · Ready-to-move family buyers',
    locationTag: 'Siddhraj Zoey, Randesan, Gandhinagar',
    altText:
      'Five-slide interior walkthrough of a ready-to-move 3 BHK resale apartment at Siddhraj Zoey in Randesan, Gandhinagar, featuring a sunlit travertine living room, open dining space, warm oak master bedroom, marble island kitchen, and sunset balcony overlooking Gandhinagar greenery. Presented by Saiven Realty.',
    entities:
      'Siddhraj Zoey · 3 BHK Resale · Randesan · Gandhinagar · GIFT City · Infocity · PDPU Road · Saiven Realty',
    body: `Looking for a ready-to-move 3 BHK resale flat in Randesan, Gandhinagar where you can inspect the actual home—not just a brochure?

Swipe through this 3 BHK resale residence at Siddhraj Zoey, Randesan.

One of the biggest advantages of buying a completed resale home in Gandhinagar right now is certainty. You walk into the real rooms, feel the afternoon light and cross-ventilation yourself, meet an established neighbourhood, and move in on your own schedule without waiting 3–4 years for construction—or paying GST on an under-construction purchase.

What stands out about this 3 BHK at Siddhraj Zoey:
• Practical 3 BHK family layout with distinct living and dining zones that actually breathe
• Abundant natural light across the living area, bedrooms, and kitchen
• Calm, low-clutter interior palette with stone and warm wood textures
• Well-maintained residential society in Randesan with daily conveniences close by
• Everyday connectivity: roughly 10–15 minutes to GIFT City, Infocity, PDPU Road, and quick access toward Sargasan & SG Highway

At Saiven Realty, we handle every resale visit with complete transparency—actual unit inspection, realistic market comparables in Randesan, and end-to-end documentation support from token to society transfer.

Want the floor plan, exact carpet details, or a quiet weekday/weekend visit?
📞 +91 99040 33396
🌐 saivenrealty.in
DM @saivenrealty

#SiddhrajZoey #RandesanGandhinagar #3BHKResaleGandhinagar #GandhinagarRealEstate #SaivenRealty #ReadyToMoveGandhinagar #GIFTCityHomes #3BHKInRandesan`,
  },
  {
    id: 'cap-feed-resale-vs-new',
    name: 'Feed Post · Why OC-Ready Resale Wins',
    format: 'Feed Post',
    searchIntent:
      'Ready-to-move 3 BHK resale vs under-construction in Randesan Gandhinagar',
    locationTag: 'Siddhraj Zoey, Randesan, Gandhinagar',
    altText:
      'Sunlit minimalist 3 BHK resale living room at Siddhraj Zoey, Randesan, Gandhinagar with travertine floors, sheer linen curtains, and balcony greenery — ready for immediate possession through Saiven Realty.',
    entities:
      'OC-Ready Resale · Zero GST · Siddhraj Zoey · Randesan · Gandhinagar · Immediate Possession · Saiven Realty',
    body: `Most 3 BHK buyers in Gandhinagar compare two paths: booking a new launch three years out, or picking a well-maintained ready resale home in an established pocket like Randesan.

Here is why many families choosing the Randesan–PDPU Road belt are leaning toward ready resale at Siddhraj Zoey:

1. No guesswork on space or light — you stand inside the exact apartment before making an offer.
2. No GST overhead — completed, OC-received resale homes save a meaningful upfront cost compared to under-construction bookings.
3. Settled community from day one — functional society maintenance, active residents, and zero surrounding construction dust.
4. Immediate usability — ideal if you are relocating for GIFT City, Infocity, or Ahmedabad–Gandhinagar corporate roles.

We currently have a verified 3 BHK resale option at Siddhraj Zoey, Randesan, Gandhinagar available for private viewing.

Call or message our advisory desk for current asking price, carpet measurements, and recent Randesan resale benchmarks.

📞 +91 99040 33396 | 🌐 saivenrealty.in | @saivenrealty

#SiddhrajZoey #3BHKGandhinagar #Randesan #GandhinagarProperty #ReadyToMove3BHK #SaivenRealty #GujaratRealEstate`,
  },
  {
    id: 'cap-feed-location',
    name: 'Feed Post · Randesan & GIFT City Location',
    format: 'Feed Post',
    searchIntent:
      '3 BHK apartment near GIFT City and Infocity Gandhinagar · Commute & livability',
    locationTag: 'Randesan, Gandhinagar',
    altText:
      'Sunset balcony deck overlooking tree-lined Gandhinagar skyline from a 3 BHK resale residence in Siddhraj Zoey, Randesan near GIFT City.',
    entities:
      'Randesan Gandhinagar · GIFT City Corridor · Infocity · Sargasan Cross Road · SG Highway · Siddhraj Zoey · 3 BHK Resale',
    body: `Why Randesan remains one of Gandhinagar’s most livable residential pockets for 3 BHK homebuyers.

Unlike congested city corridors, Randesan gives families wide tree-lined approaches, quieter evenings, and reliable connectivity to every major employment and education hub:
• GIFT City — smooth 12–15 minute drive
• Infocity & Sargasan Cross Road — under 10 minutes
• PDPU / PDEU Road, schools, clinics, and supermarkets — right in the neighbourhood
• SG Highway toward Ahmedabad — direct link for daily commuters

This 3 BHK resale apartment at Siddhraj Zoey, Randesan pairs that location advantage with an open balcony outlook, natural daylight, and immediate possession.

If you are shortlisting 3 BHK homes in Randesan, Raysan, or Kudasan, add Siddhraj Zoey to your physical walkthrough list before finalizing.

For verified unit details and a guided site visit:
📞 +91 99040 33396
🌐 saivenrealty.in
@saivenrealty

#Randesan #GandhinagarHomes #SiddhrajZoey #NearGIFTCity #3BHKResale #GandhinagarRealEstate #SaivenRealty`,
  },
  {
    id: 'cap-feed-minimal',
    name: 'Feed Post · Short Minimalist Advisory',
    format: 'Feed Post',
    searchIntent:
      'Minimalist luxury 3 BHK resale Gandhinagar · Direct inquiry & site visit',
    locationTag: 'Siddhraj Zoey, Randesan, Gandhinagar',
    altText:
      'Minimalist 3 BHK resale apartment master suite with fluted oak paneling, crisp white linen bedding, and natural garden light at Siddhraj Zoey, Randesan, Gandhinagar.',
    entities:
      'Siddhraj Zoey · 3 BHK Resale · Minimalist Interiors · Randesan · Gandhinagar · Saiven Realty',
    body: `Good homes do not need loud marketing—just honest proportions, natural light, and the right neighbourhood.

Now available for private viewing: a move-in ready 3 BHK resale residence at Siddhraj Zoey, Randesan, Gandhinagar.

• Configuration: 3 BHK Resale Residence
• Location: Siddhraj Zoey, Randesan, Gandhinagar
• Possession: Immediate · Verified documentation
• Advisory: Direct site visit & transparent closing by Saiven Realty

Reach out to arrange a walkthrough at your convenience.

📞 +91 99040 33396 | 🌐 saivenrealty.in | @saivenrealty

#SaivenRealty #SiddhrajZoey #RandesanGandhinagar #3BHKResale #MinimalistHomesIndia #Gandhinagar`,
  },
];

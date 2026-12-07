import React, { useEffect, useRef, useState } from 'react';
import { FooterContact, SlideDesign } from '../types';
import {
  DEFAULT_CONTENT_STYLE,
  DEFAULT_EYEBROW_STYLE,
  DEFAULT_SUBTITLE_STYLE,
  DEFAULT_TITLE_STYLE,
  getFontOption,
  SAIVEN_LOGO_DARK,
  SAIVEN_LOGO_DARK_FALLBACK,
  SAIVEN_LOGO_WHITE,
  SAIVEN_LOGO_WHITE_FALLBACK,
} from '../data/presets';

interface PostArtboardProps {
  slide: SlideDesign;
  contact: FooterContact;
  slideIndex?: number;
  totalSlides?: number;
  className?: string;
}

export const ARTBOARD_WIDTH = 1080;
export const ARTBOARD_HEIGHT = 1350;

const SERIF_IDS = new Set([
  'cormorant',
  'playfair',
  'bodoni',
  'fraunces',
  'lora',
  'baskerville',
  'prata',
  'cinzel',
]);

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function isColorDark(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return false;
  const luminance = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  return luminance < 145;
}

export function rgbaFromHex(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(12,12,11,${alpha.toFixed(2)})`;
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha.toFixed(2)})`;
}

export interface ResolvedSurface {
  canvasBg: string;
  panelBg: string;
  panelRgba: string;
  ribbonBg: string;
  scrimHex: string;
  isHeaderDark: boolean;
  isCopyDark: boolean;
  isFooterDark: boolean;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentEyebrow: string;
  borderLine: string;
  frameBorder: string;
  photoBorder: string;
}

export function resolveLayoutSurface(slide: SlideDesign): ResolvedSurface {
  const custom = slide.backgroundColor?.trim() || undefined;
  const layout = slide.layout;

  const defaultCanvasMap: Record<SlideDesign['layout'], string> = {
    'editorial-bleed': '#151513',
    'gallery-mat': '#F7F6F2',
    'monograph-split': '#FAF9F6',
    'architectural-frame': '#151513',
    'floating-card': '#FAF9F6',
    'arch-window': '#F3F1EB',
    'swiss-band': '#131312',
    'editorial-asymmetric': '#FAF9F6',
  };

  const activeBg = custom || defaultCanvasMap[layout];
  const bgDark = isColorDark(activeBg);

  const isPhotoHeader =
    layout === 'editorial-bleed' ||
    layout === 'architectural-frame' ||
    layout === 'floating-card' ||
    layout === 'editorial-asymmetric';

  const isHeaderDark = isPhotoHeader
    ? custom && (layout === 'editorial-bleed' || layout === 'architectural-frame')
      ? bgDark
      : true
    : bgDark;

  const isCopyDark = bgDark;

  const isFooterDark =
    layout === 'monograph-split'
      ? custom
        ? bgDark
        : true
      : layout === 'editorial-asymmetric'
        ? true
        : bgDark;

  const ribbonBg =
    layout === 'editorial-asymmetric'
      ? custom && bgDark
        ? custom
        : '#141413'
      : activeBg;

  const scrimHex = custom || '#0C0C0B';

  const usesCrimsonEyebrow =
    (layout === 'monograph-split' ||
      layout === 'floating-card' ||
      layout === 'editorial-asymmetric') &&
    !isCopyDark;

  return {
    canvasBg: activeBg,
    panelBg: activeBg,
    panelRgba: rgbaFromHex(activeBg, 0.95),
    ribbonBg,
    scrimHex,
    isHeaderDark,
    isCopyDark,
    isFooterDark,
    textPrimary: isCopyDark ? '#FFFFFF' : '#171715',
    textSecondary: isCopyDark ? 'rgba(248,247,244,0.86)' : '#4F4D47',
    textMuted: isCopyDark ? 'rgba(248,247,244,0.74)' : '#6E6B64',
    accentEyebrow: usesCrimsonEyebrow
      ? '#C83226'
      : isCopyDark
        ? 'rgba(248,247,244,0.82)'
        : '#6E6B64',
    borderLine: isCopyDark ? 'rgba(255,255,255,0.22)' : 'rgba(23,23,21,0.14)',
    frameBorder: isCopyDark ? 'rgba(255,255,255,0.38)' : 'rgba(23,23,21,0.34)',
    photoBorder: isCopyDark ? 'rgba(255,255,255,0.18)' : 'rgba(23,23,21,0.14)',
  };
}

export function resolveLogoSources(slide: SlideDesign): {
  primary: string;
  fallback: string;
} {
  const surface = resolveLayoutSurface(slide);
  const useDark =
    slide.logoVariant === 'dark' ||
    (slide.logoVariant === 'auto' && !surface.isHeaderDark);
  return useDark
    ? { primary: SAIVEN_LOGO_DARK, fallback: SAIVEN_LOGO_DARK_FALLBACK }
    : { primary: SAIVEN_LOGO_WHITE, fallback: SAIVEN_LOGO_WHITE_FALLBACK };
}

export function computeTitleTypography(
  slide: SlideDesign,
  baseSize: number,
  defaultColor = '#FFFFFF'
) {
  const style = slide.titleStyle ?? DEFAULT_TITLE_STYLE;
  const font = getFontOption(style.fontFamily);
  const uppercaseScale = style.uppercase ? 0.84 : 1;
  const fontSize = Math.round(baseSize * font.headlineScale * uppercaseScale);
  const fontWeight = style.bold ? 700 : 500;
  const fontStyle = style.italic ? 'italic' : 'normal';
  const letterSpacing = style.uppercase ? '0.07em' : '-0.015em';
  const text = style.uppercase ? slide.title.toUpperCase() : slide.title;
  return {
    fontFamily: font.cssFamily,
    fontSize,
    fontWeight,
    fontStyle,
    letterSpacing,
    color: style.color || defaultColor,
    text,
  };
}

export function computeSubtitleTypography(
  slide: SlideDesign,
  baseSize: number,
  defaultColor = 'rgba(248,247,244,0.88)'
) {
  const style = slide.subtitleStyle ?? DEFAULT_SUBTITLE_STYLE;
  const font = getFontOption(style.fontFamily);
  const isSerif = SERIF_IDS.has(font.id);
  const familyScale = font.id === 'cormorant' ? 1.18 : isSerif ? 1.04 : 1;
  const uppercaseScale = style.uppercase ? 0.86 : 1;
  const fontSize = Math.round(baseSize * familyScale * uppercaseScale);
  const fontWeight = style.bold ? 700 : 400;
  const fontStyle = style.italic ? 'italic' : 'normal';
  const letterSpacing = style.uppercase ? '0.09em' : '0em';
  const text = style.uppercase ? slide.subtitle.toUpperCase() : slide.subtitle;
  return {
    fontFamily: font.cssFamily,
    fontSize,
    fontWeight,
    fontStyle,
    letterSpacing,
    color: style.color || defaultColor,
    text,
  };
}

export function computeEyebrowTypography(
  slide: SlideDesign,
  baseSize: number,
  defaultColor: string
) {
  const style = slide.eyebrowStyle ?? DEFAULT_EYEBROW_STYLE;
  const font = getFontOption(style.fontFamily);
  const isSerif = SERIF_IDS.has(font.id);
  const familyScale = font.id === 'cormorant' ? 1.16 : isSerif ? 1.05 : 1;
  const fontSize = Math.round(baseSize * familyScale);
  const fontWeight = style.bold ? 700 : 600;
  const fontStyle = style.italic ? 'italic' : 'normal';
  const letterSpacing = style.uppercase ? '0.16em' : '0.02em';
  const text = style.uppercase ? slide.eyebrow.toUpperCase() : slide.eyebrow;
  return {
    fontFamily: font.cssFamily,
    fontSize,
    fontWeight,
    fontStyle,
    letterSpacing,
    color: style.color || defaultColor,
    text,
  };
}

export function computeContentTypography(
  slide: SlideDesign,
  baseSize: number,
  defaultColor: string,
  defaultWeight = 500
) {
  const style = slide.contentStyle ?? DEFAULT_CONTENT_STYLE;
  const font = getFontOption(style.fontFamily);
  const isSerif = SERIF_IDS.has(font.id);
  const familyScale = font.id === 'cormorant' ? 1.16 : isSerif ? 1.04 : 1;
  const uppercaseScale = style.uppercase ? 0.88 : 1;
  const fontSize = Math.round(baseSize * familyScale * uppercaseScale);
  const fontWeight = style.bold ? 700 : defaultWeight;
  const fontStyle = style.italic ? 'italic' : 'normal';
  const letterSpacing = style.uppercase ? '0.08em' : '0.02em';
  const formatText = (raw: string) => (style.uppercase ? raw.toUpperCase() : raw);
  return {
    fontFamily: font.cssFamily,
    fontSize,
    fontWeight,
    fontStyle,
    letterSpacing,
    uppercase: style.uppercase,
    color: style.color || defaultColor,
    formatText,
  };
}

export const PostArtboard: React.FC<PostArtboardProps> = ({
  slide,
  contact,
  slideIndex = 0,
  totalSlides = 1,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [imgError, setImgError] = useState(false);
  const [logoFallbackActive, setLogoFallbackActive] = useState(false);

  const surface = resolveLayoutSurface(slide);
  const logoSources = resolveLogoSources(slide);

  useEffect(() => {
    setImgError(false);
  }, [slide.imageUrl]);

  useEffect(() => {
    setLogoFallbackActive(false);
  }, [logoSources.primary]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) {
        setScale(width / ARTBOARD_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const logoSrc = logoFallbackActive ? logoSources.fallback : logoSources.primary;
  const counterText =
    slide.showSlideCounter && totalSlides > 1
      ? `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`
      : null;

  const logoHeight = Math.round(110 * slide.logoScale);

  const renderFooterBar = (theme: 'light' | 'dark', fontSize = 23) => {
    const defaultTextColor = theme === 'light' ? '#F8F7F4' : '#1A1A18';
    const footerTypo = computeContentTypography(slide, fontSize, defaultTextColor, 500);
    const dividerColor =
      theme === 'light' ? 'rgba(255,255,255,0.42)' : 'rgba(26,26,24,0.28)';

    return (
      <div
        className="w-full flex items-center justify-center whitespace-nowrap"
        style={{
          color: footerTypo.color,
          fontFamily: footerTypo.fontFamily,
          fontSize: `${footerTypo.fontSize}px`,
          fontStyle: footerTypo.fontStyle,
          letterSpacing: footerTypo.letterSpacing,
          lineHeight: 1.2,
        }}
      >
        <span className="inline-flex items-center gap-[14px]">
          <span>
            <span className="mr-[6px]" style={{ fontStyle: 'normal' }}>
              📞
            </span>
            <strong style={{ fontWeight: 700 }}>{footerTypo.formatText(contact.phone)}</strong>
          </span>
          <span style={{ color: dividerColor, fontWeight: 400, fontStyle: 'normal' }}>|</span>
          <span style={{ fontWeight: footerTypo.fontWeight }}>
            <span className="mr-[6px]" style={{ fontStyle: 'normal' }}>
              🌐
            </span>
            {footerTypo.formatText(contact.website)}
          </span>
          <span style={{ color: dividerColor, fontWeight: 400, fontStyle: 'normal' }}>|</span>
          <span style={{ fontWeight: footerTypo.fontWeight }}>
            {footerTypo.formatText(contact.handle)}
          </span>
        </span>
      </div>
    );
  };

  const renderLogoHeader = (
    theme: 'light' | 'dark',
    horizontalPadding = 68,
    topOffset = 50,
    customHeight?: number
  ) => {
    const counterColor =
      theme === 'light' ? 'rgba(255,255,255,0.82)' : 'rgba(26,26,24,0.58)';
    const alignClass =
      slide.logoPosition === 'top-left'
        ? 'justify-start'
        : slide.logoPosition === 'top-right'
          ? 'justify-end'
          : 'justify-center';

    return (
      <div
        className={`relative w-full flex items-center ${alignClass}`}
        style={{
          paddingLeft: `${horizontalPadding}px`,
          paddingRight: `${horizontalPadding}px`,
          paddingTop: `${topOffset}px`,
        }}
      >
        <img
          src={logoSrc}
          alt="Saiven Realty"
          referrerPolicy="no-referrer"
          onError={() => {
            if (!logoFallbackActive) setLogoFallbackActive(true);
          }}
          style={{
            height: `${customHeight ?? logoHeight}px`,
            width: 'auto',
            objectFit: 'contain',
          }}
        />
        {counterText && (
          <div
            style={{
              position: 'absolute',
              top: `${topOffset + 12}px`,
              right:
                slide.logoPosition === 'top-right' ? undefined : `${horizontalPadding}px`,
              left:
                slide.logoPosition === 'top-right' ? `${horizontalPadding}px` : undefined,
              fontFamily: '"IBM Plex Mono", monospace',
              fontSize: '22px',
              letterSpacing: '0.12em',
              color: counterColor,
            }}
          >
            {counterText}
          </div>
        )}
      </div>
    );
  };

  const renderPhoto = (objectClass = 'w-full h-full object-cover') => {
    if (imgError) {
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center"
          style={{
            background: 'linear-gradient(145deg, #E8E4DC 0%, #D4CEC2 100%)',
            color: '#47433D',
          }}
        >
          <span
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '42px',
              fontWeight: 500,
            }}
          >
            Siddhraj Zoey · 3 BHK
          </span>
          <span
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '20px',
              marginTop: '12px',
              opacity: 0.7,
            }}
          >
            Randesan, Gandhinagar
          </span>
        </div>
      );
    }

    return (
      <img
        src={slide.imageUrl}
        alt={slide.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={objectClass}
      />
    );
  };

  const scrimAlpha = Math.max(0.25, Math.min(0.92, slide.scrimStrength));
  const headerTheme: 'light' | 'dark' = surface.isHeaderDark ? 'light' : 'dark';
  const footerTheme: 'light' | 'dark' = surface.isFooterDark ? 'light' : 'dark';

  const bleedEyebrow = computeEyebrowTypography(slide, 20, surface.accentEyebrow);
  const bleedTitle = computeTitleTypography(slide, 90, surface.textPrimary);
  const bleedSub = computeSubtitleTypography(slide, 27, surface.textSecondary);
  const bleedSite = computeContentTypography(slide, 22, surface.textPrimary, 600);
  const bleedNote = computeContentTypography(slide, 20, surface.textSecondary, 400);

  const galleryEyebrow = computeEyebrowTypography(slide, 19, surface.accentEyebrow);
  const galleryTitle = computeTitleTypography(slide, 76, surface.textPrimary);
  const gallerySub = computeSubtitleTypography(slide, 24, surface.textSecondary);
  const gallerySite = computeContentTypography(slide, 19, surface.textSecondary, 500);

  const splitEyebrow = computeEyebrowTypography(slide, 19, surface.accentEyebrow);
  const splitTitle = computeTitleTypography(slide, 82, surface.textPrimary);
  const splitSub = computeSubtitleTypography(slide, 24, surface.textSecondary);
  const splitSite = computeContentTypography(slide, 19, surface.textSecondary, 500);
  const splitHighlights = computeContentTypography(
    slide,
    19,
    footerTheme === 'light' ? 'rgba(255,255,255,0.84)' : '#2C2B28',
    500
  );

  const frameEyebrow = computeEyebrowTypography(slide, 20, surface.accentEyebrow);
  const frameTitle = computeTitleTypography(slide, 86, surface.textPrimary);
  const frameSub = computeSubtitleTypography(slide, 25, surface.textSecondary);
  const frameSite = computeContentTypography(slide, 21, surface.textPrimary, 600);

  const cardEyebrow = computeEyebrowTypography(slide, 18, surface.accentEyebrow);
  const cardTitle = computeTitleTypography(slide, 74, surface.textPrimary);
  const cardSub = computeSubtitleTypography(slide, 24, surface.textSecondary);
  const cardSite = computeContentTypography(slide, 18, surface.textSecondary, 500);

  const archEyebrow = computeEyebrowTypography(slide, 18, surface.accentEyebrow);
  const archTitle = computeTitleTypography(slide, 74, surface.textPrimary);
  const archSub = computeSubtitleTypography(slide, 23, surface.textSecondary);
  const archSite = computeContentTypography(slide, 19, surface.textPrimary, 600);

  const bandEyebrow = computeEyebrowTypography(slide, 18, surface.accentEyebrow);
  const bandTitle = computeTitleTypography(slide, 76, surface.textPrimary);
  const bandSub = computeSubtitleTypography(slide, 24, surface.textSecondary);
  const bandSite = computeContentTypography(slide, 19, surface.textPrimary, 500);

  const asymEyebrow = computeEyebrowTypography(slide, 18, surface.accentEyebrow);
  const asymTitle = computeTitleTypography(slide, 74, surface.textPrimary);
  const asymSub = computeSubtitleTypography(slide, 23, surface.textSecondary);
  const asymSite = computeContentTypography(slide, 19, surface.textPrimary, 600);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[4/5] overflow-hidden select-none bg-[#EAE8E2] ${className}`}
    >
      <div
        style={{
          width: `${ARTBOARD_WIDTH}px`,
          height: `${ARTBOARD_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="relative overflow-hidden"
      >
        {/* 1. EDITORIAL FULL-BLEED */}
        {slide.layout === 'editorial-bleed' && (
          <div className="relative w-full h-full" style={{ backgroundColor: surface.canvasBg }}>
            <div className="absolute inset-0">{renderPhoto()}</div>

            <div
              className="absolute inset-x-0 top-0 pointer-events-none"
              style={{
                height: '340px',
                background: `linear-gradient(to bottom, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.78)} 0%, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.3)} 58%, ${rgbaFromHex(surface.scrimHex, 0)} 100%)`,
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 pointer-events-none"
              style={{
                height: '720px',
                background: `linear-gradient(to top, ${rgbaFromHex(surface.scrimHex, Math.min(0.95, scrimAlpha + 0.18))} 0%, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.8)} 48%, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.28)} 80%, ${rgbaFromHex(surface.scrimHex, 0)} 100%)`,
              }}
            />

            <div className="relative z-10 w-full h-full flex flex-col justify-between">
              {renderLogoHeader(headerTheme, 72, 54)}

              <div style={{ padding: '0 72px 46px 72px' }}>
                <div
                  style={{
                    fontFamily: bleedEyebrow.fontFamily,
                    fontSize: `${bleedEyebrow.fontSize}px`,
                    fontWeight: bleedEyebrow.fontWeight,
                    fontStyle: bleedEyebrow.fontStyle,
                    letterSpacing: bleedEyebrow.letterSpacing,
                    color: bleedEyebrow.color,
                    marginBottom: '18px',
                  }}
                >
                  {bleedEyebrow.text}
                </div>

                <h2
                  style={{
                    fontFamily: bleedTitle.fontFamily,
                    fontSize: `${bleedTitle.fontSize}px`,
                    fontWeight: bleedTitle.fontWeight,
                    fontStyle: bleedTitle.fontStyle,
                    lineHeight: 1.05,
                    letterSpacing: bleedTitle.letterSpacing,
                    color: bleedTitle.color,
                    maxWidth: '900px',
                    marginBottom: '22px',
                  }}
                >
                  {bleedTitle.text}
                </h2>

                <p
                  style={{
                    fontFamily: bleedSub.fontFamily,
                    fontSize: `${bleedSub.fontSize}px`,
                    fontWeight: bleedSub.fontWeight,
                    fontStyle: bleedSub.fontStyle,
                    letterSpacing: bleedSub.letterSpacing,
                    lineHeight: 1.45,
                    color: bleedSub.color,
                    maxWidth: '820px',
                    marginBottom: '28px',
                  }}
                >
                  {bleedSub.text}
                </p>

                <div
                  className="flex items-center justify-between gap-4"
                  style={{
                    paddingTop: '22px',
                    paddingBottom: '26px',
                    borderTop: `1px solid ${surface.borderLine}`,
                    borderBottom: `1px solid ${surface.borderLine}`,
                    marginBottom: '30px',
                  }}
                >
                  <div
                    style={{
                      fontFamily: bleedSite.fontFamily,
                      fontSize: `${bleedSite.fontSize}px`,
                      fontWeight: bleedSite.fontWeight,
                      fontStyle: bleedSite.fontStyle,
                      letterSpacing: bleedSite.letterSpacing,
                      color: bleedSite.color,
                    }}
                  >
                    {bleedSite.formatText(slide.siteLine)}
                  </div>
                  <div
                    style={{
                      fontFamily: bleedNote.fontFamily,
                      fontSize: `${bleedNote.fontSize}px`,
                      fontWeight: bleedNote.fontWeight,
                      fontStyle: bleedNote.fontStyle,
                      letterSpacing: bleedNote.letterSpacing,
                      color: bleedNote.color,
                    }}
                  >
                    {bleedNote.formatText(slide.ctaLabel || slide.highlights)}
                  </div>
                </div>

                {renderFooterBar(footerTheme)}
              </div>
            </div>
          </div>
        )}

        {/* 2. GALLERY MAT FRAME */}
        {slide.layout === 'gallery-mat' && (
          <div
            className="relative w-full h-full flex flex-col justify-between"
            style={{ backgroundColor: surface.canvasBg, color: surface.textPrimary }}
          >
            {renderLogoHeader(headerTheme, 72, 46)}

            <div style={{ padding: '28px 72px 0 72px', flex: '1 1 auto', minHeight: 0 }}>
              <div
                className="w-full h-full overflow-hidden"
                style={{
                  border: `1px solid ${surface.photoBorder}`,
                  backgroundColor: '#E8E6DF',
                }}
              >
                {renderPhoto()}
              </div>
            </div>

            <div style={{ padding: '38px 72px 44px 72px' }}>
              <div className="flex items-baseline justify-between gap-4" style={{ marginBottom: '12px' }}>
                <div
                  style={{
                    fontFamily: galleryEyebrow.fontFamily,
                    fontSize: `${galleryEyebrow.fontSize}px`,
                    fontWeight: galleryEyebrow.fontWeight,
                    fontStyle: galleryEyebrow.fontStyle,
                    letterSpacing: galleryEyebrow.letterSpacing,
                    color: galleryEyebrow.color,
                  }}
                >
                  {galleryEyebrow.text}
                </div>
                <div
                  style={{
                    fontFamily: gallerySite.fontFamily,
                    fontSize: `${gallerySite.fontSize}px`,
                    fontWeight: gallerySite.fontWeight,
                    fontStyle: gallerySite.fontStyle,
                    letterSpacing: gallerySite.letterSpacing,
                    color: gallerySite.color,
                  }}
                >
                  {gallerySite.formatText(slide.siteLine)}
                </div>
              </div>

              <h2
                style={{
                  fontFamily: galleryTitle.fontFamily,
                  fontSize: `${galleryTitle.fontSize}px`,
                  fontWeight: galleryTitle.fontWeight,
                  fontStyle: galleryTitle.fontStyle,
                  lineHeight: 1.06,
                  letterSpacing: galleryTitle.letterSpacing,
                  color: galleryTitle.color,
                  marginBottom: '14px',
                }}
              >
                {galleryTitle.text}
              </h2>

              <p
                style={{
                  fontFamily: gallerySub.fontFamily,
                  fontSize: `${gallerySub.fontSize}px`,
                  fontWeight: gallerySub.fontWeight,
                  fontStyle: gallerySub.fontStyle,
                  letterSpacing: gallerySub.letterSpacing,
                  lineHeight: 1.45,
                  color: gallerySub.color,
                  maxWidth: '860px',
                  marginBottom: '26px',
                }}
              >
                {gallerySub.text}
              </p>

              <div
                style={{
                  borderTop: `1px solid ${surface.borderLine}`,
                  paddingTop: '24px',
                }}
              >
                {renderFooterBar(footerTheme)}
              </div>
            </div>
          </div>
        )}

        {/* 3. MONOGRAPH SPLIT */}
        {slide.layout === 'monograph-split' && (
          <div
            className="relative w-full h-full flex flex-col"
            style={{ backgroundColor: surface.panelBg, color: surface.textPrimary }}
          >
            <div
              className="flex flex-col justify-between"
              style={{
                height: '496px',
                padding: '0 72px 34px 72px',
              }}
            >
              <div style={{ margin: '0 -72px' }}>{renderLogoHeader(headerTheme, 72, 42)}</div>

              <div>
                <div className="flex items-center justify-between gap-4" style={{ marginBottom: '14px' }}>
                  <span
                    style={{
                      fontFamily: splitEyebrow.fontFamily,
                      fontSize: `${splitEyebrow.fontSize}px`,
                      fontWeight: splitEyebrow.fontWeight,
                      fontStyle: splitEyebrow.fontStyle,
                      letterSpacing: splitEyebrow.letterSpacing,
                      color: splitEyebrow.color,
                    }}
                  >
                    {splitEyebrow.text}
                  </span>
                  <span
                    style={{
                      fontFamily: splitSite.fontFamily,
                      fontSize: `${splitSite.fontSize}px`,
                      fontWeight: splitSite.fontWeight,
                      fontStyle: splitSite.fontStyle,
                      letterSpacing: splitSite.letterSpacing,
                      color: splitSite.color,
                    }}
                  >
                    {splitSite.formatText(slide.siteLine)}
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: splitTitle.fontFamily,
                    fontSize: `${splitTitle.fontSize}px`,
                    fontWeight: splitTitle.fontWeight,
                    fontStyle: splitTitle.fontStyle,
                    lineHeight: 1.04,
                    letterSpacing: splitTitle.letterSpacing,
                    color: splitTitle.color,
                    marginBottom: '14px',
                  }}
                >
                  {splitTitle.text}
                </h2>

                <p
                  style={{
                    fontFamily: splitSub.fontFamily,
                    fontSize: `${splitSub.fontSize}px`,
                    fontWeight: splitSub.fontWeight,
                    fontStyle: splitSub.fontStyle,
                    letterSpacing: splitSub.letterSpacing,
                    lineHeight: 1.42,
                    color: splitSub.color,
                    maxWidth: '860px',
                  }}
                >
                  {splitSub.text}
                </p>
              </div>
            </div>

            <div
              className="relative flex-1 overflow-hidden"
              style={{ borderTop: `1px solid ${surface.borderLine}` }}
            >
              {renderPhoto()}

              <div
                className="absolute inset-x-0 bottom-0 pointer-events-none"
                style={{
                  height: '230px',
                  background: `linear-gradient(to top, ${rgbaFromHex(surface.scrimHex, Math.min(0.92, scrimAlpha + 0.16))} 0%, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.54)} 58%, ${rgbaFromHex(surface.scrimHex, 0)} 100%)`,
                }}
              />

              <div
                className="absolute inset-x-0 bottom-0 flex flex-col items-center"
                style={{ padding: '0 64px 40px 64px' }}
              >
                <div
                  style={{
                    fontFamily: splitHighlights.fontFamily,
                    fontSize: `${splitHighlights.fontSize}px`,
                    fontWeight: splitHighlights.fontWeight,
                    fontStyle: splitHighlights.fontStyle,
                    letterSpacing: splitHighlights.letterSpacing,
                    color: splitHighlights.color,
                    marginBottom: '18px',
                  }}
                >
                  {splitHighlights.formatText(slide.ctaLabel || slide.highlights)}
                </div>
                {renderFooterBar(footerTheme)}
              </div>
            </div>
          </div>
        )}

        {/* 4. ARCHITECTURAL INSET FRAME */}
        {slide.layout === 'architectural-frame' && (
          <div className="relative w-full h-full" style={{ backgroundColor: surface.canvasBg }}>
            <div className="absolute inset-0">{renderPhoto()}</div>

            <div
              className="absolute inset-x-0 top-0 pointer-events-none"
              style={{
                height: '330px',
                background: `linear-gradient(to bottom, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.78)} 0%, ${rgbaFromHex(surface.scrimHex, 0)} 100%)`,
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 pointer-events-none"
              style={{
                height: '680px',
                background: `linear-gradient(to top, ${rgbaFromHex(surface.scrimHex, Math.min(0.95, scrimAlpha + 0.18))} 0%, ${rgbaFromHex(surface.scrimHex, scrimAlpha * 0.78)} 48%, ${rgbaFromHex(surface.scrimHex, 0)} 100%)`,
              }}
            />

            <div
              className="absolute pointer-events-none"
              style={{
                inset: '42px',
                border: `1px solid ${surface.frameBorder}`,
              }}
            />

            <div className="relative z-10 w-full h-full flex flex-col justify-between">
              {renderLogoHeader(headerTheme, 86, 78)}

              <div
                className="flex flex-col items-center text-center"
                style={{ padding: '0 96px 74px 96px' }}
              >
                <div
                  style={{
                    fontFamily: frameEyebrow.fontFamily,
                    fontSize: `${frameEyebrow.fontSize}px`,
                    fontWeight: frameEyebrow.fontWeight,
                    fontStyle: frameEyebrow.fontStyle,
                    letterSpacing: frameEyebrow.letterSpacing,
                    color: frameEyebrow.color,
                    marginBottom: '20px',
                  }}
                >
                  {frameEyebrow.text}
                </div>

                <h2
                  style={{
                    fontFamily: frameTitle.fontFamily,
                    fontSize: `${frameTitle.fontSize}px`,
                    fontWeight: frameTitle.fontWeight,
                    fontStyle: frameTitle.fontStyle,
                    lineHeight: 1.05,
                    letterSpacing: frameTitle.letterSpacing,
                    color: frameTitle.color,
                    maxWidth: '840px',
                    marginBottom: '20px',
                  }}
                >
                  {frameTitle.text}
                </h2>

                <p
                  style={{
                    fontFamily: frameSub.fontFamily,
                    fontSize: `${frameSub.fontSize}px`,
                    fontWeight: frameSub.fontWeight,
                    fontStyle: frameSub.fontStyle,
                    letterSpacing: frameSub.letterSpacing,
                    lineHeight: 1.46,
                    color: frameSub.color,
                    maxWidth: '760px',
                    marginBottom: '28px',
                  }}
                >
                  {frameSub.text}
                </p>

                <div
                  style={{
                    fontFamily: frameSite.fontFamily,
                    fontSize: `${frameSite.fontSize}px`,
                    fontWeight: frameSite.fontWeight,
                    fontStyle: frameSite.fontStyle,
                    letterSpacing: frameSite.letterSpacing,
                    color: frameSite.color,
                    marginBottom: '28px',
                    paddingTop: '20px',
                    borderTop: `1px solid ${surface.borderLine}`,
                    width: '680px',
                  }}
                >
                  {frameSite.formatText(slide.siteLine)}
                </div>

                {renderFooterBar(footerTheme)}
              </div>
            </div>
          </div>
        )}

        {/* 5. FLOATING EDITORIAL CARD */}
        {slide.layout === 'floating-card' && (
          <div className="relative w-full h-full bg-[#1A1A18]">
            <div className="absolute inset-0">{renderPhoto()}</div>

            <div
              className="absolute inset-x-0 top-0 pointer-events-none"
              style={{
                height: '320px',
                background: `linear-gradient(to bottom, rgba(12,12,11,${(scrimAlpha * 0.72).toFixed(2)}) 0%, rgba(12,12,11,0) 100%)`,
              }}
            />

            <div className="relative z-10 w-full h-full flex flex-col justify-between">
              {renderLogoHeader('light', 64, 52)}

              <div style={{ padding: '0 54px 50px 54px' }}>
                <div
                  style={{
                    backgroundColor: surface.panelRgba,
                    border: `1px solid ${surface.borderLine}`,
                    padding: '44px 54px 36px 54px',
                    boxShadow: '0 24px 60px rgba(10,10,9,0.22)',
                  }}
                >
                  <div
                    className="flex items-center justify-between gap-4"
                    style={{ marginBottom: '14px' }}
                  >
                    <span
                      style={{
                        fontFamily: cardEyebrow.fontFamily,
                        fontSize: `${cardEyebrow.fontSize}px`,
                        fontWeight: cardEyebrow.fontWeight,
                        fontStyle: cardEyebrow.fontStyle,
                        letterSpacing: cardEyebrow.letterSpacing,
                        color: cardEyebrow.color,
                      }}
                    >
                      {cardEyebrow.text}
                    </span>
                    <span
                      style={{
                        fontFamily: cardSite.fontFamily,
                        fontSize: `${cardSite.fontSize}px`,
                        fontWeight: cardSite.fontWeight,
                        fontStyle: cardSite.fontStyle,
                        letterSpacing: cardSite.letterSpacing,
                        color: cardSite.color,
                      }}
                    >
                      {cardSite.formatText(slide.siteLine)}
                    </span>
                  </div>

                  <h2
                    style={{
                      fontFamily: cardTitle.fontFamily,
                      fontSize: `${cardTitle.fontSize}px`,
                      fontWeight: cardTitle.fontWeight,
                      fontStyle: cardTitle.fontStyle,
                      lineHeight: 1.06,
                      letterSpacing: cardTitle.letterSpacing,
                      color: cardTitle.color,
                      marginBottom: '14px',
                    }}
                  >
                    {cardTitle.text}
                  </h2>

                  <p
                    style={{
                      fontFamily: cardSub.fontFamily,
                      fontSize: `${cardSub.fontSize}px`,
                      fontWeight: cardSub.fontWeight,
                      fontStyle: cardSub.fontStyle,
                      letterSpacing: cardSub.letterSpacing,
                      lineHeight: 1.46,
                      color: cardSub.color,
                      marginBottom: '26px',
                    }}
                  >
                    {cardSub.text}
                  </p>

                  <div
                    style={{
                      borderTop: `1px solid ${surface.borderLine}`,
                      paddingTop: '24px',
                    }}
                  >
                    {renderFooterBar(footerTheme, 22)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. ARCHITECTURAL ARCH WINDOW */}
        {slide.layout === 'arch-window' && (
          <div
            className="relative w-full h-full flex flex-col justify-between"
            style={{ backgroundColor: surface.canvasBg, color: surface.textPrimary }}
          >
            {renderLogoHeader(headerTheme, 72, 42, Math.round(98 * slide.logoScale))}

            <div
              className="flex-1 flex items-center justify-center"
              style={{ padding: '22px 118px 0 118px', minHeight: 0 }}
            >
              <div
                className="w-full h-full overflow-hidden"
                style={{
                  borderTopLeftRadius: '440px',
                  borderTopRightRadius: '440px',
                  border: `1px solid ${surface.photoBorder}`,
                  backgroundColor: '#E5E2D9',
                }}
              >
                {renderPhoto()}
              </div>
            </div>

            <div
              className="flex flex-col items-center text-center"
              style={{ padding: '32px 76px 42px 76px' }}
            >
              <div
                style={{
                  fontFamily: archEyebrow.fontFamily,
                  fontSize: `${archEyebrow.fontSize}px`,
                  fontWeight: archEyebrow.fontWeight,
                  fontStyle: archEyebrow.fontStyle,
                  letterSpacing: archEyebrow.letterSpacing,
                  color: archEyebrow.color,
                  marginBottom: '12px',
                }}
              >
                {archEyebrow.text}
              </div>

              <h2
                style={{
                  fontFamily: archTitle.fontFamily,
                  fontSize: `${archTitle.fontSize}px`,
                  fontWeight: archTitle.fontWeight,
                  fontStyle: archTitle.fontStyle,
                  lineHeight: 1.05,
                  letterSpacing: archTitle.letterSpacing,
                  color: archTitle.color,
                  marginBottom: '12px',
                  maxWidth: '860px',
                }}
              >
                {archTitle.text}
              </h2>

              <p
                style={{
                  fontFamily: archSub.fontFamily,
                  fontSize: `${archSub.fontSize}px`,
                  fontWeight: archSub.fontWeight,
                  fontStyle: archSub.fontStyle,
                  letterSpacing: archSub.letterSpacing,
                  lineHeight: 1.44,
                  color: archSub.color,
                  maxWidth: '760px',
                  marginBottom: '18px',
                }}
              >
                {archSub.text}
              </p>

              <div
                style={{
                  fontFamily: archSite.fontFamily,
                  fontSize: `${archSite.fontSize}px`,
                  fontWeight: archSite.fontWeight,
                  fontStyle: archSite.fontStyle,
                  letterSpacing: archSite.letterSpacing,
                  color: archSite.color,
                  marginBottom: '22px',
                }}
              >
                {archSite.formatText(slide.siteLine)}
              </div>

              <div
                className="w-full"
                style={{
                  borderTop: `1px solid ${surface.borderLine}`,
                  paddingTop: '22px',
                }}
              >
                {renderFooterBar(footerTheme)}
              </div>
            </div>
          </div>
        )}

        {/* 7. OBSIDIAN GALLERY BAND */}
        {slide.layout === 'swiss-band' && (
          <div
            className="relative w-full h-full flex flex-col justify-between"
            style={{ backgroundColor: surface.canvasBg, color: surface.textPrimary }}
          >
            <div style={{ paddingBottom: '26px' }}>
              {renderLogoHeader(headerTheme, 72, 42, Math.round(102 * slide.logoScale))}
            </div>

            <div
              className="relative w-full overflow-hidden"
              style={{
                height: '620px',
                borderTop: `1px solid ${surface.photoBorder}`,
                borderBottom: `1px solid ${surface.photoBorder}`,
              }}
            >
              {renderPhoto()}
            </div>

            <div
              className="flex-1 flex flex-col justify-between"
              style={{ padding: '38px 72px 44px 72px' }}
            >
              <div>
                <div
                  className="flex items-center justify-between gap-4"
                  style={{ marginBottom: '14px' }}
                >
                  <span
                    style={{
                      fontFamily: bandEyebrow.fontFamily,
                      fontSize: `${bandEyebrow.fontSize}px`,
                      fontWeight: bandEyebrow.fontWeight,
                      fontStyle: bandEyebrow.fontStyle,
                      letterSpacing: bandEyebrow.letterSpacing,
                      color: bandEyebrow.color,
                    }}
                  >
                    {bandEyebrow.text}
                  </span>
                  <span
                    style={{
                      fontFamily: bandSite.fontFamily,
                      fontSize: `${bandSite.fontSize}px`,
                      fontWeight: bandSite.fontWeight,
                      fontStyle: bandSite.fontStyle,
                      letterSpacing: bandSite.letterSpacing,
                      color: bandSite.color,
                    }}
                  >
                    {bandSite.formatText(slide.siteLine)}
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: bandTitle.fontFamily,
                    fontSize: `${bandTitle.fontSize}px`,
                    fontWeight: bandTitle.fontWeight,
                    fontStyle: bandTitle.fontStyle,
                    lineHeight: 1.06,
                    letterSpacing: bandTitle.letterSpacing,
                    color: bandTitle.color,
                    marginBottom: '14px',
                  }}
                >
                  {bandTitle.text}
                </h2>

                <p
                  style={{
                    fontFamily: bandSub.fontFamily,
                    fontSize: `${bandSub.fontSize}px`,
                    fontWeight: bandSub.fontWeight,
                    fontStyle: bandSub.fontStyle,
                    letterSpacing: bandSub.letterSpacing,
                    lineHeight: 1.44,
                    color: bandSub.color,
                    maxWidth: '860px',
                  }}
                >
                  {bandSub.text}
                </p>
              </div>

              <div
                style={{
                  borderTop: `1px solid ${surface.borderLine}`,
                  paddingTop: '24px',
                }}
              >
                {renderFooterBar(footerTheme)}
              </div>
            </div>
          </div>
        )}

        {/* 8. EDITORIAL ASYMMETRIC SPREAD */}
        {slide.layout === 'editorial-asymmetric' && (
          <div
            className="relative w-full h-full flex flex-col"
            style={{ backgroundColor: surface.ribbonBg }}
          >
            <div className="relative flex-1 overflow-hidden">
              <div className="absolute inset-0">{renderPhoto()}</div>

              <div
                className="absolute inset-x-0 top-0 pointer-events-none"
                style={{
                  height: '300px',
                  background: `linear-gradient(to bottom, rgba(12,12,11,${(scrimAlpha * 0.72).toFixed(2)}) 0%, rgba(12,12,11,0) 100%)`,
                }}
              />

              <div className="relative z-10 w-full h-full flex flex-col justify-between">
                {renderLogoHeader('light', 64, 48)}

                <div
                  style={{
                    width: '860px',
                    backgroundColor: surface.panelBg,
                    padding: '44px 58px 42px 68px',
                    borderTop: `1px solid ${surface.borderLine}`,
                    borderRight: `1px solid ${surface.borderLine}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: asymEyebrow.fontFamily,
                      fontSize: `${asymEyebrow.fontSize}px`,
                      fontWeight: asymEyebrow.fontWeight,
                      fontStyle: asymEyebrow.fontStyle,
                      letterSpacing: asymEyebrow.letterSpacing,
                      color: asymEyebrow.color,
                      marginBottom: '12px',
                    }}
                  >
                    {asymEyebrow.text}
                  </div>

                  <h2
                    style={{
                      fontFamily: asymTitle.fontFamily,
                      fontSize: `${asymTitle.fontSize}px`,
                      fontWeight: asymTitle.fontWeight,
                      fontStyle: asymTitle.fontStyle,
                      lineHeight: 1.05,
                      letterSpacing: asymTitle.letterSpacing,
                      color: asymTitle.color,
                      marginBottom: '14px',
                    }}
                  >
                    {asymTitle.text}
                  </h2>

                  <p
                    style={{
                      fontFamily: asymSub.fontFamily,
                      fontSize: `${asymSub.fontSize}px`,
                      fontWeight: asymSub.fontWeight,
                      fontStyle: asymSub.fontStyle,
                      letterSpacing: asymSub.letterSpacing,
                      lineHeight: 1.44,
                      color: asymSub.color,
                      marginBottom: '18px',
                    }}
                  >
                    {asymSub.text}
                  </p>

                  <div
                    style={{
                      fontFamily: asymSite.fontFamily,
                      fontSize: `${asymSite.fontSize}px`,
                      fontWeight: asymSite.fontWeight,
                      fontStyle: asymSite.fontStyle,
                      letterSpacing: asymSite.letterSpacing,
                      color: asymSite.color,
                    }}
                  >
                    {asymSite.formatText(slide.siteLine)}
                  </div>
                </div>
              </div>
            </div>

            <div
              className="w-full flex items-center justify-center"
              style={{
                height: '104px',
                backgroundColor: surface.ribbonBg,
                borderTop: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              {renderFooterBar('light')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

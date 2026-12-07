import { FooterContact, SlideDesign } from '../types';
import {
  ARTBOARD_HEIGHT,
  ARTBOARD_WIDTH,
  computeContentTypography,
  computeEyebrowTypography,
  computeSubtitleTypography,
  computeTitleTypography,
  resolveLayoutSurface,
  resolveLogoSources,
  rgbaFromHex,
} from '../components/PostArtboard';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function loadLogoWithFallback(slide: SlideDesign): Promise<HTMLImageElement | null> {
  const { primary, fallback } = resolveLogoSources(slide);
  try {
    return await loadImage(primary);
  } catch {
    try {
      return await loadImage(fallback);
    } catch {
      return null;
    }
  }
}

function buildCanvasFont(spec: {
  fontStyle: string;
  fontWeight: number;
  fontSize: number;
  fontFamily: string;
}): string {
  return `${spec.fontStyle} ${spec.fontWeight} ${spec.fontSize}px ${spec.fontFamily}`;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = w / h;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function drawArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const r = Math.min(w / 2, 440);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + w / 2, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/);
  if (!words.length || !words[0]) return [];

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const testLine = `${currentLine} ${words[i]}`;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        currentLine = words.slice(i).join(' ');
        break;
      }
    }
  }
  lines.push(currentLine);
  return lines.slice(0, maxLines);
}

function drawCenteredFooter(
  ctx: CanvasRenderingContext2D,
  slide: SlideDesign,
  contact: FooterContact,
  yBaseline: number,
  theme: 'light' | 'dark',
  fontSize = 23
) {
  const defaultTextColor = theme === 'light' ? '#F8F7F4' : '#1A1A18';
  const typo = computeContentTypography(slide, fontSize, defaultTextColor, 500);
  const dividerColor =
    theme === 'light' ? 'rgba(255,255,255,0.42)' : 'rgba(26,26,24,0.28)';

  const regularFont = buildCanvasFont(typo);
  const boldPhoneFont = buildCanvasFont({ ...typo, fontWeight: 700 });
  const emojiFont = `400 ${typo.fontSize}px "Plus Jakarta Sans", sans-serif`;

  const segments = [
    { text: '📞 ', font: emojiFont, color: typo.color },
    { text: typo.formatText(contact.phone), font: boldPhoneFont, color: typo.color },
    { text: '   |   ', font: emojiFont, color: dividerColor },
    { text: '🌐 ', font: emojiFont, color: typo.color },
    { text: typo.formatText(contact.website), font: regularFont, color: typo.color },
    { text: '   |   ', font: emojiFont, color: dividerColor },
    { text: typo.formatText(contact.handle), font: regularFont, color: typo.color },
  ];

  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  let totalWidth = 0;
  for (const seg of segments) {
    ctx.font = seg.font;
    totalWidth += ctx.measureText(seg.text).width;
  }

  let cursorX = (ARTBOARD_WIDTH - totalWidth) / 2;
  for (const seg of segments) {
    ctx.font = seg.font;
    ctx.fillStyle = seg.color;
    ctx.fillText(seg.text, cursorX, yBaseline);
    cursorX += ctx.measureText(seg.text).width;
  }
  ctx.restore();
}

function drawLogoAndCounter(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  slide: SlideDesign,
  slideIndex: number,
  totalSlides: number,
  theme: 'light' | 'dark',
  horizontalPadding: number,
  topOffset: number,
  baseLogoHeight = 110
) {
  const logoHeight = Math.round(baseLogoHeight * slide.logoScale);

  if (logoImg) {
    const aspect = (logoImg.naturalWidth || 360) / (logoImg.naturalHeight || 390);
    const logoWidth = logoHeight * aspect;
    let x = (ARTBOARD_WIDTH - logoWidth) / 2;
    if (slide.logoPosition === 'top-left') x = horizontalPadding;
    if (slide.logoPosition === 'top-right') x = ARTBOARD_WIDTH - horizontalPadding - logoWidth;
    ctx.drawImage(logoImg, x, topOffset, logoWidth, logoHeight);
  }

  if (slide.showSlideCounter && totalSlides > 1) {
    const counterText = `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
    ctx.save();
    ctx.font = '400 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme === 'light' ? 'rgba(255,255,255,0.82)' : 'rgba(26,26,24,0.58)';
    ctx.textBaseline = 'top';
    if (slide.logoPosition === 'top-right') {
      ctx.textAlign = 'left';
      ctx.fillText(counterText, horizontalPadding, topOffset + 14);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText(counterText, ARTBOARD_WIDTH - horizontalPadding, topOffset + 14);
    }
    ctx.restore();
  }
}

export async function renderSlideToBlob(
  slide: SlideDesign,
  contact: FooterContact,
  slideIndex = 0,
  totalSlides = 1
): Promise<Blob> {
  const surface = resolveLayoutSurface(slide);
  const headerTheme: 'light' | 'dark' = surface.isHeaderDark ? 'light' : 'dark';
  const footerTheme: 'light' | 'dark' = surface.isFooterDark ? 'light' : 'dark';

  const titleBaseMap: Record<SlideDesign['layout'], number> = {
    'editorial-bleed': 90,
    'gallery-mat': 76,
    'monograph-split': 82,
    'architectural-frame': 86,
    'floating-card': 74,
    'arch-window': 74,
    'swiss-band': 76,
    'editorial-asymmetric': 74,
  };
  const subBaseMap: Record<SlideDesign['layout'], number> = {
    'editorial-bleed': 27,
    'gallery-mat': 24,
    'monograph-split': 24,
    'architectural-frame': 25,
    'floating-card': 24,
    'arch-window': 23,
    'swiss-band': 24,
    'editorial-asymmetric': 23,
  };
  const eyebrowBaseMap: Record<SlideDesign['layout'], number> = {
    'editorial-bleed': 20,
    'gallery-mat': 19,
    'monograph-split': 19,
    'architectural-frame': 20,
    'floating-card': 18,
    'arch-window': 18,
    'swiss-band': 18,
    'editorial-asymmetric': 18,
  };

  const titleTypo = computeTitleTypography(slide, titleBaseMap[slide.layout], surface.textPrimary);
  const subTypo = computeSubtitleTypography(slide, subBaseMap[slide.layout], surface.textSecondary);
  const eyebrowTypo = computeEyebrowTypography(
    slide,
    eyebrowBaseMap[slide.layout],
    surface.accentEyebrow
  );
  const contentSiteTypo = computeContentTypography(slide, 20, surface.textPrimary, 600);
  const contentMutedTypo = computeContentTypography(slide, 19, surface.textSecondary, 500);

  if (document.fonts) {
    try {
      await Promise.all([
        document.fonts.load(buildCanvasFont(titleTypo)),
        document.fonts.load(buildCanvasFont(subTypo)),
        document.fonts.load(buildCanvasFont(eyebrowTypo)),
        document.fonts.load(buildCanvasFont(contentSiteTypo)),
        document.fonts.ready,
      ]);
    } catch {
      await document.fonts.ready;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = ARTBOARD_WIDTH;
  canvas.height = ARTBOARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  let photoImg: HTMLImageElement | null = null;
  try {
    photoImg = await loadImage(slide.imageUrl);
  } catch {
    photoImg = null;
  }

  const logoImg = await loadLogoWithFallback(slide);
  const scrimAlpha = Math.max(0.25, Math.min(0.92, slide.scrimStrength));

  const fillPhotoOrFallback = (x: number, y: number, w: number, h: number) => {
    if (photoImg) {
      drawImageCover(ctx, photoImg, x, y, w, h);
    } else {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, '#E8E4DC');
      grad.addColorStop(1, '#CFC8BC');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }
  };

  const titleFontStr = buildCanvasFont(titleTypo);
  const subFontStr = buildCanvasFont(subTypo);
  const eyebrowFontStr = buildCanvasFont(eyebrowTypo);
  const titleLineHeight = Math.round(titleTypo.fontSize * 1.08);
  const subLineHeight = Math.round(subTypo.fontSize * 1.44);

  if (slide.layout === 'editorial-bleed') {
    ctx.fillStyle = surface.canvasBg;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);
    fillPhotoOrFallback(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);

    const topGrad = ctx.createLinearGradient(0, 0, 0, 340);
    topGrad.addColorStop(0, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.78));
    topGrad.addColorStop(0.58, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.3));
    topGrad.addColorStop(1, rgbaFromHex(surface.scrimHex, 0));
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, 340);

    const botGrad = ctx.createLinearGradient(0, ARTBOARD_HEIGHT, 0, ARTBOARD_HEIGHT - 720);
    botGrad.addColorStop(0, rgbaFromHex(surface.scrimHex, Math.min(0.95, scrimAlpha + 0.18)));
    botGrad.addColorStop(0.48, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.8));
    botGrad.addColorStop(0.8, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.28));
    botGrad.addColorStop(1, rgbaFromHex(surface.scrimHex, 0));
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, ARTBOARD_HEIGHT - 720, ARTBOARD_WIDTH, 720);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, headerTheme, 72, 54);

    const footerY = ARTBOARD_HEIGHT - 54;
    drawCenteredFooter(ctx, slide, contact, footerY, footerTheme);

    const ruleBottomY = footerY - 56;
    const ruleTopY = ruleBottomY - 68;

    ctx.strokeStyle = surface.borderLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(72, ruleBottomY);
    ctx.lineTo(ARTBOARD_WIDTH - 72, ruleBottomY);
    ctx.moveTo(72, ruleTopY);
    ctx.lineTo(ARTBOARD_WIDTH - 72, ruleTopY);
    ctx.stroke();

    const bleedSite = computeContentTypography(slide, 22, surface.textPrimary, 600);
    const bleedNote = computeContentTypography(slide, 20, surface.textSecondary, 400);

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = buildCanvasFont(bleedSite);
    ctx.fillStyle = bleedSite.color;
    ctx.fillText(bleedSite.formatText(slide.siteLine), 72, (ruleTopY + ruleBottomY) / 2);

    ctx.textAlign = 'right';
    ctx.font = buildCanvasFont(bleedNote);
    ctx.fillStyle = bleedNote.color;
    ctx.fillText(
      bleedNote.formatText(slide.ctaLabel || slide.highlights),
      ARTBOARD_WIDTH - 72,
      (ruleTopY + ruleBottomY) / 2
    );

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, 820, 3);
    let cursorY = ruleTopY - 34;
    for (let i = subLines.length - 1; i >= 0; i--) {
      ctx.fillStyle = subTypo.color;
      ctx.fillText(subLines[i], 72, cursorY);
      cursorY -= subLineHeight;
    }

    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, 900, 3);
    cursorY -= 16;
    for (let i = titleLines.length - 1; i >= 0; i--) {
      ctx.fillStyle = titleTypo.color;
      ctx.fillText(titleLines[i], 72, cursorY);
      cursorY -= titleLineHeight;
    }

    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, 72, cursorY - 6);
  } else if (slide.layout === 'gallery-mat') {
    ctx.fillStyle = surface.canvasBg;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, headerTheme, 72, 46);

    const logoH = Math.round(110 * slide.logoScale);
    const photoY = 46 + logoH + 28;
    const footerY = ARTBOARD_HEIGHT - 50;
    const dividerY = footerY - 48;

    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, ARTBOARD_WIDTH - 144, 2);
    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, 860, 2);

    const textBlockHeight =
      36 + titleLines.length * titleLineHeight + 14 + subLines.length * subLineHeight + 32;
    const photoBottom = dividerY - textBlockHeight - 28;
    const photoH = Math.max(420, photoBottom - photoY);

    fillPhotoOrFallback(72, photoY, ARTBOARD_WIDTH - 144, photoH);
    ctx.strokeStyle = surface.photoBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(72, photoY, ARTBOARD_WIDTH - 144, photoH);

    let y = photoY + photoH + 54;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, 72, y);

    ctx.textAlign = 'right';
    ctx.font = buildCanvasFont(contentMutedTypo);
    ctx.fillStyle = contentMutedTypo.color;
    ctx.fillText(contentMutedTypo.formatText(slide.siteLine), ARTBOARD_WIDTH - 72, y);

    y += Math.round(titleTypo.fontSize * 0.98);
    ctx.textAlign = 'left';
    ctx.font = titleFontStr;
    ctx.fillStyle = titleTypo.color;
    for (const line of titleLines) {
      ctx.fillText(line, 72, y);
      y += titleLineHeight;
    }

    y -= Math.round(titleLineHeight * 0.52);
    ctx.font = subFontStr;
    ctx.fillStyle = subTypo.color;
    for (const line of subLines) {
      ctx.fillText(line, 72, y);
      y += subLineHeight;
    }

    ctx.strokeStyle = surface.borderLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(72, dividerY);
    ctx.lineTo(ARTBOARD_WIDTH - 72, dividerY);
    ctx.stroke();

    drawCenteredFooter(ctx, slide, contact, footerY, footerTheme);
  } else if (slide.layout === 'monograph-split') {
    const splitY = 496;
    ctx.fillStyle = surface.panelBg;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, splitY);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, headerTheme, 72, 42);

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, 72, 232);

    ctx.textAlign = 'right';
    ctx.font = buildCanvasFont(contentMutedTypo);
    ctx.fillStyle = contentMutedTypo.color;
    ctx.fillText(contentMutedTypo.formatText(slide.siteLine), ARTBOARD_WIDTH - 72, 232);

    ctx.textAlign = 'left';
    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, ARTBOARD_WIDTH - 144, 2);
    ctx.fillStyle = titleTypo.color;
    let y = 318;
    for (const line of titleLines) {
      ctx.fillText(line, 72, y);
      y += titleLineHeight;
    }

    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, 860, 2);
    ctx.fillStyle = subTypo.color;
    y = Math.min(y - Math.round(titleLineHeight * 0.42), 426);
    for (const line of subLines) {
      ctx.fillText(line, 72, y);
      y += subLineHeight;
    }

    fillPhotoOrFallback(0, splitY, ARTBOARD_WIDTH, ARTBOARD_HEIGHT - splitY);

    ctx.strokeStyle = surface.borderLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, splitY);
    ctx.lineTo(ARTBOARD_WIDTH, splitY);
    ctx.stroke();

    const botGrad = ctx.createLinearGradient(0, ARTBOARD_HEIGHT, 0, ARTBOARD_HEIGHT - 230);
    botGrad.addColorStop(0, rgbaFromHex(surface.scrimHex, Math.min(0.92, scrimAlpha + 0.16)));
    botGrad.addColorStop(0.58, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.54));
    botGrad.addColorStop(1, rgbaFromHex(surface.scrimHex, 0));
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, ARTBOARD_HEIGHT - 230, ARTBOARD_WIDTH, 230);

    const splitHighlights = computeContentTypography(
      slide,
      19,
      footerTheme === 'light' ? 'rgba(255,255,255,0.84)' : '#2C2B28',
      500
    );
    ctx.textAlign = 'center';
    ctx.font = buildCanvasFont(splitHighlights);
    ctx.fillStyle = splitHighlights.color;
    ctx.fillText(
      splitHighlights.formatText(slide.ctaLabel || slide.highlights),
      ARTBOARD_WIDTH / 2,
      ARTBOARD_HEIGHT - 86
    );

    drawCenteredFooter(ctx, slide, contact, ARTBOARD_HEIGHT - 44, footerTheme);
  } else if (slide.layout === 'architectural-frame') {
    ctx.fillStyle = surface.canvasBg;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);
    fillPhotoOrFallback(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);

    const topGrad = ctx.createLinearGradient(0, 0, 0, 330);
    topGrad.addColorStop(0, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.78));
    topGrad.addColorStop(1, rgbaFromHex(surface.scrimHex, 0));
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, 330);

    const botGrad = ctx.createLinearGradient(0, ARTBOARD_HEIGHT, 0, ARTBOARD_HEIGHT - 680);
    botGrad.addColorStop(0, rgbaFromHex(surface.scrimHex, Math.min(0.95, scrimAlpha + 0.18)));
    botGrad.addColorStop(0.48, rgbaFromHex(surface.scrimHex, scrimAlpha * 0.78));
    botGrad.addColorStop(1, rgbaFromHex(surface.scrimHex, 0));
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, ARTBOARD_HEIGHT - 680, ARTBOARD_WIDTH, 680);

    ctx.strokeStyle = surface.frameBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(42, 42, ARTBOARD_WIDTH - 84, ARTBOARD_HEIGHT - 84);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, headerTheme, 86, 78);

    const footerY = ARTBOARD_HEIGHT - 78;
    drawCenteredFooter(ctx, slide, contact, footerY, footerTheme);

    const frameSite = computeContentTypography(slide, 21, surface.textPrimary, 600);
    const siteY = footerY - 52;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = buildCanvasFont(frameSite);
    ctx.fillStyle = frameSite.color;
    ctx.fillText(frameSite.formatText(slide.siteLine), ARTBOARD_WIDTH / 2, siteY);

    ctx.strokeStyle = surface.borderLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(200, siteY - 38);
    ctx.lineTo(ARTBOARD_WIDTH - 200, siteY - 38);
    ctx.stroke();

    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, 760, 3);
    let cursorY = siteY - 68;
    for (let i = subLines.length - 1; i >= 0; i--) {
      ctx.fillStyle = subTypo.color;
      ctx.fillText(subLines[i], ARTBOARD_WIDTH / 2, cursorY);
      cursorY -= subLineHeight;
    }

    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, 840, 3);
    cursorY -= 16;
    for (let i = titleLines.length - 1; i >= 0; i--) {
      ctx.fillStyle = titleTypo.color;
      ctx.fillText(titleLines[i], ARTBOARD_WIDTH / 2, cursorY);
      cursorY -= titleLineHeight;
    }

    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, ARTBOARD_WIDTH / 2, cursorY - 6);
  } else if (slide.layout === 'floating-card') {
    fillPhotoOrFallback(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);

    const topGrad = ctx.createLinearGradient(0, 0, 0, 320);
    topGrad.addColorStop(0, `rgba(12,12,11,${(scrimAlpha * 0.72).toFixed(2)})`);
    topGrad.addColorStop(1, 'rgba(12,12,11,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, 320);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, 'light', 64, 52);

    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, ARTBOARD_WIDTH - 216, 2);
    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, ARTBOARD_WIDTH - 216, 3);

    const cardH =
      150 + titleLines.length * titleLineHeight + subLines.length * subLineHeight + 92;
    const cardX = 54;
    const cardW = ARTBOARD_WIDTH - 108;
    const cardY = ARTBOARD_HEIGHT - 50 - cardH;

    ctx.save();
    ctx.shadowColor = 'rgba(10,10,9,0.22)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = surface.panelRgba;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();

    ctx.strokeStyle = surface.borderLine;
    ctx.lineWidth = 1;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    const cardSite = computeContentTypography(slide, 18, surface.textSecondary, 500);
    let y = cardY + 58;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, cardX + 54, y);

    ctx.textAlign = 'right';
    ctx.font = buildCanvasFont(cardSite);
    ctx.fillStyle = cardSite.color;
    ctx.fillText(cardSite.formatText(slide.siteLine), cardX + cardW - 54, y);

    y += Math.round(titleTypo.fontSize * 1.02);
    ctx.textAlign = 'left';
    ctx.font = titleFontStr;
    ctx.fillStyle = titleTypo.color;
    for (const line of titleLines) {
      ctx.fillText(line, cardX + 54, y);
      y += titleLineHeight;
    }

    y -= Math.round(titleLineHeight * 0.48);
    ctx.font = subFontStr;
    ctx.fillStyle = subTypo.color;
    for (const line of subLines) {
      ctx.fillText(line, cardX + 54, y);
      y += subLineHeight;
    }

    const dividerY = cardY + cardH - 80;
    ctx.strokeStyle = surface.borderLine;
    ctx.beginPath();
    ctx.moveTo(cardX + 54, dividerY);
    ctx.lineTo(cardX + cardW - 54, dividerY);
    ctx.stroke();

    drawCenteredFooter(ctx, slide, contact, cardY + cardH - 36, footerTheme, 22);
  } else if (slide.layout === 'arch-window') {
    ctx.fillStyle = surface.canvasBg;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, headerTheme, 72, 42, 98);

    const logoH = Math.round(98 * slide.logoScale);
    const archX = 118;
    const archY = 42 + logoH + 22;
    const archW = ARTBOARD_WIDTH - 236;
    const footerY = ARTBOARD_HEIGHT - 46;
    const dividerY = footerY - 46;

    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, 860, 2);
    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, 760, 2);

    const textBlockH =
      88 + titleLines.length * titleLineHeight + subLines.length * subLineHeight + 56;
    const archH = Math.max(460, dividerY - textBlockH - archY - 20);

    ctx.save();
    drawArchPath(ctx, archX, archY, archW, archH);
    ctx.clip();
    fillPhotoOrFallback(archX, archY, archW, archH);
    ctx.restore();

    ctx.save();
    drawArchPath(ctx, archX, archY, archW, archH);
    ctx.strokeStyle = surface.photoBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    let y = archY + archH + 52;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, ARTBOARD_WIDTH / 2, y);

    y += Math.round(titleTypo.fontSize * 0.98);
    ctx.font = titleFontStr;
    ctx.fillStyle = titleTypo.color;
    for (const line of titleLines) {
      ctx.fillText(line, ARTBOARD_WIDTH / 2, y);
      y += titleLineHeight;
    }

    y -= Math.round(titleLineHeight * 0.48);
    ctx.font = subFontStr;
    ctx.fillStyle = subTypo.color;
    for (const line of subLines) {
      ctx.fillText(line, ARTBOARD_WIDTH / 2, y);
      y += subLineHeight;
    }

    const archSite = computeContentTypography(slide, 19, surface.textPrimary, 600);
    ctx.font = buildCanvasFont(archSite);
    ctx.fillStyle = archSite.color;
    ctx.fillText(archSite.formatText(slide.siteLine), ARTBOARD_WIDTH / 2, dividerY - 22);

    ctx.strokeStyle = surface.borderLine;
    ctx.beginPath();
    ctx.moveTo(76, dividerY);
    ctx.lineTo(ARTBOARD_WIDTH - 76, dividerY);
    ctx.stroke();

    drawCenteredFooter(ctx, slide, contact, footerY, footerTheme);
  } else if (slide.layout === 'swiss-band') {
    ctx.fillStyle = surface.canvasBg;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, ARTBOARD_HEIGHT);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, headerTheme, 72, 42, 102);

    const logoH = Math.round(102 * slide.logoScale);
    const bandY = 42 + logoH + 26;
    const bandH = 620;

    fillPhotoOrFallback(0, bandY, ARTBOARD_WIDTH, bandH);

    ctx.strokeStyle = surface.photoBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, bandY);
    ctx.lineTo(ARTBOARD_WIDTH, bandY);
    ctx.moveTo(0, bandY + bandH);
    ctx.lineTo(ARTBOARD_WIDTH, bandY + bandH);
    ctx.stroke();

    let y = bandY + bandH + 56;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, 72, y);

    const bandSite = computeContentTypography(slide, 19, surface.textPrimary, 500);
    ctx.textAlign = 'right';
    ctx.font = buildCanvasFont(bandSite);
    ctx.fillStyle = bandSite.color;
    ctx.fillText(bandSite.formatText(slide.siteLine), ARTBOARD_WIDTH - 72, y);

    y += Math.round(titleTypo.fontSize * 0.98);
    ctx.textAlign = 'left';
    ctx.font = titleFontStr;
    ctx.fillStyle = titleTypo.color;
    const titleLines = wrapText(ctx, titleTypo.text, ARTBOARD_WIDTH - 144, 2);
    for (const line of titleLines) {
      ctx.fillText(line, 72, y);
      y += titleLineHeight;
    }

    y -= Math.round(titleLineHeight * 0.45);
    ctx.font = subFontStr;
    ctx.fillStyle = subTypo.color;
    const subLines = wrapText(ctx, subTypo.text, 860, 2);
    for (const line of subLines) {
      ctx.fillText(line, 72, y);
      y += subLineHeight;
    }

    const footerY = ARTBOARD_HEIGHT - 48;
    const dividerY = footerY - 48;
    ctx.strokeStyle = surface.borderLine;
    ctx.beginPath();
    ctx.moveTo(72, dividerY);
    ctx.lineTo(ARTBOARD_WIDTH - 72, dividerY);
    ctx.stroke();

    drawCenteredFooter(ctx, slide, contact, footerY, footerTheme);
  } else {
    // editorial-asymmetric
    const ribbonH = 104;
    const mainH = ARTBOARD_HEIGHT - ribbonH;

    fillPhotoOrFallback(0, 0, ARTBOARD_WIDTH, mainH);

    const topGrad = ctx.createLinearGradient(0, 0, 0, 300);
    topGrad.addColorStop(0, `rgba(12,12,11,${(scrimAlpha * 0.72).toFixed(2)})`);
    topGrad.addColorStop(1, 'rgba(12,12,11,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, ARTBOARD_WIDTH, 300);

    drawLogoAndCounter(ctx, logoImg, slide, slideIndex, totalSlides, 'light', 64, 48);

    const panelW = 860;
    ctx.font = titleFontStr;
    const titleLines = wrapText(ctx, titleTypo.text, panelW - 126, 2);
    ctx.font = subFontStr;
    const subLines = wrapText(ctx, subTypo.text, panelW - 126, 3);
    const panelH =
      142 + titleLines.length * titleLineHeight + subLines.length * subLineHeight + 48;
    const panelY = mainH - panelH;

    ctx.fillStyle = surface.panelBg;
    ctx.fillRect(0, panelY, panelW, panelH);

    ctx.strokeStyle = surface.borderLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, panelY);
    ctx.lineTo(panelW, panelY);
    ctx.lineTo(panelW, mainH);
    ctx.stroke();

    let y = panelY + 58;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = eyebrowFontStr;
    ctx.fillStyle = eyebrowTypo.color;
    ctx.fillText(eyebrowTypo.text, 68, y);

    y += Math.round(titleTypo.fontSize * 0.98);
    ctx.font = titleFontStr;
    ctx.fillStyle = titleTypo.color;
    for (const line of titleLines) {
      ctx.fillText(line, 68, y);
      y += titleLineHeight;
    }

    y -= Math.round(titleLineHeight * 0.48);
    ctx.font = subFontStr;
    ctx.fillStyle = subTypo.color;
    for (const line of subLines) {
      ctx.fillText(line, 68, y);
      y += subLineHeight;
    }

    const asymSite = computeContentTypography(slide, 19, surface.textPrimary, 600);
    ctx.font = buildCanvasFont(asymSite);
    ctx.fillStyle = asymSite.color;
    ctx.fillText(asymSite.formatText(slide.siteLine), 68, mainH - 38);

    // Bottom Contact Ribbon
    ctx.fillStyle = surface.ribbonBg;
    ctx.fillRect(0, mainH, ARTBOARD_WIDTH, ribbonH);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(0, mainH);
    ctx.lineTo(ARTBOARD_WIDTH, mainH);
    ctx.stroke();

    drawCenteredFooter(ctx, slide, contact, mainH + 62, 'light');
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG'));
      },
      'image/png',
      1.0
    );
  });
}

export async function downloadSlidePng(
  slide: SlideDesign,
  contact: FooterContact,
  filename: string,
  slideIndex = 0,
  totalSlides = 1
): Promise<void> {
  const blob = await renderSlideToBlob(slide, contact, slideIndex, totalSlides);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function copySlideImageToClipboard(
  slide: SlideDesign,
  contact: FooterContact,
  slideIndex = 0,
  totalSlides = 1
): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  const blob = await renderSlideToBlob(slide, contact, slideIndex, totalSlides);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatSlideCopyForClipboard(
  slide: SlideDesign,
  contact: FooterContact
): string {
  const lines = [
    slide.eyebrow,
    slide.title,
    slide.subtitle,
    slide.siteLine,
    slide.ctaLabel || slide.highlights,
    '',
    `📞 ${contact.phone} | 🌐 ${contact.website} | ${contact.handle}`,
  ].filter((l, i) => i === 5 || Boolean(l && l.trim()));
  return lines.join('\n');
}

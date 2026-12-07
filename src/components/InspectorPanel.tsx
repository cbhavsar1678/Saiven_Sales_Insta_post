import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  CaseUpper,
  Check,
  Copy,
  FileAudio,
  Italic,
  Loader2,
  Mic,
  Palette,
  RotateCcw,
  Square,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  ArtboardLayout,
  FontFamilyId,
  FooterContact,
  LogoPosition,
  LogoVariant,
  PhotoAsset,
  SlideDesign,
  SmartLayoutSuggestion,
  TextStyleConfig,
} from '../types';
import {
  BACKGROUND_COLOR_PRESETS,
  DEFAULT_CONTENT_STYLE,
  DEFAULT_EYEBROW_STYLE,
  DEFAULT_SUBTITLE_STYLE,
  DEFAULT_TITLE_STYLE,
  FONT_OPTIONS,
  SMART_LAYOUT_SUGGESTIONS,
  TEXT_COLOR_PRESETS,
  TITLE_RECOMMENDATIONS,
} from '../data/presets';
import { copyTextToClipboard } from '../utils/exportCanvas';

export interface SlideStyleBundle {
  backgroundColor?: string;
  titleStyle: TextStyleConfig;
  subtitleStyle: TextStyleConfig;
  eyebrowStyle: TextStyleConfig;
  contentStyle: TextStyleConfig;
}

interface InspectorPanelProps {
  slide: SlideDesign;
  slideIndex: number;
  contact: FooterContact;
  photos: PhotoAsset[];
  isCarousel: boolean;
  onUpdateSlide: (patch: Partial<SlideDesign>) => void;
  onApplyStyleToAll: (bundle: SlideStyleBundle) => void;
  onApplySmartCarouselRhythm: () => void;
  onUpdateContact: (patch: Partial<FooterContact>) => void;
  onUploadPhoto: (dataUrl: string, fileName: string) => void;
  onResetSlide: () => void;
}

type StyleElementTarget = 'title' | 'subtitle' | 'eyebrow' | 'content';

const LAYOUT_OPTIONS: { id: ArtboardLayout; label: string; note: string }[] = [
  { id: 'editorial-bleed', label: 'Full-Bleed', note: 'Tinted photo scrim' },
  { id: 'floating-card', label: 'Floating Card', note: 'Editorial card box' },
  { id: 'arch-window', label: 'Arch Window', note: 'Arched stone portal' },
  { id: 'swiss-band', label: 'Obsidian Band', note: 'Gallery strip' },
  { id: 'editorial-asymmetric', label: 'Asymmetric', note: 'Magazine spread' },
  { id: 'gallery-mat', label: 'Gallery Mat', note: 'Framed canvas' },
  { id: 'monograph-split', label: 'Monograph Split', note: 'Top copy + photo' },
  { id: 'architectural-frame', label: 'Inset Frame', note: 'Perimeter hairline' },
];

const LOGO_POSITIONS: { id: LogoPosition; label: string }[] = [
  { id: 'top-left', label: 'Left' },
  { id: 'top-center', label: 'Center' },
  { id: 'top-right', label: 'Right' },
];

const LOGO_VARIANTS: { id: LogoVariant; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'white', label: 'White' },
  { id: 'dark', label: 'Dark' },
];

const STYLE_TARGETS: { id: StyleElementTarget; label: string }[] = [
  { id: 'title', label: 'Title' },
  { id: 'subtitle', label: 'Subtitle' },
  { id: 'eyebrow', label: 'Topic' },
  { id: 'content', label: 'Content' },
];

const SERIF_FONT_IDS = new Set<FontFamilyId>([
  'cormorant',
  'playfair',
  'bodoni',
  'fraunces',
  'lora',
  'baskerville',
  'prata',
  'cinzel',
]);

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read audio data.'));
    reader.readAsDataURL(blob);
  });
}

function renderLayoutThumb(layout: ArtboardLayout, active: boolean) {
  const stroke = active ? 'rgba(255,255,255,0.85)' : '#78756E';
  const fill = active ? 'rgba(255,255,255,0.22)' : '#EAE8E2';
  const accent = active ? '#FFFFFF' : '#171716';

  return (
    <svg
      width="24"
      height="30"
      viewBox="0 0 24 30"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect x="0.75" y="0.75" width="22.5" height="28.5" rx="2" stroke={stroke} strokeWidth="1.2" />
      {layout === 'editorial-bleed' && (
        <>
          <rect x="2" y="2" width="20" height="26" rx="1" fill={fill} />
          <line x1="5" y1="21" x2="17" y2="21" stroke={accent} strokeWidth="1.5" />
          <line x1="5" y1="24.5" x2="19" y2="24.5" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {layout === 'floating-card' && (
        <>
          <rect x="2" y="2" width="20" height="26" rx="1" fill={fill} />
          <rect
            x="4"
            y="16"
            width="16"
            height="10"
            rx="1"
            fill={active ? '#171716' : '#FFFFFF'}
            stroke={accent}
            strokeWidth="1"
          />
        </>
      )}
      {layout === 'arch-window' && (
        <>
          <path
            d="M6 19V11C6 7.7 8.7 5 12 5C15.3 5 18 7.7 18 11V19H6Z"
            fill={fill}
            stroke={accent}
            strokeWidth="1.1"
          />
          <line x1="6" y1="23.5" x2="18" y2="23.5" stroke={accent} strokeWidth="1.3" />
        </>
      )}
      {layout === 'swiss-band' && (
        <>
          <rect x="2" y="7" width="20" height="12" fill={fill} stroke={accent} strokeWidth="1" />
          <line x1="4.5" y1="23" x2="16" y2="23" stroke={accent} strokeWidth="1.4" />
        </>
      )}
      {layout === 'editorial-asymmetric' && (
        <>
          <rect x="2" y="2" width="20" height="22" fill={fill} />
          <rect
            x="2"
            y="14"
            width="14"
            height="10"
            fill={active ? '#171716' : '#FFFFFF'}
            stroke={accent}
            strokeWidth="1"
          />
          <rect x="2" y="24.5" width="20" height="3.5" fill={accent} />
        </>
      )}
      {layout === 'gallery-mat' && (
        <>
          <rect x="4.5" y="6" width="15" height="13" fill={fill} stroke={accent} strokeWidth="1" />
          <line x1="4.5" y1="22.5" x2="15" y2="22.5" stroke={accent} strokeWidth="1.3" />
        </>
      )}
      {layout === 'monograph-split' && (
        <>
          <line x1="4.5" y1="6.5" x2="16" y2="6.5" stroke={accent} strokeWidth="1.5" />
          <line x1="4.5" y1="9.5" x2="19" y2="9.5" stroke={stroke} strokeWidth="1" />
          <rect x="2" y="13" width="20" height="15" fill={fill} />
        </>
      )}
      {layout === 'architectural-frame' && (
        <>
          <rect x="2" y="2" width="20" height="26" fill={fill} />
          <rect x="4" y="4" width="16" height="22" stroke={accent} strokeWidth="1" />
        </>
      )}
    </svg>
  );
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  slide,
  slideIndex,
  contact,
  photos,
  isCarousel,
  onUpdateSlide,
  onApplyStyleToAll,
  onApplySmartCarouselRhythm,
  onUpdateContact,
  onUploadPhoto,
  onResetSlide,
}) => {
  const [activeTab, setActiveTab] = useState<'design' | 'style' | 'copy' | 'photo'>('design');
  const [styleTarget, setStyleTarget] = useState<StyleElementTarget>('title');
  const [fontCategoryFilter, setFontCategoryFilter] = useState<'all' | 'serif' | 'sans'>('all');
  const [appliedAllNotice, setAppliedAllNotice] = useState(false);
  const [appliedRhythmNotice, setAppliedRhythmNotice] = useState(false);
  const [copiedContact, setCopiedContact] = useState(false);

  // Audio transcription state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const titleStyle = slide.titleStyle ?? DEFAULT_TITLE_STYLE;
  const subtitleStyle = slide.subtitleStyle ?? DEFAULT_SUBTITLE_STYLE;
  const eyebrowStyle = slide.eyebrowStyle ?? DEFAULT_EYEBROW_STYLE;
  const contentStyle = slide.contentStyle ?? DEFAULT_CONTENT_STYLE;

  const currentTextStyle: TextStyleConfig =
    styleTarget === 'title'
      ? titleStyle
      : styleTarget === 'subtitle'
        ? subtitleStyle
        : styleTarget === 'eyebrow'
          ? eyebrowStyle
          : contentStyle;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const filteredFonts = FONT_OPTIONS.filter((font) => {
    if (fontCategoryFilter === 'serif') return SERIF_FONT_IDS.has(font.id);
    if (fontCategoryFilter === 'sans') return !SERIF_FONT_IDS.has(font.id);
    return true;
  });

  // Contextual top suggestion based on slide index / copy length
  const recommendedSuggestion: SmartLayoutSuggestion = (() => {
    if (isCarousel && slideIndex === 0) return SMART_LAYOUT_SUGGESTIONS[0];
    if (slide.title.length > 26 || slide.subtitle.length > 90) return SMART_LAYOUT_SUGGESTIONS[1];
    if (slide.imageUrl.includes('master') || slide.imageUrl.includes('bath')) {
      return SMART_LAYOUT_SUGGESTIONS[2];
    }
    if (slide.imageUrl.includes('balcony') || slide.ctaLabel) {
      return SMART_LAYOUT_SUGGESTIONS[3];
    }
    return SMART_LAYOUT_SUGGESTIONS[4];
  })();

  const applySmartSuggestion = (suggestion: SmartLayoutSuggestion) => {
    onUpdateSlide({
      layout: suggestion.layout,
      backgroundColor: suggestion.backgroundColor,
      logoPosition: suggestion.logoPosition,
      logoVariant: suggestion.logoVariant,
      scrimStrength: suggestion.scrimStrength,
      titleStyle: { ...suggestion.titleStyle },
      subtitleStyle: { ...suggestion.subtitleStyle },
      eyebrowStyle: suggestion.eyebrowStyle
        ? { ...suggestion.eyebrowStyle }
        : { ...eyebrowStyle, color: undefined },
      contentStyle: suggestion.contentStyle
        ? { ...suggestion.contentStyle }
        : { ...contentStyle, color: undefined },
    });
  };

  const updateTitleStyle = (patch: Partial<TextStyleConfig>) => {
    onUpdateSlide({ titleStyle: { ...titleStyle, ...patch } });
  };

  const updateSubtitleStyle = (patch: Partial<TextStyleConfig>) => {
    onUpdateSlide({ subtitleStyle: { ...subtitleStyle, ...patch } });
  };

  const updateEyebrowStyle = (patch: Partial<TextStyleConfig>) => {
    onUpdateSlide({ eyebrowStyle: { ...eyebrowStyle, ...patch } });
  };

  const updateContentStyle = (patch: Partial<TextStyleConfig>) => {
    onUpdateSlide({ contentStyle: { ...contentStyle, ...patch } });
  };

  const updateActiveTextStyle = (patch: Partial<TextStyleConfig>) => {
    if (styleTarget === 'title') updateTitleStyle(patch);
    else if (styleTarget === 'subtitle') updateSubtitleStyle(patch);
    else if (styleTarget === 'eyebrow') updateEyebrowStyle(patch);
    else updateContentStyle(patch);
  };

  const handleApplyAllStyles = () => {
    onApplyStyleToAll({
      backgroundColor: slide.backgroundColor,
      titleStyle,
      subtitleStyle,
      eyebrowStyle,
      contentStyle,
    });
    setAppliedAllNotice(true);
    window.setTimeout(() => setAppliedAllNotice(false), 1800);
  };

  const handleApplyRhythm = () => {
    onApplySmartCarouselRhythm();
    setAppliedRhythmNotice(true);
    window.setTimeout(() => setAppliedRhythmNotice(false), 1800);
  };

  const handleCopyContactBar = async () => {
    const formatted = `📞 ${contact.phone} | 🌐 ${contact.website} | ${contact.handle}`;
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedContact(true);
      window.setTimeout(() => setCopiedContact(false), 1800);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadPhoto(reader.result, file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const transcribeBlob = async (blob: Blob, mimeType: string) => {
    setTranscribing(true);
    setTranscribeError(null);
    try {
      const audioBase64 = await blobToBase64(blob);
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64, mimeType }),
      });
      const data = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Transcription request failed.');
      }
      setTranscript(data.transcript || '');
    } catch (err: unknown) {
      setTranscribeError(
        err instanceof Error ? err.message : 'Unable to transcribe audio.'
      );
    } finally {
      setTranscribing(false);
    }
  };

  const handleAudioFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    await transcribeBlob(file, file.type || 'audio/mp3');
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    setTranscribeError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType: preferredMime });
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const recordedBlob = new Blob(audioChunksRef.current, { type: preferredMime });
        if (recordedBlob.size > 0) {
          void transcribeBlob(recordedBlob, preferredMime);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setTranscribeError(
        'Microphone access was unavailable. You can upload an audio file instead.'
      );
    }
  };

  const renderBackgroundPalette = (compact = false) => {
    const currentBg = slide.backgroundColor;
    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171716]">
            <Palette className="w-3.5 h-3.5 text-[#595750]" />
            Background Color
          </span>
          <div className="flex items-center gap-2">
            {currentBg ? (
              <span className="text-[11px] font-mono uppercase text-[#595750]">
                {currentBg}
              </span>
            ) : (
              <span className="text-[11px] text-[#78756E]">Layout Auto</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateSlide({ backgroundColor: undefined })}
            className={`h-7 px-2.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              !currentBg
                ? 'border-[#171716] bg-[#171716] text-white'
                : 'border-[#E0DFD9] bg-[#FAF9F7] text-[#4F4D47] hover:border-[#171716]'
            }`}
          >
            Auto
          </button>

          {BACKGROUND_COLOR_PRESETS.map((swatch) => {
            const active = currentBg?.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.id}
                type="button"
                title={`${swatch.name} (${swatch.hex})`}
                aria-label={`Background ${swatch.name}`}
                onClick={() => onUpdateSlide({ backgroundColor: swatch.hex })}
                className={`w-7 h-7 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                  active
                    ? 'border-[#171716] ring-2 ring-[#171716] ring-offset-1 scale-105'
                    : 'border-[#D5D3CB] hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              >
                {active && (
                  <Check
                    className={`w-3.5 h-3.5 ${
                      swatch.tone === 'dark' ? 'text-white' : 'text-[#171716]'
                    }`}
                  />
                )}
              </button>
            );
          })}

          {/* Custom Color Picker */}
          <label
            title="Pick any custom background color"
            className="relative h-7 px-2 rounded-md border border-dashed border-[#B8B5AC] hover:border-[#171716] bg-white inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4F4D47] cursor-pointer transition-colors"
          >
            <span
              className="w-3.5 h-3.5 rounded-xs border border-black/15 shrink-0"
              style={{
                background:
                  currentBg ||
                  'conic-gradient(from 0deg, #C83226, #E87716, #DFC59B, #16251F, #151E2E, #C83226)',
              }}
            />
            <span>Custom</span>
            <input
              type="color"
              aria-label="Custom background color"
              value={currentBg || '#FAF9F6'}
              onChange={(e) => onUpdateSlide({ backgroundColor: e.target.value })}
              className="sr-only"
            />
          </label>
        </div>

        {!compact && (
          <p className="text-[11px] text-[#78756E] mt-2 leading-relaxed">
            Applies to canvas mats, editorial cards, gallery bands, or photo-bleed scrim tints with automatic contrast.
          </p>
        )}
      </div>
    );
  };

  const renderInlineStyleBar = (
    ariaPrefix: string,
    style: TextStyleConfig,
    onPatch: (patch: Partial<TextStyleConfig>) => void
  ) => (
    <div className="flex items-center gap-1 flex-wrap justify-end">
      {/* Custom text color picker dot */}
      <label
        title={`${ariaPrefix} text color (${style.color || 'Auto'})`}
        className="relative w-7 h-7 rounded-md border border-[#E4E3DE] hover:border-[#171716] bg-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
      >
        <span
          className="w-4 h-4 rounded-xs border border-black/20"
          style={{
            background:
              style.color ||
              'conic-gradient(from 0deg, #171715, #C83226, #D96B16, #1B3B2E, #182A44, #171715)',
          }}
        />
        <input
          type="color"
          aria-label={`${ariaPrefix} color`}
          value={style.color || '#171715'}
          onChange={(e) => onPatch({ color: e.target.value })}
          className="sr-only"
        />
      </label>

      {style.color && (
        <button
          type="button"
          title={`Reset ${ariaPrefix} color to auto`}
          onClick={() => onPatch({ color: undefined })}
          className="w-6 h-7 rounded-md border border-[#E4E3DE] bg-[#FAF9F7] text-[#6B6962] hover:text-[#171716] hover:border-[#171716] flex items-center justify-center cursor-pointer transition-colors shrink-0"
        >
          <X className="w-3 h-3" />
        </button>
      )}

      <select
        aria-label={`${ariaPrefix} font family`}
        value={style.fontFamily}
        onChange={(e) => onPatch({ fontFamily: e.target.value as FontFamilyId })}
        className="h-7 px-1.5 text-[11px] text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-md focus:outline-none focus:border-[#171716] cursor-pointer max-w-[116px]"
      >
        {FONT_OPTIONS.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>

      <button
        type="button"
        title={`Bold ${ariaPrefix}`}
        aria-pressed={style.bold}
        onClick={() => onPatch({ bold: !style.bold })}
        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          style.bold
            ? 'bg-[#171716] text-white border-[#171716]'
            : 'bg-white text-[#4F4D47] border-[#E4E3DE] hover:border-[#171716]'
        }`}
      >
        <Bold className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title={`Italic ${ariaPrefix}`}
        aria-pressed={style.italic}
        onClick={() => onPatch({ italic: !style.italic })}
        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          style.italic
            ? 'bg-[#171716] text-white border-[#171716]'
            : 'bg-white text-[#4F4D47] border-[#E4E3DE] hover:border-[#171716]'
        }`}
      >
        <Italic className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title={`Capitalize ${ariaPrefix}`}
        aria-pressed={style.uppercase}
        onClick={() => onPatch({ uppercase: !style.uppercase })}
        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          style.uppercase
            ? 'bg-[#171716] text-white border-[#171716]'
            : 'bg-white text-[#4F4D47] border-[#E4E3DE] hover:border-[#171716]'
        }`}
      >
        <CaseUpper className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  return (
    <aside className="bg-white border border-[#E4E3DE] rounded-xl flex flex-col overflow-hidden">
      {/* Header & Section Tabs */}
      <div className="px-5 pt-5 pb-3 border-b border-[#ECEBE6]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-semibold text-[#171716] tracking-tight truncate">
            Design Controls
          </h2>
          <button
            type="button"
            onClick={onResetSlide}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6962] hover:text-[#171716] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Slide
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 bg-[#F4F3F0] rounded-lg">
          {[
            { id: 'design', label: 'Layouts' },
            { id: 'style', label: 'Colors & Fonts' },
            { id: 'copy', label: 'Copy' },
            { id: 'photo', label: 'Photo' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'design' | 'style' | 'copy' | 'photo')}
              className={`py-2 px-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#171716] shadow-xs'
                  : 'text-[#6B6962] hover:text-[#171716]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-230px)] studio-scroll">
        {/* LAYOUTS & SMART SUGGESTIONS TAB */}
        {activeTab === 'design' && (
          <>
            {/* Smart Suggestions Section */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171716]">
                  <Wand2 className="w-3.5 h-3.5 text-[#C83226]" />
                  Smart Layout Suggestions
                </span>
                <span className="text-[11px] text-[#78756E]">Layout + Font pairings</span>
              </div>

              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E4E3DE] mb-3">
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <span className="text-[11px] font-medium text-[#C83226]">
                    Recommended for this slide
                  </span>
                  <span className="text-[11px] text-[#78756E] truncate">
                    {recommendedSuggestion.bestFor}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#171716] mb-1">
                  {recommendedSuggestion.name}
                </div>
                <p className="text-xs text-[#595750] leading-relaxed mb-3">
                  {recommendedSuggestion.rationale}
                </p>
                <button
                  type="button"
                  onClick={() => applySmartSuggestion(recommendedSuggestion)}
                  className="w-full py-2 px-3 text-xs font-medium text-white bg-[#171716] hover:bg-[#2F2E2B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Apply Recommended Pairing
                </button>
              </div>

              <div className="space-y-1.5">
                {SMART_LAYOUT_SUGGESTIONS.map((item) => {
                  const isCurrent =
                    slide.layout === item.layout &&
                    titleStyle.fontFamily === item.titleStyle.fontFamily;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => applySmartSuggestion(item)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#171716] bg-[#FAF9F7]'
                          : 'border-[#EAE9E4] bg-white hover:border-[#CFCBC2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#171716] truncate">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#78756E] shrink-0">
                          {item.titleStyle.fontFamily}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6B6962] mt-0.5 truncate">
                        {item.bestFor}
                      </div>
                    </button>
                  );
                })}
              </div>

              {isCarousel && (
                <button
                  type="button"
                  onClick={handleApplyRhythm}
                  className="w-full mt-3 py-2 px-3 text-xs font-medium text-[#171716] bg-[#FAF9F7] border border-[#DCDAD3] hover:border-[#171716] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {appliedRhythmNotice
                    ? 'Smart Carousel Rhythm Applied'
                    : 'Auto-Style Full 5-Slide Carousel Rhythm'}
                </button>
              )}
            </div>

            {/* 8 Minimalist Design Layouts */}
            <div className="border-t border-[#ECEBE6] pt-5">
              <div className="flex items-baseline justify-between mb-2.5">
                <span className="text-xs font-semibold text-[#171716]">
                  Design Layouts (8)
                </span>
                <span className="text-[11px] text-[#78756E]">4:5 Portrait</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LAYOUT_OPTIONS.map((opt) => {
                  const active = slide.layout === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSlide({ layout: opt.id })}
                      className={`p-2.5 rounded-lg border transition-colors text-left flex items-center gap-2.5 cursor-pointer ${
                        active
                          ? 'border-[#171716] bg-[#171716] text-white'
                          : 'border-[#E4E3DE] bg-white text-[#171716] hover:border-[#B8B5AC]'
                      }`}
                    >
                      {renderLayoutThumb(opt.id, active)}
                      <div className="min-w-0">
                        <div className="text-xs font-medium leading-tight truncate">
                          {opt.label}
                        </div>
                        <div
                          className={`text-[10px] leading-tight mt-0.5 truncate ${
                            active ? 'text-white/70' : 'text-[#78756E]'
                          }`}
                        >
                          {opt.note}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Background Color Picker inside Layouts tab */}
            <div className="border-t border-[#ECEBE6] pt-5">
              {renderBackgroundPalette(true)}
            </div>

            {/* Logo & Contrast Controls */}
            <div className="border-t border-[#ECEBE6] pt-5 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[#171716] mb-2">
                  Logo Alignment
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {LOGO_POSITIONS.map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => onUpdateSlide({ logoPosition: pos.id })}
                      className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        slide.logoPosition === pos.id
                          ? 'border-[#171716] bg-[#FAF9F7] text-[#171716]'
                          : 'border-[#E4E3DE] text-[#6B6962] hover:border-[#B8B5AC]'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#171716] mb-2">
                  Logo Contrast Version
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {LOGO_VARIANTS.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onUpdateSlide({ logoVariant: variant.id })}
                      className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        slide.logoVariant === variant.id
                          ? 'border-[#171716] bg-[#FAF9F7] text-[#171716]'
                          : 'border-[#E4E3DE] text-[#6B6962] hover:border-[#B8B5AC]'
                      }`}
                    >
                      {variant.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#4F4D47]">Logo Size</span>
                  <span className="font-mono tabular-nums text-[#78756E]">
                    {Math.round(slide.logoScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.25}
                  step={0.05}
                  value={slide.logoScale}
                  onChange={(e) => onUpdateSlide({ logoScale: parseFloat(e.target.value) })}
                  className="w-full accent-[#171716] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#4F4D47]">Overlay Scrim Depth</span>
                  <span className="font-mono tabular-nums text-[#78756E]">
                    {Math.round(slide.scrimStrength * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={0.9}
                  step={0.04}
                  value={slide.scrimStrength}
                  onChange={(e) => onUpdateSlide({ scrimStrength: parseFloat(e.target.value) })}
                  className="w-full accent-[#171716] cursor-pointer"
                />
              </div>

              {isCarousel && (
                <label className="flex items-center justify-between pt-1 cursor-pointer">
                  <span className="text-xs font-medium text-[#4F4D47]">
                    Show Slide Counter (01 / 05)
                  </span>
                  <input
                    type="checkbox"
                    checked={slide.showSlideCounter}
                    onChange={(e) => onUpdateSlide({ showSlideCounter: e.target.checked })}
                    className="w-4 h-4 accent-[#171716] rounded cursor-pointer"
                  />
                </label>
              )}
            </div>
          </>
        )}

        {/* COLORS, FONT FAMILY (12) & FONT STYLE TAB */}
        {activeTab === 'style' && (
          <>
            {/* Background Color Palette */}
            {renderBackgroundPalette(false)}

            {/* Text Element Selector: Title / Subtitle / Topic / Content */}
            <div className="border-t border-[#ECEBE6] pt-5">
              <div className="flex items-baseline justify-between mb-2.5">
                <span className="text-xs font-semibold text-[#171716]">
                  Style Text Element
                </span>
                <span className="text-[11px] text-[#78756E]">
                  {styleTarget === 'content'
                    ? 'Location, notes & contact'
                    : styleTarget === 'eyebrow'
                      ? 'Top topic label'
                      : styleTarget === 'title'
                        ? 'Main headline'
                        : 'Supporting subtitle'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#F4F3F0] rounded-lg">
                {STYLE_TARGETS.map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => setStyleTarget(target.id)}
                    className={`py-2 px-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      styleTarget === target.id
                        ? 'bg-white text-[#171716] shadow-xs'
                        : 'text-[#6B6962] hover:text-[#171716]'
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Color for Active Element */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-semibold text-[#171716]">
                  {STYLE_TARGETS.find((t) => t.id === styleTarget)?.label} Color
                </span>
                <span className="text-[11px] font-mono uppercase text-[#78756E]">
                  {currentTextStyle.color || 'Auto Contrast'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateActiveTextStyle({ color: undefined })}
                  className={`h-7 px-2.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    !currentTextStyle.color
                      ? 'border-[#171716] bg-[#171716] text-white'
                      : 'border-[#E0DFD9] bg-[#FAF9F7] text-[#4F4D47] hover:border-[#171716]'
                  }`}
                >
                  Auto
                </button>

                {TEXT_COLOR_PRESETS.map((swatch) => {
                  const active =
                    currentTextStyle.color?.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      title={`${swatch.name} (${swatch.hex})`}
                      aria-label={`${styleTarget} color ${swatch.name}`}
                      onClick={() => updateActiveTextStyle({ color: swatch.hex })}
                      className={`w-7 h-7 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                        active
                          ? 'border-[#171716] ring-2 ring-[#171716] ring-offset-1 scale-105'
                          : 'border-[#D5D3CB] hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {active && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            swatch.tone === 'dark' ? 'text-white' : 'text-[#171716]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}

                <label
                  title="Pick any custom text color"
                  className="relative h-7 px-2 rounded-md border border-dashed border-[#B8B5AC] hover:border-[#171716] bg-white inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4F4D47] cursor-pointer transition-colors"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-xs border border-black/15 shrink-0"
                    style={{
                      background:
                        currentTextStyle.color ||
                        'conic-gradient(from 0deg, #171715, #C83226, #DFC59B, #1B3B2E, #182A44, #171715)',
                    }}
                  />
                  <span>Custom</span>
                  <input
                    type="color"
                    aria-label={`Custom ${styleTarget} text color`}
                    value={currentTextStyle.color || '#171715'}
                    onChange={(e) => updateActiveTextStyle({ color: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Font Style Toggles: Bold, Italic, Capital */}
            <div>
              <span className="block text-xs font-semibold text-[#171716] mb-2.5">
                {STYLE_TARGETS.find((t) => t.id === styleTarget)?.label} Font Style
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  aria-pressed={currentTextStyle.bold}
                  onClick={() => updateActiveTextStyle({ bold: !currentTextStyle.bold })}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    currentTextStyle.bold
                      ? 'border-[#171716] bg-[#171716] text-white'
                      : 'border-[#E4E3DE] bg-white text-[#4F4D47] hover:border-[#B8B5AC]'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" />
                  Bold
                </button>
                <button
                  type="button"
                  aria-pressed={currentTextStyle.italic}
                  onClick={() => updateActiveTextStyle({ italic: !currentTextStyle.italic })}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    currentTextStyle.italic
                      ? 'border-[#171716] bg-[#171716] text-white'
                      : 'border-[#E4E3DE] bg-white text-[#4F4D47] hover:border-[#B8B5AC]'
                  }`}
                >
                  <Italic className="w-3.5 h-3.5" />
                  Italic
                </button>
                <button
                  type="button"
                  aria-pressed={currentTextStyle.uppercase}
                  onClick={() =>
                    updateActiveTextStyle({ uppercase: !currentTextStyle.uppercase })
                  }
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    currentTextStyle.uppercase
                      ? 'border-[#171716] bg-[#171716] text-white'
                      : 'border-[#E4E3DE] bg-white text-[#4F4D47] hover:border-[#B8B5AC]'
                  }`}
                >
                  <CaseUpper className="w-4 h-4" />
                  Capital
                </button>
              </div>
            </div>

            {/* 12 Font Families with Category Filter */}
            <div className="border-t border-[#ECEBE6] pt-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#171716]">
                  Font Family ({filteredFonts.length})
                </span>
                <div className="flex items-center gap-1 p-0.5 bg-[#F4F3F0] rounded-md">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'serif', label: 'Serif' },
                    { id: 'sans', label: 'Sans' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setFontCategoryFilter(cat.id as 'all' | 'serif' | 'sans')
                      }
                      className={`px-2 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                        fontCategoryFilter === cat.id
                          ? 'bg-white text-[#171716] shadow-xs'
                          : 'text-[#6B6962] hover:text-[#171716]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {filteredFonts.map((font) => {
                  const selected = currentTextStyle.fontFamily === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => updateActiveTextStyle({ fontFamily: font.id })}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? 'border-[#171716] bg-[#FAF9F7]'
                          : 'border-[#EAE9E4] bg-white hover:border-[#CFCBC2]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div
                          className="text-base text-[#171716] leading-snug truncate"
                          style={{
                            fontFamily: font.cssFamily,
                            fontWeight: currentTextStyle.bold ? 700 : 500,
                            fontStyle: currentTextStyle.italic ? 'italic' : 'normal',
                            textTransform: currentTextStyle.uppercase ? 'uppercase' : 'none',
                          }}
                        >
                          {font.name}
                        </div>
                        <div className="text-[11px] text-[#78756E]">{font.category}</div>
                      </div>
                      <span
                        className="text-lg shrink-0"
                        style={{
                          fontFamily: font.cssFamily,
                          fontWeight: currentTextStyle.bold ? 700 : 500,
                          fontStyle: currentTextStyle.italic ? 'italic' : 'normal',
                          color: currentTextStyle.color || '#4F4D47',
                        }}
                      >
                        {currentTextStyle.uppercase ? 'AA' : 'Aa'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#ECEBE6] pt-4">
              <button
                type="button"
                onClick={handleApplyAllStyles}
                className="w-full py-2.5 px-4 text-xs font-medium text-[#171716] bg-[#FAF9F7] border border-[#DCDAD3] hover:border-[#171716] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {appliedAllNotice
                  ? 'Colors & Fonts Applied to All'
                  : `Apply Colors, Fonts & Bg to All ${isCarousel ? 'Slides' : 'Posts'}`}
              </button>
            </div>
          </>
        )}

        {/* COPY & PER-FIELD STYLING TAB */}
        {activeTab === 'copy' && (
          <>
            <div>
              <div className="flex items-baseline justify-between mb-2.5">
                <label className="text-xs font-semibold text-[#171716]">
                  Recommended Titles
                </label>
                <span className="text-[11px] text-[#78756E]">Click to apply</span>
              </div>
              <div className="space-y-1.5">
                {TITLE_RECOMMENDATIONS.map((rec) => {
                  const isActive = slide.title === rec.title;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() =>
                        onUpdateSlide({
                          eyebrow: rec.eyebrow,
                          title: rec.title,
                          subtitle: rec.subtitle,
                        })
                      }
                      className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#171716] bg-[#FAF9F7]'
                          : 'border-[#EAE9E4] hover:border-[#CFCBC2] bg-white'
                      }`}
                    >
                      <div className="text-[11px] text-[#78756E] mb-0.5">{rec.category}</div>
                      <div className="text-sm font-medium text-[#171716] leading-snug">
                        {rec.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#ECEBE6] pt-5 space-y-4">
              {/* Topic / Eyebrow with Inline Color, Font & Style */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="slide-eyebrow" className="text-xs font-medium text-[#4F4D47]">
                    Topic
                  </label>
                  {renderInlineStyleBar('Topic', eyebrowStyle, updateEyebrowStyle)}
                </div>
                <input
                  id="slide-eyebrow"
                  type="text"
                  value={slide.eyebrow}
                  onChange={(e) => onUpdateSlide({ eyebrow: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716] transition-colors"
                />
              </div>

              {/* Headline / Title with Inline Color, Font & Style */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="slide-title" className="text-xs font-medium text-[#4F4D47]">
                    Title
                  </label>
                  {renderInlineStyleBar('Title', titleStyle, updateTitleStyle)}
                </div>
                <textarea
                  id="slide-title"
                  rows={2}
                  value={slide.title}
                  onChange={(e) => onUpdateSlide({ title: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716] transition-colors resize-none"
                />
              </div>

              {/* Subtitle with Inline Color, Font & Style */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="slide-subtitle" className="text-xs font-medium text-[#4F4D47]">
                    Subtitle
                  </label>
                  {renderInlineStyleBar('Subtitle', subtitleStyle, updateSubtitleStyle)}
                </div>
                <textarea
                  id="slide-subtitle"
                  rows={2}
                  value={slide.subtitle}
                  onChange={(e) => onUpdateSlide({ subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716] transition-colors resize-none"
                />
              </div>

              {/* Content Fields: Property & Location + Highlights/Note */}
              <div className="pt-2 border-t border-[#F0EFEA] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#171716]">
                    Content Style
                  </span>
                  {renderInlineStyleBar('Content', contentStyle, updateContentStyle)}
                </div>

                <div>
                  <label
                    htmlFor="slide-site"
                    className="block text-xs font-medium text-[#4F4D47] mb-1.5"
                  >
                    Property & Location
                  </label>
                  <input
                    id="slide-site"
                    type="text"
                    value={slide.siteLine}
                    onChange={(e) => onUpdateSlide({ siteLine: e.target.value })}
                    className="w-full px-3 py-2 text-sm text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="slide-highlights"
                    className="block text-xs font-medium text-[#4F4D47] mb-1.5"
                  >
                    Highlights / Note
                  </label>
                  <input
                    id="slide-highlights"
                    type="text"
                    value={slide.ctaLabel ?? slide.highlights}
                    onChange={(e) =>
                      onUpdateSlide({
                        highlights: e.target.value,
                        ctaLabel: undefined,
                      })
                    }
                    className="w-full px-3 py-2 text-sm text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Voice Note Transcription */}
            <div className="border-t border-[#ECEBE6] pt-5 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#171716]">
                  Voice Note Transcription
                </span>
                <span className="text-[11px] text-[#78756E]">Dictate or upload</span>
              </div>

              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioFileChange}
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={transcribing}
                  onClick={handleToggleRecording}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                    isRecording
                      ? 'border-[#C83226] bg-[#C83226] text-white'
                      : 'border-[#E4E3DE] bg-[#FAF9F7] text-[#171716] hover:border-[#171716]'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Stop ({recordingSeconds}s)
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      Record Voice
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={transcribing || isRecording}
                  onClick={() => audioInputRef.current?.click()}
                  className="py-2 px-3 rounded-lg border border-[#E4E3DE] bg-[#FAF9F7] text-[#171716] hover:border-[#171716] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <FileAudio className="w-3.5 h-3.5" />
                  Upload Audio
                </button>
              </div>

              {transcribing && (
                <div className="flex items-center gap-2 text-xs text-[#6B6962]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Transcribing audio...
                </div>
              )}

              {transcribeError && (
                <p className="text-xs text-[#B42318] leading-snug">{transcribeError}</p>
              )}

              {transcript && (
                <div className="space-y-2 p-3 bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg">
                  <p className="text-xs text-[#171716] leading-relaxed">{transcript}</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onUpdateSlide({ title: transcript })}
                      className="py-1.5 px-2.5 text-[11px] font-medium bg-white border border-[#DCDAD3] hover:border-[#171716] rounded-md text-[#171716] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Use as Title
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSlide({ subtitle: transcript })}
                      className="py-1.5 px-2.5 text-[11px] font-medium bg-white border border-[#DCDAD3] hover:border-[#171716] rounded-md text-[#171716] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Use as Subtitle
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Global Bottom Center Contact Strip */}
            <div className="border-t border-[#ECEBE6] pt-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#171716]">
                  Bottom Center Contact
                </span>
                <button
                  type="button"
                  onClick={handleCopyContactBar}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#595750] hover:text-[#171716] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedContact ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedContact ? 'Copied' : 'Copy Contact'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <input
                  aria-label="Contact phone number"
                  type="text"
                  value={contact.phone}
                  onChange={(e) => onUpdateContact({ phone: e.target.value })}
                  placeholder="+91 99040 33396"
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    aria-label="Website domain"
                    type="text"
                    value={contact.website}
                    onChange={(e) => onUpdateContact({ website: e.target.value })}
                    placeholder="saivenrealty.in"
                    className="w-full px-3 py-2 text-xs text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716]"
                  />
                  <input
                    aria-label="Instagram handle"
                    type="text"
                    value={contact.handle}
                    onChange={(e) => onUpdateContact({ handle: e.target.value })}
                    placeholder="@saivenrealty"
                    className="w-full px-3 py-2 text-xs text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716]"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* PHOTO TAB */}
        {activeTab === 'photo' && (
          <>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-medium text-[#171716] bg-[#FAF9F7] border border-dashed border-[#C7C4BA] hover:border-[#171716] rounded-lg transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload Property Photo
              </button>
              <p className="text-[11px] text-[#78756E] mt-2">
                Supports vertical or horizontal high-resolution photography. Automatically cropped to 4:5 portrait.
              </p>
            </div>

            <div className="border-t border-[#ECEBE6] pt-4">
              <label
                htmlFor="slide-image-alt"
                className="block text-xs font-semibold text-[#171716] mb-1.5"
              >
                Slide SEO Alt Text
              </label>
              <textarea
                id="slide-image-alt"
                rows={3}
                value={slide.imageAlt}
                onChange={(e) => onUpdateSlide({ imageAlt: e.target.value })}
                className="w-full px-3 py-2 text-xs text-[#171716] leading-relaxed bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716] resize-none"
              />
            </div>

            <div className="border-t border-[#ECEBE6] pt-4">
              <span className="block text-xs font-semibold text-[#171716] mb-3">
                Curated Interior Library
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {photos.map((photo) => {
                  const selected = slide.imageUrl === photo.url;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() =>
                        onUpdateSlide({
                          imageUrl: photo.url,
                          imageAlt: photo.name,
                        })
                      }
                      className={`group text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#171716] ring-1 ring-[#171716]'
                          : 'border-[#E4E3DE] hover:border-[#9E9B92]'
                      }`}
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden bg-[#ECEAE4]">
                        <img
                          src={photo.url}
                          alt={photo.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      </div>
                      <div className="px-2.5 py-2 bg-white">
                        <div className="text-[11px] font-medium text-[#171716] truncate">
                          {photo.room}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};

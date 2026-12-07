import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  MessageCircle,
  Plus,
  RotateCcw,
  Send,
} from 'lucide-react';
import { CaptionTemplate, FooterContact, SlideDesign } from '../types';
import { SAIVEN_LOGO_DARK, SAIVEN_LOGO_DARK_FALLBACK } from '../data/presets';
import { PostArtboard } from './PostArtboard';
import { copyTextToClipboard } from '../utils/exportCanvas';

interface InstagramMockupProps {
  slides: SlideDesign[];
  contact: FooterContact;
  mode: 'carousel' | 'feed';
  activeFeedSlide: SlideDesign;
  captions: CaptionTemplate[];
  selectedCaptionId: string;
  onSelectCaption: (id: string) => void;
  onUpdateCaption: (id: string, patch: Partial<CaptionTemplate>) => void;
  onResetCaption: (id: string) => void;
  onAddCaption: () => void;
}

export const InstagramMockup: React.FC<InstagramMockupProps> = ({
  slides,
  contact,
  mode,
  activeFeedSlide,
  captions,
  selectedCaptionId,
  onSelectCaption,
  onUpdateCaption,
  onResetCaption,
  onAddCaption,
}) => {
  const [previewMode, setPreviewMode] = useState<'carousel' | 'feed'>(mode);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [copiedField, setCopiedField] = useState<'caption' | 'alt' | 'all' | null>(null);
  const [liked, setLiked] = useState(false);
  const [expandPreviewCaption, setExpandPreviewCaption] = useState(false);
  const [avatarFallback, setAvatarFallback] = useState(false);

  const displaySlides = previewMode === 'carousel' ? slides : [activeFeedSlide];
  const safeIndex = Math.min(carouselIdx, displaySlides.length - 1);
  const currentSlide = displaySlides[safeIndex];

  const activeCaption =
    captions.find((c) => c.id === selectedCaptionId) || captions[0];

  const handleCopy = async (text: string, field: 'caption' | 'alt' | 'all') => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const wordCount = activeCaption.body.trim()
    ? activeCaption.body.trim().split(/\s+/).length
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Realistic Instagram Mobile Feed Preview */}
      <div className="lg:col-span-5 flex flex-col items-center lg:sticky lg:top-24">
        <div className="w-full max-w-[440px] mb-4 flex items-center justify-between">
          <div className="flex items-center gap-1 p-1 bg-[#EAE9E4] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setPreviewMode('carousel');
                setCarouselIdx(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                previewMode === 'carousel'
                  ? 'bg-white text-[#171716] shadow-xs'
                  : 'text-[#66645E] hover:text-[#171716]'
              }`}
            >
              5-Slide Carousel
            </button>
            <button
              type="button"
              onClick={() => {
                setPreviewMode('feed');
                setCarouselIdx(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                previewMode === 'feed'
                  ? 'bg-white text-[#171716] shadow-xs'
                  : 'text-[#66645E] hover:text-[#171716]'
              }`}
            >
              Single Feed Post
            </button>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#78756E]">4:5 · 1080×1350</span>
        </div>

        {/* Phone Feed Card */}
        <div className="w-full max-w-[440px] bg-white border border-[#E4E3DE] rounded-xl overflow-hidden shadow-xs">
          {/* IG Post Header */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-[#F0EFEA]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full border border-[#E4E3DE] bg-[#FAF9F7] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                <img
                  src={avatarFallback ? SAIVEN_LOGO_DARK_FALLBACK : SAIVEN_LOGO_DARK}
                  alt="Saiven Realty"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFallback(true)}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#171716] leading-tight truncate">
                  {contact.handle.replace(/^@/, '') || 'saivenrealty'}
                </div>
                <div className="text-[11px] text-[#78756E] truncate">
                  {activeCaption.locationTag}
                </div>
              </div>
            </div>
            {previewMode === 'carousel' && (
              <span className="text-[11px] font-mono tabular-nums text-[#78756E] shrink-0">
                {safeIndex + 1}/{displaySlides.length}
              </span>
            )}
          </div>

          {/* 4:5 Artboard Viewport */}
          <div className="relative group">
            <PostArtboard
              slide={currentSlide}
              contact={contact}
              slideIndex={safeIndex}
              totalSlides={displaySlides.length}
            />

            {previewMode === 'carousel' && safeIndex > 0 && (
              <button
                type="button"
                aria-label="Previous carousel slide"
                onClick={() => setCarouselIdx((prev) => Math.max(0, prev - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#171716] flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {previewMode === 'carousel' && safeIndex < displaySlides.length - 1 && (
              <button
                type="button"
                aria-label="Next carousel slide"
                onClick={() =>
                  setCarouselIdx((prev) => Math.min(displaySlides.length - 1, prev + 1))
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#171716] flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* IG Action Bar & Live Caption Preview */}
          <div className="px-4 pt-3 pb-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Like preview post"
                  onClick={() => setLiked((prev) => !prev)}
                  className="text-[#171716] hover:opacity-70 transition-opacity cursor-pointer"
                >
                  <Heart
                    className={`w-5 h-5 ${liked ? 'fill-[#C83226] text-[#C83226]' : ''}`}
                  />
                </button>
                <MessageCircle className="w-5 h-5 text-[#171716]" />
                <Send className="w-5 h-5 text-[#171716]" />
              </div>

              {previewMode === 'carousel' && (
                <div className="flex items-center gap-1.5">
                  {displaySlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => setCarouselIdx(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === safeIndex ? 'w-4 bg-[#171716]' : 'w-1.5 bg-[#D4D2CA]'
                      }`}
                    />
                  ))}
                </div>
              )}

              <Bookmark className="w-5 h-5 text-[#171716]" />
            </div>

            <div className="text-xs text-[#2E2D29] leading-relaxed">
              <span className="font-semibold mr-1.5">
                {contact.handle.replace(/^@/, '') || 'saivenrealty'}
              </span>
              {expandPreviewCaption ? (
                <span className="whitespace-pre-wrap">{activeCaption.body}</span>
              ) : (
                <span>
                  {activeCaption.body.slice(0, 138)}
                  {activeCaption.body.length > 138 ? '… ' : ''}
                </span>
              )}
              {activeCaption.body.length > 138 && (
                <button
                  type="button"
                  onClick={() => setExpandPreviewCaption((prev) => !prev)}
                  className="text-[#78756E] hover:text-[#171716] font-medium ml-1 cursor-pointer"
                >
                  {expandPreviewCaption ? 'less' : 'more'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Editable SEO & E-E-A-T Caption Studio */}
      <div className="lg:col-span-7 bg-white border border-[#E4E3DE] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#ECEBE6]">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#171716]">
              Editable SEO & E-E-A-T Caption Studio
            </h2>
            <p className="text-xs text-[#6B6962] mt-1">
              Original human advisory copy structured for Google Search, AI search visibility, and local entity relevance
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onResetCaption(activeCaption.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4F4D47] border border-[#E4E3DE] hover:border-[#171716] hover:text-[#171716] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  `Location: ${activeCaption.locationTag}\n\n${activeCaption.body}\n\n---\nSEO Alt Text:\n${activeCaption.altText}`,
                  'all'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#171716] bg-[#FAF9F7] border border-[#DCDAD3] hover:border-[#171716] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedField === 'all' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedField === 'all' ? 'Copied All' : 'Copy All'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy(activeCaption.body, 'caption')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#171716] hover:bg-[#2F2E2B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedField === 'caption' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedField === 'caption' ? 'Copied' : 'Copy Caption'}
            </button>
          </div>
        </div>

        {/* Draft Switcher */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#ECEBE6]">
          {captions.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => {
                onSelectCaption(template.id);
                setPreviewMode(template.format === 'Carousel' ? 'carousel' : 'feed');
              }}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                activeCaption.id === template.id
                  ? 'border-[#171716] bg-[#FAF9F7] text-[#171716]'
                  : 'border-[#E4E3DE] text-[#6B6962] hover:border-[#B8B5AC]'
              }`}
            >
              {template.name}
            </button>
          ))}
          <button
            type="button"
            onClick={onAddCaption}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-dashed border-[#C7C4BA] text-[#4F4D47] hover:border-[#171716] hover:text-[#171716] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Draft
          </button>
        </div>

        <div className="space-y-1.5 text-xs text-[#595750] pb-4 border-b border-[#ECEBE6]">
          <div>
            <span className="font-semibold text-[#171716]">Search Intent: </span>
            <span>{activeCaption.searchIntent}</span>
          </div>
          <div>
            <span className="font-semibold text-[#171716]">Key Entities: </span>
            <span>{activeCaption.entities}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="caption-draft-name"
              className="block text-xs font-medium text-[#4F4D47] mb-1.5"
            >
              Draft Label
            </label>
            <input
              id="caption-draft-name"
              type="text"
              value={activeCaption.name}
              onChange={(e) => onUpdateCaption(activeCaption.id, { name: e.target.value })}
              className="w-full px-3 py-2 text-xs text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716]"
            />
          </div>
          <div>
            <label
              htmlFor="caption-location-tag"
              className="block text-xs font-medium text-[#4F4D47] mb-1.5"
            >
              Instagram Location Entity Tag
            </label>
            <input
              id="caption-location-tag"
              type="text"
              value={activeCaption.locationTag}
              onChange={(e) =>
                onUpdateCaption(activeCaption.id, { locationTag: e.target.value })
              }
              className="w-full px-3 py-2 text-xs text-[#171716] bg-[#FAF9F7] border border-[#E4E3DE] rounded-lg focus:outline-none focus:border-[#171716]"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-[#78756E] mb-1.5">
            <label htmlFor="caption-editor" className="font-medium text-[#4F4D47]">
              Editable Caption Copy ({activeCaption.format})
            </label>
            <span className="font-mono tabular-nums">
              {wordCount} words · {activeCaption.body.length} / 2,200 chars
            </span>
          </div>
          <textarea
            id="caption-editor"
            rows={14}
            value={activeCaption.body}
            onChange={(e) => onUpdateCaption(activeCaption.id, { body: e.target.value })}
            className="w-full font-sans text-sm text-[#171716] leading-relaxed bg-[#FAF9F7] border border-[#E4E3DE] focus:border-[#171716] focus:outline-none rounded-lg p-4 resize-y transition-colors"
          />
        </div>

        <div className="pt-2 border-t border-[#ECEBE6]">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="caption-alt-text"
              className="text-xs font-medium text-[#4F4D47]"
            >
              Instagram SEO Alt Text (Google & AI Visual Indexing)
            </label>
            <button
              type="button"
              onClick={() => handleCopy(activeCaption.altText, 'alt')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F4D47] hover:text-[#171716] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedField === 'alt' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedField === 'alt' ? 'Copied Alt Text' : 'Copy Alt Text'}
            </button>
          </div>
          <textarea
            id="caption-alt-text"
            rows={3}
            value={activeCaption.altText}
            onChange={(e) => onUpdateCaption(activeCaption.id, { altText: e.target.value })}
            className="w-full font-sans text-xs text-[#2B2A27] leading-relaxed bg-[#FAF9F7] border border-[#E4E3DE] focus:border-[#171716] focus:outline-none rounded-lg p-3 resize-y transition-colors"
          />
        </div>
      </div>
    </div>
  );
};

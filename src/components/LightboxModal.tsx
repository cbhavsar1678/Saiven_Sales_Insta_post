import React, { useEffect } from 'react';
import { Check, ChevronLeft, ChevronRight, ClipboardCopy, Download, X } from 'lucide-react';
import { FooterContact, SlideDesign } from '../types';
import { PostArtboard } from './PostArtboard';

interface LightboxModalProps {
  slides: SlideDesign[];
  activeIndex: number;
  contact: FooterContact;
  exporting: boolean;
  copiedImage: boolean;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
  onExportCurrent: () => void;
  onCopyImageCurrent: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  slides,
  activeIndex,
  contact,
  exporting,
  copiedImage,
  onClose,
  onNavigate,
  onExportCurrent,
  onCopyImageCurrent,
}) => {
  const slide = slides[activeIndex];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && activeIndex > 0) onNavigate(activeIndex - 1);
      if (e.key === 'ArrowRight' && activeIndex < slides.length - 1) onNavigate(activeIndex + 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, slides.length, onClose, onNavigate]);

  if (!slide) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full resolution artboard preview"
      className="fixed inset-0 z-50 bg-[#121210]/92 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl flex items-center justify-between text-white mb-4 gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="text-sm font-medium truncate">{slide.title}</div>
          <div className="text-xs text-white/65 font-mono tabular-nums mt-0.5">
            {slide.label} · 1080 × 1350 px (4:5 Portrait)
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onCopyImageCurrent}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-white/25 text-white hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {copiedImage ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <ClipboardCopy className="w-3.5 h-3.5" />
            )}
            {copiedImage ? 'Copied PNG' : 'Copy Image'}
          </button>
          <button
            type="button"
            onClick={onExportCurrent}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white text-[#171716] hover:bg-[#ECEBE6] rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? 'Exporting...' : 'Download PNG'}
          </button>
          <button
            type="button"
            aria-label="Close preview"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-white/20 text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        className="relative flex items-center justify-center w-full max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        {slides.length > 1 && (
          <button
            type="button"
            aria-label="Previous slide"
            disabled={activeIndex === 0}
            onClick={() => onNavigate(activeIndex - 1)}
            className="hidden sm:flex mr-4 w-11 h-11 rounded-full border border-white/20 text-white hover:bg-white/10 disabled:opacity-25 items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="w-full max-w-[min(560px,68vh)] shadow-2xl">
          <PostArtboard
            slide={slide}
            contact={contact}
            slideIndex={activeIndex}
            totalSlides={slides.length}
          />
        </div>

        {slides.length > 1 && (
          <button
            type="button"
            aria-label="Next slide"
            disabled={activeIndex === slides.length - 1}
            onClick={() => onNavigate(activeIndex + 1)}
            className="hidden sm:flex ml-4 w-11 h-11 rounded-full border border-white/20 text-white hover:bg-white/10 disabled:opacity-25 items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

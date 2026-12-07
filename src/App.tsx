import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCopy,
  Copy,
  Download,
  FileText,
  Maximize2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CaptionTemplate,
  FooterContact,
  PhotoAsset,
  SlideDesign,
} from './types';
import {
  DEFAULT_CONTENT_STYLE,
  DEFAULT_EYEBROW_STYLE,
  DEFAULT_FOOTER_CONTACT,
  INITIAL_CAPTION_TEMPLATES,
  INITIAL_CAROUSEL_SLIDES,
  INITIAL_FEED_POSTS,
  PHOTO_LIBRARY,
  SMART_LAYOUT_SUGGESTIONS,
} from './data/presets';
import { PostArtboard } from './components/PostArtboard';
import { InspectorPanel, SlideStyleBundle } from './components/InspectorPanel';
import { InstagramMockup } from './components/InstagramMockup';
import { LightboxModal } from './components/LightboxModal';
import {
  copySlideImageToClipboard,
  copyTextToClipboard,
  downloadSlidePng,
  formatSlideCopyForClipboard,
} from './utils/exportCanvas';

type StudioView = 'carousel' | 'feed' | 'gallery' | 'preview';

export default function App() {
  const [view, setView] = useState<StudioView>('carousel');
  const [carouselSlides, setCarouselSlides] = useState<SlideDesign[]>(INITIAL_CAROUSEL_SLIDES);
  const [feedPosts, setFeedPosts] = useState<SlideDesign[]>(INITIAL_FEED_POSTS);
  const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);
  const [activeFeedIdx, setActiveFeedIdx] = useState(0);
  const [contact, setContact] = useState<FooterContact>(DEFAULT_FOOTER_CONTACT);
  const [photos, setPhotos] = useState<PhotoAsset[]>(PHOTO_LIBRARY);
  const [captions, setCaptions] = useState<CaptionTemplate[]>(INITIAL_CAPTION_TEMPLATES);
  const [selectedCaptionId, setSelectedCaptionId] = useState<string>(
    INITIAL_CAPTION_TEMPLATES[0].id
  );
  const [exporting, setExporting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedSlideText, setCopiedSlideText] = useState(false);
  const [copiedFooterContact, setCopiedFooterContact] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    slides: SlideDesign[];
    index: number;
  } | null>(null);

  const isCarouselContext = view === 'carousel';
  const activeSlides = isCarouselContext ? carouselSlides : feedPosts;
  const activeIndex = isCarouselContext ? activeCarouselIdx : activeFeedIdx;
  const activeSlide = activeSlides[activeIndex] || activeSlides[0];

  const showTemporaryNotice = (message: string) => {
    setStatusNotice(message);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === message ? null : curr));
    }, 2800);
  };

  const handleUpdateSlide = (patch: Partial<SlideDesign>) => {
    if (isCarouselContext) {
      setCarouselSlides((prev) =>
        prev.map((item, idx) => (idx === activeCarouselIdx ? { ...item, ...patch } : item))
      );
    } else {
      setFeedPosts((prev) =>
        prev.map((item, idx) => (idx === activeFeedIdx ? { ...item, ...patch } : item))
      );
    }
  };

  const handleApplyStyleToAll = (bundle: SlideStyleBundle) => {
    const applyPatch = (item: SlideDesign): SlideDesign => ({
      ...item,
      backgroundColor: bundle.backgroundColor,
      titleStyle: { ...bundle.titleStyle },
      subtitleStyle: { ...bundle.subtitleStyle },
      eyebrowStyle: { ...bundle.eyebrowStyle },
      contentStyle: { ...bundle.contentStyle },
    });

    if (isCarouselContext) {
      setCarouselSlides((prev) => prev.map(applyPatch));
    } else {
      setFeedPosts((prev) => prev.map(applyPatch));
    }
  };

  const handleApplySmartCarouselRhythm = () => {
    const rhythmOrder = [
      SMART_LAYOUT_SUGGESTIONS[0],
      SMART_LAYOUT_SUGGESTIONS[1],
      SMART_LAYOUT_SUGGESTIONS[2],
      SMART_LAYOUT_SUGGESTIONS[4],
      SMART_LAYOUT_SUGGESTIONS[3],
    ];
    setCarouselSlides((prev) =>
      prev.map((slide, idx) => {
        const recipe = rhythmOrder[idx % rhythmOrder.length];
        return {
          ...slide,
          layout: recipe.layout,
          backgroundColor: recipe.backgroundColor,
          logoPosition: recipe.logoPosition,
          logoVariant: recipe.logoVariant,
          scrimStrength: recipe.scrimStrength,
          titleStyle: { ...recipe.titleStyle },
          subtitleStyle: { ...recipe.subtitleStyle },
          eyebrowStyle: recipe.eyebrowStyle
            ? { ...recipe.eyebrowStyle }
            : { ...DEFAULT_EYEBROW_STYLE },
          contentStyle: recipe.contentStyle
            ? { ...recipe.contentStyle }
            : { ...DEFAULT_CONTENT_STYLE },
        };
      })
    );
  };

  const handleResetSlide = () => {
    if (isCarouselContext) {
      const original = INITIAL_CAROUSEL_SLIDES[activeCarouselIdx];
      if (!original) return;
      setCarouselSlides((prev) =>
        prev.map((item, idx) => (idx === activeCarouselIdx ? { ...original } : item))
      );
    } else {
      const original = INITIAL_FEED_POSTS[activeFeedIdx];
      if (!original) return;
      setFeedPosts((prev) =>
        prev.map((item, idx) => (idx === activeFeedIdx ? { ...original } : item))
      );
    }
  };

  const handleUpdateCaption = (id: string, patch: Partial<CaptionTemplate>) => {
    setCaptions((prev) =>
      prev.map((cap) => (cap.id === id ? { ...cap, ...patch } : cap))
    );
  };

  const handleResetCaption = (id: string) => {
    const original = INITIAL_CAPTION_TEMPLATES.find((c) => c.id === id);
    if (!original) return;
    setCaptions((prev) =>
      prev.map((cap) => (cap.id === id ? { ...original } : cap))
    );
  };

  const handleAddCaption = () => {
    const newId = `cap-custom-${Date.now()}`;
    const newDraft: CaptionTemplate = {
      id: newId,
      name: `Custom Draft ${captions.length + 1}`,
      format: isCarouselContext ? 'Carousel' : 'Feed Post',
      searchIntent: '3 BHK resale flat in Siddhraj Zoey, Randesan, Gandhinagar',
      locationTag: 'Siddhraj Zoey, Randesan, Gandhinagar',
      altText:
        '3 BHK resale residence interior at Siddhraj Zoey, Randesan, Gandhinagar presented by Saiven Realty.',
      entities: 'Siddhraj Zoey · 3 BHK Resale · Randesan · Gandhinagar · Saiven Realty',
      body: `Write your original Siddhraj Zoey 3 BHK resale note here.\n\n📞 ${contact.phone} | 🌐 ${contact.website} | ${contact.handle}\n\n#SiddhrajZoey #RandesanGandhinagar #3BHKResale #SaivenRealty`,
    };
    setCaptions((prev) => [...prev, newDraft]);
    setSelectedCaptionId(newId);
  };

  const handleUploadPhoto = (dataUrl: string, fileName: string) => {
    const newAsset: PhotoAsset = {
      id: `upload-${Date.now()}`,
      name: fileName || 'Uploaded Interior',
      room: fileName || 'Custom Upload',
      url: dataUrl,
    };
    setPhotos((prev) => [newAsset, ...prev]);
    handleUpdateSlide({
      imageUrl: dataUrl,
      imageAlt: newAsset.name,
    });
  };

  const handleMoveCarouselSlide = (direction: -1 | 1) => {
    const target = activeCarouselIdx + direction;
    if (target < 0 || target >= carouselSlides.length) return;
    setCarouselSlides((prev) => {
      const next = [...prev];
      const [moved] = next.splice(activeCarouselIdx, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setActiveCarouselIdx(target);
  };

  const handleDuplicateSlide = () => {
    if (!isCarouselContext || carouselSlides.length >= 10) return;
    const clone: SlideDesign = {
      ...activeSlide,
      id: `carousel-copy-${Date.now()}`,
      label: `${String(carouselSlides.length + 1).padStart(2, '0')} · Copy`,
      titleStyle: { ...activeSlide.titleStyle },
      subtitleStyle: { ...activeSlide.subtitleStyle },
      eyebrowStyle: { ...activeSlide.eyebrowStyle },
      contentStyle: { ...activeSlide.contentStyle },
    };
    const nextIdx = activeCarouselIdx + 1;
    setCarouselSlides((prev) => {
      const next = [...prev];
      next.splice(nextIdx, 0, clone);
      return next;
    });
    setActiveCarouselIdx(nextIdx);
  };

  const handleCopySlideImage = async (
    slideToCopy: SlideDesign,
    index = 0,
    total = 1
  ) => {
    if (exporting) return;
    setExporting(true);
    setStatusNotice('Copying 1080 × 1350 PNG to clipboard...');
    try {
      const ok = await copySlideImageToClipboard(slideToCopy, contact, index, total);
      if (ok) {
        setCopiedImage(true);
        showTemporaryNotice('Copied 1080 × 1350 PNG to clipboard.');
        window.setTimeout(() => setCopiedImage(false), 2000);
      } else {
        showTemporaryNotice('Image clipboard is restricted in this browser—use Export PNG.');
      }
    } catch {
      showTemporaryNotice('Image clipboard is restricted here—use Export PNG instead.');
    } finally {
      setExporting(false);
    }
  };

  const handleCopySlideText = async (slideToCopy: SlideDesign) => {
    const formatted = formatSlideCopyForClipboard(slideToCopy, contact);
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedSlideText(true);
      showTemporaryNotice('Copied slide copy & contact bar to clipboard.');
      window.setTimeout(() => setCopiedSlideText(false), 2000);
    }
  };

  const handleCopyFooterContact = async () => {
    const ok = await copyTextToClipboard(
      `📞 ${contact.phone} | 🌐 ${contact.website} | ${contact.handle}`
    );
    if (ok) {
      setCopiedFooterContact(true);
      window.setTimeout(() => setCopiedFooterContact(false), 1800);
    }
  };

  const handleExportSingle = async (
    slideToExport: SlideDesign,
    index = 0,
    total = 1,
    prefix = 'saiven-siddhraj-zoey'
  ) => {
    if (exporting) return;
    setExporting(true);
    setStatusNotice('Rendering 1080 × 1350 PNG...');
    try {
      const slug = slideToExport.label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      await downloadSlidePng(slideToExport, contact, `${prefix}-${slug}.png`, index, total);
      showTemporaryNotice('Downloaded 1080 × 1350 PNG.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportAllCarousel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      for (let i = 0; i < carouselSlides.length; i++) {
        setStatusNotice(`Exporting slide ${i + 1} of ${carouselSlides.length}...`);
        await downloadSlidePng(
          carouselSlides[i],
          contact,
          `saiven-siddhraj-zoey-carousel-0${i + 1}.png`,
          i,
          carouselSlides.length
        );
        await new Promise((r) => setTimeout(r, 260));
      }
      showTemporaryNotice(`Exported all ${carouselSlides.length} carousel slides.`);
    } finally {
      setExporting(false);
    }
  };

  const navItems: { id: StudioView; label: string }[] = useMemo(
    () => [
      { id: 'carousel', label: 'Carousel' },
      { id: 'feed', label: 'Feed Posts' },
      { id: 'gallery', label: 'All Designs' },
      { id: 'preview', label: 'IG Preview' },
    ],
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F4] text-[#171716]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F6F6F4]/95 backdrop-blur-xs border-b border-[#E4E3DE]">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('carousel')}
            className="font-serif text-2xl font-medium tracking-tight text-[#171716] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Saiven Realty Studio
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                    active
                      ? 'text-[#171716] border-[#171716]'
                      : 'text-[#6B6962] border-transparent hover:text-[#171716]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={exporting}
              onClick={() =>
                handleExportSingle(
                  activeSlide,
                  activeIndex,
                  isCarouselContext ? carouselSlides.length : 1
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#171716] hover:bg-[#2F2E2B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting ? 'Exporting...' : 'Export PNG'}
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex md:hidden items-center gap-4 px-6 pb-2.5 overflow-x-auto text-xs font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 border-b cursor-pointer ${
                view === item.id
                  ? 'text-[#171716] border-[#171716]'
                  : 'text-[#6B6962] border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-7 border-b border-[#E4E3DE]">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B6962] mb-2">
              <span>Siddhraj Zoey, Randesan, Gandhinagar</span>
              <span aria-hidden="true">·</span>
              <span>3 BHK Resale</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">1080 × 1350 px (4:5 Portrait)</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#171716]">
              {view === 'carousel' && 'Luxury 3 BHK Carousel Deck'}
              {view === 'feed' && 'Minimalist Standalone Feed Posts'}
              {view === 'gallery' && 'Complete Campaign Contact Sheet'}
              {view === 'preview' && 'Instagram Feed Preview & Copy'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {statusNotice && (
              <span className="text-xs font-mono text-[#4F4D47]">{statusNotice}</span>
            )}
            {(view === 'carousel' || view === 'gallery') && (
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportAllCarousel}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#171716] bg-white border border-[#DCDAD3] hover:border-[#171716] rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                Export All {carouselSlides.length} Slides
              </button>
            )}
          </div>
        </div>

        {/* STUDIO EDITOR VIEW (CAROUSEL OR FEED POSTS) */}
        {(view === 'carousel' || view === 'feed') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-[#ECEBE6]/80 border border-[#E4E3DE] rounded-xl p-5 sm:p-8 flex flex-col items-center">
                {/* Stage Action Toolbar with Copy Clipboard Controls */}
                <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2 text-xs text-[#595750] min-w-0">
                    <span className="font-medium text-[#171716] truncate">
                      {activeSlide.label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums whitespace-nowrap">
                      {activeIndex + 1} of {activeSlides.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={exporting}
                      onClick={() =>
                        handleCopySlideImage(
                          activeSlide,
                          activeIndex,
                          isCarouselContext ? carouselSlides.length : 1
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white border border-[#E0DFD9] text-xs font-medium text-[#171716] hover:border-[#171716] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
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
                      onClick={() => handleCopySlideText(activeSlide)}
                      className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white border border-[#E0DFD9] text-xs font-medium text-[#171716] hover:border-[#171716] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedSlideText ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <FileText className="w-3.5 h-3.5" />
                      )}
                      {copiedSlideText ? 'Copied Text' : 'Copy Text'}
                    </button>

                    {isCarouselContext && (
                      <>
                        <button
                          type="button"
                          title="Move slide left"
                          disabled={activeCarouselIdx === 0}
                          onClick={() => handleMoveCarouselSlide(-1)}
                          className="w-8 h-8 rounded-lg bg-white border border-[#E0DFD9] text-[#171716] hover:border-[#171716] disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Move slide right"
                          disabled={activeCarouselIdx === carouselSlides.length - 1}
                          onClick={() => handleMoveCarouselSlide(1)}
                          className="w-8 h-8 rounded-lg bg-white border border-[#E0DFD9] text-[#171716] hover:border-[#171716] disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Duplicate slide"
                          onClick={handleDuplicateSlide}
                          className="w-8 h-8 rounded-lg bg-white border border-[#E0DFD9] text-[#171716] hover:border-[#171716] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      title="Inspect full size"
                      onClick={() =>
                        setLightboxState({
                          slides: activeSlides,
                          index: activeIndex,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white border border-[#E0DFD9] text-xs font-medium text-[#171716] hover:border-[#171716] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Inspect
                    </button>
                  </div>
                </div>

                {/* Centered 4:5 Artboard */}
                <div className="relative w-full flex items-center justify-center gap-4">
                  <button
                    type="button"
                    aria-label="Previous design"
                    disabled={activeIndex === 0}
                    onClick={() =>
                      isCarouselContext
                        ? setActiveCarouselIdx((i) => Math.max(0, i - 1))
                        : setActiveFeedIdx((i) => Math.max(0, i - 1))
                    }
                    className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-[#E0DFD9] text-[#171716] hover:border-[#171716] disabled:opacity-30 items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="w-full max-w-[468px] shadow-[0_16px_44px_-16px_rgba(23,23,22,0.22)]">
                    <PostArtboard
                      slide={activeSlide}
                      contact={contact}
                      slideIndex={activeIndex}
                      totalSlides={isCarouselContext ? carouselSlides.length : 1}
                    />
                  </div>

                  <button
                    type="button"
                    aria-label="Next design"
                    disabled={activeIndex === activeSlides.length - 1}
                    onClick={() =>
                      isCarouselContext
                        ? setActiveCarouselIdx((i) => Math.min(activeSlides.length - 1, i + 1))
                        : setActiveFeedIdx((i) => Math.min(activeSlides.length - 1, i + 1))
                    }
                    className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-[#E0DFD9] text-[#171716] hover:border-[#171716] disabled:opacity-30 items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Filmstrip Selector */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#171716]">
                    {isCarouselContext
                      ? `Carousel Sequence (${carouselSlides.length} Slides)`
                      : `Standalone Feed Concepts (${feedPosts.length} Designs)`}
                  </span>
                  <span className="text-xs text-[#78756E]">Select any frame to customize</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {activeSlides.map((item, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          isCarouselContext ? setActiveCarouselIdx(idx) : setActiveFeedIdx(idx)
                        }
                        className={`group text-left rounded-lg overflow-hidden border transition-all cursor-pointer bg-white ${
                          selected
                            ? 'border-[#171716] ring-1 ring-[#171716]'
                            : 'border-[#E4E3DE] hover:border-[#9E9B92]'
                        }`}
                      >
                        <PostArtboard
                          slide={item}
                          contact={contact}
                          slideIndex={idx}
                          totalSlides={isCarouselContext ? carouselSlides.length : 1}
                        />
                        <div className="px-2.5 py-2 border-t border-[#ECEBE6] flex items-center justify-between gap-1">
                          <span
                            className={`text-[11px] truncate ${
                              selected
                                ? 'font-semibold text-[#171716]'
                                : 'font-medium text-[#595750]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Inspector Panel */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <InspectorPanel
                slide={activeSlide}
                slideIndex={activeIndex}
                contact={contact}
                photos={photos}
                isCarousel={isCarouselContext}
                onUpdateSlide={handleUpdateSlide}
                onApplyStyleToAll={handleApplyStyleToAll}
                onApplySmartCarouselRhythm={handleApplySmartCarouselRhythm}
                onUpdateContact={(patch) => setContact((prev) => ({ ...prev, ...patch }))}
                onUploadPhoto={handleUploadPhoto}
                onResetSlide={handleResetSlide}
              />
            </div>
          </div>
        )}

        {/* COMPLETE CAMPAIGN CONTACT SHEET VIEW */}
        {view === 'gallery' && (
          <div className="space-y-12">
            <section>
              <div className="flex items-baseline justify-between mb-5">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#171716]">
                    01. Carousel Sequence — {carouselSlides.length} Slides
                  </h2>
                  <p className="text-xs text-[#6B6962] mt-1">
                    Narrative swipe flow from living pavilion cover through private viewing appointment
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#78756E]">
                  1080 × 1350 px each
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {carouselSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="bg-white border border-[#E4E3DE] rounded-xl overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxState({ slides: carouselSlides, index: idx })}
                      className="w-full cursor-pointer text-left"
                    >
                      <PostArtboard
                        slide={slide}
                        contact={contact}
                        slideIndex={idx}
                        totalSlides={carouselSlides.length}
                      />
                    </button>
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3 border-t border-[#ECEBE6]">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#171716] truncate">
                          {slide.label}
                        </div>
                        <div className="text-xs text-[#78756E] truncate">{slide.title}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title="Copy image to clipboard"
                          onClick={() =>
                            handleCopySlideImage(slide, idx, carouselSlides.length)
                          }
                          className="w-8 h-8 rounded-lg border border-[#E4E3DE] text-[#4F4D47] hover:text-[#171716] hover:border-[#171716] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ClipboardCopy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Edit in studio"
                          onClick={() => {
                            setActiveCarouselIdx(idx);
                            setView('carousel');
                          }}
                          className="w-8 h-8 rounded-lg border border-[#E4E3DE] text-[#4F4D47] hover:text-[#171716] hover:border-[#171716] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Download 1080×1350 PNG"
                          onClick={() =>
                            handleExportSingle(slide, idx, carouselSlides.length, 'carousel')
                          }
                          className="w-8 h-8 rounded-lg bg-[#171716] text-white hover:bg-[#32312E] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="pt-8 border-t border-[#E4E3DE]">
              <div className="flex items-baseline justify-between mb-5">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#171716]">
                    02. Standalone Feed Posts — {feedPosts.length} Editorial Directions
                  </h2>
                  <p className="text-xs text-[#6B6962] mt-1">
                    Distinct minimalist compositions ready for single-image Instagram posting
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#78756E]">
                  1080 × 1350 px each
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {feedPosts.map((post, idx) => (
                  <div
                    key={post.id}
                    className="bg-white border border-[#E4E3DE] rounded-xl overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxState({ slides: feedPosts, index: idx })}
                      className="w-full cursor-pointer text-left"
                    >
                      <PostArtboard slide={post} contact={contact} slideIndex={0} totalSlides={1} />
                    </button>
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3 border-t border-[#ECEBE6]">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#171716] truncate">
                          {post.label}
                        </div>
                        <div className="text-xs text-[#78756E] truncate">{post.title}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title="Copy image to clipboard"
                          onClick={() => handleCopySlideImage(post, 0, 1)}
                          className="w-8 h-8 rounded-lg border border-[#E4E3DE] text-[#4F4D47] hover:text-[#171716] hover:border-[#171716] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ClipboardCopy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Edit in studio"
                          onClick={() => {
                            setActiveFeedIdx(idx);
                            setView('feed');
                          }}
                          className="w-8 h-8 rounded-lg border border-[#E4E3DE] text-[#4F4D47] hover:text-[#171716] hover:border-[#171716] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Download 1080×1350 PNG"
                          onClick={() => handleExportSingle(post, 0, 1, 'feed-post')}
                          className="w-8 h-8 rounded-lg bg-[#171716] text-white hover:bg-[#32312E] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* INSTAGRAM FEED PREVIEW & CAPTIONS VIEW */}
        {view === 'preview' && (
          <InstagramMockup
            slides={carouselSlides}
            contact={contact}
            mode="carousel"
            activeFeedSlide={feedPosts[activeFeedIdx] || feedPosts[0]}
            captions={captions}
            selectedCaptionId={selectedCaptionId}
            onSelectCaption={setSelectedCaptionId}
            onUpdateCaption={handleUpdateCaption}
            onResetCaption={handleResetCaption}
            onAddCaption={handleAddCaption}
          />
        )}
      </main>

      {/* Quiet Editorial Footer with Quick Copy */}
      <footer className="border-t border-[#E4E3DE] mt-12">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B6962]">
          <div>
            Saiven Realty · Siddhraj Zoey, Randesan, Gandhinagar · 3 BHK Resale
          </div>
          <button
            type="button"
            onClick={handleCopyFooterContact}
            className="inline-flex items-center gap-2 font-mono tabular-nums text-[#595750] hover:text-[#171716] transition-colors cursor-pointer"
          >
            <span>
              📞 {contact.phone} | 🌐 {contact.website} | {contact.handle}
            </span>
            {copiedFooterContact ? (
              <Check className="w-3.5 h-3.5 text-[#171716]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </footer>

      {/* Fullscreen High-Res Inspection Modal */}
      {lightboxState && (
        <LightboxModal
          slides={lightboxState.slides}
          activeIndex={lightboxState.index}
          contact={contact}
          exporting={exporting}
          copiedImage={copiedImage}
          onClose={() => setLightboxState(null)}
          onNavigate={(nextIdx) =>
            setLightboxState((prev) => (prev ? { ...prev, index: nextIdx } : null))
          }
          onExportCurrent={() => {
            const targetSlide = lightboxState.slides[lightboxState.index];
            if (targetSlide) {
              handleExportSingle(
                targetSlide,
                lightboxState.index,
                lightboxState.slides.length > 1 ? lightboxState.slides.length : 1
              );
            }
          }}
          onCopyImageCurrent={() => {
            const targetSlide = lightboxState.slides[lightboxState.index];
            if (targetSlide) {
              handleCopySlideImage(
                targetSlide,
                lightboxState.index,
                lightboxState.slides.length > 1 ? lightboxState.slides.length : 1
              );
            }
          }}
        />
      )}
    </div>
  );
}

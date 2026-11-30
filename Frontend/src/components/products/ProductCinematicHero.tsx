'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  PlaySquare,
  ArrowDown,
  Plus,
  Minus,
  X,
  Download,
  FileText,
} from 'lucide-react';
import { ProductData } from '../../types';

interface ProductCinematicHeroProps {
  product: ProductData;
  seriesVersions?: ProductData[];
  onSelectVersion?: (version: ProductData) => void;
  onContactSalesClick?: () => void;
  onSpecsClick?: () => void;
}

export default function ProductCinematicHero({
  product,
  seriesVersions,
  onSelectVersion,
  onContactSalesClick,
  onSpecsClick,
}: ProductCinematicHeroProps) {
  const [mediaTab, setMediaTab] = useState<'image' | 'videos'>('image');
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [showBrochures, setShowBrochures] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'config' | 'support' | null>(null);

  // Build deduplicated image gallery for this product (up to 6 thumbnails)
  const galleryImages = useMemo(() => {
    const raw = [
      product.heroImg,
      ...(product.gallery || []),
      ...(product.hardwareModules?.map((m) => m.img) || []),
      product.manipulationImg,
      product.interactionImg,
      product.cinematicImg,
      product.heroBannerBg,
    ].filter((src): src is string => Boolean(src && src.trim() !== ''));

    return Array.from(new Set(raw)).slice(0, 6);
  }, [product]);

  // Build video list for Videos tab
  const videoItems = useMemo(() => {
    const items: Array<{ src: string; isDirect: boolean; title: string }> = [];

    const addVideo = (src: string | undefined, title: string) => {
      if (!src || src.trim() === '') return;
      const hv = src.trim();
      const isDirect =
        hv.endsWith('.mp4') ||
        hv.endsWith('.webm') ||
        hv.endsWith('.mov') ||
        hv.includes('/uploads/') ||
        hv.startsWith('/static/') ||
        hv.startsWith('data:video');
      items.push({ src: hv, isDirect, title });
    };

    addVideo(product.heroVideo, `${product.name} Overview`);
    addVideo(product.cinematicVideo, `${product.name} Showcase`);

    if (product.featureSlides && product.featureSlides.length > 0) {
      product.featureSlides.forEach((v, idx) => {
        if (v.video) {
          addVideo(v.video, v.title || `${product.name} Feature ${idx + 1}`);
        }
      });
    }

    if (product.youtubeVideos && product.youtubeVideos.length > 0) {
      product.youtubeVideos.forEach((yv) => {
        if (yv.id) {
          items.push({
            src: yv.id,
            isDirect: false,
            title: yv.title || product.name,
          });
        }
      });
    }

    if (items.length === 0) {
      items.push({
        src: 'M3_Jb_5zT9I',
        isDirect: false,
        title: `${product.name} Showcase`,
      });
    }

    return items;
  }, [product]);

  // Reset gallery indices when switching product versions
  useEffect(() => {
    setActiveImgIndex(0);
    setActiveVideoIndex(0);
    setMediaTab('image');
  }, [product.id]);

  // ESC closes zoom lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomOpen(false);
    };
    if (isZoomOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomOpen]);

  const versions = seriesVersions && seriesVersions.length > 0 ? seriesVersions : [product];
  const currentImage = galleryImages[activeImgIndex] || galleryImages[0] || '/images/hutark-mark.png';
  const currentVideo = videoItems[activeVideoIndex] || videoItems[0];

  const getYouTubeEmbedUrl = (videoId: string) => {
    const cleanId = videoId.includes('v=')
      ? videoId.split('v=')[1]?.split('&')[0]
      : videoId.includes('youtu.be/')
      ? videoId.split('youtu.be/')[1]?.split('?')[0]
      : videoId;
    return `https://www.youtube-nocookie.com/embed/${cleanId}?autoplay=1&rel=0`;
  };

  const handlePrev = () => {
    if (mediaTab === 'image') {
      if (galleryImages.length <= 1) return;
      setActiveImgIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    } else {
      if (videoItems.length <= 1) return;
      setActiveVideoIndex((prev) => (prev - 1 + videoItems.length) % videoItems.length);
    }
  };

  const handleNext = () => {
    if (mediaTab === 'image') {
      if (galleryImages.length <= 1) return;
      setActiveImgIndex((prev) => (prev + 1) % galleryImages.length);
    } else {
      if (videoItems.length <= 1) return;
      setActiveVideoIndex((prev) => (prev + 1) % videoItems.length);
    }
  };

  const handleDownloadBrochure = () => {
    const existingUrl = (product as ProductData & { brochureUrl?: string }).brochureUrl;
    if (existingUrl) {
      window.open(existingUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const specsRows = (product.specs || [])
      .map((s) => `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#4b5563;">${s.label}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">${s.value}</td></tr>`)
      .join('');

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${product.name} — Technical Brochure | HUTARK</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111827; max-width: 820px; margin: 40px auto; padding: 0 24px; line-height: 1.6; }
    .header { border-bottom: 2px solid #111827; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #0062c5; }
    h1 { font-size: 32px; margin: 6px 0 4px; }
    .series { color: #6b7280; font-size: 14px; }
    h2 { font-size: 18px; margin-top: 28px; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">HUTARK ROBOTICS — OFFICIAL TECHNICAL DATASHEET</div>
    <h1>${product.name}</h1>
    <div class="series">${product.series} · ${product.tagline}</div>
  </div>
  <p>${product.overview}</p>
  <h2>Key Specifications</h2>
  <table>${specsRows}</table>
  <p style="margin-top:32px;font-size:12px;color:#6b7280;">Generated from HUTARK Enterprise Portal · https://hutark-1f8a5.web.app</p>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${product.id}-Technical-Brochure.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className="relative w-full bg-white text-[#1a1a1a] pt-24 md:pt-28 pb-10 md:pb-14 border-b border-gray-100"
      aria-label={`${product.name} Hero`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* =================================================================
              LEFT COLUMN: INTERACTIVE MEDIA GALLERY + THUMBNAILS + TOGGLE + BREADCRUMB
              ================================================================= */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Main Stage */}
            <div className="relative w-full h-[340px] sm:h-[440px] lg:h-[520px] flex items-center justify-center bg-white">
              {/* Top-Right Zoom Button (Image mode) */}
              {mediaTab === 'image' && (
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-10 h-10 rounded-full border border-gray-200 bg-white hover:bg-gray-50 shadow-sm flex items-center justify-center text-gray-700 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              )}

              {/* Left Arrow */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous media"
                className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/80 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Right Arrow */}
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next media"
                className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/80 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Main Display: Image or Video */}
              {mediaTab === 'image' ? (
                <div className="relative w-[80%] h-[88%]">
                  <Image
                    src={currentImage}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 85vw, 48vw"
                    className="object-contain object-center"
                  />
                </div>
              ) : (
                <div className="relative w-[84%] max-w-[620px] aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
                  {currentVideo.isDirect ? (
                    <video
                      key={currentVideo.src}
                      src={currentVideo.src}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <iframe
                      key={currentVideo.src}
                      src={getYouTubeEmbedUrl(currentVideo.src)}
                      title={currentVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Thumbnail Strip */}
            {galleryImages.length > 0 && (
              <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
                {galleryImages.map((imgSrc, idx) => {
                  const isActive = mediaTab === 'image' && activeImgIndex === idx;
                  return (
                    <button
                      key={`${imgSrc}-${idx}`}
                      type="button"
                      onClick={() => {
                        setMediaTab('image');
                        setActiveImgIndex(idx);
                      }}
                      aria-label={`View image ${idx + 1}`}
                      className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-white p-1 transition-all cursor-pointer ${
                        isActive
                          ? 'border-2 border-gray-900 shadow-sm'
                          : 'border border-gray-200 hover:border-gray-400'
                      }`}
                    >
                      <Image
                        src={imgSrc}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Image / Videos Pill Toggle */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setMediaTab('image')}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm transition-all cursor-pointer ${
                  mediaTab === 'image'
                    ? 'border-2 border-gray-900 bg-white text-gray-900 font-medium shadow-sm'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-gray-400'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Image</span>
              </button>

              <button
                type="button"
                onClick={() => setMediaTab('videos')}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm transition-all cursor-pointer ${
                  mediaTab === 'videos'
                    ? 'border-2 border-gray-900 bg-white text-gray-900 font-medium shadow-sm'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-gray-400'
                }`}
              >
                <PlaySquare className="w-4 h-4" />
                <span>Videos</span>
              </button>
            </div>

            {/* Breadcrumb */}
            <div className="mt-7 lg:mt-10 text-xs text-gray-500 flex items-center gap-2">
              <Link href="/" className="hover:text-gray-900 transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-gray-700 font-medium">{product.name}</span>
            </div>
          </div>

          {/* =================================================================
              RIGHT COLUMN: TITLE, DESCRIPTION, VERSIONS, CONTACT SALES, BROCHURES, ACCORDIONS
              ================================================================= */}
          <div className="lg:col-span-5 flex flex-col">
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#111111] leading-[1.08]">
              {product.name}
            </h1>

            <p className="mt-4 text-sm sm:text-[15px] text-gray-600 leading-relaxed">
              {product.heroSubtitle || product.overview || product.tagline}
            </p>

            {/* Version Selector */}
            <div className="mt-7">
              <div className="text-xs font-medium text-gray-700 mb-2.5">Version</div>
              <div className="space-y-2.5">
                {versions.map((ver) => {
                  const isSelected = ver.id === product.id;
                  const priceLabel = (ver as ProductData & { price?: string }).price || 'Price on request';
                  return (
                    <button
                      key={ver.id}
                      type="button"
                      onClick={() => onSelectVersion?.(ver)}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-2 border-gray-900 bg-[#f6f7f9]'
                          : 'border border-gray-200 hover:border-gray-400 bg-white'
                      }`}
                    >
                      <div className="relative w-11 h-11 flex-shrink-0 bg-white rounded-lg border border-gray-100 overflow-hidden">
                        <Image
                          src={ver.heroImg || ver.heroBannerBg || '/images/hutark-mark.png'}
                          alt={ver.name}
                          fill
                          sizes="44px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-gray-900 leading-snug truncate">
                          {ver.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">{priceLabel}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lead Guidance & Contact Sales CTA */}
            <p className="mt-6 text-xs text-gray-500">
              Share your application, country, budget and timeline.
            </p>
            <div>
              <button
                type="button"
                onClick={onContactSalesClick}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-[#1a1a1a] hover:bg-black text-white text-sm font-medium px-7 py-3 transition-colors cursor-pointer"
              >
                Contact sales
              </button>
            </div>

            {/* Brochures & Documentation */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowBrochures((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-black transition-colors cursor-pointer"
              >
                <span>Explore brochures &amp; documentation</span>
                <ArrowDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showBrochures ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showBrochures && (
                <div className="mt-3 rounded-xl border border-gray-200 bg-[#f9fafb] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-gray-700 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">
                          {product.name} Technical Brochure
                        </p>
                        <p className="text-[11px] text-gray-500">
                          Full specifications, dimensions &amp; interface sheet
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadBrochure}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1a1a1a] hover:bg-black text-white text-[11px] font-medium flex-shrink-0 transition-colors cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download</span>
                    </button>
                  </div>

                  {onSpecsClick && (
                    <button
                      type="button"
                      onClick={onSpecsClick}
                      className="w-full text-left text-[11px] font-medium text-[#0062c5] hover:underline pt-1 border-t border-gray-200/80 cursor-pointer"
                    >
                      Jump to Full Specifications Matrix ↓
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Expandable Accordions */}
            <div className="mt-6 border-t border-gray-200 divide-y divide-gray-200">
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion((prev) => (prev === 'config' ? null : 'config'))
                  }
                  className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-gray-900 hover:text-black cursor-pointer"
                >
                  <span>Configuration &amp; delivery</span>
                  {openAccordion === 'config' ? (
                    <Minus className="w-4 h-4 text-gray-600" />
                  ) : (
                    <Plus className="w-4 h-4 text-gray-600" />
                  )}
                </button>
                {openAccordion === 'config' && (
                  <div className="pb-4 text-xs text-gray-600 leading-relaxed space-y-1.5">
                    <p>
                      {product.name} ships factory-calibrated with Link-U OS, power pack, charging dock, and standard SDK access.
                    </p>
                    <p>
                      Custom end-effectors, payload mounts, and regional enterprise dispatch schedules are configured with our solutions engineering team.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion((prev) => (prev === 'support' ? null : 'support'))
                  }
                  className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-gray-900 hover:text-black cursor-pointer"
                >
                  <span>Support &amp; returns</span>
                  {openAccordion === 'support' ? (
                    <Minus className="w-4 h-4 text-gray-600" />
                  ) : (
                    <Plus className="w-4 h-4 text-gray-600" />
                  )}
                </button>
                {openAccordion === 'support' && (
                  <div className="pb-4 text-xs text-gray-600 leading-relaxed space-y-1.5">
                    <p>
                      Includes enterprise hardware warranty, OTA firmware updates, remote diagnostics, and optional on-site commissioning.
                    </p>
                    <p>
                      Evaluation and fleet return/replacement terms follow your regional commercial deployment agreement.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Zoom Lightbox */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setIsZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="relative w-full max-w-4xl h-[80vh] bg-white rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={currentImage}
              alt={product.name}
              fill
              sizes="90vw"
              className="object-contain p-6"
            />
          </div>
        </div>
      )}
    </section>
  );
}

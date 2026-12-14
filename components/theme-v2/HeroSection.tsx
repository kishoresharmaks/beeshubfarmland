'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gift,
  Pause,
  Play,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const STATIC_HERO_IMAGE = '/images/beeshub-pure-forest-honey-spotlight.webp';
const STATIC_HERO_ALT =
  'Pure raw forest honey and natural farm produce from Bees Hub Farmland in Kanyakumari';

/**
 * Section 3: High-Impact Hero Section
 * Dynamically loads banners uploaded in Admin Banners (`banners` from StoreContext).
 * Falls back cleanly to the static editorial hero when `banners` is empty.
 * Contains the single primary H1 on the homepage.
 */
export default function HeroSection() {
  const { banners, openQuoteModal, isSingapore, localePath } = useStore();
  const hasBanners = Array.isArray(banners) && banners.length > 0;
  const hasMultipleBanners = Array.isArray(banners) && banners.length > 1;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const activeIndex = hasBanners ? currentSlide % banners.length : 0;
  const activeBanner = hasBanners ? banners[activeIndex] : null;

  useEffect(() => {
    if (!hasMultipleBanners || !isPlaying || isHovered) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [hasMultipleBanners, isPlaying, isHovered, banners.length]);

  const handleNext = () => {
    if (!hasMultipleBanners) return;
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const handlePrev = () => {
    if (!hasMultipleBanners) return;
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const renderBannerLink = (link?: string) => {
    if (!link) return null;
    const isExternal = /^https?:\/\//i.test(link);
    if (isExternal) {
      return (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F7F4EB] hover:text-white underline underline-offset-4 transition-colors"
        >
          <span>View Featured Banner</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      );
    }
    return (
      <Link
        href={link}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F7F4EB] hover:text-white underline underline-offset-4 transition-colors"
      >
        <span>View Featured Banner</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    );
  };

  return (
    <section
      className="relative w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] flex items-center bg-[#102E20] text-white overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Photography: Dynamic Admin Banners or Static Fallback */}
      <div className="absolute inset-0 z-0">
        {hasBanners ? (
          banners.map((banner, index) => (
            <div
              key={banner._id || index}
              aria-hidden={index !== activeIndex}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                index === activeIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <Image
                src={banner.image || STATIC_HERO_IMAGE}
                alt={banner.title || STATIC_HERO_ALT}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          ))
        ) : (
          <Image
            src={STATIC_HERO_IMAGE}
            alt={STATIC_HERO_ALT}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center sm:object-[68%_center]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#102E20]/95 via-[#102E20]/82 to-[#102E20]/45" />
      </div>

      {/* Editorial Hero Content */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-24">
        <div className="max-w-2xl space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#F7F4EB]/10 border border-[#F7F4EB]/25 text-[#F7F4EB] text-xs font-medium tracking-wide backdrop-blur-sm">
              {activeBanner?.title || 'Naturally Sourced. Carefully Processed. Trusted for Quality.'}
            </p>
            {activeBanner?.link && renderBannerLink(activeBanner.link)}
          </div>

          <h1 className="font-serif font-bold text-3xl sm:text-5xl lg:text-[52px] leading-[1.12] tracking-tight text-white">
            {isSingapore
              ? 'Pure Farm-Sourced Honey, Superfood Powders & Cold-Pressed Oils'
              : 'Farm-Sourced Honey, Superfood Powders & Natural Products'}
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-[#E8EFE6] leading-relaxed max-w-xl">
            {isSingapore
              ? 'Lab-tested wild forest honey, solar-dehydrated superfood powders, and traditional wood cold-pressed oils from Kanyakumari farmlands—crafted for Singapore households.'
              : 'Discover farm-sourced honey, superfood powders and cold-pressed oils from Bees Hub Farmland in Kanyakumari, Tamil Nadu. Quality-focused products for everyday customers and growing businesses.'}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <Link
              href="#featured-products"
              className="px-7 py-3.5 rounded-full bg-[#F7F4EB] hover:bg-white text-[#102E20] font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-[#173F2B]" />
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {isSingapore ? (
              <Link
                href={localePath('/gift')}
                className="px-7 py-3.5 rounded-full bg-[#A97843] hover:bg-[#936535] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Gift className="w-4 h-4" />
                <span>Explore Gift Hampers</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openQuoteModal(undefined, 'WHOLESALE')}
                className="px-7 py-3.5 rounded-full bg-[#A97843] hover:bg-[#936535] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Briefcase className="w-4 h-4" />
                <span>Wholesale Enquiry</span>
              </button>
            )}
          </div>

          <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#E8EFE6]/90 border-t border-white/15">
            {isSingapore ? (
              <>
                <span>Prices in SGD · Online Razorpay &amp; WhatsApp order support</span>
                <span className="hidden sm:inline text-white/30" aria-hidden="true">
                  •
                </span>
                <span>NMR &amp; C4 lab-tested purity with batch COA</span>
              </>
            ) : (
              <>
                <span>Direct retail packs with online &amp; COD</span>
                <span className="hidden sm:inline text-white/30" aria-hidden="true">
                  •
                </span>
                <span>Bulk drums, 25kg lots &amp; private-label bottling</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Slider Controls (only rendered when multiple Admin Banners exist) */}
      {hasMultipleBanners && (
        <div className="absolute bottom-5 left-0 right-0 z-20 pointer-events-none">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center justify-between">
            {/* Pagination Dots */}
            <div className="flex items-center gap-2 pointer-events-auto" role="tablist" aria-label="Hero banner slides">
              {banners.map((banner, idx) => (
                <button
                  key={banner._id || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show banner ${idx + 1}${banner.title ? `: ${banner.title}` : ''}`}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-7 bg-[#F7F4EB]'
                      : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            {/* Playback & Prev/Next Controls */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white border border-white/20 flex items-center justify-center transition-colors backdrop-blur-sm"
                aria-label={isPlaying ? 'Pause banner slideshow' : 'Play banner slideshow'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={handlePrev}
                className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white border border-white/20 flex items-center justify-center transition-colors backdrop-blur-sm"
                aria-label="Previous banner"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white border border-white/20 flex items-center justify-center transition-colors backdrop-blur-sm"
                aria-label="Next banner"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

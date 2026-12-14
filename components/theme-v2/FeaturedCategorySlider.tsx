'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Leaf } from 'lucide-react';
import { useStore, Product, CategoryItem } from '@/context/StoreContext';
import { formatProductDisplayName, getProductSlugUrl } from '@/lib/productFormatting';

function CategoryImageSliderRow({
  category,
  items,
}: {
  category: CategoryItem;
  items: Product[];
}) {
  const { localePath } = useStore();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, items.length]);

  useEffect(() => {
    if (isHovered || items.length <= 4) return;
    const timer = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: Math.max(240, el.clientWidth * 0.75), behavior: 'smooth' });
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [isHovered, items.length]);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <div
      className="space-y-5"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Category Header + Slider Controls */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#202820] tracking-tight">
          {category.name}
        </h2>

        <div className="flex items-center gap-2 shrink-0">
          {items.length > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollTrack('prev')}
                disabled={!canScrollPrev}
                aria-label={`Previous ${category.name} products`}
                className="w-9 h-9 rounded-full border border-[#E4E7E1] bg-white text-[#202820] hover:border-[#173F2B] hover:text-[#173F2B] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors duration-150"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('next')}
                disabled={!canScrollNext}
                aria-label={`Next ${category.name} products`}
                className="w-9 h-9 rounded-full border border-[#E4E7E1] bg-white text-[#202820] hover:border-[#173F2B] hover:text-[#173F2B] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors duration-150"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <Link
            href={localePath(`/shop?category=${encodeURIComponent(category.name)}`)}
            className="inline-flex items-center gap-1.5 pl-2 text-xs sm:text-sm font-semibold text-[#173F2B] hover:text-[#102E20] transition-colors duration-150"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Product Image Slider Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((product) => {
          const displayName = formatProductDisplayName(product.name);
          const productUrl = localePath(getProductSlugUrl(product));
          const imgSrc = product.image || '/images/beeshub-logo.png';

          return (
            <Link
              key={product._id}
              href={productUrl}
              aria-label={displayName}
              title={displayName}
              className="shrink-0 w-[46%] sm:w-[31%] lg:w-[calc(25%-15px)] snap-start relative aspect-square rounded-2xl overflow-hidden bg-[#FBF9F4] border border-[#E4E7E1] hover:border-[#173F2B]/40 transition-colors duration-150"
            >
              {imgSrc ? (
                <Image
                  src={imgSrc}
                  alt={displayName}
                  fill
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 290px"
                  className="object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Leaf className="w-10 h-10 text-[#6B756B]/40" />
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Dynamic Featured Category Product Image Slider
 * Positioned after Featured Farm Harvest & Lab COA and above Shop by Category.
 * Renders only categories marked `showOnHomepage === true` in Admin.
 */
export default function FeaturedCategorySlider() {
  const { categories, products } = useStore();

  const featuredCategories = [...categories]
    .filter((c) => Boolean(c.showOnHomepage))
    .sort((a, b) => {
      const oa = typeof a.homepageOrder === 'number' ? a.homepageOrder : 0;
      const ob = typeof b.homepageOrder === 'number' ? b.homepageOrder : 0;
      if (oa !== ob) return oa - ob;
      return a.name.localeCompare(b.name);
    });

  const sections = featuredCategories
    .map((cat) => {
      const catLower = cat.name.trim().toLowerCase();
      const childSubNames = !cat.parentId
        ? categories
            .filter((sub) => sub.parentId && String(sub.parentId) === String(cat._id))
            .map((sub) => sub.name.trim().toLowerCase())
        : [];

      const seenIds = new Set<string>();
      const matchingProducts = products.filter((p) => {
        const pCat = (p.category || '').trim().toLowerCase();
        const pSub = (p.subcategory || '').trim().toLowerCase();
        const matches =
          pCat === catLower ||
          pSub === catLower ||
          (childSubNames.length > 0 && (childSubNames.includes(pCat) || childSubNames.includes(pSub)));
        if (!matches || seenIds.has(p._id)) return false;
        seenIds.add(p._id);
        return true;
      });
      return { category: cat, items: matchingProducts };
    })
    .filter((s) => s.items.length > 0);

  if (sections.length === 0) {
    return null;
  }

  return (
    <section
      id="featured-category-slider"
      aria-label="Featured Category Products"
      className="w-full py-12 sm:py-16 bg-white border-b border-[#E4E7E1]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-12">
        {sections.map(({ category, items }) => (
          <CategoryImageSliderRow key={category._id} category={category} items={items} />
        ))}
      </div>
    </section>
  );
}

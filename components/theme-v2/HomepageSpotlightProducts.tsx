'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  FlaskConical,
  Leaf,
  Package,
  ShieldCheck,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import { useStore, Product } from '@/context/StoreContext';
import {
  formatProductDisplayName,
  getProductSlugUrl,
} from '@/lib/productFormatting';

const SUPPLY_ICON_MAP: Record<string, any> = {
  leaf: Leaf,
  flask: FlaskConical,
  lab: FlaskConical,
  package: Package,
  box: Package,
  tag: Tag,
  shield: ShieldCheck,
  truck: Truck,
  award: Award,
  check: CheckCircle2,
};

function resolveSupplyIcon(iconKey?: string) {
  if (!iconKey) return Leaf;
  const key = iconKey.toLowerCase().trim();
  return SUPPLY_ICON_MAP[key] || Leaf;
}

function renderChecklistText(text: string) {
  if (text.includes('**')) {
    const parts = text.split('**');
    return (
      <span>
        {parts.map((p, idx) =>
          idx % 2 === 1 ? (
            <strong key={idx} className="font-semibold text-[#102E20]">
              {p}
            </strong>
          ) : (
            <span key={idx}>{p}</span>
          )
        )}
      </span>
    );
  }
  return <span className="font-medium text-[#202820]">{text}</span>;
}

const BOTTOM_TRUST_ITEMS = [
  {
    icon: Users,
    title: 'Ideal for Distributors,',
    subtitle: 'Retail Chains & Food Businesses',
  },
  {
    icon: Leaf,
    title: 'Farm-to-Bulk Supply',
    subtitle: 'with Traceability',
  },
  {
    icon: Award,
    title: 'Quality & Food Safety',
    subtitle: 'Compliance',
  },
  {
    icon: Truck,
    title: 'Pan-India',
    subtitle: 'Bulk Logistics',
  },
];

const BOTTOM_TRUST_ITEMS_SG = [
  {
    icon: Users,
    title: 'Crafted for Households,',
    subtitle: 'Families & Wellness Gifting',
  },
  {
    icon: Leaf,
    title: 'Farm-to-Home Purity',
    subtitle: 'Full Origin Traceability',
  },
  {
    icon: Award,
    title: 'Lab-Tested Quality',
    subtitle: 'NMR & C4 Sugar Screen',
  },
  {
    icon: Truck,
    title: 'Singapore Delivery',
    subtitle: 'Tracked Courier Dispatch',
  },
];

/**
 * Parses real product description text into intro paragraphs, bullet highlights, and key:value specs
 * without inventing or altering any data.
 */
function parseStructuredDescription(rawDesc: string) {
  const lines = rawDesc
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const paragraphs: string[] = [];
  const bullets: string[] = [];
  const specs: Array<{ label: string; value: string }> = [];

  for (const line of lines) {
    if (/^[-•*]\s+/.test(line)) {
      bullets.push(line.replace(/^[-•*]\s+/, '').trim());
      continue;
    }
    const kvMatch = line.match(/^(Ingredients|Brand|Origin|Shelf Life|Storage|Weight|Net Weight|Packaging)\s*:\s*(.+)$/i);
    if (kvMatch) {
      specs.push({ label: kvMatch[1], value: kvMatch[2].trim() });
      continue;
    }
    if (/^Product Highlights\s*:?$/i.test(line)) {
      continue;
    }
    paragraphs.push(line);
  }

  return { paragraphs, bullets, specs };
}

function HomepageSpotlightCard({ product }: { product: Product }) {
  const { openQuoteModal, isSingapore, localePath } = useStore();
  const preferredImage =
    (product.homepageImage && product.homepageImage.trim()) ||
    product.image ||
    '/images/beeshub-logo.png';
  const [imgSrc, setImgSrc] = useState(preferredImage);
  const [descExpanded, setDescExpanded] = useState(false);

  React.useEffect(() => {
    setImgSrc(preferredImage);
  }, [preferredImage]);

  const displayName = formatProductDisplayName(product.name);
  const productUrl = localePath(getProductSlugUrl(product));
  const hasCoa = Boolean(product.coaUrl && product.coaUrl.trim());
  const coaViewUrl = product.coaUrl || '';
  const coaDownloadUrl = hasCoa
    ? `${coaViewUrl}${coaViewUrl.includes('?') ? '&' : '?'}download=1`
    : '';

  const rawDescription =
    product.description?.trim() ||
    'Farm-sourced and hygienically processed at Bees Hub Farmland, Kanyakumari for reliable commercial and bulk supply.';
  const parsedDesc = parseStructuredDescription(rawDescription);
  const customBrand = product.brand?.trim();
  const displaySpecs = customBrand
    ? parsedDesc.specs.filter((s) => s.label.toLowerCase() !== 'brand')
    : [...parsedDesc.specs];
  if (customBrand) {
    const ingIdx = displaySpecs.findIndex((s) => s.label.toLowerCase() === 'ingredients');
    displaySpecs.splice(ingIdx >= 0 ? ingIdx + 1 : 0, 0, { label: 'Brand', value: customBrand });
  }

  const leadSummary = parsedDesc.paragraphs[0] || rawDescription;
  const hasExtendedDetails =
    rawDescription.length > 210 ||
    parsedDesc.paragraphs.length > 1 ||
    parsedDesc.bullets.length > 0 ||
    displaySpecs.length > 0;

  const checklistItems: string[] =
    !isSingapore && Array.isArray(product.b2bChecklist) && product.b2bChecklist.length > 0
      ? product.b2bChecklist
      : isSingapore
      ? [
          'Single-origin harvest from **Kanyakumari farmlands**',
          'Zero added sugar, fillers, or preservatives',
          'Hygienically packed for **everyday household freshness**',
          hasCoa
            ? 'Lab-tested with **Certificate of Analysis (COA)**'
            : 'Batch **Certificate of Analysis (COA) verified**',
        ]
      : [
          'Sourced from **Kanyakumari farmlands**',
          'Consistent quality & bulk availability',
          'Hygienically processed & **packed**',
          'Custom packing & private label support',
          hasCoa
            ? 'Lab-tested with **Certificate of Analysis (COA)**'
            : 'Batch **Certificate of Analysis (COA) on request**',
        ];

  const supplyIndicators =
    !isSingapore && Array.isArray(product.b2bSupplyIndicators) && product.b2bSupplyIndicators.length > 0
      ? product.b2bSupplyIndicators.map((ind) => ({
          icon: resolveSupplyIcon(ind.icon),
          title: ind.title,
          subtitle: ind.subtitle,
        }))
      : isSingapore
      ? [
          {
            icon: Leaf,
            title: 'Farm-Sourced',
            subtitle: 'Single Origin',
          },
          {
            icon: FlaskConical,
            title: 'Lab Tested',
            subtitle: hasCoa ? '(COA Available)' : '(NMR Screened)',
          },
          {
            icon: Package,
            title: 'Sealed Packs',
            subtitle: 'Freshness Locked',
          },
          {
            icon: ShieldCheck,
            title: 'ISO & GMP',
            subtitle: 'Quality Assured',
          },
        ]
      : [
          {
            icon: Leaf,
            title: 'Farm-Sourced',
            subtitle: 'Raw Material',
          },
          {
            icon: FlaskConical,
            title: 'Lab Tested',
            subtitle: hasCoa ? '(COA Available)' : '(COA on Request)',
          },
          {
            icon: Package,
            title: 'Bulk Supply',
            subtitle: 'for B2B',
          },
          {
            icon: Tag,
            title: 'Custom Packaging',
            subtitle: '& Private Label',
          },
          {
            icon: ShieldCheck,
            title: 'Consistent',
            subtitle: 'Quality',
          },
        ];

  return (
    <article className="group rounded-3xl bg-[#FBF9F4] border border-[#E4E7E1] shadow-card hover:shadow-hover hover:border-[#173F2B]/30 transition-all duration-300 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 p-6 sm:p-8 lg:p-10 items-start">
        {/* Left Column: B2B Product Info, Checklist & Primary Actions */}
        <div className="lg:col-span-6 space-y-5 order-1">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EFE6] text-[#173F2B] text-xs font-semibold">
              <Leaf className="w-3.5 h-3.5" />
              <span>Featured Product</span>
            </span>
            {!isSingapore && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4EAD8] text-[#8F6230] text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5" />
                <span>B2B Supply</span>
              </span>
            )}
          </div>

          {/* Product Title & Structured Description */}
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-2xl sm:text-3xl lg:text-[34px] text-[#202820] leading-tight tracking-tight">
              <Link href={productUrl} className="hover:text-[#173F2B] transition-colors">
                {displayName}
              </Link>
            </h3>

            {/* Concise Lead Summary (always balanced) */}
            <p className={`text-sm sm:text-[15px] text-[#555F55] leading-relaxed ${!descExpanded ? 'line-clamp-3' : ''}`}>
              {leadSummary}
            </p>

            {/* Quick Spec Pills (Brand / Origin / Ingredients) shown cleanly even before full expand */}
            {displaySpecs.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {(descExpanded ? displaySpecs : displaySpecs.slice(0, 2)).map((sp) => (
                  <div
                    key={sp.label}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#E4E7E1] text-xs text-[#202820]"
                  >
                    <span className="font-semibold text-[#173F2B]">{sp.label}:</span>
                    <span className="text-[#555F55]">{sp.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Expanded Long Description Details */}
            {descExpanded && (
              <div className="space-y-3 pt-2 border-t border-[#E4E7E1]/80 animate-in fade-in duration-200">
                {parsedDesc.paragraphs.slice(1).map((para, idx) => (
                  <p key={idx} className="text-sm text-[#555F55] leading-relaxed">
                    {para}
                  </p>
                ))}

                {parsedDesc.bullets.length > 0 && (
                  <div className="rounded-2xl bg-white/80 border border-[#E4E7E1] p-3.5 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#173F2B]">
                      Product Highlights
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                      {parsedDesc.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#555F55]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#A97843] mt-1.5 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {hasExtendedDetails && (
              <button
                type="button"
                onClick={() => setDescExpanded((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F2B] hover:text-[#A97843] transition-colors"
              >
                <span>{descExpanded ? 'Show Less' : 'Read Full Product Details'}</span>
                {descExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          {/* Sourcing, Processing & Quality Checklist */}
          <ul className="space-y-2.5 pt-1">
            {checklistItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[#202820]">
                <CheckCircle2 className="w-4 h-4 text-[#173F2B] shrink-0 mt-0.5" />
                <span>{renderChecklistText(item)}</span>
              </li>
            ))}
          </ul>

          {/* Primary Actions */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {isSingapore ? (
              <Link
                href={productUrl}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#173F2B] hover:bg-[#102E20] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>View &amp; Buy Product</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openQuoteModal(product.name, 'WHOLESALE', product._id)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#173F2B] hover:bg-[#102E20] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
              >
                <Truck className="w-4 h-4 shrink-0" />
                <span>Request Bulk Quote</span>
              </button>
            )}

            {hasCoa && (
              <a
                href={coaDownloadUrl}
                download
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F7F4EB] text-[#173F2B] border border-[#173F2B]/30 text-xs sm:text-sm font-semibold transition-colors shadow-2xs"
              >
                <Download className="w-4 h-4 text-[#173F2B] shrink-0" />
                <span>Download COA</span>
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Large Product Image + Supporting Quality & Supply Indicators */}
        <div className="lg:col-span-6 order-2 lg:sticky lg:top-24">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            {/* Large Product Visual */}
            <Link
              href={productUrl}
              className="sm:col-span-7 relative min-h-[300px] sm:min-h-[380px] lg:min-h-[420px] rounded-2xl bg-[#F3EFE4]/50 border border-[#E4E7E1] flex items-center justify-center overflow-hidden shadow-sm"
            >
              {imgSrc ? (
                <Image
                  src={imgSrc}
                  alt={displayName}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 50vw, 420px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={() => setImgSrc('/images/beeshub-logo.png')}
                />
              ) : (
                <Leaf className="w-16 h-16 text-[#6B756B]/40" />
              )}
            </Link>

            {/* Supporting Quality & Supply Indicators */}
            <div className="sm:col-span-5 grid grid-cols-1 gap-2.5">
              {supplyIndicators.map((ind) => {
                const Icon = ind.icon;
                return (
                  <div
                    key={ind.title}
                    className="rounded-xl bg-[#F3EFE4]/85 border border-[#E6E0D0] px-3.5 py-2.5 flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/80 border border-[#E4E7E1] flex items-center justify-center shrink-0 text-[#173F2B]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="text-xs font-bold text-[#202820]">
                        {ind.title}
                      </div>
                      <div className="text-[11px] font-medium text-[#555F55]">
                        {ind.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Dynamic Homepage B2B Harvest & Lab COA Showcase (Immediately Below Hero)
 * Renders only real products with `showOnHomepage === true` toggled in Admin.
 */
export default function HomepageSpotlightProducts() {
  const { products, isSingapore } = useStore();
  const trustItems = isSingapore ? BOTTOM_TRUST_ITEMS_SG : BOTTOM_TRUST_ITEMS;
  const homepageProducts = products
    .filter((p) => Boolean(p.showOnHomepage))
    .sort((a, b) => {
      const orderDiff = (a.homepageOrder ?? 999) - (b.homepageOrder ?? 999);
      if (orderDiff !== 0) return orderDiff;
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

  if (homepageProducts.length === 0) {
    return null;
  }

  return (
    <section
      id="homepage-spotlight-products"
      aria-label="Featured Farm Harvest and Lab COA"
      className="w-full py-12 sm:py-16 bg-gradient-to-b from-[#F7F4EB]/70 via-[#FBF9F4] to-white border-b border-[#E4E7E1]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
        {/* Section Header */}
        <div className="space-y-3 max-w-3xl">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#E8EFE6] border border-[#173F2B]/15 text-[11px] font-bold uppercase tracking-wider text-[#173F2B]">
            {isSingapore ? 'Farm-Direct • Lab Tested' : 'B2B Supply • Quality Assured'}
          </span>
          <h2 className="font-serif font-bold text-2xl sm:text-3xl lg:text-4xl text-[#202820] tracking-tight leading-tight">
            Featured Farm Harvest &amp; Lab COA
          </h2>
          <p className="text-sm sm:text-[15px] text-[#555F55] leading-relaxed">
            {isSingapore
              ? 'Certified, traceable farm produce from our Kanyakumari farmlands, packed fresh and backed by a verifiable Certificate of Analysis (COA) for Singapore homes.'
              : 'A certified, traceable farm product sourced from our Kanyakumari farms, processed with care and backed by a Certificate of Analysis (COA) for business buyers.'}
          </p>
        </div>

        {/* Featured Product Cards */}
        <div className="space-y-6">
          {homepageProducts.map((product) => (
            <HomepageSpotlightCard key={product._id} product={product} />
          ))}
        </div>

        {/* Bottom Trust Strip */}
        <div className="rounded-2xl bg-[#FBF9F4] border border-[#E4E7E1] px-5 py-4 sm:px-7 sm:py-5 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 lg:divide-x lg:divide-[#E4E7E1]">
            {trustItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`flex items-center gap-3 ${idx > 0 ? 'lg:pl-6' : ''}`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E8EFE6] text-[#173F2B] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="leading-snug">
                    <div className="text-xs font-bold text-[#202820]">{item.title}</div>
                    <div className="text-[11px] font-medium text-[#555F55]">{item.subtitle}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

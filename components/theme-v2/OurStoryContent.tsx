'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowDown, ChevronRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

interface CareerMilestone {
  period: string;
  roleTitle: string;
  location: string;
  summary: string;
  highlight?: boolean;
}

const EDUCATION_CREDENTIALS = [
  { code: 'DME', label: 'Diploma in Mechanical Engineering' },
  { code: 'BE', label: 'Bachelor of Engineering' },
  { code: 'BBM', label: 'Bachelor of Business Management (2014–2017)' },
  { code: 'ME', label: 'Master of Engineering' },
] as const;

const CAREER_TIMELINE: readonly CareerMilestone[] = [
  {
    period: '2010–2016',
    roleTitle: 'Aqua Sub Engineering',
    location: 'Coimbatore, Tamil Nadu',
    summary:
      'First industrial role. Spent six foundational years building hands-on engineering discipline and deep experience in quality practices, while beginning his BBM degree in 2014 to prepare for business ownership.',
  },
  {
    period: '2016',
    roleTitle: 'Sterna Security Service',
    location: 'Coimbatore, Tamil Nadu',
    summary:
      'Second career chapter, broadening operational perspective and daily accountability across team and service environments.',
  },
  {
    period: '2017',
    roleTitle: 'Ketch Engineering',
    location: 'Coimbatore, Tamil Nadu',
    summary:
      'Third role, strengthening precision manufacturing knowledge and quality-first execution before taking an international opportunity.',
  },
  {
    period: '2017–2019',
    roleTitle: 'UIS Technolodge',
    location: 'Malaysia',
    summary:
      'Fourth role and first chapter working abroad. Gained international exposure and broader production experience before deciding to step away and test his own business idea back home.',
  },
  {
    period: 'Present',
    roleTitle: 'Working in Singapore',
    location: 'Singapore',
    summary:
      'Fifth career chapter after VS Enterprise. Continuing to contribute steadily in a full-time role while investing personal hours, discipline, and independent ideas into building Bees Hub Farmland.',
  },
  {
    period: '10 Oct 2025',
    roleTitle: 'Bees Hub Farmland Pvt. Ltd.',
    location: 'Nagercoil & Singapore',
    summary:
      'Founded on Vignesh’s 36th birthday as a food manufacturing company, now expanding into health food products shaped by more than 16 years of quality experience.',
    highlight: true,
  },
];

const FIRST_VENTURE_FACTS = [
  { label: 'Venture', value: 'VS Enterprise' },
  { label: 'Focus', value: 'LED Bulb Manufacturing' },
  { label: 'When', value: '6 months after marriage' },
  { label: 'Step Taken', value: 'Left Malaysia role to return home' },
  { label: 'Outcome', value: '₹70,000 loss after supplier betrayal' },
  { label: 'What Remains', value: 'Original stock & lasting resilience' },
] as const;

const STORY_STATS = [
  { value: '1989', label: 'Born 10 Oct, Nagercoil' },
  { value: 'Since 2010', label: 'Continuous quality career' },
  { value: '3 Countries', label: 'India, Malaysia & Singapore' },
  { value: '10 Oct 2025', label: 'Bees Hub Farmland founded' },
] as const;

const TODAY_PILLARS = [
  {
    title: 'Quality Discipline',
    body: 'Every product process reflects habits shaped in engineering quality roles since 2010.',
  },
  {
    title: 'Health Food Focus',
    body: 'Expanding Bees Hub Farmland into honest, health-focused foods built from regional harvests.',
  },
  {
    title: 'Personal Ownership',
    body: 'Every decision is weighed and carried independently, with genuine care for the company.',
  },
] as const;

export default function OurStoryContent() {
  const { isSingapore, localePath } = useStore();
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      bar.style.display = 'none';
      return;
    }

    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const homeHref = isSingapore ? '/sg' : '/';
  const homeLabel = isSingapore ? 'Shop' : 'Home';

  return (
    <>
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="story-progress-bar fixed top-0 left-0 right-0 h-[3px] bg-[#A97843] z-50 pointer-events-none"
      />

      {/* Hero Section */}
      <section className="w-full bg-white border-b border-[#E4E7E1]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#6B756B] mb-8"
          >
            <Link
              href={homeHref}
              className="hover:text-[#173F2B] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#173F2B] rounded"
            >
              {homeLabel}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="text-[#202820] font-semibold">Our Story</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Headline & Summary */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6032]">
                  Founder Story
                </p>
                <h1
                  className="font-heading font-bold text-[#173F2B] tracking-[-0.025em] leading-[1.08] text-balance"
                  style={{ fontSize: 'clamp(2.125rem, 1.4rem + 2.2vw, 3.375rem)' }}
                >
                  From quality engineering to Bees Hub Farmland.
                </h1>
                <p className="text-base sm:text-[1.0625rem] text-[#4A554A] leading-[1.68] max-w-[54ch] text-pretty">
                  Born in Nagercoil on 10 October 1989, founder Vignesh spent more than 16 years building a career in quality across India, Malaysia, and Singapore. After learning hard lessons from his first venture, he launched Bees Hub Farmland on his birthday to craft honest health foods.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#timeline"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#173F2B] hover:bg-[#102E20] text-white font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A97843] focus-visible:ring-offset-2"
                >
                  <span>Read the Journey</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link
                  href={localePath('/shop')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#173F2B]/30 hover:border-[#173F2B] bg-white hover:bg-[#F7F4EB] text-[#173F2B] font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#173F2B] focus-visible:ring-offset-2"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 pt-6 border-t border-[#E4E7E1]">
                {STORY_STATS.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <dt className="text-xs text-[#6B756B]">{item.label}</dt>
                    <dd className="font-heading font-semibold text-lg sm:text-xl text-[#173F2B] tabular-nums tracking-tight">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Founder Portrait */}
            <figure className="lg:col-span-6 space-y-3">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#E4E7E1] bg-[#F7F4EB] shadow-card">
                <Image
                  src="/images/founder-vignesh.jpg"
                  alt="Vignesh, Founder of Bees Hub Farmland, seated at his desk beneath the BeesHub Farmland wall emblem"
                  width={1152}
                  height={864}
                  priority
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-xs text-[#6B756B]">
                <span className="font-semibold text-[#202820]">
                  Vignesh, Founder
                </span>
                <span>Bees Hub Farmland Private Limited</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Mindset & Education Section */}
      <section className="w-full bg-[#F7F4EB] border-b border-[#E4E7E1] py-14 sm:py-20 lg:py-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <h2
              className="font-heading font-bold text-[#202820] tracking-[-0.02em] leading-[1.15] text-balance"
              style={{ fontSize: 'clamp(1.75rem, 1.35rem + 1.2vw, 2.5rem)' }}
            >
              A mind built for independent ownership
            </h2>
            <blockquote className="border-l-2 border-[#8B6032] pl-5 space-y-3">
              <p className="font-heading text-lg sm:text-xl text-[#173F2B] leading-[1.45] font-medium text-pretty">
                “My mind has always turned toward building a business of my own. I have my own style of thinking and working, and I stand behind every decision I make.”
              </p>
              <footer className="text-xs font-semibold text-[#6B756B]">
                Vignesh, born 10 October 1989 in Nagercoil
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5 text-[1.0625rem] text-[#333D33] leading-[1.78] max-w-[62ch] text-pretty">
              <p>
                Since stepping into his first engineering role in 2010, Vignesh has built his reputation around one steady pillar: quality. Across manufacturing floors and international workplaces, he learned to inspect closely, question shortcuts, and take quiet responsibility for the details others overlook.
              </p>
              <p>
                Even while employed full-time, his focus stayed fixed on creating something original with his own ideas. Between 2014 and 2017, he completed a Bachelor of Business Management alongside his engineering education so that his entrepreneurial ambitions would rest on practical business fundamentals, not guesswork.
              </p>
              <p>
                That blend of technical rigor and independent resolve defines how Bees Hub Farmland operates today. Every product decision, every supplier relationship, and every long-term step is guided personally by its founder.
              </p>
            </div>

            <div className="pt-6 border-t border-[#D9D4C5] space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8B6032]">
                Academic Foundation
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                {EDUCATION_CREDENTIALS.map((cred) => (
                  <div
                    key={cred.code}
                    className="pb-4 border-b border-[#D9D4C5]/80 flex items-baseline gap-4"
                  >
                    <dt className="font-heading font-bold text-lg text-[#173F2B] min-w-[3.5rem] shrink-0">
                      {cred.code}
                    </dt>
                    <dd className="text-sm text-[#4A554A] leading-snug">
                      {cred.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Chronological Career Timeline */}
      <section
        id="timeline"
        className="w-full bg-white border-b border-[#E4E7E1] py-14 sm:py-20 lg:py-24 scroll-mt-20"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
            <h2
              className="font-heading font-bold text-[#202820] tracking-[-0.02em] leading-[1.15] text-balance"
              style={{ fontSize: 'clamp(1.75rem, 1.35rem + 1.2vw, 2.5rem)' }}
            >
              Experience since 2010
            </h2>
            <p className="text-sm sm:text-[0.9375rem] text-[#556055] leading-[1.7] max-w-[34ch] text-pretty">
              Five consecutive career chapters across Coimbatore, Malaysia, and Singapore leading up to the founding of Bees Hub Farmland.
            </p>
          </div>

          <ol className="lg:col-span-8 relative border-l border-[#D9E2D7] ml-2 sm:ml-0 space-y-0">
            {CAREER_TIMELINE.map((item) => (
              <li
                key={item.roleTitle}
                className={`relative pl-7 sm:pl-10 py-6 sm:py-7 border-b border-[#E4E7E1] last:border-b-0 ${
                  item.highlight ? 'bg-[#E8EFE6]/55 pr-5 sm:pr-7 rounded-r-2xl my-2 border-b-0' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[5.5px] top-8 w-[10px] h-[10px] rounded-full border-2 border-white ${
                    item.highlight ? 'bg-[#8B6032] ring-2 ring-[#8B6032]/25' : 'bg-[#173F2B]'
                  }`}
                />
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline">
                  <div className="sm:col-span-3">
                    <span
                      className={`font-heading font-semibold text-sm tabular-nums ${
                        item.highlight ? 'text-[#8B6032]' : 'text-[#173F2B]'
                      }`}
                    >
                      {item.period}
                    </span>
                  </div>
                  <div className="sm:col-span-9 space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <h3 className="font-heading font-semibold text-lg sm:text-xl text-[#202820] tracking-tight">
                        {item.roleTitle}
                      </h3>
                      <span className="text-xs font-medium text-[#6B756B]">
                        {item.location}
                      </span>
                    </div>
                    <p className="text-sm sm:text-[0.9375rem] text-[#4A554A] leading-[1.68] max-w-[58ch] text-pretty">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* First Business: VS Enterprise */}
      <section className="w-full bg-[#173F2B] text-[#F7F4EB] py-16 sm:py-20 lg:py-28">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E3C08D]">
                First Business Chapter
              </p>
              <h2
                className="font-heading font-bold text-white tracking-[-0.02em] leading-[1.12] text-balance"
                style={{ fontSize: 'clamp(1.75rem, 1.3rem + 1.5vw, 2.75rem)' }}
              >
                VS Enterprise: a difficult beginning that never broke the vision
              </h2>
            </div>

            <div className="space-y-4 text-[1.03125rem] text-[#E8EFE6]/92 leading-[1.78] max-w-[58ch] text-pretty">
              <p>
                Just six months after his marriage, Vignesh made one of the hardest decisions of his life. He left his job in Malaysia and returned home to build his first company, VS Enterprise, focused on LED bulb manufacturing.
              </p>
              <p>
                The venture demanded enormous personal effort and sacrifice, yet a severe setback arrived from outside: the spare-parts supplier he relied on betrayed his trust completely. Facing a ₹70,000 loss, he made the disciplined choice to halt operations rather than compromise on what he delivered.
              </p>
              <p>
                He still managed to sell a portion of the inventory, and even today some of those LED bulbs remain in his possession. They are not kept as regret, but as honest proof that stepping back to rebuild is part of earning a stronger foundation.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#102E20] border border-white/15 p-6 sm:p-8">
              <h3 className="font-heading font-semibold text-base text-white pb-4 border-b border-white/15">
                Record of the First Venture
              </h3>
              <dl className="divide-y divide-white/10">
                {FIRST_VENTURE_FACTS.map((row) => (
                  <div
                    key={row.label}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
                  >
                    <dt className="text-xs text-[#E8EFE6]/75 shrink-0">{row.label}</dt>
                    <dd className="text-sm font-medium text-white sm:text-right">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Bees Hub Farmland Chapter */}
      <section className="w-full bg-[#F7F4EB] border-b border-[#E4E7E1] py-16 sm:py-20 lg:py-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 grid grid-cols-12 gap-4 items-end">
            <div className="col-span-7 relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#E4E7E1] bg-white shadow-card">
              <Image
                src="/images/spotlight-honey-composition.webp"
                alt="Pure forest honey and farm produce crafted by Bees Hub Farmland"
                fill
                sizes="(max-width: 1024px) 58vw, 320px"
                className="object-cover"
              />
            </div>
            <div className="col-span-5 relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#E4E7E1] bg-white shadow-card">
              <Image
                src="/images/products/moringa-powder.jpg"
                alt="Health-focused natural moringa leaf powder from Bees Hub Farmland"
                fill
                sizes="(max-width: 1024px) 38vw, 210px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6032]">
                Founded 10 October 2025
              </p>
              <h2
                className="font-heading font-bold text-[#202820] tracking-[-0.02em] leading-[1.15] text-balance"
                style={{ fontSize: 'clamp(1.75rem, 1.35rem + 1.2vw, 2.5rem)' }}
              >
                Launched on a birthday. Built for health food.
              </h2>
            </div>

            <div className="space-y-4 text-[1.03125rem] text-[#333D33] leading-[1.78] max-w-[60ch] text-pretty">
              <p>
                After VS Enterprise, Vignesh rebuilt steadily through his work in Singapore, where he continues to perform well today. In his hours outside work, he poured his savings, engineering quality mindset, and hard-won lessons into a brand he truly believes in.
              </p>
              <p>
                On 10 October 2025, his birthday, he officially started Bees Hub Farmland Private Limited as a food manufacturing company. Now he is taking the next step forward by expanding into health food based products rooted in honesty, traceability, and everyday nutrition.
              </p>
              <p>
                Every milestone inside Bees Hub Farmland carries his personal hard work. Every decision is his own, made with patience, accountability, and deep love for the company he is building.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-[#D9D4C5]">
              {TODAY_PILLARS.map((pillar) => (
                <div key={pillar.title} className="space-y-1.5">
                  <h3 className="font-heading font-semibold text-base text-[#173F2B]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A554A] leading-relaxed text-pretty">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="w-full bg-white py-14 sm:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center space-y-5">
            <h2
              className="font-heading font-bold text-[#202820] tracking-[-0.02em] leading-[1.15] text-balance"
              style={{ fontSize: 'clamp(1.625rem, 1.3rem + 1vw, 2.25rem)' }}
            >
              Experience what we build
            </h2>
            <p className="text-sm sm:text-base text-[#556055] leading-relaxed max-w-[52ch] mx-auto text-pretty">
              Explore our farm-sourced honey, superfood powders, and wood cold-pressed oils, or read more about our facility and certifications in Kanyakumari.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={localePath('/shop')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#173F2B] hover:bg-[#102E20] text-white font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A97843] focus-visible:ring-offset-2"
              >
                <span>Shop Products</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href={localePath('/about')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#173F2B]/30 hover:border-[#173F2B] bg-white hover:bg-[#F7F4EB] text-[#173F2B] font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#173F2B] focus-visible:ring-offset-2"
              >
                <span>About Our Farm</span>
              </Link>
              <Link
                href={localePath('/contact')}
                className="inline-flex items-center gap-1 px-4 py-3 text-sm font-semibold text-[#173F2B] hover:text-[#8B6032] underline underline-offset-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#173F2B] rounded"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

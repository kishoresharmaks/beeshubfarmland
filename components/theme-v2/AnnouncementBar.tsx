'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, Globe } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

/**
 * Section 1: Announcement Bar
 * Compact single static announcement above main navigation with region switcher.
 */
export default function AnnouncementBar() {
  const { isSingapore, regionContact } = useStore();

  return (
    <div className="w-full bg-[#102E20] text-[#F7F4EB] text-[11px] sm:text-xs py-2 px-4 sm:px-6 border-b border-white/10">
      <div className="max-w-[1240px] mx-auto flex items-center justify-between gap-4">
        <p className="font-medium tracking-wide truncate">
          {isSingapore
            ? 'Farm-sourced wild forest honey, superfoods & cold-pressed oils · Singapore Storefront (SGD)'
            : 'Farm-sourced products from Tamil Nadu · Wholesale & private-label enquiries welcome · Free shipping on retail orders'}
        </p>

        <div className="flex items-center gap-3 md:gap-4 text-[#E8EFE6] font-medium shrink-0 whitespace-nowrap">
          <div className="hidden md:flex items-center gap-4">
            <a
              href={`mailto:${regionContact.email}`}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#A97843]" />
              <span>{regionContact.email}</span>
            </a>
            <span className="text-white/25" aria-hidden="true">|</span>
            <a
              href={regionContact.telHref}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#A97843]" />
              <span>{regionContact.phoneDisplay}</span>
            </a>
            <span className="text-white/25" aria-hidden="true">|</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px]" aria-label="Region Selector">
            <Globe className="w-3 h-3 text-[#A97843]" />
            <Link
              href="/"
              className={!isSingapore ? 'text-white font-semibold underline underline-offset-2' : 'text-[#E8EFE6]/75 hover:text-white'}
            >
              India
            </Link>
            <span className="text-white/30">/</span>
            <Link
              href="/sg"
              className={isSingapore ? 'text-white font-semibold underline underline-offset-2' : 'text-[#E8EFE6]/75 hover:text-white'}
            >
              Singapore
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

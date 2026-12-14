/**
 * Regional Storefront Configuration (India vs Singapore B2C)
 * Controls subfolder path resolution, SGD currency conversion, and B2C/B2B visibility.
 */

export type StoreRegion = 'IN' | 'SG';

export const SITE_BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://beeshubfarmland.com'
).replace(/\/+$/, '');

const parsedRate = Number(process.env.NEXT_PUBLIC_INR_TO_SGD_RATE);
export const INR_TO_SGD_RATE =
  Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : 0.016;

export function resolveRegionFromPath(pathname?: string | null): StoreRegion {
  if (!pathname) return 'IN';
  return pathname === '/sg' || pathname.startsWith('/sg/') ? 'SG' : 'IN';
}

export function getRegionBasePath(region: StoreRegion): string {
  return region === 'SG' ? '/sg' : '';
}

/**
 * Prefixes an internal path with `/sg` when running in Singapore mode.
 * Preserves anchors (`/#our-farm` -> `/sg#our-farm`) and query strings (`/shop?x=1` -> `/sg/shop?x=1`).
 */
export function buildRegionPath(path: string, region: StoreRegion): string {
  if (!path) return region === 'SG' ? '/sg' : '/';
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('tel:')) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (region === 'IN') {
    if (normalized === '/sg') return '/';
    if (normalized.startsWith('/sg/')) return normalized.slice(3) || '/';
    return normalized;
  }

  // SG mode
  if (normalized === '/sg' || normalized.startsWith('/sg/') || normalized.startsWith('/sg?') || normalized.startsWith('/sg#')) {
    return normalized;
  }
  if (normalized === '/') return '/sg';
  if (normalized.startsWith('/#')) return `/sg${normalized.slice(1)}`;
  if (normalized.startsWith('/?')) return `/sg${normalized.slice(1)}`;
  return `/sg${normalized}`;
}

/**
 * Converts an INR amount to SGD using an optional explicit SGD override or configured rate.
 */
export function convertInrToSgd(inrAmount: number, explicitSgd?: number | null): number {
  if (typeof explicitSgd === 'number' && Number.isFinite(explicitSgd) && explicitSgd > 0) {
    return Math.round(explicitSgd * 100) / 100;
  }
  const num = Number(inrAmount);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num * INR_TO_SGD_RATE * 100) / 100;
}

/**
 * Formats a monetary value (stored in INR in MongoDB) for the active storefront region.
 */
export function formatRegionPrice(
  inrAmount: number,
  region: StoreRegion,
  explicitSgd?: number | null
): string {
  if (region === 'SG') {
    const sgd = convertInrToSgd(inrAmount, explicitSgd);
    return `S$${sgd.toLocaleString('en-SG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  const num = Number(inrAmount) || 0;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

/**
 * Formats an already-converted amount in the given currency code.
 */
export function formatDirectCurrency(amount: number, currency: 'INR' | 'SGD' = 'INR'): string {
  const num = Number(amount) || 0;
  if (currency === 'SGD') {
    return `S$${num.toLocaleString('en-SG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function getRegionContact(region: StoreRegion) {
  if (region === 'SG') {
    const sgPhone = process.env.NEXT_PUBLIC_SG_PHONE || '9578784431';
    const sgDial = process.env.NEXT_PUBLIC_SG_WHATSAPP_COUNTRY_CODE || '91';
    const sgEmail = process.env.NEXT_PUBLIC_SG_EMAIL || 'admin@beeshubfarmland.com';
    const cleanDigits = sgPhone.replace(/\D/g, '') || '9578784431';
    return {
      phoneDisplay: sgDial === '65' ? `+65 ${sgPhone}` : `+${sgDial} ${sgPhone}`,
      telHref: `tel:+${sgDial}${cleanDigits}`,
      whatsappBase: `https://wa.me/${sgDial}${cleanDigits}`,
      email: sgEmail,
    };
  }

  const inPhone = process.env.NEXT_PUBLIC_COMPANY_PHONE || '9578784431';
  const cleanDigits = inPhone.replace(/\D/g, '') || '9578784431';
  const inEmail = process.env.NEXT_PUBLIC_COMPANY_EMAIL || 'admin@beeshubfarmland.com';
  return {
    phoneDisplay: `+91 ${inPhone}`,
    telHref: `tel:+91${cleanDigits}`,
    whatsappBase: `https://wa.me/91${cleanDigits}`,
    email: inEmail,
  };
}

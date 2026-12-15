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
  if (normalized === '/sg/shop') return '/sg';
  if (normalized.startsWith('/sg/shop?') || normalized.startsWith('/sg/shop#')) {
    return `/sg${normalized.slice('/sg/shop'.length)}`;
  }
  if (normalized === '/sg' || normalized.startsWith('/sg/') || normalized.startsWith('/sg?') || normalized.startsWith('/sg#')) {
    return normalized;
  }
  if (normalized === '/' || normalized === '/shop') return '/sg';
  if (normalized.startsWith('/shop?') || normalized.startsWith('/shop#')) {
    return `/sg${normalized.slice('/shop'.length)}`;
  }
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

export const SINGAPORE_OFFICE_ADDRESS = {
  lines: [
    'BLOCK 430C FERNVALE LINK #03-229',
    'FERNVALE RIDGE',
    'SINGAPORE 793430',
  ],
  streetAddress: 'BLOCK 430C FERNVALE LINK #03-229, FERNVALE RIDGE',
  postalCode: '793430',
  singleLine: 'BLOCK 430C FERNVALE LINK #03-229, FERNVALE RIDGE, SINGAPORE 793430',
} as const;

export function getRegionContact(region: StoreRegion) {
  if (region === 'SG') {
    const sgPhone = process.env.NEXT_PUBLIC_SG_PHONE || '88028367';
    const sgDial = process.env.NEXT_PUBLIC_SG_WHATSAPP_COUNTRY_CODE || '65';
    const sgEmail = process.env.NEXT_PUBLIC_SG_EMAIL || 'admin@beeshubfarmland.com';
    const cleanDigits = sgPhone.replace(/\D/g, '') || '88028367';
    const formattedSg =
      sgDial === '65' && cleanDigits.length === 8
        ? `+65 ${cleanDigits.slice(0, 4)} ${cleanDigits.slice(4)}`
        : sgDial === '65'
          ? `+65 ${sgPhone}`
          : `+${sgDial} ${sgPhone}`;
    return {
      phoneDisplay: formattedSg,
      telHref: `tel:+${sgDial}${cleanDigits}`,
      whatsappBase: `https://wa.me/${sgDial}${cleanDigits}`,
      email: sgEmail,
      addressLines: SINGAPORE_OFFICE_ADDRESS.lines,
      addressSingleLine: SINGAPORE_OFFICE_ADDRESS.singleLine,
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
    addressLines: [
      'Door No :2/26-1,',
      'MUHILANVILAI, Monikettipottal-Post,',
      'Nagercoil, Kanayakumari-District, Pin - 629501.',
    ] as readonly string[],
    addressSingleLine:
      'Door No :2/26-1, MUHILANVILAI, Monikettipottal-Post, Nagercoil, Kanayakumari-District, Pin - 629501.',
  };
}

/**
 * Parses an optional positive price field (e.g., manual SGD override).
 * Returns undefined for empty, zero, or non-numeric inputs so overrides can be cleared.
 */
export function parseOptionalPositivePrice(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return Math.round(num * 100) / 100;
}

/**
 * Sanitizes product variant payloads consistently across create and update endpoints,
 * preserving optional manual SGD MRP/price fields when present.
 */
export function normalizeProductVariants(variants: unknown): Array<Record<string, any>> {
  if (!Array.isArray(variants)) return [];
  return variants
    .filter((v: any) => v && String(v.name || '').trim())
    .map((v: any) => {
      const mrp = Number(v.mrp);
      const price = Number(v.price);
      const quantity = v.quantity !== undefined && v.quantity !== '' ? Number(v.quantity) : 10;
      const mrpSgd = parseOptionalPositivePrice(v.mrpSgd);
      const priceSgd = parseOptionalPositivePrice(v.priceSgd);

      const entry: Record<string, any> = {
        name: String(v.name).trim(),
        mrp: Number.isFinite(mrp) && mrp >= 0 ? mrp : 0,
        price: Number.isFinite(price) && price >= 0 ? price : 0,
        quantity: Number.isFinite(quantity) && quantity >= 0 ? quantity : 10,
        discount:
          Number.isFinite(mrp) && Number.isFinite(price) && mrp > price && price > 0
            ? Math.round(((mrp - price) / mrp) * 100)
            : 0,
      };
      if (v._id) entry._id = v._id;
      if (mrpSgd !== undefined) entry.mrpSgd = mrpSgd;
      if (priceSgd !== undefined) entry.priceSgd = priceSgd;
      return entry;
    });
}

/**
 * Identifies B2B / White-Label catalog items that are excluded from Singapore B2C views.
 */
export function isB2BOnlyCatalogItem(item: {
  name?: string;
  category?: string;
  subcategory?: string;
}): boolean {
  const combined = `${item.name || ''} ${item.category || ''} ${item.subcategory || ''}`.toLowerCase();
  return (
    combined.includes('white label') ||
    combined.includes('private label') ||
    combined.includes('oem') ||
    combined.includes('contract manufacturing')
  );
}

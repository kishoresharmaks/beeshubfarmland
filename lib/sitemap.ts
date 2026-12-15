import { slugifyProduct } from './productFormatting';
import { SITE_BASE_URL } from './regionConfig';

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
}

export interface SitemapSourceData {
  products: Array<{ _id?: unknown; name?: string | null; updatedAt?: unknown }>;
  blogPosts: Array<{ slug?: string | null; updatedAt?: unknown }>;
  categories: Array<{ name?: string | null; updatedAt?: unknown }>;
}

const CANONICAL_DEFAULT_BASE_URL = 'https://beeshubfarmland.com';

const SHARED_STATIC_PATHS: ReadonlyArray<{
  path: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
  lastModified?: string;
}> = [
  { path: '/', changeFrequency: 'daily', priority: 1.0 },
  { path: '/shop', changeFrequency: 'daily', priority: 0.95 },
  { path: '/gift', changeFrequency: 'weekly', priority: 0.95 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/blog', changeFrequency: 'daily', priority: 0.9 },
  { path: '/shipping-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/return-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.5 },
];

// India-only B2B & manufacturing routes (never exposed under /sg)
const INDIA_ONLY_STATIC_PATHS: ReadonlyArray<{
  path: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
  lastModified?: string;
}> = [
  { path: '/private-label', changeFrequency: 'weekly', priority: 0.95 },
  { path: '/services', changeFrequency: 'weekly', priority: 0.9 },
];

/**
 * Escapes special XML characters in URL strings before embedding in <loc>.
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Parses an unknown timestamp into a valid Date, or returns undefined if missing/invalid.
 * Never falls back to the current time.
 */
export function parseValidDate(value: unknown): Date | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'boolean') return undefined;

  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? new Date(ms) : undefined;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return undefined;
    const d = new Date(value);
    return Number.isFinite(d.getTime()) ? d : undefined;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const d = new Date(trimmed);
    return Number.isFinite(d.getTime()) ? d : undefined;
  }

  return undefined;
}

/**
 * Normalizes the sitemap base URL, removing trailing slashes and canonicalizing `www.beeshubfarmland.com`.
 */
export function normalizeSitemapBaseUrl(rawBaseUrl?: string): string {
  const candidate = (rawBaseUrl || SITE_BASE_URL || CANONICAL_DEFAULT_BASE_URL).trim();
  try {
    const parsed = new URL(candidate);
    if (parsed.hostname.toLowerCase() === 'www.beeshubfarmland.com') {
      parsed.hostname = 'beeshubfarmland.com';
    }
    parsed.protocol = 'https:';
    parsed.pathname = '';
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return CANONICAL_DEFAULT_BASE_URL;
  }
}

function isValidCanonicalSitemapUrl(rawUrl: string, canonicalOrigin: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.origin !== canonicalOrigin) return false;
    if (parsed.hostname.toLowerCase().startsWith('www.')) return false;
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.some((seg) => seg === 'undefined' || seg === 'null')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Builds the deduplicated static route entries without inventing `lastmod` timestamps.
 */
export function buildStaticSitemapEntries(rawBaseUrl?: string): SitemapEntry[] {
  const baseUrl = normalizeSitemapBaseUrl(rawBaseUrl);

  const sharedEntries: SitemapEntry[] = SHARED_STATIC_PATHS.flatMap((r) => {
    const lastModified = parseValidDate(r.lastModified);
    const inUrl = r.path === '/' ? baseUrl : `${baseUrl}${r.path}`;
    const sgUrl = r.path === '/' ? `${baseUrl}/sg` : `${baseUrl}/sg${r.path}`;
    return [
      { url: inUrl, ...(lastModified ? { lastModified } : {}), changeFrequency: r.changeFrequency, priority: r.priority },
      { url: sgUrl, ...(lastModified ? { lastModified } : {}), changeFrequency: r.changeFrequency, priority: r.priority },
    ];
  });

  const indiaEntries: SitemapEntry[] = INDIA_ONLY_STATIC_PATHS.map((r) => {
    const lastModified = parseValidDate(r.lastModified);
    return {
      url: `${baseUrl}${r.path}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    };
  });

  return [...sharedEntries, ...indiaEntries];
}

/**
 * Combines static routes with validated dynamic product, blog, and category URLs,
 * preserving India-only rules for white-label/private-label categories and removing duplicates.
 */
export function buildSitemapEntries(
  data?: Partial<SitemapSourceData>,
  rawBaseUrl?: string
): SitemapEntry[] {
  const baseUrl = normalizeSitemapBaseUrl(rawBaseUrl);
  const canonicalOrigin = new URL(baseUrl).origin;
  const staticRoutes = buildStaticSitemapEntries(baseUrl);

  const products = Array.isArray(data?.products) ? data.products : [];
  const blogPosts = Array.isArray(data?.blogPosts) ? data.blogPosts : [];
  const categories = Array.isArray(data?.categories) ? data.categories : [];

  const categoryUrls: SitemapEntry[] = categories
    .filter((cat) => cat && typeof cat.name === 'string' && cat.name.trim().length > 0)
    .flatMap((cat) => {
      const rawName = String(cat.name).trim();
      if (rawName === 'undefined' || rawName === 'null') return [];
      const isWhiteOrPrivateLabel = /white\s*label|private\s*label/i.test(rawName);
      const path = `/shop?category=${encodeURIComponent(rawName)}`;
      const lastModified = parseValidDate(cat.updatedAt);

      if (isWhiteOrPrivateLabel) {
        return [
          {
            url: `${baseUrl}${path}`,
            ...(lastModified ? { lastModified } : {}),
            changeFrequency: 'weekly' as const,
            priority: 0.85,
          },
        ];
      }

      return [
        {
          url: `${baseUrl}${path}`,
          ...(lastModified ? { lastModified } : {}),
          changeFrequency: 'weekly' as const,
          priority: 0.85,
        },
        {
          url: `${baseUrl}/sg${path}`,
          ...(lastModified ? { lastModified } : {}),
          changeFrequency: 'weekly' as const,
          priority: 0.85,
        },
      ];
    });

  const productUrls: SitemapEntry[] = products.flatMap((item) => {
    if (!item) return [];
    const slugPart = slugifyProduct(item.name);
    const idPart =
      item._id !== undefined && item._id !== null ? String(item._id).trim() : '';
    const identifier = slugPart || (idPart && idPart !== 'undefined' && idPart !== 'null' ? idPart : '');
    if (!identifier) return [];

    const path = `/product/${identifier}`;
    const lastModified = parseValidDate(item.updatedAt);

    return [
      {
        url: `${baseUrl}${path}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      },
      {
        url: `${baseUrl}/sg${path}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      },
    ];
  });

  const blogUrls: SitemapEntry[] = blogPosts.flatMap((post) => {
    if (!post || typeof post.slug !== 'string') return [];
    const trimmedSlug = post.slug.trim().replace(/^\/+/, '');
    if (!trimmedSlug || trimmedSlug === 'undefined' || trimmedSlug === 'null') {
      return [];
    }

    const path = `/blog/${encodeURIComponent(trimmedSlug)}`;
    const lastModified = parseValidDate(post.updatedAt);

    return [
      {
        url: `${baseUrl}${path}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      },
      {
        url: `${baseUrl}/sg${path}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      },
    ];
  });

  const combined = [...staticRoutes, ...categoryUrls, ...productUrls, ...blogUrls];
  const seen = new Set<string>();

  return combined.filter((entry) => {
    if (!isValidCanonicalSitemapUrl(entry.url, canonicalOrigin)) return false;
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}

/**
 * Serializes sitemap entries into valid Sitemaps.org XML 0.9, omitting <lastmod> when unavailable.
 */
export function renderSitemapXml(entries: ReadonlyArray<SitemapEntry>): string {
  const urlsXml = entries
    .map((entry) => {
      const lines = ['  <url>', `    <loc>${escapeXml(entry.url)}</loc>`];
      if (entry.lastModified instanceof Date && Number.isFinite(entry.lastModified.getTime())) {
        lines.push(`    <lastmod>${entry.lastModified.toISOString()}</lastmod>`);
      }
      lines.push(`    <changefreq>${entry.changeFrequency}</changefreq>`);
      lines.push(`    <priority>${entry.priority}</priority>`);
      lines.push('  </url>');
      return lines.join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

/**
 * Orchestrates sitemap XML generation with graceful fallback to static entries on DB errors.
 */
export async function generateSitemapXml(
  loadData: () => Promise<SitemapSourceData>,
  rawBaseUrl?: string
): Promise<string> {
  try {
    const data = await loadData();
    const entries = buildSitemapEntries(data, rawBaseUrl);
    return renderSitemapXml(entries);
  } catch (error) {
    console.error('Error fetching data for sitemap:', error);
    const fallbackEntries = buildStaticSitemapEntries(rawBaseUrl);
    return renderSitemapXml(fallbackEntries);
  }
}

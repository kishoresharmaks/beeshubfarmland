import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import BlogPost from '@/models/BlogPost';
import { slugifyProduct } from '@/lib/productFormatting';
import { SITE_BASE_URL } from '@/lib/regionConfig';

export const dynamic = 'force-dynamic';
export const revalidate = 3600;

interface SitemapEntry {
  url: string;
  lastModified: Date;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
  alternates?: Record<string, string>;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sharedAlternates(inPath: string): Record<string, string> {
  const cleanIn = inPath === '/' ? '' : inPath;
  const cleanSg = inPath === '/' ? '/sg' : `/sg${inPath}`;
  return {
    'en-IN': `${SITE_BASE_URL}${cleanIn}`,
    'en-SG': `${SITE_BASE_URL}${cleanSg}`,
  };
}

export async function GET() {
  const baseUrl = SITE_BASE_URL;
  const now = new Date();

  const sharedStaticRoutes: Array<{
    path: string;
    changeFrequency: 'daily' | 'weekly' | 'monthly';
    priority: number;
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
  const indiaOnlyRoutes: SitemapEntry[] = [
    { url: `${baseUrl}/private-label`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
  ];

  const staticRoutes: SitemapEntry[] = [
    ...sharedStaticRoutes.flatMap((r) => {
      const alts = sharedAlternates(r.path);
      const inUrl = r.path === '/' ? baseUrl : `${baseUrl}${r.path}`;
      const sgUrl = r.path === '/' ? `${baseUrl}/sg` : `${baseUrl}/sg${r.path}`;
      return [
        { url: inUrl, lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority, alternates: alts },
        { url: sgUrl, lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority, alternates: alts },
      ];
    }),
    ...indiaOnlyRoutes,
  ];

  let entries: SitemapEntry[] = staticRoutes;

  try {
    await connectToDatabase();
    const [products, blogPosts, categories] = await Promise.all([
      Product.find({}, '_id name updatedAt').lean(),
      BlogPost.find({ isPublished: true }, 'slug updatedAt').lean(),
      Category.find({}, 'name updatedAt').lean(),
    ]);

    const productUrls: SitemapEntry[] = products.flatMap((item: any) => {
      const path = `/product/${slugifyProduct(item.name) || item._id}`;
      const lastModified = item.updatedAt ? new Date(item.updatedAt) : now;
      const alts = sharedAlternates(path);
      return [
        { url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly', priority: 0.8, alternates: alts },
        { url: `${baseUrl}/sg${path}`, lastModified, changeFrequency: 'weekly', priority: 0.8, alternates: alts },
      ];
    });

    const blogUrls: SitemapEntry[] = blogPosts.flatMap((post: any) => {
      const path = `/blog/${post.slug}`;
      const lastModified = post.updatedAt ? new Date(post.updatedAt) : now;
      const alts = sharedAlternates(path);
      return [
        { url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly', priority: 0.7, alternates: alts },
        { url: `${baseUrl}/sg${path}`, lastModified, changeFrequency: 'weekly', priority: 0.7, alternates: alts },
      ];
    });

    const categoryUrls: SitemapEntry[] = categories
      .filter((cat: any) => cat.name && String(cat.name).trim())
      .flatMap((cat: any) => {
        const rawName = String(cat.name).trim();
        const isWhiteOrPrivateLabel = /white\s*label|private\s*label/i.test(rawName);
        const path = `/shop?category=${encodeURIComponent(rawName)}`;
        const lastModified = cat.updatedAt ? new Date(cat.updatedAt) : now;

        if (isWhiteOrPrivateLabel) {
          return [{ url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly', priority: 0.85 }];
        }

        const alts = sharedAlternates(path);
        return [
          { url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly', priority: 0.85, alternates: alts },
          { url: `${baseUrl}/sg${path}`, lastModified, changeFrequency: 'weekly', priority: 0.85, alternates: alts },
        ];
      });

    const combined = [...staticRoutes, ...categoryUrls, ...productUrls, ...blogUrls];
    const seen = new Set<string>();
    entries = combined.filter((entry) => {
      if (seen.has(entry.url)) return false;
      seen.add(entry.url);
      return true;
    });
  } catch (error) {
    console.error('Error fetching data for sitemap:', error);
  }

  const urlsXml = entries
    .map((entry) => {
      const altLinks = entry.alternates
        ? Object.entries(entry.alternates)
            .map(
              ([lang, href]) =>
                `    <xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}" />`
            )
            .join('\n')
        : '';

      return [
        '  <url>',
        `    <loc>${escapeXml(entry.url)}</loc>`,
        altLinks,
        `    <lastmod>${entry.lastModified.toISOString()}</lastmod>`,
        `    <changefreq>${entry.changeFrequency}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlsXml}
</urlset>
`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, must-revalidate',
    },
  });
}

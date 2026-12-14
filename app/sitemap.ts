import { MetadataRoute } from 'next';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import BlogPost from '@/models/BlogPost';
import { slugifyProduct } from '@/lib/productFormatting';
import { SITE_BASE_URL } from '@/lib/regionConfig';

export const dynamic = 'force-dynamic';
export const revalidate = 3600;

function sharedAlternates(inPath: string) {
  const cleanIn = inPath === '/' ? '' : inPath;
  const cleanSg = inPath === '/' ? '/sg' : `/sg${inPath}`;
  return {
    languages: {
      'en-IN': `${SITE_BASE_URL}${cleanIn}`,
      'en-SG': `${SITE_BASE_URL}${cleanSg}`,
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
  const indiaOnlyRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/private-label`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
  ];

  const staticRoutes: MetadataRoute.Sitemap = [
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

  try {
    await connectToDatabase();
    const [products, blogPosts, categories] = await Promise.all([
      Product.find({}, '_id name updatedAt').lean(),
      BlogPost.find({ isPublished: true }, 'slug updatedAt').lean(),
      Category.find({}, 'name updatedAt').lean(),
    ]);

    const productUrls: MetadataRoute.Sitemap = products.flatMap((item: any) => {
      const path = `/product/${slugifyProduct(item.name) || item._id}`;
      const lastModified = item.updatedAt ? new Date(item.updatedAt) : now;
      const alts = sharedAlternates(path);
      return [
        { url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.8, alternates: alts },
        { url: `${baseUrl}/sg${path}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.8, alternates: alts },
      ];
    });

    const blogUrls: MetadataRoute.Sitemap = blogPosts.flatMap((post: any) => {
      const path = `/blog/${post.slug}`;
      const lastModified = post.updatedAt ? new Date(post.updatedAt) : now;
      const alts = sharedAlternates(path);
      return [
        { url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.7, alternates: alts },
        { url: `${baseUrl}/sg${path}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.7, alternates: alts },
      ];
    });

    const categoryUrls: MetadataRoute.Sitemap = categories
      .filter((cat: any) => cat.name && String(cat.name).trim())
      .flatMap((cat: any) => {
        const path = `/shop?category=${encodeURIComponent(String(cat.name).trim())}`;
        const lastModified = cat.updatedAt ? new Date(cat.updatedAt) : now;
        const alts = sharedAlternates(path);
        return [
          { url: `${baseUrl}${path}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.85, alternates: alts },
          { url: `${baseUrl}/sg${path}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.85, alternates: alts },
        ];
      });

    const combined = [...staticRoutes, ...categoryUrls, ...productUrls, ...blogUrls];
    const seen = new Set<string>();
    return combined.filter((entry) => {
      if (seen.has(entry.url)) return false;
      seen.add(entry.url);
      return true;
    });
  } catch (error) {
    console.error('Error fetching data for sitemap:', error);
    return staticRoutes;
  }
}

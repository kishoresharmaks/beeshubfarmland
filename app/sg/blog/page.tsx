import type { Metadata } from 'next';
import connectToDatabase from '@/lib/db';
import BlogPost from '@/models/BlogPost';
import BlogHubClient from '@/app/blog/BlogHubClient';
import { SITE_BASE_URL } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'The Farmland Journal — Farm & Purity Stories',
  description:
    'Read guides on pure forest honey, dehydrated Nendran banana and dates powders, and wood cold-pressed oils from Bees Hub Farmland.',
  alternates: buildRegionAlternates('/blog', 'SG', true),
  openGraph: {
    title: 'The Farmland Journal | Bees Hub Farmland Singapore',
    description:
      'Authentic farm stories, honey purity tests, and natural nutrition insights for Singapore households.',
    url: `${SITE_BASE_URL}/sg/blog`,
    type: 'website',
    locale: 'en_SG',
    images: [{ url: '/images/beeshub-pure-forest-honey-spotlight.webp', width: 1200, height: 630, alt: 'Bees Hub Farmland Journal' }],
  },
};

export default async function SingaporeBlogHubPage() {
  let posts: any[] = [];
  let categories: string[] = [];

  try {
    await connectToDatabase();
    const rawPosts = await BlogPost.find({ isPublished: true })
      .select('title slug excerpt coverImage category tags author readTime publishedAt views')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(24)
      .lean();

    posts = JSON.parse(JSON.stringify(rawPosts));
    const catSet = new Set<string>();
    for (const p of posts) {
      if (p.category) catSet.add(p.category);
    }
    categories = Array.from(catSet);
  } catch (error) {
    console.error('SSR SingaporeBlogHubPage fetch error:', error);
  }

  return <BlogHubClient initialPosts={posts} initialCategories={categories} region="SG" />;
}

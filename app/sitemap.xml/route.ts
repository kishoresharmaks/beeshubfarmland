import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import BlogPost from '@/models/BlogPost';
import { generateSitemapXml, SitemapSourceData } from '@/lib/sitemap';

export const dynamic = 'force-dynamic';
export const revalidate = 3600;

async function fetchDatabaseSitemapData(): Promise<SitemapSourceData> {
  await connectToDatabase();
  const [products, blogPosts, categories] = await Promise.all([
    Product.find({}, '_id name updatedAt').lean(),
    BlogPost.find({ isPublished: true }, 'slug updatedAt').lean(),
    Category.find({}, 'name updatedAt').lean(),
  ]);

  return { products, blogPosts, categories };
}

export async function GET() {
  const xml = await generateSitemapXml(fetchDatabaseSitemapData);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, must-revalidate',
    },
  });
}

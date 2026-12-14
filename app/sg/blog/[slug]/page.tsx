import type { Metadata } from 'next';
import {
  generateRegionalBlogPostMetadata,
  RegionalBlogPostPage,
} from '@/lib/blogPostPageHelper';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return generateRegionalBlogPostMetadata(params.slug, 'SG');
}

export default async function SingaporeBlogPostPage({ params }: PageProps) {
  return <RegionalBlogPostPage slug={params.slug} region="SG" />;
}

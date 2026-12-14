import type { Metadata } from 'next';
import {
  generateRegionalProductMetadata,
  RegionalProductPage,
} from '@/lib/productPageHelper';

interface Props {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return generateRegionalProductMetadata(params.id, 'SG');
}

export default async function SingaporeProductPage({ params }: Props) {
  return <RegionalProductPage id={params.id} region="SG" />;
}

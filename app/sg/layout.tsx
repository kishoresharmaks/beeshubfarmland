import type { Metadata } from 'next';
import { SITE_BASE_URL } from '@/lib/regionConfig';
import { getOrganizationGraphJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: {
    default: 'Bees Hub Farmland Singapore | Pure Honey & Superfood Powders',
    template: '%s | Bees Hub Farmland Singapore',
  },
  description:
    'Lab-tested wild forest honey, dehydrated superfood powders, and wood cold-pressed oils from Kanyakumari farmlands, delivered to Singapore households.',
  openGraph: {
    title: 'Bees Hub Farmland Singapore | Pure Honey & Superfood Powders',
    description:
      'Lab-tested wild forest honey, dehydrated superfood powders, and wood cold-pressed oils for Singapore households.',
    url: `${SITE_BASE_URL}/sg`,
    siteName: 'Bees Hub Farmland Singapore',
    images: [
      {
        url: '/images/beeshub-pure-forest-honey-spotlight.webp',
        width: 1200,
        height: 630,
        alt: 'Bees Hub Farmland Pure Forest Honey and Superfood Products Singapore',
      },
    ],
    locale: 'en_SG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bees Hub Farmland Singapore | Pure Honey & Superfood Powders',
    description:
      'Farm-sourced pure forest honey, superfood powders, and cold-pressed oils for Singapore households.',
    images: ['/images/beeshub-pure-forest-honey-spotlight.webp'],
  },
};

export default function SingaporeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = getOrganizationGraphJsonLd('SG');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      {children}
    </>
  );
}

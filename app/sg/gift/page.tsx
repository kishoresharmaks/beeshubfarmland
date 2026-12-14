import type { Metadata } from 'next';
import GiftClient from '@/app/gift/GiftClient';
import { SITE_BASE_URL } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Wedding & Festive Gift Hampers Singapore',
  description:
    'Artisanal wellness gift hampers for weddings, festive celebrations, and family events in Singapore—featuring pure forest honey, cold-pressed oils, and superfoods.',
  keywords: [
    'Wellness Gift Hampers Singapore',
    'Honey Gift Box Singapore',
    'Wedding Favors Singapore',
    'Festive Gift Hampers Singapore',
    'Deepavali CNY Honey Hampers Singapore',
    'Handcrafted Pine Wood Gift Chest',
    'BeesHub Farmland Singapore',
  ],
  alternates: buildRegionAlternates('/gift', 'SG', true),
  openGraph: {
    title: 'Wedding & Festive Gift Hampers Singapore | BeesHub Farmland',
    description:
      'Curated wellness gift chests featuring pure wild forest honey, cold-pressed virgin oils, and superfoods in laser-engraved solid pine-wood chests for Singapore events.',
    url: `${SITE_BASE_URL}/sg/gift`,
    siteName: 'Bees Hub Farmland Singapore',
    images: [
      {
        url: '/images/hampers/luxury-wellness-chest.webp',
        width: 1200,
        height: 896,
        alt: 'BeesHub Luxury Wellness Gift Hamper Chest Singapore',
      },
    ],
    locale: 'en_SG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wellness Gift Hampers Singapore | BeesHub Farmland',
    description: 'Artisanal wellness hampers with pure forest honey, cold-pressed oils, and superfood powders.',
    images: ['/images/hampers/luxury-wellness-chest.webp'],
  },
};

export default function SingaporeGiftPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${SITE_BASE_URL}/sg/gift#product`,
        name: 'The Royal Farmstead Wellness Chest',
        description:
          'Handcrafted solid pine-wood heirloom gift chest featuring pure wild forest honey (500g), cold-pressed virgin coconut oil (250ml), dehydrated Nendran banana powder (150g), jumbo Fox Nut Makhana, and botanical herbal soap.',
        image: `${SITE_BASE_URL}/images/hampers/luxury-wellness-chest.webp`,
        brand: {
          '@type': 'Brand',
          name: 'BeesHub Farmland',
        },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'SGD',
          lowPrice: '14',
          highPrice: '19',
          priceValidUntil: '2027-12-31',
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_BASE_URL}/sg/gift#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Can we order a sample hamper in Singapore before confirming our event order?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. We can arrange a sample hamper delivery to your Singapore address containing your selected honey jars, oils, powders, and wooden box finish so you can verify quality firsthand.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the minimum order quantity for custom laser-engraved hampers?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'We accept custom event hamper orders starting at 25 units, with complimentary laser engraving of names or event dates on orders of 50 units or more.',
            },
          },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_BASE_URL}/sg` },
          { '@type': 'ListItem', position: 2, name: 'Gift Hampers', item: `${SITE_BASE_URL}/sg/gift` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GiftClient region="SG" />
    </>
  );
}

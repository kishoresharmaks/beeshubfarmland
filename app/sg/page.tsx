import React from 'react';
import type { Metadata } from 'next';
import { StoreProvider } from '@/context/StoreContext';
import StoreThemeV2 from '@/components/theme-v2/StoreThemeV2';
import { getServerStoreData } from '@/lib/serverCatalog';
import { formatProductDisplayName, getProductSlugUrl } from '@/lib/productFormatting';
import { SG_RETAIL_FAQS } from '@/lib/faqData';
import { SITE_BASE_URL, convertInrToSgd } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    absolute: 'Bees Hub Farmland Singapore | Pure Forest Honey & Superfoods (SGD)',
  },
  description:
    'Shop lab-tested raw forest honey, Nendran banana powder, dates powder, and wood cold-pressed coconut oil in SGD. Direct farm purity for Singapore homes.',
  keywords: [
    'Pure Forest Honey Singapore',
    'Raw Wild Honey Singapore',
    'Lab Tested Honey Singapore',
    'Cold Pressed Coconut Oil Singapore',
    'Nendran Banana Powder Singapore',
    'Natural Dates Powder Singapore',
    'Moringa Leaf Powder Singapore',
    'Wellness Gift Hampers Singapore',
    'Bees Hub Farmland Singapore',
  ],
  alternates: buildRegionAlternates('/', 'SG', true),
};

export default async function SingaporeHomePage() {
  const initialData = await getServerStoreData('SG');

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SG_RETAIL_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const featuredForSchema = (initialData.products || []).slice(0, 8);
  const catalogJsonLd =
    featuredForSchema.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Bees Hub Farmland Singapore Featured Products',
          itemListElement: featuredForSchema.map((p: any, idx: number) => {
            const displayName = formatProductDisplayName(p.name);
            const productUrl = `${SITE_BASE_URL}/sg${getProductSlugUrl(p)}`;
            const imageUrl =
              p.image && p.image.startsWith('http')
                ? p.image
                : `${SITE_BASE_URL}${p.image?.startsWith('/') ? p.image : '/images/beeshub-logo.png'}`;

            return {
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'Product',
                name: displayName,
                description: p.description || displayName,
                image: imageUrl,
                url: productUrl,
                brand: {
                  '@type': 'Brand',
                  name: 'Bees Hub Farmland',
                },
                offers: {
                  '@type': 'Offer',
                  price: convertInrToSgd(p.price, p.priceSgd),
                  priceCurrency: 'SGD',
                  availability:
                    p.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                  url: productUrl,
                },
              },
            };
          }),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {catalogJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
        />
      )}
      <StoreProvider initialData={initialData} region="SG">
        <StoreThemeV2 />
      </StoreProvider>
    </>
  );
}

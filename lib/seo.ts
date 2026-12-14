import type { Metadata } from 'next';
import { SITE_BASE_URL, StoreRegion, buildRegionPath } from './regionConfig';

/**
 * Builds canonical + hreflang alternates for shared IN/SG pages.
 * Pass `includeSgAlternate: false` for India-only routes (/services, /private-label).
 */
export function buildRegionAlternates(
  inPath: string,
  region: StoreRegion,
  includeSgAlternate = true
): NonNullable<Metadata['alternates']> {
  const cleanInPath = inPath === '/' ? '' : inPath.startsWith('/') ? inPath : `/${inPath}`;
  const inUrl = `${SITE_BASE_URL}${cleanInPath}`;
  const sgUrl = `${SITE_BASE_URL}${buildRegionPath(inPath, 'SG')}`;

  if (!includeSgAlternate) {
    return {
      canonical: inUrl,
    };
  }

  return {
    canonical: region === 'SG' ? sgUrl : inUrl,
    languages: {
      'en-IN': inUrl,
      'en-SG': sgUrl,
      'x-default': inUrl,
    },
  };
}

export function getOrganizationGraphJsonLd(region: StoreRegion) {
  if (region === 'SG') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['Organization', 'Store'],
          '@id': `${SITE_BASE_URL}/sg/#organization`,
          name: 'Bees Hub Farmland Singapore',
          legalName: 'BEES HUB FARMLAND PRIVATE LIMITED',
          alternateName: ['Bees Hub Farmland', 'BeesHub Farmland SG', 'BeesHub'],
          url: `${SITE_BASE_URL}/sg`,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_BASE_URL}/images/beeshub-logo.png`,
            caption: 'Bees Hub Farmland Logo',
          },
          image: `${SITE_BASE_URL}/images/beeshub-pure-forest-honey-spotlight.webp`,
          telephone: '+919578784431',
          email: 'admin@beeshubfarmland.com',
          priceRange: '$$',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Door No: 2/26-1, Muhilanvilai, Monikettipottal-Post',
            addressLocality: 'Nagercoil, Kanyakumari District',
            addressRegion: 'Tamil Nadu',
            postalCode: '629501',
            addressCountry: 'IN',
          },
          areaServed: {
            '@type': 'Country',
            name: 'Singapore',
          },
          sameAs: [
            'https://www.facebook.com/Beeshubfarmland/',
            'https://www.instagram.com/beeshubfarmland',
            'https://www.youtube.com/@BeesHubFarmlandPvtLtd',
          ],
          knowsAbout: [
            'Pure Wild Forest Honey',
            'NMR Lab-Tested Raw Honey',
            'Wood Cold-Pressed Virgin Coconut Oil',
            'Dehydrated Nendran Banana Powder',
            'Red Banana Powder',
            'Natural Dates Powder',
            'Moringa Leaf Powder',
            'Wellness Gift Hampers Singapore',
          ],
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_BASE_URL}/sg/#website`,
          url: `${SITE_BASE_URL}/sg`,
          name: 'Bees Hub Farmland Singapore',
          description:
            'Farm-sourced pure forest honey, superfood powders, cold-pressed oils, and artisanal gift hampers for Singapore households.',
          publisher: {
            '@id': `${SITE_BASE_URL}/sg/#organization`,
          },
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_BASE_URL}/sg/shop?search={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'LocalBusiness', 'Store'],
        '@id': `${SITE_BASE_URL}/#organization`,
        name: 'BEES HUB FARMLAND PRIVATE LIMITED',
        legalName: 'BEES HUB FARMLAND PRIVATE LIMITED',
        alternateName: ['Bees Hub Farmland', 'BeesHub Farmland', 'BeesHub'],
        url: SITE_BASE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_BASE_URL}/images/beeshub-logo.png`,
          caption: 'Bees Hub Farmland Logo',
        },
        image: `${SITE_BASE_URL}/images/beeshub-pure-forest-honey-spotlight.webp`,
        telephone: '+919578784431',
        email: 'admin@beeshubfarmland.com',
        priceRange: '₹₹',
        taxID: '33AAOCB0453D1Z3',
        vatID: '33AAOCB0453D1Z3',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Door No: 2/26-1, Muhilanvilai, Monikettipottal-Post',
          addressLocality: 'Nagercoil, Kanyakumari District',
          addressRegion: 'Tamil Nadu',
          postalCode: '629501',
          addressCountry: 'IN',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 8.1833,
          longitude: 77.4119,
        },
        areaServed: {
          '@type': 'Country',
          name: 'India',
        },
        sameAs: [
          'https://www.facebook.com/Beeshubfarmland/',
          'https://www.instagram.com/beeshubfarmland',
          'https://www.youtube.com/@BeesHubFarmlandPvtLtd',
        ],
        knowsAbout: [
          'Apiculture',
          'Pure Wild Forest Honey',
          'Wood Cold-Pressed Virgin Oils',
          'Dehydrated Nendran Banana Powder',
          'Red Banana Powder',
          'Natural Dates Powder',
          'Sweet Potato Powder',
          'Makhana Fox Nuts',
          'Private Label Bottling',
          'Wholesale Agricultural Ingredients',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_BASE_URL}/#website`,
        url: SITE_BASE_URL,
        name: 'Bees Hub Farmland',
        description:
          'Farm-sourced honey, superfood powders, cold-pressed oils, and wholesale supply solutions from Kanyakumari, Tamil Nadu.',
        publisher: {
          '@id': `${SITE_BASE_URL}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_BASE_URL}/shop?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

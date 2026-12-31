import type { Metadata } from 'next';
import { StoreProvider } from '@/context/StoreContext';
import { getServerStoreData } from '@/lib/serverCatalog';
import { SITE_BASE_URL } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';
import AnnouncementBar from '@/components/theme-v2/AnnouncementBar';
import HeaderNav from '@/components/theme-v2/HeaderNav';
import OurStoryContent from '@/components/theme-v2/OurStoryContent';
import Footer from '@/components/theme-v2/Footer';
import CartDrawer from '@/components/theme-v2/store-bridge/CartDrawer';
import CheckoutModal from '@/components/theme-v2/store-bridge/CheckoutModal';
import OrderTrackingModal from '@/components/theme-v2/store-bridge/OrderTrackingModal';
import QuoteModal from '@/components/theme-v2/QuoteModal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Story — Founder Vignesh & Bees Hub Farmland',
  description:
    'Meet Vignesh, founder of Bees Hub Farmland: from quality engineering across India, Malaysia, and Singapore to launching a health-focused food company on 10 October 2025.',
  alternates: buildRegionAlternates('/our-story', 'SG', true),
  openGraph: {
    title: 'Our Story — Founder Vignesh & Bees Hub Farmland',
    description:
      'From quality engineering in Coimbatore, Malaysia, and Singapore to launching Bees Hub Farmland Pvt. Ltd. on 10 October 2025.',
    url: `${SITE_BASE_URL}/sg/our-story`,
    siteName: 'Bees Hub Farmland Singapore',
    images: [
      {
        url: '/images/founder-vignesh.jpg',
        width: 1152,
        height: 864,
        alt: 'Vignesh, Founder of Bees Hub Farmland',
      },
    ],
    locale: 'en_SG',
    type: 'profile',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Story — Founder Vignesh & Bees Hub Farmland',
    description:
      'From quality engineering across India, Malaysia, and Singapore to founding Bees Hub Farmland on 10 October 2025.',
    images: ['/images/founder-vignesh.jpg'],
  },
};

export default async function SingaporeOurStoryPage() {
  const initialData = await getServerStoreData('SG');

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Shop', item: `${SITE_BASE_URL}/sg` },
          { '@type': 'ListItem', position: 2, name: 'Our Story', item: `${SITE_BASE_URL}/sg/our-story` },
        ],
      },
      {
        '@type': 'Person',
        name: 'Vignesh',
        birthDate: '1989-10-10',
        birthPlace: {
          '@type': 'Place',
          name: 'Nagercoil, Tamil Nadu, India',
        },
        jobTitle: 'Founder',
        image: `${SITE_BASE_URL}/images/founder-vignesh.jpg`,
        worksFor: {
          '@type': 'Organization',
          name: 'BEES HUB FARMLAND PRIVATE LIMITED',
          foundingDate: '2025-10-10',
          url: SITE_BASE_URL,
        },
      },
    ],
  };

  return (
    <StoreProvider initialData={initialData} region="SG">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="min-h-screen bg-white text-[#202820] flex flex-col justify-between">
        <AnnouncementBar />
        <HeaderNav />

        <main className="flex-1">
          <OurStoryContent />
        </main>

        <Footer />
        <CartDrawer />
        <CheckoutModal />
        <OrderTrackingModal />
        <QuoteModal />
      </div>
    </StoreProvider>
  );
}

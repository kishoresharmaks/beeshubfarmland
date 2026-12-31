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
    'The founder story of Vignesh, born in Nagercoil: 16+ years in quality engineering across India, Malaysia, and Singapore, lessons from VS Enterprise, and launching Bees Hub Farmland on 10 October 2025.',
  alternates: buildRegionAlternates('/our-story', 'IN', true),
  openGraph: {
    title: 'Our Story — Founder Vignesh & Bees Hub Farmland',
    description:
      'From quality engineering in Coimbatore, Malaysia, and Singapore to launching Bees Hub Farmland Pvt. Ltd. on 10 October 2025.',
    url: `${SITE_BASE_URL}/our-story`,
    siteName: 'BEES HUB FARMLAND PRIVATE LIMITED',
    images: [
      {
        url: '/images/founder-vignesh.jpg',
        width: 1152,
        height: 864,
        alt: 'Vignesh, Founder of Bees Hub Farmland',
      },
    ],
    locale: 'en_IN',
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

export default async function OurStoryPage() {
  const initialData = await getServerStoreData();

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Our Story', item: `${SITE_BASE_URL}/our-story` },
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
    <StoreProvider initialData={initialData}>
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

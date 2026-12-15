import type { Metadata } from 'next';
import { StoreProvider } from '@/context/StoreContext';
import { getServerStoreData } from '@/lib/serverCatalog';
import { buildRegionAlternates } from '@/lib/seo';
import AnnouncementBar from '@/components/theme-v2/AnnouncementBar';
import HeaderNav from '@/components/theme-v2/HeaderNav';
import ProductCatalogSection from '@/components/theme-v2/store-bridge/ProductCatalogSection';
import Footer from '@/components/theme-v2/Footer';
import CartDrawer from '@/components/theme-v2/store-bridge/CartDrawer';
import CheckoutModal from '@/components/theme-v2/store-bridge/CheckoutModal';
import ProductQuickViewModal from '@/components/theme-v2/store-bridge/ProductQuickViewModal';
import OrderTrackingModal from '@/components/theme-v2/store-bridge/OrderTrackingModal';
import QuoteModal from '@/components/theme-v2/QuoteModal';
import FloatingActions from '@/components/theme-v2/FloatingActions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop Pure Honey, Oils & Superfood Powders (SGD)',
  description:
    'Shop lab-tested wild forest honey, dehydrated Nendran banana and dates powders, wood cold-pressed oils, and makhana in SGD for Singapore delivery.',
  alternates: buildRegionAlternates('/', 'SG', true),
};

export default async function SingaporeHomePage() {
  const initialData = await getServerStoreData('SG');

  return (
    <StoreProvider initialData={initialData} region="SG">
      <div className="min-h-screen bg-white text-[#202820] flex flex-col justify-between">
        <AnnouncementBar />
        <HeaderNav />

        <main className="flex-1">
          <section className="bg-[#173F2B] text-white py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-[1240px] mx-auto space-y-2.5">
              <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-[#D59B52]">
                Bees Hub Farmland · Singapore Store (SGD)
              </span>
              <h1 className="font-serif font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight">
                Shop Farm-Sourced Products (SGD)
              </h1>
              <p className="text-sm sm:text-base text-[#E8EFE6] max-w-2xl leading-relaxed">
                Pure forest honey, solar-dehydrated superfood powders, and wood cold-pressed oils—lab tested and delivered to Singapore households.
              </p>
            </div>
          </section>

          <ProductCatalogSection />
        </main>

        <Footer />
        <CartDrawer />
        <CheckoutModal />
        <ProductQuickViewModal />
        <OrderTrackingModal />
        <QuoteModal />
        <FloatingActions />
      </div>
    </StoreProvider>
  );
}

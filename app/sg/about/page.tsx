import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, ShieldCheck, Award, Globe2, FlaskConical, MapPin } from 'lucide-react';
import { StoreProvider } from '@/context/StoreContext';
import { getServerStoreData } from '@/lib/serverCatalog';
import { getCompanyConfig } from '@/lib/companyConfig';
import { SITE_BASE_URL } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';
import AnnouncementBar from '@/components/theme-v2/AnnouncementBar';
import HeaderNav from '@/components/theme-v2/HeaderNav';
import OurFarmSection from '@/components/theme-v2/OurFarmSection';
import WhyChooseBeesHub from '@/components/theme-v2/WhyChooseBeesHub';
import Footer from '@/components/theme-v2/Footer';
import CartDrawer from '@/components/theme-v2/store-bridge/CartDrawer';
import CheckoutModal from '@/components/theme-v2/store-bridge/CheckoutModal';
import OrderTrackingModal from '@/components/theme-v2/store-bridge/OrderTrackingModal';
import QuoteModal from '@/components/theme-v2/QuoteModal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us — Farm Origin & Lab-Tested Purity',
  description:
    'Learn about Bees Hub Farmland: Western Ghats apiculture, solar-dehydrated superfood powders, wood cold-pressed oils, and ISO 22000:2018 / NMR lab-tested purity for Singapore.',
  alternates: buildRegionAlternates('/about', 'SG', true),
};

export default async function SingaporeAboutPage() {
  const initialData = await getServerStoreData('SG');
  const company = getCompanyConfig();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_BASE_URL}/sg` },
      { '@type': 'ListItem', position: 2, name: 'About Us', item: `${SITE_BASE_URL}/sg/about` },
    ],
  };

  return (
    <StoreProvider initialData={initialData} region="SG">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="min-h-screen bg-white text-[#202820] flex flex-col justify-between">
        <AnnouncementBar />
        <HeaderNav />

        <main className="flex-1">
          <section className="bg-[#173F2B] text-white py-12 sm:py-16 px-4 sm:px-6">
            <div className="max-w-[1240px] mx-auto space-y-3">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#E8EFE6]/80">
                <Link href="/sg" className="hover:text-white">Home</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-white font-semibold">About Us</span>
              </nav>
              <h1 className="font-serif font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight">
                About Bees Hub Farmland
              </h1>
              <p className="text-sm sm:text-base text-[#E8EFE6] max-w-2xl leading-relaxed">
                Western Ghats apiculture, solar-dehydrated fruit powders, and traditional wood cold-pressed oils—sourced in Kanyakumari and lab-tested for Singapore families.
              </p>
            </div>
          </section>

          <OurFarmSection />

          {/* Verified Credentials & Food Safety */}
          <section id="certifications" className="w-full py-14 sm:py-20 bg-white border-b border-[#E4E7E1]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#A97843]">
                  Verified Purity &amp; Origin
                </span>
                <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#202820]">
                  Food Safety &amp; Lab Testing Credentials
                </h2>
                <p className="text-sm text-[#6B756B]">
                  Origin quality standards maintained by {company.name}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-5 rounded-2xl bg-[#F7F4EB]/60 border border-[#E4E7E1] space-y-2">
                  <FlaskConical className="w-5 h-5 text-[#173F2B]" />
                  <h3 className="font-semibold text-sm text-[#202820]">NMR &amp; C4 Lab Screening</h3>
                  <p className="text-xs text-[#6B756B] leading-relaxed">
                    Batch-level Certificate of Analysis (COA) verifying zero sugar adulteration.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F7F4EB]/60 border border-[#E4E7E1] space-y-2">
                  <ShieldCheck className="w-5 h-5 text-[#173F2B]" />
                  <h3 className="font-semibold text-sm text-[#202820]">Origin Food Safety License</h3>
                  <p className="font-mono text-xs font-bold text-[#173F2B]">FSSAI #{company.fssai}</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F7F4EB]/60 border border-[#E4E7E1] space-y-2">
                  <Globe2 className="w-5 h-5 text-[#173F2B]" />
                  <h3 className="font-semibold text-sm text-[#202820]">Export Registered (IEC)</h3>
                  <p className="font-mono text-xs font-bold text-[#173F2B]">{company.iec}</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F7F4EB]/60 border border-[#E4E7E1] space-y-2.5">
                  <Award className="w-5 h-5 text-[#173F2B]" />
                  <h3 className="font-semibold text-sm text-[#202820]">Quality &amp; Safety Standards</h3>
                  <p className="text-xs text-[#6B756B] leading-relaxed">{company.certifications}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <img src="/images/certifications/gmp-certified.svg" alt="GMP Certified" width={32} height={32} className="w-8 h-8 object-contain rounded-md border border-[#E4E7E1] bg-white p-0.5" />
                    <img src="/images/certifications/organic-certified.svg" alt="Organic Certified" width={32} height={32} className="w-8 h-8 object-contain rounded-md border border-[#E4E7E1] bg-white p-0.5" />
                    <img src="/images/certifications/iso-9001-2015.svg" alt="ISO 9001:2015" width={32} height={32} className="w-8 h-8 object-contain rounded-md border border-[#E4E7E1] bg-white p-0.5" />
                    <img src="/images/certifications/iso-22000-2018.svg" alt="ISO 22000:2018" width={32} height={32} className="w-8 h-8 object-contain rounded-md border border-[#E4E7E1] bg-white p-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#E8EFE6]/60 border border-[#E4E7E1] flex items-start gap-3 text-xs sm:text-sm text-[#202820]">
                <MapPin className="w-4 h-4 text-[#173F2B] shrink-0 mt-0.5" />
                <span>
                  <strong>Farm Origin:</strong> Nagercoil, Kanyakumari District, Tamil Nadu – 629501, India
                </span>
              </div>
            </div>
          </section>

          <WhyChooseBeesHub />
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

import type { Metadata } from 'next';
import PolicyPageShell from '@/components/theme-v2/PolicyPageShell';
import { getCompanyConfig } from '@/lib/companyConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms and Conditions (Singapore)',
  description:
    'Terms governing Singapore retail orders and gift hamper enquiries on Bees Hub Farmland.',
  alternates: buildRegionAlternates('/terms', 'SG', true),
};

export default function SingaporeTermsPage() {
  const company = getCompanyConfig();

  return (
    <PolicyPageShell
      title="Terms and Conditions (Singapore)"
      subtitle="Retail storefront and gift hamper terms for Singapore customers."
      canonicalPath="/terms"
      region="SG"
    >
      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">1. Storefront Orders &amp; SGD Pricing</h2>
        <p className="text-[#6B756B]">
          Retail prices on the Singapore storefront are displayed in Singapore Dollars (SGD). Order confirmation is subject to product stock availability and payment verification via Razorpay or confirmed WhatsApp order arrangement.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">2. Gift Hamper Customizations</h2>
        <p className="text-[#6B756B]">
          Custom-curated event and wedding gift hampers are fulfilled according to confirmed assortment, engraving instructions, and delivery schedule agreed with our customer support desk.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">3. Origin &amp; Contact</h2>
        <p className="text-[#6B756B]">
          Products are harvested and packed by {company.name} (Nagercoil, Kanyakumari District, Tamil Nadu – 629501, India). For order assistance, contact{' '}
          <a href={`mailto:${company.email}`} className="text-[#173F2B] font-semibold underline">
            {company.email}
          </a>
          .
        </p>
      </div>
    </PolicyPageShell>
  );
}

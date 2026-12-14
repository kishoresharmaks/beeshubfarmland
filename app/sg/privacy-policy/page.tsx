import type { Metadata } from 'next';
import PolicyPageShell from '@/components/theme-v2/PolicyPageShell';
import { getCompanyConfig } from '@/lib/companyConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy Policy (Singapore)',
  description:
    'How Bees Hub Farmland collects and protects customer order, delivery, and payment information in Singapore.',
  alternates: buildRegionAlternates('/privacy-policy', 'SG', true),
};

export default function SingaporePrivacyPolicyPage() {
  const company = getCompanyConfig();

  return (
    <PolicyPageShell
      title="Privacy Policy (Singapore)"
      subtitle="How Bees Hub Farmland handles Singapore customer order and enquiry information."
      canonicalPath="/privacy-policy"
      region="SG"
    >
      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">1. Information We Collect</h2>
        <p className="text-[#6B756B]">
          When you place a retail order or submit a gift hamper/product enquiry, we collect only the contact and delivery information you provide (name, mobile number, email address, Singapore delivery address, and 6-digit postal code) to fulfill your order and provide customer support.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">2. Payment Security</h2>
        <p className="text-[#6B756B]">
          Online payments are processed securely through Razorpay&apos;s encrypted checkout gateway. Bees Hub Farmland never stores full card numbers or banking credentials on its servers.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">3. Data Access &amp; Deletion</h2>
        <p className="text-[#6B756B]">
          Order status lookup masks personal contact details while showing delivery progress. For data correction or removal requests, email{' '}
          <a href={`mailto:${company.email}`} className="text-[#173F2B] font-semibold underline">
            {company.email}
          </a>
          .
        </p>
      </div>
    </PolicyPageShell>
  );
}

import type { Metadata } from 'next';
import PolicyPageShell from '@/components/theme-v2/PolicyPageShell';
import { getRegionContact } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Return & Refund Policy (Singapore)',
  description:
    'Return window (2 days), damaged item replacement, 5-day refund processing, and 0.00 SGD restocking fee for Singapore orders at Bees Hub Farmland.',
  alternates: buildRegionAlternates('/return-policy', 'SG', true),
};

export default function SingaporeReturnPolicyPage() {
  const contact = getRegionContact('SG');

  return (
    <PolicyPageShell
      title="Return & Refund Policy (Singapore)"
      subtitle="Clear return, replacement, and refund terms for Singapore orders."
      canonicalPath="/return-policy"
      region="SG"
    >
      <div className="space-y-3">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">1. Return Policy Overview</h2>
        <div className="rounded-2xl border border-[#E4E7E1] bg-[#FBF9F4] p-4 sm:p-5">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Return / Claim Window</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">2 days after order delivery</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Accepted Condition</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">Unopened, sealed original packaging or transit-damaged</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Replacements &amp; Exchanges</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">Accepted for eligible items</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Refund Processing Time</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">5 working days after verification</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Restocking Fee</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">None (0.00 SGD)</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">2. Damaged, Leaked, or Incorrect Items</h2>
        <p className="text-[#6B756B]">
          If your parcel arrives damaged, leaked, or incorrect, please share your Order ID and photos within <strong>2 days after delivery</strong> so we can arrange a prompt replacement or refund.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">3. How to Initiate a Support Request</h2>
        <p className="text-[#6B756B]">
          Contact our support team with your Order ID via email at{' '}
          <a href={`mailto:${contact.email}`} className="text-[#173F2B] font-semibold underline">
            {contact.email}
          </a>{' '}
          or WhatsApp / phone at{' '}
          <a href={contact.telHref} className="text-[#173F2B] font-semibold underline">
            {contact.phoneDisplay}
          </a>
          .
        </p>
      </div>
    </PolicyPageShell>
  );
}

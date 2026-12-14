import type { Metadata } from 'next';
import PolicyPageShell from '@/components/theme-v2/PolicyPageShell';
import { getCompanyConfig } from '@/lib/companyConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Return & Refund Policy',
  description:
    'Return window (2 days), exchanges, 5-day refund processing, 0.00 INR restocking fee, return methods, and India delivery schedule at Bees Hub Farmland.',
  alternates: buildRegionAlternates('/return-policy', 'IN', true),
};

export default function ReturnPolicyPage() {
  const company = getCompanyConfig();

  return (
    <PolicyPageShell
      title="Return & Refund Policy"
      subtitle="Clear return, exchange, refund, and delivery terms for orders across India."
      canonicalPath="/return-policy"
    >
      <div className="space-y-3">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">1. Return Policy Overview (India)</h2>
        <div className="rounded-2xl border border-[#E4E7E1] bg-[#FBF9F4] p-4 sm:p-5">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Return Window</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">2 days after order delivery</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Accepted Condition</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">New only (unopened, sealed original packaging)</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Exchanges</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">Accepted</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Refund Processing Time</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">5 days after receiving the returned item</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Restocking Fee</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">None (0.00 INR)</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Return Methods</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">By mail (return label included in package) and In-store</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">2. Eligibility, Damaged &amp; Incorrect Items</h2>
        <p className="text-[#6B756B]">
          Returns and exchanges are accepted within <strong>2 days after order delivery</strong> for items in <strong>new, unopened condition</strong> in their original sealed packaging, as well as items that arrive damaged, leaking, tampered with in transit, or different from the item ordered.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">3. Return Methods &amp; Restocking Fee</h2>
        <p className="text-[#6B756B]">
          Eligible returns may be sent <strong>by mail</strong> using the return label included in your package, or returned <strong>in-store</strong> at our Kanyakumari location ({company.address}). We charge <strong>no restocking fee (0.00 INR)</strong> on eligible returns.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">4. Exchanges &amp; Refund Processing</h2>
        <p className="text-[#6B756B]">
          Exchanges are accepted for eligible items returned within the 2-day window. Approved refunds are processed within <strong>5 days after receiving the returned item</strong> back to your original payment method (for online Razorpay orders) or via bank/UPI transfer for COD orders.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">5. Delivery Information (India)</h2>
        <div className="rounded-2xl border border-[#E4E7E1] bg-[#FBF9F4] p-4 sm:p-5">
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Order Cut-Off Time</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">14:00 (GMT+05:30) IST</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Total Delivery Time</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">5–10 working days</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6B756B]">Fulfillment &amp; Dispatch</dt>
              <dd className="font-semibold text-[#202820] mt-0.5">Monday–Saturday</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">6. How to Initiate a Return or Exchange</h2>
        <p className="text-[#6B756B]">
          To start a return or exchange within 2 days of delivery, please contact our support team with your Order ID via email at{' '}
          <a href={`mailto:${company.email}`} className="text-[#173F2B] font-semibold underline">
            {company.email}
          </a>{' '}
          or phone/WhatsApp at{' '}
          <a href={`tel:+91${company.phone.replace(/\D/g, '')}`} className="text-[#173F2B] font-semibold underline">
            +91 {company.phone}
          </a>
          .
        </p>
      </div>
    </PolicyPageShell>
  );
}

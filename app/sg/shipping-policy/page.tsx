import type { Metadata } from 'next';
import PolicyPageShell from '@/components/theme-v2/PolicyPageShell';
import { getRegionContact } from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shipping Policy (Singapore)',
  description:
    'Singapore retail parcel delivery timelines, tracked international courier dispatch, and customer support for Bees Hub Farmland.',
  alternates: buildRegionAlternates('/shipping-policy', 'SG', true),
};

export default function SingaporeShippingPolicyPage() {
  const contact = getRegionContact('SG');

  return (
    <PolicyPageShell
      title="Shipping Policy (Singapore)"
      subtitle="Tracked parcel dispatch and delivery guidelines for Singapore orders."
      canonicalPath="/shipping-policy"
      region="SG"
    >
      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">1. Singapore Retail Delivery</h2>
        <p className="text-[#6B756B]">
          Retail orders placed through our Singapore storefront are dispatched via tracked international courier directly to your Singapore postal code. Applicable shipping charges, if any, are displayed clearly in the cart and checkout summary prior to payment.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">2. Dispatch &amp; Transit Timelines</h2>
        <p className="text-[#6B756B]">
          Orders are packed fresh at our Kanyakumari farm origin and typically arrive in Singapore within 5–9 working days depending on customs clearance. Once placed, you can monitor your order status anytime via Track Order using your Order ID, phone number, or email address.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-serif font-bold text-xl text-[#173F2B]">3. Delivery Support</h2>
        <p className="text-[#6B756B]">
          For delivery updates or address adjustments, contact our Singapore support desk on{' '}
          <a href={contact.telHref} className="text-[#173F2B] font-semibold underline">
            {contact.phoneDisplay}
          </a>{' '}
          or{' '}
          <a href={`mailto:${contact.email}`} className="text-[#173F2B] font-semibold underline">
            {contact.email}
          </a>
          .
        </p>
      </div>
    </PolicyPageShell>
  );
}

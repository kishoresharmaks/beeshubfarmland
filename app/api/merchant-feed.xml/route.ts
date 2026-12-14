import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import { formatProductDisplayName, slugifyProduct } from '@/lib/productFormatting';
import { SITE_BASE_URL, convertInrToSgd } from '@/lib/regionConfig';

export const dynamic = 'force-dynamic';

const BASE_URL = SITE_BASE_URL;

function escapeXml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

function toAbsoluteUrl(urlOrPath: string): string {
  const clean = (urlOrPath || '').trim();
  if (!clean) return `${BASE_URL}/images/beeshub-logo.png`;
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${BASE_URL}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

export async function GET(request: NextRequest) {
  try {
    const regionParam = request.nextUrl.searchParams.get('region')?.toUpperCase();
    const isSingapore = regionParam === 'SG';
    const currencyCode = isSingapore ? 'SGD' : 'INR';

    await connectToDatabase();
    const products = await Product.find({}).sort({ createdAt: -1 }).lean();

    const itemsXml: string[] = [];

    for (const p of products as any[]) {
      let effectivePrice = Number(p.price || 0);
      let effectiveMrp = Number(p.mrp || 0);
      let explicitSgdPrice: number | undefined =
        typeof p.priceSgd === 'number' && p.priceSgd > 0 ? Number(p.priceSgd) : undefined;
      let explicitSgdMrp: number | undefined =
        typeof p.mrpSgd === 'number' && p.mrpSgd > 0 ? Number(p.mrpSgd) : undefined;
      let totalStock = Number(p.quantity || 0);

      if (Array.isArray(p.variants) && p.variants.length > 0) {
        const positiveVariants = p.variants.filter((v: any) => Number(v.price) > 0);
        if (effectivePrice <= 0 && positiveVariants.length > 0) {
          positiveVariants.sort((a: any, b: any) => Number(a.price) - Number(b.price));
          effectivePrice = Number(positiveVariants[0].price);
          effectiveMrp = Number(positiveVariants[0].mrp || effectivePrice);
          if (typeof positiveVariants[0].priceSgd === 'number' && positiveVariants[0].priceSgd > 0) {
            explicitSgdPrice = Number(positiveVariants[0].priceSgd);
          }
          if (typeof positiveVariants[0].mrpSgd === 'number' && positiveVariants[0].mrpSgd > 0) {
            explicitSgdMrp = Number(positiveVariants[0].mrpSgd);
          }
        }
        const variantStock = p.variants.reduce(
          (sum: number, v: any) => sum + Number(v.quantity || 0),
          0
        );
        if (totalStock <= 0 && variantStock > 0) {
          totalStock = variantStock;
        }
      }

      // Google Merchant Center requires a positive price (> 0)
      if (!Number.isFinite(effectivePrice) || effectivePrice <= 0) {
        continue;
      }

      const finalPrice = isSingapore
        ? convertInrToSgd(effectivePrice, explicitSgdPrice)
        : effectivePrice;
      const finalMrp = isSingapore
        ? convertInrToSgd(effectiveMrp, explicitSgdMrp)
        : effectiveMrp;

      const title = formatProductDisplayName(p.name || 'Bees Hub Product').slice(0, 150);
      const description = String(p.description || title)
        .replace(/\r?\n+/g, ' ')
        .trim()
        .slice(0, 5000);
      const slug = slugifyProduct(p.name || '') || String(p._id);
      const link = isSingapore ? `${BASE_URL}/sg/product/${slug}` : `${BASE_URL}/product/${slug}`;
      const imageLink = toAbsoluteUrl(p.image || '/images/beeshub-logo.png');
      const availability = totalStock > 0 ? 'in_stock' : 'out_of_stock';
      const brand = (p.brand && String(p.brand).trim()) || 'Bees Hub Farmland';
      const productType = [p.category, p.subcategory]
        .map((s) => (s ? String(s).trim() : ''))
        .filter(Boolean)
        .join(' > ');

      const hasDiscount = Number.isFinite(finalMrp) && finalMrp > finalPrice;
      const regularPriceStr = `${(hasDiscount ? finalMrp : finalPrice).toFixed(2)} ${currencyCode}`;
      const salePriceXml = hasDiscount
        ? `\n      <g:sale_price>${finalPrice.toFixed(2)} ${currencyCode}</g:sale_price>`
        : '';

      itemsXml.push(`    <item>
      <g:id>${escapeXml(String(p._id))}</g:id>
      <g:title>${escapeXml(title)}</g:title>
      <g:description>${escapeXml(description)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:availability>${availability}</g:availability>
      <g:price>${regularPriceStr}</g:price>${salePriceXml}
      <g:brand>${escapeXml(brand)}</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>${
        productType ? `\n      <g:product_type>${escapeXml(productType)}</g:product_type>` : ''
      }
    </item>`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Bees Hub Farmland Product Feed</title>
    <link>${BASE_URL}</link>
    <description>Pure forest honey, superfood powders, and cold-pressed oils from Bees Hub Farmland, Kanyakumari, Tamil Nadu.</description>
${itemsXml.join('\n')}
  </channel>
</rss>
`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
      },
    });
  } catch (error: any) {
    console.error('Merchant feed generation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to generate merchant feed' },
      { status: 500 }
    );
  }
}

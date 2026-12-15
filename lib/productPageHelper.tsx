import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import { StoreProvider } from '@/context/StoreContext';
import { getServerStoreData, sanitizeProductRecord } from '@/lib/serverCatalog';
import { formatProductDisplayName, slugifyProduct } from '@/lib/productFormatting';
import {
  SITE_BASE_URL,
  StoreRegion,
  buildRegionPath,
  convertInrToSgd,
  formatRegionPrice,
} from '@/lib/regionConfig';
import { buildRegionAlternates } from '@/lib/seo';
import ProductDetailClient from '@/app/product/[id]/ProductDetailClient';

export async function resolveProductByIdOrSlug(idOrSlug: string) {
  await connectToDatabase();
  const isObjectId = /^[a-f0-9]{24}$/i.test(idOrSlug);

  if (isObjectId) {
    const raw = await Product.findById(idOrSlug).lean();
    if (!raw) return { product: null, isLegacyObjectId: true };
    const sanitized = await sanitizeProductRecord(raw);
    return { product: sanitized, isLegacyObjectId: true };
  }

  const allProducts = await Product.find({}).lean();
  const matched = allProducts.find((p: any) => slugifyProduct(p.name) === idOrSlug);
  if (!matched) return { product: null, isLegacyObjectId: false };
  const sanitized = await sanitizeProductRecord(matched);
  return { product: sanitized, isLegacyObjectId: false };
}

export async function generateRegionalProductMetadata(
  id: string,
  region: StoreRegion
): Promise<Metadata> {
  try {
    const { product } = await resolveProductByIdOrSlug(id);
    if (!product) {
      return {
        title: 'Product Not Found',
      };
    }

    const displayName = formatProductDisplayName(product.name);
    const slug = slugifyProduct(product.name);
    const inPath = `/product/${slug}`;
    const canonicalUrl = `${SITE_BASE_URL}${buildRegionPath(inPath, region)}`;
    const priceText = product.price
      ? formatRegionPrice(product.price, region, product.priceSgd)
      : '';
    const mrpText =
      product.mrp && product.mrp > product.price
        ? ` (${region === 'SG' ? 'RRP' : 'MRP'}: ${formatRegionPrice(product.mrp, region, product.mrpSgd)})`
        : '';

    const description =
      region === 'SG'
        ? `Buy ${displayName} online in Singapore for ${priceText}${mrpText}. 100% pure lab-tested farm produce from Kanyakumari, Western Ghats.`
        : `Buy ${displayName} online for ${priceText}${mrpText}. 100% pure farmgate produce from Kanyakumari, Western Ghats. Express delivery & GST billing.`;

    const ogImage =
      product.image && (product.image.startsWith('http') || product.image.startsWith('/'))
        ? product.image
        : '/images/beeshub-logo.png';

    return {
      title: region === 'SG' ? `${displayName} Singapore` : displayName,
      description,
      alternates: buildRegionAlternates(inPath, region, true),
      openGraph: {
        title: `${displayName} | BeesHub Farmland${region === 'SG' ? ' Singapore' : ''}`,
        description,
        url: canonicalUrl,
        siteName:
          region === 'SG'
            ? 'Bees Hub Farmland Singapore'
            : 'BEES HUB FARMLAND PRIVATE LIMITED',
        images: [{ url: ogImage, width: 800, height: 800, alt: displayName }],
        locale: region === 'SG' ? 'en_SG' : 'en_IN',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${displayName} | BeesHub Farmland`,
        description,
        images: [ogImage],
      },
    };
  } catch {
    return {
      title: 'Pure Organic Produce',
    };
  }
}

export async function RegionalProductPage({
  id,
  region,
}: {
  id: string;
  region: StoreRegion;
}) {
  const { product, isLegacyObjectId } = await resolveProductByIdOrSlug(id);

  if (!product) {
    notFound();
  }

  const slug = slugifyProduct(product.name);
  if (isLegacyObjectId && slug && slug !== id) {
    permanentRedirect(buildRegionPath(`/product/${slug}`, region));
  }

  const initialData = await getServerStoreData(region);
  const displayName = formatProductDisplayName(product.name);
  const canonicalUrl = `${SITE_BASE_URL}${buildRegionPath(`/product/${slug}`, region)}`;
  const productImageUrl =
    product.image && product.image.startsWith('http')
      ? product.image
      : `${SITE_BASE_URL}${
          product.image && product.image.startsWith('/') ? product.image : '/images/beeshub-logo.png'
        }`;

  const currency = region === 'SG' ? 'SGD' : 'INR';
  const sellerObj = {
    '@type': 'Organization',
    name:
      region === 'SG'
        ? 'Bees Hub Farmland Singapore'
        : 'BEES HUB FARMLAND PRIVATE LIMITED',
    telephone: '+919578784431',
  };

  const offers =
    Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants.map((v: any) => ({
          '@type': 'Offer',
          name: `${displayName} - ${v.name}`,
          price: region === 'SG' ? convertInrToSgd(v.price, v.priceSgd) : v.price,
          priceCurrency: currency,
          availability:
            v.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: canonicalUrl,
          itemCondition: 'https://schema.org/NewCondition',
          seller: sellerObj,
        }))
      : {
          '@type': 'Offer',
          price: region === 'SG' ? convertInrToSgd(product.price, product.priceSgd) : product.price,
          priceCurrency: currency,
          availability:
            product.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: canonicalUrl,
          itemCondition: 'https://schema.org/NewCondition',
          seller: sellerObj,
        };

  const homeUrl = `${SITE_BASE_URL}${buildRegionPath('/', region)}`;
  const shopUrl = `${SITE_BASE_URL}${buildRegionPath('/shop', region)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: displayName,
        description: product.description,
        image: productImageUrl,
        brand: {
          '@type': 'Brand',
          name: 'BeesHub Farmland',
        },
        category: product.category || 'Organic Farm Produce',
        sku: String(product._id),
        offers,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement:
          region === 'SG'
            ? [
                { '@type': 'ListItem', position: 1, name: 'Shop', item: shopUrl },
                { '@type': 'ListItem', position: 2, name: displayName, item: canonicalUrl },
              ]
            : [
                { '@type': 'ListItem', position: 1, name: 'Home', item: homeUrl },
                { '@type': 'ListItem', position: 2, name: 'Shop', item: shopUrl },
                { '@type': 'ListItem', position: 3, name: displayName, item: canonicalUrl },
              ],
      },
    ],
  };

  const relatedProducts = (initialData.products || [])
    .filter((p: any) => String(p._id) !== String(product._id))
    .slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StoreProvider initialData={initialData} region={region}>
        <ProductDetailClient
          product={JSON.parse(JSON.stringify(product))}
          relatedProducts={relatedProducts}
        />
      </StoreProvider>
    </>
  );
}

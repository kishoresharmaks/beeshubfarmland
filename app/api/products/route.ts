import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { processAndSaveImage } from '@/lib/imageStorage';
import { sanitizeProductRecord } from '@/lib/serverCatalog';
import { normalizeProductVariants, parseOptionalPositivePrice } from '@/lib/regionConfig';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('search');
    const category = searchParams.get('category');

    let filter: any = {};
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ];
    }
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Ensure database indexes exist
    try {
      await Product.createIndexes();
    } catch (idxErr) {
      // Ignore index creation warnings if already created
    }

    // Use indexed sort, allowDiskUse(true), and .lean() for maximum performance
    const rawProducts = await Product.find(filter).sort({ createdAt: -1 }).allowDiskUse(true).lean();
    const products = await Promise.all(rawProducts.map(sanitizeProductRecord));
    
    return NextResponse.json(
      { success: true, count: products.length, data: products },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  // F-02: Require valid administrator authentication
  if (!isAuthenticatedAdmin(request)) {
    return unauthenticatedResponse();
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Request body must be valid JSON' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, message: 'Request body must be a JSON object' },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const { name, description, image, homepageImage, mrp, price, mrpSgd, priceSgd, quantity, gst, category, subcategory, brand, variants, showOnHomepage, homepageOrder, coaUrl, b2bChecklist, b2bSupplyIndicators } = body;

    // Validation
    if (!name || !description || !image || mrp === undefined || price === undefined || quantity === undefined || gst === undefined) {
      return NextResponse.json(
        { success: false, message: 'Please provide all required product fields (name, description, image, mrp, price, quantity, gst)' },
        { status: 400 }
      );
    }

    const numMrp = Number(mrp);
    const numPrice = Number(price);
    const parsedMrpSgd = parseOptionalPositivePrice(mrpSgd);
    const parsedPriceSgd = parseOptionalPositivePrice(priceSgd);
    const numQuantity = Number(quantity);
    const numGst = Number(gst);

    const discount = numMrp > numPrice ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0;

    const formattedVariants = normalizeProductVariants(variants);

    const formattedChecklist = Array.isArray(b2bChecklist)
      ? b2bChecklist.map((item: any) => String(item).trim()).filter(Boolean)
      : [];

    const formattedSupplyIndicators = Array.isArray(b2bSupplyIndicators)
      ? b2bSupplyIndicators
          .map((item: any) => ({
            title: String(item.title || '').trim(),
            subtitle: String(item.subtitle || '').trim(),
            icon: String(item.icon || 'leaf').trim(),
          }))
          .filter((item: any) => item.title || item.subtitle)
      : [];

    // F-06: Optimize image payloads - convert base64 data URIs to static URLs
    const savedImageUrl = await processAndSaveImage(image, 'prod');
    const savedHomepageImageUrl =
      typeof homepageImage === 'string' && homepageImage.trim()
        ? await processAndSaveImage(homepageImage, 'prod-home')
        : '';

    const newProduct = await Product.create({
      name,
      description,
      image: savedImageUrl,
      homepageImage: savedHomepageImageUrl,
      mrp: numMrp,
      price: numPrice,
      ...(parsedMrpSgd !== undefined ? { mrpSgd: parsedMrpSgd } : {}),
      ...(parsedPriceSgd !== undefined ? { priceSgd: parsedPriceSgd } : {}),
      discount,
      quantity: numQuantity,
      gst: numGst,
      category: category || 'General',
      subcategory: typeof subcategory === 'string' ? subcategory.trim() : '',
      brand: typeof brand === 'string' ? brand.trim() : '',
      showOnHomepage: Boolean(showOnHomepage),
      homepageOrder:
        homepageOrder !== undefined && homepageOrder !== '' && Number.isFinite(Number(homepageOrder))
          ? Number(homepageOrder)
          : 0,
      coaUrl: typeof coaUrl === 'string' ? coaUrl.trim() : '',
      b2bChecklist: formattedChecklist,
      b2bSupplyIndicators: formattedSupplyIndicators,
      variants: formattedVariants,
    });

    await captureServerEvent(request, 'product_created', {
      product_id: String(newProduct._id),
      category: category || 'General',
      price: numPrice,
      initial_quantity: numQuantity,
      variant_count: formattedVariants.length,
    }, 'admin-catalog');

    return NextResponse.json(
      { success: true, message: 'Product created successfully', data: newProduct },
      { status: 201 }
    );
  } catch (error: any) {
    await captureServerException(request, error, 'admin-catalog');
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create product' },
      { status: 500 }
    );
  }
}

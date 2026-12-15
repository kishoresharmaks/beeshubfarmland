import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { processAndSaveImage } from '@/lib/imageStorage';
import { normalizeProductVariants, parseOptionalPositivePrice } from '@/lib/regionConfig';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const { id } = params;
    const product = await Product.findById(id).lean();
    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // F-02: Require administrator authentication
    if (!isAuthenticatedAdmin(request)) {
      return unauthenticatedResponse();
    }

    await connectToDatabase();
    const { id } = params;

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
      data: deletedProduct,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete product' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // F-02: Require administrator authentication
    if (!isAuthenticatedAdmin(request)) {
      return unauthenticatedResponse();
    }

    await connectToDatabase();
    const { id } = params;
    const body = await request.json();

    const unsetFields: Record<string, 1> = {};

    if (body.mrp !== undefined || body.price !== undefined) {
      const m = Number(body.mrp ?? 0);
      const p = Number(body.price ?? 0);
      body.discount = m > 0 && p > 0 && m > p ? Math.round(((m - p) / m) * 100) : 0;
    }

    if ('mrpSgd' in body) {
      const parsedMrpSgd = parseOptionalPositivePrice(body.mrpSgd);
      if (parsedMrpSgd !== undefined) {
        body.mrpSgd = parsedMrpSgd;
      } else {
        delete body.mrpSgd;
        unsetFields.mrpSgd = 1;
      }
    }

    if ('priceSgd' in body) {
      const parsedPriceSgd = parseOptionalPositivePrice(body.priceSgd);
      if (parsedPriceSgd !== undefined) {
        body.priceSgd = parsedPriceSgd;
      } else {
        delete body.priceSgd;
        unsetFields.priceSgd = 1;
      }
    }

    if (Array.isArray(body.variants)) {
      body.variants = normalizeProductVariants(body.variants);
    }

    // F-06: Optimize image payloads if base64 provided
    if (body.image) {
      body.image = await processAndSaveImage(body.image, 'prod');
    }
    if (body.homepageImage !== undefined) {
      body.homepageImage =
        typeof body.homepageImage === 'string' && body.homepageImage.trim()
          ? await processAndSaveImage(body.homepageImage, 'prod-home')
          : '';
    }

    if (body.subcategory !== undefined) {
      body.subcategory = typeof body.subcategory === 'string' ? body.subcategory.trim() : '';
    }
    if (body.brand !== undefined) {
      body.brand = typeof body.brand === 'string' ? body.brand.trim() : '';
    }
    if (body.showOnHomepage !== undefined) {
      body.showOnHomepage = Boolean(body.showOnHomepage);
    }
    if (body.homepageOrder !== undefined) {
      const parsedOrder = Number(body.homepageOrder);
      body.homepageOrder = Number.isFinite(parsedOrder) ? parsedOrder : 0;
    }
    if (body.coaUrl !== undefined) {
      body.coaUrl = typeof body.coaUrl === 'string' ? body.coaUrl.trim() : '';
    }
    if (body.b2bChecklist !== undefined) {
      body.b2bChecklist = Array.isArray(body.b2bChecklist)
        ? body.b2bChecklist.map((item: any) => String(item).trim()).filter(Boolean)
        : [];
    }
    if (body.b2bSupplyIndicators !== undefined) {
      body.b2bSupplyIndicators = Array.isArray(body.b2bSupplyIndicators)
        ? body.b2bSupplyIndicators
            .map((item: any) => ({
              title: String(item.title || '').trim(),
              subtitle: String(item.subtitle || '').trim(),
              icon: String(item.icon || 'leaf').trim(),
            }))
            .filter((item: any) => item.title || item.subtitle)
        : [];
    }

    const updateQuery: Record<string, any> = { $set: body };
    if (Object.keys(unsetFields).length > 0) {
      updateQuery.$unset = unsetFields;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateQuery, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update product' },
      { status: 500 }
    );
  }
}

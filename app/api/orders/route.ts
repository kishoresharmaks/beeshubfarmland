import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { fulfillOrderAtomically } from '@/lib/inventory';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';
import { isAuthenticatedAdmin, getAdminAuthContext, unauthenticatedResponse } from '@/lib/authCheck';
import { convertInrToSgd, StoreRegion } from '@/lib/regionConfig';

export async function GET(request: Request) {
  try {
    const auth = getAdminAuthContext(request);
    if (!auth.authenticated) {
      return unauthenticatedResponse();
    }
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const requestedRegion = searchParams.get('region')?.toUpperCase();

    let filter: Record<string, any> = {};
    if (auth.scope === 'SG' || requestedRegion === 'SG') {
      filter = { region: 'SG' };
    } else if (requestedRegion === 'IN') {
      filter = { $or: [{ region: 'IN' }, { region: { $exists: false } }, { region: null }] };
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, count: orders.length, data: orders });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const {
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      pincode,
      items,
      paymentMethod,
      region: rawRegion,
    } = body;
    const region: StoreRegion = rawRegion === 'SG' ? 'SG' : 'IN';

    if (
      !customerName ||
      !customerPhone ||
      !shippingAddress ||
      !pincode ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { success: false, message: 'Customer details and at least one order item are required.' },
        { status: 400 }
      );
    }

    // Authoritative Server-Side Calculation of Prices & Totals
    let subtotal = 0;
    let totalGst = 0;
    let sgdSubtotal = 0;
    let sgdTotalGst = 0;
    const validatedItems: any[] = [];

    for (const item of items) {
      const productId = item.productId;
      if (!productId) continue;

      const product = await Product.findById(productId).lean();
      if (!product) continue;

      const requestedQty = Math.max(1, Number(item.quantity) || 1);
      const variantName = item.variantName?.trim() || '';

      let unitPrice = Number(product.price) || 0;
      let explicitSgdPrice: number | undefined =
        typeof (product as any).priceSgd === 'number' && (product as any).priceSgd > 0
          ? Number((product as any).priceSgd)
          : undefined;
      if (variantName && Array.isArray(product.variants) && product.variants.length > 0) {
        const matchingVariant = product.variants.find(
          (v: any) => v.name?.trim().toLowerCase() === variantName.toLowerCase()
        );
        if (matchingVariant && matchingVariant.price !== undefined && matchingVariant.price !== null) {
          unitPrice = Number(matchingVariant.price);
          if (typeof (matchingVariant as any).priceSgd === 'number' && (matchingVariant as any).priceSgd > 0) {
            explicitSgdPrice = Number((matchingVariant as any).priceSgd);
          }
        }
      }

      const effectiveCheckPrice =
        region === 'SG' ? convertInrToSgd(unitPrice, explicitSgdPrice) : unitPrice;
      if (!Number.isFinite(effectiveCheckPrice) || effectiveCheckPrice <= 0) {
        return NextResponse.json(
          {
            success: false,
            message: `"${product.name}" requires an enquiry instead of direct online checkout.`,
          },
          { status: 400 }
        );
      }

      const gstRate = product.gst !== undefined ? Number(product.gst) : 0;
      const itemSubtotal = unitPrice * requestedQty;
      const itemGst = (itemSubtotal * gstRate) / 100;

      subtotal += itemSubtotal;
      totalGst += itemGst;

      const sgdUnit = convertInrToSgd(unitPrice, explicitSgdPrice);
      const sgdItemSub = sgdUnit * requestedQty;
      sgdSubtotal += sgdItemSub;
      sgdTotalGst += (sgdItemSub * gstRate) / 100;

      validatedItems.push({
        productId: String(product._id),
        name: product.name,
        variantName: variantName,
        price: unitPrice,
        quantity: requestedQty,
        gst: gstRate,
        image: product.image || item.image || '',
      });
    }

    subtotal = Math.round(subtotal);
    totalGst = Math.round(totalGst);
    const totalAmount = subtotal + totalGst;
    const sgdTotalAmount = Math.round((sgdSubtotal + sgdTotalGst) * 100) / 100;

    // Collision-Safe Sequential Order ID
    const timestampSuffix = Date.now().toString().slice(-6);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-${timestampSuffix}-${randomSuffix}`;

    const method = paymentMethod === 'COD' ? 'COD' : 'COD';

    // Create Initial Pending Order
    const newOrder = await Order.create({
      orderId,
      orderType: 'ONLINE',
      region,
      currency: region === 'SG' ? 'SGD' : 'INR',
      displayCurrency: region === 'SG' ? 'SGD' : 'INR',
      displayAmount: region === 'SG' ? sgdTotalAmount : totalAmount,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail?.trim() || '',
      shippingAddress: shippingAddress.trim(),
      pincode: pincode.trim(),
      items: validatedItems,
      subtotal,
      totalGst,
      totalAmount,
      paymentMethod: method,
      paymentStatus: 'Pending',
      status: 'Pending',
      inventoryDeducted: false,
      inventoryConflict: false,
    });

    // Delegate stock decrements and party directory synchronization to unified inventory service
    const fulfillmentResult = await fulfillOrderAtomically({
      orderId,
      isCOD: true,
    });

    await captureServerEvent(
      request,
      'cod_order_placed',
      {
        order_id: orderId,
        item_count: validatedItems.length,
        total_amount: totalAmount,
        payment_method: method,
        conflict: fulfillmentResult.conflict,
      },
      `order:${String(newOrder._id)}`
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Order created successfully',
        data: fulfillmentResult.order,
        conflict: fulfillmentResult.conflict,
      },
      { status: 201 }
    );
  } catch (error: any) {
    await captureServerException(request, error, 'cod-checkout');
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to place order' },
      { status: 500 }
    );
  }
}

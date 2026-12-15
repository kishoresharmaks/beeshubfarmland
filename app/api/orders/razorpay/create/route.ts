import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import Settings from '@/models/Settings';
import { createRazorpayOrder, getRazorpayKeys, RazorpayConfigError } from '@/lib/razorpay';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';
import { convertInrToSgd, StoreRegion } from '@/lib/regionConfig';

export async function POST(request: NextRequest) {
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

    // 1. Check Store Settings: verify online payments are enabled
    const settingsKey = region === 'SG' ? 'sg' : 'global';
    const settings =
      (await Settings.findOne({ key: settingsKey }).lean()) ||
      (region === 'SG' ? await Settings.findOne({ key: 'global' }).lean() : null);
    const isOnlinePaymentEnabled =
      settings?.enableOnlinePayment ?? settings?.enableUPI ?? true;

    if (!isOnlinePaymentEnabled) {
      return NextResponse.json(
        {
          success: false,
          message: 'Online payment is currently disabled by store administration. Please choose Cash on Delivery.',
        },
        { status: 403 }
      );
    }

    // 2. Authoritative Server-Side Pricing & Inventory Pre-check
    let subtotal = 0;
    let totalGst = 0;
    let sgdSubtotal = 0;
    let sgdTotalGst = 0;
    const validatedItems: any[] = [];

    for (const item of items) {
      const productId = item.productId;
      if (!productId) {
        return NextResponse.json(
          { success: false, message: 'Invalid item: missing product identifier.' },
          { status: 400 }
        );
      }

      const product = await Product.findById(productId).lean();
      if (!product) {
        return NextResponse.json(
          { success: false, message: `Product not found for ID: ${productId}` },
          { status: 404 }
        );
      }

      const requestedQty = Math.max(1, Number(item.quantity) || 1);
      const variantName = item.variantName?.trim() || '';

      // Determine authoritative price and check stock
      let unitPrice = Number(product.price) || 0;
      let explicitSgdPrice: number | undefined =
        typeof (product as any).priceSgd === 'number' && (product as any).priceSgd > 0
          ? Number((product as any).priceSgd)
          : undefined;
      let availableStock = Number(product.quantity) || 0;

      if (variantName && Array.isArray(product.variants) && product.variants.length > 0) {
        const matchingVariant = product.variants.find(
          (v: any) => v.name?.trim().toLowerCase() === variantName.toLowerCase()
        );

        if (!matchingVariant) {
          return NextResponse.json(
            { success: false, message: `Selected variant "${variantName}" not found for product "${product.name}".` },
            { status: 400 }
          );
        }

        unitPrice =
          matchingVariant.price !== undefined && matchingVariant.price !== null
            ? Number(matchingVariant.price)
            : unitPrice;
        if (typeof (matchingVariant as any).priceSgd === 'number' && (matchingVariant as any).priceSgd > 0) {
          explicitSgdPrice = Number((matchingVariant as any).priceSgd);
        }
        availableStock = Number(matchingVariant.quantity) || 0;
      }

      const effectiveCheckPrice =
        region === 'SG' ? convertInrToSgd(unitPrice, explicitSgdPrice) : unitPrice;
      if (!Number.isFinite(effectiveCheckPrice) || effectiveCheckPrice <= 0) {
        return NextResponse.json(
          {
            success: false,
            message: `"${product.name}" requires an enquiry instead of online checkout.`,
          },
          { status: 400 }
        );
      }

      if (availableStock < requestedQty) {
        return NextResponse.json(
          {
            success: false,
            message: `Insufficient stock for "${product.name}"${variantName ? ` (${variantName})` : ''}. Available: ${availableStock}, Requested: ${requestedQty}.`,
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
      const sgdItemGst = (sgdItemSub * gstRate) / 100;
      sgdSubtotal += sgdItemSub;
      sgdTotalGst += sgdItemGst;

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

    if (totalAmount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid order amount.' },
        { status: 400 }
      );
    }

    // 3. Collision-Resistant Sequential Order ID
    const timestampSuffix = Date.now().toString().slice(-6);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-${timestampSuffix}-${randomSuffix}`;

    // 4. Create Gateway Order with Razorpay
    const { keyId } = getRazorpayKeys();
    const useSgdInRazorpay =
      region === 'SG' && process.env.RAZORPAY_SG_CURRENCY?.toUpperCase() === 'SGD';
    const rzpCurrency: 'INR' | 'SGD' = useSgdInRazorpay ? 'SGD' : 'INR';
    const chargeAmount = useSgdInRazorpay ? sgdTotalAmount : totalAmount;

    const rzpOrder = await createRazorpayOrder({
      amount: chargeAmount,
      currency: rzpCurrency,
      receipt: orderId,
      notes: {
        orderId,
        region,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
      },
    });

    // 5. Persist Pending Order in Database (Inventory is NOT yet decremented)
    const newOrder = await Order.create({
      orderId,
      orderType: 'ONLINE',
      region,
      currency: rzpCurrency,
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
      paymentMethod: 'RAZORPAY',
      paymentStatus: 'Pending',
      status: 'Pending',
      razorpayOrderId: rzpOrder.id,
      inventoryDeducted: false,
      inventoryConflict: false,
    });

    // 6. PostHog Telemetry Tracking
    await captureServerEvent(
      request,
      'razorpay_order_created',
      {
        orderId,
        region,
        razorpayOrderId: rzpOrder.id,
        amount: chargeAmount,
        currency: rzpCurrency,
        itemCount: validatedItems.length,
      },
      `order:${String(newOrder._id)}`
    );

    return NextResponse.json({
      success: true,
      orderId,
      razorpayOrderId: rzpOrder.id,
      amount: chargeAmount,
      amountInPaise: rzpOrder.amount,
      currency: rzpCurrency,
      displayCurrency: region === 'SG' ? 'SGD' : 'INR',
      displayAmount: region === 'SG' ? sgdTotalAmount : totalAmount,
      keyId,
    });
  } catch (error: any) {
    console.error('Error in /api/orders/razorpay/create:', error);
    const isConfigError = error instanceof RazorpayConfigError;
    await captureServerException(request, error, 'razorpay-order-create', {
      route: '/api/orders/razorpay/create',
      razorpay_http_status: isConfigError ? error.httpStatus : undefined,
    });

    if (isConfigError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Online payment is temporarily unavailable. Please choose Cash on Delivery or try again later.',
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { success: false, message: error.message || 'Failed to initiate online payment order.' },
      { status: 500 }
    );
  }
}

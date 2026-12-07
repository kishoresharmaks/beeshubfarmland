import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Category from '@/models/Category';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';

export async function GET() {
  try {
    await connectToDatabase();
    const categories = await Category.find({}).sort({ homepageOrder: 1, name: 1 });
    return NextResponse.json({ success: true, count: categories.length, data: categories });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // F-02: Require administrator authentication
    if (!isAuthenticatedAdmin(request)) {
      return unauthenticatedResponse();
    }

    await connectToDatabase();
    const { name, parentId, showOnHomepage, homepageOrder } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'Category name is required' },
        { status: 400 }
      );
    }

    const normalizedParentId = parentId && String(parentId).trim() ? String(parentId).trim() : null;
    const existing = await Category.findOne({ name: name.trim(), parentId: normalizedParentId });
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Category already exists under this parent' },
        { status: 400 }
      );
    }

    const category = await Category.create({
      name: name.trim(),
      parentId: normalizedParentId,
      showOnHomepage: Boolean(showOnHomepage),
      homepageOrder: Number.isFinite(Number(homepageOrder)) ? Number(homepageOrder) : 0,
    });
    return NextResponse.json(
      { success: true, message: 'Category created successfully', data: category },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create category' },
      { status: 500 }
    );
  }
}

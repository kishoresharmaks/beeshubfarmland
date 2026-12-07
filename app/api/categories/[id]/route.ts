import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Category from '@/models/Category';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';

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

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Category not found' },
        { status: 404 }
      );
    }

    await Category.updateMany({ parentId: id }, { $set: { parentId: null } });

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully',
      data: deleted,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete category' },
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

    const updateFields: Record<string, any> = {};
    if (body.name !== undefined) {
      if (!String(body.name).trim()) {
        return NextResponse.json(
          { success: false, message: 'Category name is required' },
          { status: 400 }
        );
      }
      updateFields.name = String(body.name).trim();
    }
    if (body.parentId !== undefined) {
      updateFields.parentId = body.parentId && String(body.parentId).trim() ? String(body.parentId).trim() : null;
    }
    if (body.showOnHomepage !== undefined) {
      updateFields.showOnHomepage = Boolean(body.showOnHomepage);
    }
    if (body.homepageOrder !== undefined) {
      updateFields.homepageOrder = Number.isFinite(Number(body.homepageOrder))
        ? Number(body.homepageOrder)
        : 0;
    }

    if (Object.keys(updateFields).length === 0) {
      return NextResponse.json(
        { success: false, message: 'No fields provided to update' },
        { status: 400 }
      );
    }

    const updated = await Category.findByIdAndUpdate(
      id,
      updateFields,
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Category updated successfully',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update category' },
      { status: 500 }
    );
  }
}

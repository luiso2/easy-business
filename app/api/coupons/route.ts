import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

// Get business ID from the authenticated user
async function getBusinessId() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token');
    
    if (!token) {
      // For development/testing, return a default business ID
      const firstBusiness = await prisma.businesses.findFirst();
      return firstBusiness?.id || null;
    }

    const decoded = jwt.verify(token.value, process.env.JWT_SECRET || 'super-secret-jwt-key-for-development-only') as any;
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId }
    });
    return user?.business_id;
  } catch (error) {
    // For development, return first business ID
    const firstBusiness = await prisma.businesses.findFirst();
    return firstBusiness?.id || null;
  }
}

// Generate unique coupon code
function generateCouponCode(prefix = 'SAVE'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = prefix;
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function GET(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json({
        coupons: [],
        total: 0
      });
    }

    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');
    const platform = searchParams.get('platform');
    const customerId = searchParams.get('customerId');

    // Build filter conditions
    const where: any = {
      business_id: businessId
    };
    
    if (active !== null) {
      where.is_active = active === 'true';
    }
    
    if (platform) {
      where.platform = platform;
    }
    
    if (customerId) {
      where.customer_id = customerId;
    }

    // Fetch coupons from database
    const coupons = await prisma.coupons.findMany({
      where,
      include: {
        customers: true,
        users: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Transform coupons to match frontend expectations
    const transformedCoupons = coupons.map(c => ({
      id: c.id,
      code: c.code,
      type: c.type,
      value: c.value,
      minAmount: c.min_amount,
      maxUses: c.max_uses,
      usedCount: c.used_count,
      expiresAt: c.expires_at,
      platform: c.platform,
      platformCouponId: c.platform_coupon_id,
      isActive: c.is_active,
      customer: c.customers,
      employee: c.users,
      createdAt: c.created_at,
      updatedAt: c.updated_at
    }));

    return NextResponse.json({
      coupons: transformedCoupons,
      total: transformedCoupons.length
    });

  } catch (error) {
    console.error('Error fetching coupons:', error);
    return NextResponse.json({
      coupons: [],
      total: 0,
      error: 'Failed to fetch coupons'
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    
    // Generate code if not provided
    const code = body.code || generateCouponCode(body.type === 'percentage' ? 'SAVE' : 'FLAT');
    
    // Check if code already exists
    const existingCoupon = await prisma.coupons.findUnique({
      where: {
        business_id_code: {
          business_id: businessId,
          code: code
        }
      }
    });
    
    if (existingCoupon) {
      return NextResponse.json(
        { error: 'Coupon code already exists' },
        { status: 400 }
      );
    }
    
    // Create coupon in database
    const newCoupon = await prisma.coupons.create({
      data: {
        business_id: businessId,
        code: code,
        type: body.type || 'percentage',
        value: body.value || 10,
        min_amount: body.minAmount,
        max_uses: body.maxUses,
        expires_at: body.expiresAt ? new Date(body.expiresAt) : null,
        platform: body.platform || 'shopify',
        platform_coupon_id: body.platformCouponId,
        is_active: body.isActive !== undefined ? body.isActive : true,
        customer_id: body.customerId,
        employee_id: body.employeeId
      },
      include: {
        customers: true,
        users: true
      }
    });

    // Transform to match frontend expectations
    const transformedCoupon = {
      id: newCoupon.id,
      code: newCoupon.code,
      type: newCoupon.type,
      value: newCoupon.value,
      minAmount: newCoupon.min_amount,
      maxUses: newCoupon.max_uses,
      usedCount: newCoupon.used_count,
      expiresAt: newCoupon.expires_at,
      platform: newCoupon.platform,
      platformCouponId: newCoupon.platform_coupon_id,
      isActive: newCoupon.is_active,
      customer: newCoupon.customers,
      employee: newCoupon.users,
      createdAt: newCoupon.created_at,
      updatedAt: newCoupon.updated_at
    };

    return NextResponse.json({
      success: true,
      coupon: transformedCoupon
    });

  } catch (error) {
    console.error('Error creating coupon:', error);
    return NextResponse.json(
      { error: 'Failed to create coupon' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { id, ...updates } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Coupon ID is required' },
        { status: 400 }
      );
    }
    
    // Prepare update data
    const updateData: any = {};
    if (updates.code !== undefined) updateData.code = updates.code;
    if (updates.type !== undefined) updateData.type = updates.type;
    if (updates.value !== undefined) updateData.value = updates.value;
    if (updates.minAmount !== undefined) updateData.min_amount = updates.minAmount;
    if (updates.maxUses !== undefined) updateData.max_uses = updates.maxUses;
    if (updates.expiresAt !== undefined) updateData.expires_at = updates.expiresAt ? new Date(updates.expiresAt) : null;
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
    if (updates.platformCouponId !== undefined) updateData.platform_coupon_id = updates.platformCouponId;
    
    // Update coupon in database
    const updatedCoupon = await prisma.coupons.update({
      where: { 
        id,
        business_id: businessId // Ensure user can only update their own coupons
      },
      data: updateData,
      include: {
        customers: true,
        users: true
      }
    });
    
    // Transform to match frontend expectations
    const transformedCoupon = {
      id: updatedCoupon.id,
      code: updatedCoupon.code,
      type: updatedCoupon.type,
      value: updatedCoupon.value,
      minAmount: updatedCoupon.min_amount,
      maxUses: updatedCoupon.max_uses,
      usedCount: updatedCoupon.used_count,
      expiresAt: updatedCoupon.expires_at,
      platform: updatedCoupon.platform,
      platformCouponId: updatedCoupon.platform_coupon_id,
      isActive: updatedCoupon.is_active,
      customer: updatedCoupon.customers,
      employee: updatedCoupon.users,
      createdAt: updatedCoupon.created_at,
      updatedAt: updatedCoupon.updated_at
    };
    
    return NextResponse.json({
      success: true,
      coupon: transformedCoupon
    });

  } catch (error: any) {
    console.error('Error updating coupon:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Coupon not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update coupon' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Coupon ID is required' },
        { status: 400 }
      );
    }
    
    // Delete coupon from database
    const deletedCoupon = await prisma.coupons.delete({
      where: { 
        id,
        business_id: businessId // Ensure user can only delete their own coupons
      }
    });
    
    return NextResponse.json({
      success: true,
      coupon: deletedCoupon
    });

  } catch (error: any) {
    console.error('Error deleting coupon:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Coupon not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to delete coupon' },
      { status: 500 }
    );
  }
}
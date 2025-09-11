import { NextRequest, NextResponse } from 'next/server';
import {
  createShopifyDiscount,
  getShopifyDiscounts,
  deleteShopifyDiscount,
  generateDiscountCode,
} from '@/lib/shopify';

// GET - Fetch all discount codes from Shopify
export async function GET() {
  try {
    if (!process.env.SHOPIFY_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: 'Shopify not configured' },
        { status: 503 }
      );
    }

    const discounts = await getShopifyDiscounts();
    
    // Format discounts for the frontend
    const formattedDiscounts = discounts.map((discount: any) => ({
      id: discount.id,
      code: discount.code,
      priceRuleId: discount.priceRule?.id,
      title: discount.priceRule?.title,
      value: Math.abs(parseFloat(discount.priceRule?.value || '0')),
      valueType: discount.priceRule?.value_type,
      startsAt: discount.priceRule?.starts_at,
      endsAt: discount.priceRule?.ends_at,
      usageLimit: discount.priceRule?.usage_limit,
      usageCount: discount.usage_count || 0,
      oncePerCustomer: discount.priceRule?.once_per_customer,
      minimumAmount: discount.priceRule?.prerequisite_subtotal_range?.greater_than_or_equal_to,
      status: getDiscountStatus(discount.priceRule),
      createdAt: discount.created_at,
      updatedAt: discount.updated_at,
    }));

    return NextResponse.json({
      success: true,
      discounts: formattedDiscounts,
    });
  } catch (error: any) {
    console.error('Error fetching Shopify discounts:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch discounts',
        message: error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

// POST - Create a new discount code in Shopify
export async function POST(request: NextRequest) {
  try {
    if (!process.env.SHOPIFY_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: 'Shopify not configured' },
        { status: 503 }
      );
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.code || !body.value || !body.valueType) {
      return NextResponse.json(
        { error: 'Missing required fields: code, value, valueType' },
        { status: 400 }
      );
    }

    // Generate code if needed
    const code = body.code || generateDiscountCode();
    
    // Create discount in Shopify
    const result = await createShopifyDiscount(
      code,
      body.value,
      body.valueType,
      body.expiresAt ? new Date(body.expiresAt) : undefined,
      body.usageLimit,
      body.minimumAmount
    );

    return NextResponse.json({
      success: true,
      discount: {
        id: result.discountCode.id,
        code: result.discountCode.code,
        priceRuleId: result.priceRule.id,
        title: result.priceRule.title,
        value: Math.abs(parseFloat(result.priceRule.value)),
        valueType: result.priceRule.value_type,
        startsAt: result.priceRule.starts_at,
        endsAt: result.priceRule.ends_at,
        usageLimit: result.priceRule.usage_limit,
        minimumAmount: result.priceRule.prerequisite_subtotal_range?.greater_than_or_equal_to,
      },
    });
  } catch (error: any) {
    console.error('Error creating Shopify discount:', error);
    return NextResponse.json(
      {
        error: 'Failed to create discount',
        message: error?.response?.data?.errors || error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete a discount code from Shopify
export async function DELETE(request: NextRequest) {
  try {
    if (!process.env.SHOPIFY_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: 'Shopify not configured' },
        { status: 503 }
      );
    }

    const { priceRuleId } = await request.json();
    
    if (!priceRuleId) {
      return NextResponse.json(
        { error: 'Price rule ID is required' },
        { status: 400 }
      );
    }

    await deleteShopifyDiscount(priceRuleId);

    return NextResponse.json({
      success: true,
      message: 'Discount deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting Shopify discount:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete discount',
        message: error?.response?.data?.errors || error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

// Helper function to determine discount status
function getDiscountStatus(priceRule: any): string {
  if (!priceRule) return 'unknown';
  
  const now = new Date();
  const startsAt = priceRule.starts_at ? new Date(priceRule.starts_at) : null;
  const endsAt = priceRule.ends_at ? new Date(priceRule.ends_at) : null;
  
  if (startsAt && startsAt > now) {
    return 'scheduled';
  }
  
  if (endsAt && endsAt < now) {
    return 'expired';
  }
  
  return 'active';
}
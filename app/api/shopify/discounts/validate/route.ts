import { NextRequest, NextResponse } from 'next/server';
import { validateShopifyDiscount } from '@/lib/shopify';

// POST - Validate a discount code
export async function POST(request: NextRequest) {
  try {
    if (!process.env.SHOPIFY_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: 'Shopify not configured' },
        { status: 503 }
      );
    }

    const { code } = await request.json();
    
    if (!code) {
      return NextResponse.json(
        { error: 'Discount code is required' },
        { status: 400 }
      );
    }

    const validation = await validateShopifyDiscount(code);

    if (!validation.valid) {
      return NextResponse.json(
        {
          valid: false,
          message: validation.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      discount: {
        code: validation.discount.code,
        value: validation.value,
        valueType: validation.valueType,
        usageCount: validation.discount.usage_count,
        usageLimit: validation.discount.priceRule?.usage_limit,
      },
    });
  } catch (error: any) {
    console.error('Error validating Shopify discount:', error);
    return NextResponse.json(
      {
        error: 'Failed to validate discount',
        message: error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

// GET - Fetch all coupons from Stripe
export async function GET() {
  try {
    // Fetch coupons from Stripe
    const coupons = await stripe.coupons.list({
      limit: 100,
    });

    // Fetch promotion codes for each coupon
    const couponsWithCodes = await Promise.all(
      coupons.data.map(async (coupon) => {
        const promotionCodes = await stripe.promotionCodes.list({
          coupon: coupon.id,
          limit: 10,
        });

        return {
          id: coupon.id,
          name: coupon.name,
          percentOff: coupon.percent_off,
          amountOff: coupon.amount_off,
          currency: coupon.currency,
          duration: coupon.duration,
          durationInMonths: coupon.duration_in_months,
          maxRedemptions: coupon.max_redemptions,
          timesRedeemed: coupon.times_redeemed,
          redeemBy: coupon.redeem_by,
          valid: coupon.valid,
          created: coupon.created,
          metadata: coupon.metadata,
          promotionCodes: promotionCodes.data.map((code: any) => ({
            id: code.id,
            code: code.code,
            active: code.active,
            maxRedemptions: code.max_redemptions,
            timesRedeemed: code.times_redeemed,
            expiresAt: code.expires_at,
            minimumAmount: code.minimum_amount,
            minimumAmountCurrency: code.minimum_amount_currency,
          })),
        };
      })
    );

    return NextResponse.json({
      success: true,
      coupons: couponsWithCodes,
    });
  } catch (error: any) {
    console.error('Error fetching Stripe coupons:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch coupons',
        message: error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

// POST - Create a new coupon in Stripe
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.code) {
      return NextResponse.json(
        { error: 'Coupon code is required' },
        { status: 400 }
      );
    }

    // Create coupon parameters
    const couponParams: any = {
      name: body.name || body.code,
      metadata: body.metadata || {},
    };

    // Set discount type and value
    if (body.valueType === 'percentage') {
      couponParams.percent_off = body.value;
    } else {
      couponParams.amount_off = Math.round(body.value * 100); // Convert to cents
      couponParams.currency = body.currency || 'usd';
    }

    // Set duration
    if (body.duration === 'repeating' && body.durationInMonths) {
      couponParams.duration = 'repeating';
      couponParams.duration_in_months = body.durationInMonths;
    } else if (body.duration === 'once') {
      couponParams.duration = 'once';
    } else {
      couponParams.duration = 'forever';
    }

    // Set expiration
    if (body.expiresAt) {
      const expiresAt = new Date(body.expiresAt);
      couponParams.redeem_by = Math.floor(expiresAt.getTime() / 1000);
    }

    // Set usage limit
    if (body.usageLimit) {
      couponParams.max_redemptions = body.usageLimit;
    }

    // Create the coupon
    const coupon = await stripe.coupons.create(couponParams);

    // Create a promotion code for the coupon
    const promotionCodeParams: any = {
      coupon: coupon.id,
      code: body.code.toUpperCase(),
    };

    // Set promotion code restrictions
    if (body.minimumAmount) {
      promotionCodeParams.restrictions = {
        minimum_amount: Math.round(body.minimumAmount * 100), // Convert to cents
        minimum_amount_currency: body.currency || 'usd',
      };
    }

    if (body.firstTimeTransaction) {
      promotionCodeParams.restrictions = {
        ...promotionCodeParams.restrictions,
        first_time_transaction: true,
      };
    }

    if (body.promotionExpiresAt) {
      const expiresAt = new Date(body.promotionExpiresAt);
      promotionCodeParams.expires_at = Math.floor(expiresAt.getTime() / 1000);
    }

    if (body.promotionMaxRedemptions) {
      promotionCodeParams.max_redemptions = body.promotionMaxRedemptions;
    }

    const promotionCode = await stripe.promotionCodes.create(promotionCodeParams);

    return NextResponse.json({
      success: true,
      coupon: {
        id: coupon.id,
        name: coupon.name,
        percentOff: coupon.percent_off,
        amountOff: coupon.amount_off,
        currency: coupon.currency,
        duration: coupon.duration,
        valid: coupon.valid,
        promotionCode: {
          id: promotionCode.id,
          code: promotionCode.code,
          active: promotionCode.active,
        },
      },
    });
  } catch (error: any) {
    console.error('Error creating Stripe coupon:', error);
    return NextResponse.json(
      {
        error: 'Failed to create coupon',
        message: error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete a coupon from Stripe
export async function DELETE(request: NextRequest) {
  try {
    const { couponId } = await request.json();

    if (!couponId) {
      return NextResponse.json(
        { error: 'Coupon ID is required' },
        { status: 400 }
      );
    }

    // Delete the coupon (this will also deactivate all associated promotion codes)
    const deletedCoupon = await stripe.coupons.del(couponId);

    return NextResponse.json({
      success: true,
      message: 'Coupon deleted successfully',
      deletedCoupon,
    });
  } catch (error: any) {
    console.error('Error deleting Stripe coupon:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete coupon',
        message: error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}
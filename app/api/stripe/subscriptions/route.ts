import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '100');
    const status = searchParams.get('status') || 'all';
    const starting_after = searchParams.get('starting_after') || undefined;

    // Build query parameters
    const params: any = {
      limit,
      starting_after,
      expand: ['data.customer', 'data.items.data.price.product'],
    };

    // Add status filter if specified
    if (status !== 'all') {
      params.status = status;
    }

    // Fetch subscriptions from Stripe
    const subscriptions = await stripe.subscriptions.list(params);

    // Process subscription data
    const processedSubscriptions = subscriptions.data.map(subscription => ({
      id: subscription.id,
      customer: subscription.customer,
      status: subscription.status,
      current_period_start: subscription.current_period_start,
      current_period_end: subscription.current_period_end,
      created: subscription.created,
      started_at: subscription.start_date,
      ended_at: subscription.ended_at,
      cancel_at: subscription.cancel_at,
      canceled_at: subscription.canceled_at,
      trial_start: subscription.trial_start,
      trial_end: subscription.trial_end,
      items: subscription.items.data.map(item => ({
        id: item.id,
        price: {
          id: item.price.id,
          unit_amount: item.price.unit_amount,
          currency: item.price.currency,
          recurring: item.price.recurring,
          product: item.price.product,
        },
        quantity: item.quantity,
      })),
      metadata: subscription.metadata,
      currency: subscription.currency,
      collection_method: subscription.collection_method,
      billing_cycle_anchor: subscription.billing_cycle_anchor,
      days_until_due: subscription.days_until_due,
    }));

    // Get subscription statistics
    const [activeCount, trialingCount, pastDueCount, canceledCount] = await Promise.all([
      stripe.subscriptions.list({ status: 'active', limit: 1 }).then(res => res.data.length),
      stripe.subscriptions.list({ status: 'trialing', limit: 1 }).then(res => res.data.length),
      stripe.subscriptions.list({ status: 'past_due', limit: 1 }).then(res => res.data.length),
      stripe.subscriptions.list({ status: 'canceled', limit: 1 }).then(res => res.data.length),
    ]);

    return NextResponse.json({
      success: true,
      subscriptions: processedSubscriptions,
      has_more: subscriptions.has_more,
      statistics: {
        active: activeCount,
        trialing: trialingCount,
        past_due: pastDueCount,
        canceled: canceledCount,
      },
    });
  } catch (error: any) {
    console.error('Error fetching Stripe subscriptions:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch subscriptions',
        message: error?.message || 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}

// Get single subscription by ID
export async function POST(request: NextRequest) {
  try {
    const { subscriptionId } = await request.json();
    
    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Subscription ID is required' },
        { status: 400 }
      );
    }

    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ['customer', 'items.data.price.product', 'latest_invoice'],
    });

    return NextResponse.json({
      success: true,
      subscription,
    });
  } catch (error: any) {
    console.error('Error fetching Stripe subscription:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch subscription',
        message: error?.message || 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}
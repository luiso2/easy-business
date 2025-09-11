import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ customerId: string }> }
) {
  try {
    const { customerId } = await params;

    if (!customerId) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      );
    }

    // Fetch payment intents for the customer
    const paymentIntents = await stripe.paymentIntents.list({
      customer: customerId,
      limit: 10,
    });

    // Fetch charges for the customer (alternative/additional payment data)
    const charges = await stripe.charges.list({
      customer: customerId,
      limit: 10,
    });

    // Combine and format payment data
    const payments = [
      ...paymentIntents.data.map(pi => ({
        id: pi.id,
        amount: pi.amount,
        currency: pi.currency,
        status: pi.status,
        description: pi.description,
        created: pi.created,
        type: 'payment_intent',
      })),
      ...charges.data.map(charge => ({
        id: charge.id,
        amount: charge.amount,
        currency: charge.currency,
        status: charge.status,
        description: charge.description,
        created: charge.created,
        type: 'charge',
      })),
    ];

    // Sort by creation date (newest first)
    payments.sort((a, b) => b.created - a.created);

    // Take only the most recent 10 payments
    const recentPayments = payments.slice(0, 10);

    return NextResponse.json({
      success: true,
      payments: recentPayments,
    });
  } catch (error: any) {
    console.error('Error fetching customer payments:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch customer payments',
        message: error?.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}
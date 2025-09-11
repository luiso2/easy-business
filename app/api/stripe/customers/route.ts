import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET() {
  try {
    // Check if Stripe key is configured
    if (!process.env.STRIPE_SECRET_KEY) {
      console.log('Stripe secret key not configured');
      return NextResponse.json({ 
        customers: [],
        error: 'Stripe not configured' 
      }, { status: 200 }); // Return empty array instead of error for better UX
    }

    // Fetch customers from Stripe
    const customers = await stripe.customers.list({
      limit: 100,
      expand: ['data.subscriptions']
    });

    // Transform the data to match our frontend interface
    const transformedCustomers = customers.data.map(customer => ({
      id: customer.id,
      email: customer.email || '',
      name: customer.name,
      created: customer.created,
      metadata: customer.metadata,
      subscriptions: customer.subscriptions,
      currency: customer.currency,
      balance: customer.balance
    }));

    return NextResponse.json({ 
      customers: transformedCustomers,
      has_more: customers.has_more 
    });

  } catch (error: any) {
    console.error('Error fetching Stripe customers:', error);
    
    // Return empty array for better UX even on error
    return NextResponse.json({ 
      customers: [],
      error: error.message || 'Failed to fetch customers'
    }, { status: 200 });
  }
}
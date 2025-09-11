import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '100');
    const active = searchParams.get('active') || 'true';
    const starting_after = searchParams.get('starting_after') || undefined;

    // Fetch products from Stripe
    const products = await stripe.products.list({
      limit,
      active: active === 'true',
      starting_after,
      expand: ['data.default_price'],
    });

    // Fetch prices for each product
    const productsWithPrices = await Promise.all(
      products.data.map(async (product) => {
        const prices = await stripe.prices.list({
          product: product.id,
          active: true,
          limit: 10,
        });

        return {
          id: product.id,
          name: product.name,
          description: product.description,
          active: product.active,
          created: product.created,
          updated: product.updated,
          images: product.images,
          metadata: product.metadata,
          default_price: product.default_price,
          prices: prices.data.map(price => ({
            id: price.id,
            unit_amount: price.unit_amount,
            currency: price.currency,
            recurring: price.recurring,
            type: price.type,
            active: price.active,
            nickname: price.nickname,
            billing_scheme: price.billing_scheme,
          })),
          features: (product as any).features || [],
          tax_code: product.tax_code,
          unit_label: product.unit_label,
        };
      })
    );

    // Get product statistics
    const activeProducts = productsWithPrices.filter(p => p.active).length;
    const inactiveProducts = productsWithPrices.filter(p => !p.active).length;
    const totalPrices = productsWithPrices.reduce((sum, p) => sum + p.prices.length, 0);

    return NextResponse.json({
      success: true,
      products: productsWithPrices,
      has_more: products.has_more,
      statistics: {
        total: productsWithPrices.length,
        active: activeProducts,
        inactive: inactiveProducts,
        total_prices: totalPrices,
      },
    });
  } catch (error: any) {
    console.error('Error fetching Stripe products:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch products',
        message: error?.message || 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}

// Create a new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.name) {
      return NextResponse.json(
        { error: 'Product name is required' },
        { status: 400 }
      );
    }

    // Create product
    const product = await stripe.products.create({
      name: body.name,
      description: body.description,
      images: body.images || [],
      metadata: body.metadata || {},
      active: body.active !== false,
    });

    // Create price if provided
    if (body.price) {
      const priceData: any = {
        product: product.id,
        currency: body.price.currency || 'usd',
        unit_amount: body.price.unit_amount,
      };

      if (body.price.recurring) {
        priceData.recurring = body.price.recurring;
      }

      const price = await stripe.prices.create(priceData);
      
      // Update product with default price
      await stripe.products.update(product.id, {
        default_price: price.id,
      });
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error: any) {
    console.error('Error creating Stripe product:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create product',
        message: error?.message || 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}
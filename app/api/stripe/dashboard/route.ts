import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { formatCurrency } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  try {
    // Fetch all data in parallel for better performance
    const [
      customers,
      subscriptions,
      products,
      charges,
      balanceTransactions,
    ] = await Promise.all([
      stripe.customers.list({ limit: 100 }),
      stripe.subscriptions.list({ limit: 100, expand: ['data.customer'] }),
      stripe.products.list({ limit: 100, active: true }),
      stripe.charges.list({ limit: 100 }),
      stripe.balanceTransactions.list({ limit: 100 }),
    ]);

    // Calculate revenue metrics
    const totalRevenue = balanceTransactions.data
      .filter(t => t.type === 'charge' && t.status === 'available')
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlyRevenue = balanceTransactions.data
      .filter(t => {
        const transactionDate = new Date(t.created * 1000);
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        return (
          t.type === 'charge' &&
          t.status === 'available' &&
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);

    // Calculate subscription metrics
    const activeSubscriptions = subscriptions.data.filter(s => s.status === 'active');
    const trialingSubscriptions = subscriptions.data.filter(s => s.status === 'trialing');
    const canceledSubscriptions = subscriptions.data.filter(s => s.status === 'canceled');
    
    // Calculate MRR (Monthly Recurring Revenue)
    const mrr = activeSubscriptions.reduce((sum, subscription) => {
      const amount = subscription.items.data.reduce((itemSum, item) => {
        const unitAmount = item.price.unit_amount || 0;
        const quantity = item.quantity || 1;
        let monthlyAmount = unitAmount * quantity;
        
        // Convert to monthly if needed
        if (item.price.recurring?.interval === 'year') {
          monthlyAmount = monthlyAmount / 12;
        } else if (item.price.recurring?.interval === 'week') {
          monthlyAmount = monthlyAmount * 4;
        } else if (item.price.recurring?.interval === 'day') {
          monthlyAmount = monthlyAmount * 30;
        }
        
        return itemSum + monthlyAmount;
      }, 0);
      return sum + amount;
    }, 0);

    // Calculate customer metrics
    const totalCustomers = customers.data.length;
    const newCustomersThisMonth = customers.data.filter(c => {
      const createdDate = new Date(c.created * 1000);
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      return (
        createdDate.getMonth() === currentMonth &&
        createdDate.getFullYear() === currentYear
      );
    }).length;

    // Calculate churn rate (canceled subscriptions / total subscriptions)
    const churnRate = subscriptions.data.length > 0
      ? (canceledSubscriptions.length / subscriptions.data.length) * 100
      : 0;

    // Get recent transactions
    const recentTransactions = charges.data.slice(0, 10).map(charge => ({
      id: charge.id,
      amount: charge.amount,
      currency: charge.currency,
      status: charge.status,
      customer: charge.customer,
      description: charge.description,
      created: charge.created,
      payment_method: charge.payment_method_details?.type,
    }));

    // Get top products by subscription count
    const productSubscriptionCount: { [key: string]: number } = {};
    activeSubscriptions.forEach(subscription => {
      subscription.items.data.forEach(item => {
        const productId = item.price.product as string;
        productSubscriptionCount[productId] = (productSubscriptionCount[productId] || 0) + 1;
      });
    });

    const topProducts = products.data
      .map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        subscription_count: productSubscriptionCount[product.id] || 0,
        images: product.images,
      }))
      .sort((a, b) => b.subscription_count - a.subscription_count)
      .slice(0, 5);

    // Prepare dashboard data
    const dashboardData = {
      success: true,
      metrics: {
        revenue: {
          total: formatCurrency(totalRevenue, 'usd'),
          total_cents: totalRevenue,
          monthly: formatCurrency(monthlyRevenue, 'usd'),
          monthly_cents: monthlyRevenue,
          mrr: formatCurrency(mrr, 'usd'),
          mrr_cents: mrr,
        },
        customers: {
          total: totalCustomers,
          new_this_month: newCustomersThisMonth,
          growth_rate: totalCustomers > 0 ? ((newCustomersThisMonth / totalCustomers) * 100).toFixed(2) : '0',
        },
        subscriptions: {
          total: subscriptions.data.length,
          active: activeSubscriptions.length,
          trialing: trialingSubscriptions.length,
          canceled: canceledSubscriptions.length,
          churn_rate: churnRate.toFixed(2),
        },
        products: {
          total: products.data.length,
          active: products.data.filter(p => p.active).length,
          top_products: topProducts,
        },
      },
      recent_transactions: recentTransactions,
      charts: {
        subscription_status: {
          labels: ['Active', 'Trialing', 'Canceled', 'Other'],
          data: [
            activeSubscriptions.length,
            trialingSubscriptions.length,
            canceledSubscriptions.length,
            subscriptions.data.length - activeSubscriptions.length - trialingSubscriptions.length - canceledSubscriptions.length,
          ],
        },
        revenue_trend: generateRevenueTrend(balanceTransactions.data),
        customer_growth: generateCustomerGrowth(customers.data),
      },
    };

    return NextResponse.json(dashboardData);
  } catch (error: any) {
    console.error('Error fetching Stripe dashboard data:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch dashboard data',
        message: error?.message || 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}

// Helper function to generate revenue trend data for the last 7 days
function generateRevenueTrend(transactions: any[]) {
  const days = 7;
  const trend = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    
    const dayRevenue = transactions
      .filter(t => {
        const tDate = new Date(t.created * 1000);
        return (
          t.type === 'charge' &&
          t.status === 'available' &&
          tDate >= date &&
          tDate < nextDate
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);
    
    trend.push({
      date: date.toISOString().split('T')[0],
      revenue: dayRevenue / 100, // Convert cents to dollars
    });
  }
  
  return trend;
}

// Helper function to generate customer growth data for the last 6 months
function generateCustomerGrowth(customers: any[]) {
  const months = 6;
  const growth = [];
  const today = new Date();
  
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const nextDate = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);
    
    const monthCustomers = customers.filter(c => {
      const cDate = new Date(c.created * 1000);
      return cDate >= date && cDate < nextDate;
    }).length;
    
    growth.push({
      month: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
      customers: monthCustomers,
    });
  }
  
  return growth;
}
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
      const firstBusiness = await prisma.businesses.findFirst();
      return firstBusiness?.id || null;
    }

    const decoded = jwt.verify(token.value, process.env.JWT_SECRET || 'super-secret-jwt-key-for-development-only') as any;
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId }
    });
    return user?.business_id;
  } catch (error) {
    const firstBusiness = await prisma.businesses.findFirst();
    return firstBusiness?.id || null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json({
        subscriptions: [],
        total: 0
      });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const customerId = searchParams.get('customerId');
    const planId = searchParams.get('planId');

    // Build filter conditions
    const where: any = {
      business_id: businessId
    };
    
    if (status) {
      where.status = status;
    }
    
    if (customerId) {
      where.customer_id = customerId;
    }
    
    if (planId) {
      where.subscription_plan_id = planId;
    }

    // Fetch subscriptions from database
    const subscriptions = await prisma.subscriptions.findMany({
      where,
      include: {
        customers: true,
        subscription_plans: true,
        credit_transactions: {
          take: 5,
          orderBy: { created_at: 'desc' }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Transform subscriptions to match frontend expectations
    const transformedSubscriptions = subscriptions.map(s => ({
      id: s.id,
      customerId: s.customer_id,
      customer: s.customers,
      stripeSubscriptionId: s.stripe_subscription_id,
      status: s.status,
      currentPeriodStart: s.current_period_start,
      currentPeriodEnd: s.current_period_end,
      cancelAtPeriodEnd: s.cancel_at_period_end,
      planId: s.plan_id,
      planName: s.plan_name,
      amount: s.amount,
      currency: s.currency,
      subscriptionPlan: s.subscription_plans,
      creditsBalance: s.credits_balance,
      creditsUsed: s.credits_used,
      nextCreditRenewal: s.next_credit_renewal,
      recentTransactions: s.credit_transactions,
      createdAt: s.created_at,
      updatedAt: s.updated_at
    }));

    return NextResponse.json({
      subscriptions: transformedSubscriptions,
      total: transformedSubscriptions.length
    });

  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return NextResponse.json({
      subscriptions: [],
      total: 0,
      error: 'Failed to fetch subscriptions'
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
    
    // Create subscription in database
    const newSubscription = await prisma.subscriptions.create({
      data: {
        business_id: businessId,
        customer_id: body.customerId,
        stripe_subscription_id: body.stripeSubscriptionId || `sub_${Date.now()}`,
        status: body.status || 'active',
        current_period_start: new Date(body.currentPeriodStart || Date.now()),
        current_period_end: new Date(body.currentPeriodEnd || Date.now() + 30 * 24 * 60 * 60 * 1000),
        cancel_at_period_end: body.cancelAtPeriodEnd || false,
        plan_id: body.planId,
        plan_name: body.planName,
        amount: body.amount,
        currency: body.currency || 'usd',
        subscription_plan_id: body.subscriptionPlanId,
        credits_balance: body.creditsBalance || 0,
        credits_used: body.creditsUsed || 0,
        next_credit_renewal: body.nextCreditRenewal ? new Date(body.nextCreditRenewal) : null
      },
      include: {
        customers: true,
        subscription_plans: true
      }
    });

    // If credits are included, create initial credit transaction
    if (body.creditsBalance && body.creditsBalance > 0) {
      await prisma.credit_transactions.create({
        data: {
          business_id: businessId,
          customer_id: body.customerId,
          subscription_id: newSubscription.id,
          type: 'credit',
          amount: body.creditsBalance,
          balance_after: body.creditsBalance,
          description: `Initial credits for ${body.planName} subscription`
        }
      });
    }

    // Transform to match frontend expectations
    const transformedSubscription = {
      id: newSubscription.id,
      customerId: newSubscription.customer_id,
      customer: newSubscription.customers,
      stripeSubscriptionId: newSubscription.stripe_subscription_id,
      status: newSubscription.status,
      currentPeriodStart: newSubscription.current_period_start,
      currentPeriodEnd: newSubscription.current_period_end,
      cancelAtPeriodEnd: newSubscription.cancel_at_period_end,
      planId: newSubscription.plan_id,
      planName: newSubscription.plan_name,
      amount: newSubscription.amount,
      currency: newSubscription.currency,
      subscriptionPlan: newSubscription.subscription_plans,
      creditsBalance: newSubscription.credits_balance,
      creditsUsed: newSubscription.credits_used,
      nextCreditRenewal: newSubscription.next_credit_renewal,
      createdAt: newSubscription.created_at,
      updatedAt: newSubscription.updated_at
    };

    return NextResponse.json({
      success: true,
      subscription: transformedSubscription
    });

  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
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
        { error: 'Subscription ID is required' },
        { status: 400 }
      );
    }
    
    // Prepare update data
    const updateData: any = {};
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.cancelAtPeriodEnd !== undefined) updateData.cancel_at_period_end = updates.cancelAtPeriodEnd;
    if (updates.currentPeriodEnd !== undefined) updateData.current_period_end = new Date(updates.currentPeriodEnd);
    if (updates.creditsBalance !== undefined) updateData.credits_balance = updates.creditsBalance;
    if (updates.creditsUsed !== undefined) updateData.credits_used = updates.creditsUsed;
    if (updates.nextCreditRenewal !== undefined) updateData.next_credit_renewal = new Date(updates.nextCreditRenewal);
    
    // Update subscription in database
    const updatedSubscription = await prisma.subscriptions.update({
      where: { 
        id,
        business_id: businessId
      },
      data: updateData,
      include: {
        customers: true,
        subscription_plans: true
      }
    });
    
    // Transform to match frontend expectations
    const transformedSubscription = {
      id: updatedSubscription.id,
      customerId: updatedSubscription.customer_id,
      customer: updatedSubscription.customers,
      stripeSubscriptionId: updatedSubscription.stripe_subscription_id,
      status: updatedSubscription.status,
      currentPeriodStart: updatedSubscription.current_period_start,
      currentPeriodEnd: updatedSubscription.current_period_end,
      cancelAtPeriodEnd: updatedSubscription.cancel_at_period_end,
      planId: updatedSubscription.plan_id,
      planName: updatedSubscription.plan_name,
      amount: updatedSubscription.amount,
      currency: updatedSubscription.currency,
      subscriptionPlan: updatedSubscription.subscription_plans,
      creditsBalance: updatedSubscription.credits_balance,
      creditsUsed: updatedSubscription.credits_used,
      nextCreditRenewal: updatedSubscription.next_credit_renewal,
      createdAt: updatedSubscription.created_at,
      updatedAt: updatedSubscription.updated_at
    };
    
    return NextResponse.json({
      success: true,
      subscription: transformedSubscription
    });

  } catch (error: any) {
    console.error('Error updating subscription:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update subscription' },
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
        { error: 'Subscription ID is required' },
        { status: 400 }
      );
    }
    
    // Instead of deleting, mark as cancelled
    const cancelledSubscription = await prisma.subscriptions.update({
      where: { 
        id,
        business_id: businessId
      },
      data: {
        status: 'cancelled',
        cancel_at_period_end: true
      }
    });
    
    return NextResponse.json({
      success: true,
      subscription: cancelledSubscription
    });

  } catch (error: any) {
    console.error('Error cancelling subscription:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to cancel subscription' },
      { status: 500 }
    );
  }
}
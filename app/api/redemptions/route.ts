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

// Generate unique redemption code
function generateRedemptionCode(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `RED-${timestamp}-${random}`.toUpperCase();
}

export async function GET(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json({
        redemptions: [],
        total: 0
      });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const customerId = searchParams.get('customerId');
    const employeeId = searchParams.get('employeeId');
    const type = searchParams.get('type');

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
    
    if (employeeId) {
      where.employee_id = employeeId;
    }
    
    if (type) {
      where.type = type;
    }

    // Fetch redemptions from database
    const redemptions = await prisma.redemptions.findMany({
      where,
      include: {
        customers: true,
        users: true,
        subscriptions: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Transform redemptions to match frontend expectations
    const transformedRedemptions = redemptions.map(r => ({
      id: r.id,
      redemptionCode: r.redemption_code,
      type: r.type,
      creditsUsed: r.credits_used,
      benefitName: r.benefit_name,
      benefitValue: r.benefit_value,
      status: r.status,
      redeemedAt: r.redeemed_at,
      expiresAt: r.expires_at,
      location: r.location,
      notes: r.notes,
      customer: r.customers,
      employee: r.users,
      subscription: r.subscriptions,
      createdAt: r.created_at
    }));

    return NextResponse.json({
      redemptions: transformedRedemptions,
      total: transformedRedemptions.length
    });

  } catch (error) {
    console.error('Error fetching redemptions:', error);
    return NextResponse.json({
      redemptions: [],
      total: 0,
      error: 'Failed to fetch redemptions'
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
    
    // Validate customer has enough credits
    if (body.creditsUsed > 0) {
      const customer = await prisma.customers.findUnique({
        where: { id: body.customerId }
      });
      
      const subscription = await prisma.subscriptions.findFirst({
        where: {
          customer_id: body.customerId,
          status: 'active'
        }
      });
      
      if (!subscription || subscription.credits_balance === null || subscription.credits_balance < body.creditsUsed) {
        return NextResponse.json(
          { error: 'Insufficient credits' },
          { status: 400 }
        );
      }
      
      // Deduct credits from subscription
      await prisma.subscriptions.update({
        where: { id: subscription.id },
        data: {
          credits_balance: subscription.credits_balance - body.creditsUsed,
          credits_used: subscription.credits_used + body.creditsUsed
        }
      });
      
      // Create credit transaction
      await prisma.credit_transactions.create({
        data: {
          business_id: businessId,
          customer_id: body.customerId,
          subscription_id: subscription.id,
          type: 'debit',
          amount: -body.creditsUsed,
          balance_after: subscription.credits_balance - body.creditsUsed,
          description: `Redeemed: ${body.benefitName}`,
          created_by: body.employeeId
        }
      });
    }
    
    // Create redemption in database
    const newRedemption = await prisma.redemptions.create({
      data: {
        business_id: businessId,
        customer_id: body.customerId,
        subscription_id: body.subscriptionId,
        employee_id: body.employeeId,
        redemption_code: body.redemptionCode || generateRedemptionCode(),
        type: body.type || 'benefit',
        credits_used: body.creditsUsed || 0,
        benefit_name: body.benefitName,
        benefit_value: body.benefitValue || {},
        status: body.status || 'pending',
        redeemed_at: body.redeemedAt ? new Date(body.redeemedAt) : null,
        expires_at: body.expiresAt ? new Date(body.expiresAt) : null,
        location: body.location,
        notes: body.notes
      },
      include: {
        customers: true,
        users: true,
        subscriptions: true
      }
    });

    // Transform to match frontend expectations
    const transformedRedemption = {
      id: newRedemption.id,
      redemptionCode: newRedemption.redemption_code,
      type: newRedemption.type,
      creditsUsed: newRedemption.credits_used,
      benefitName: newRedemption.benefit_name,
      benefitValue: newRedemption.benefit_value,
      status: newRedemption.status,
      redeemedAt: newRedemption.redeemed_at,
      expiresAt: newRedemption.expires_at,
      location: newRedemption.location,
      notes: newRedemption.notes,
      customer: newRedemption.customers,
      employee: newRedemption.users,
      subscription: newRedemption.subscriptions,
      createdAt: newRedemption.created_at
    };

    return NextResponse.json({
      success: true,
      redemption: transformedRedemption
    });

  } catch (error) {
    console.error('Error creating redemption:', error);
    return NextResponse.json(
      { error: 'Failed to create redemption' },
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
        { error: 'Redemption ID is required' },
        { status: 400 }
      );
    }
    
    // Prepare update data
    const updateData: any = {};
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.redeemedAt !== undefined) updateData.redeemed_at = updates.redeemedAt ? new Date(updates.redeemedAt) : null;
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    if (updates.location !== undefined) updateData.location = updates.location;
    
    // Update redemption in database
    const updatedRedemption = await prisma.redemptions.update({
      where: { 
        id,
        business_id: businessId
      },
      data: updateData,
      include: {
        customers: true,
        users: true,
        subscriptions: true
      }
    });
    
    // Transform to match frontend expectations
    const transformedRedemption = {
      id: updatedRedemption.id,
      redemptionCode: updatedRedemption.redemption_code,
      type: updatedRedemption.type,
      creditsUsed: updatedRedemption.credits_used,
      benefitName: updatedRedemption.benefit_name,
      benefitValue: updatedRedemption.benefit_value,
      status: updatedRedemption.status,
      redeemedAt: updatedRedemption.redeemed_at,
      expiresAt: updatedRedemption.expires_at,
      location: updatedRedemption.location,
      notes: updatedRedemption.notes,
      customer: updatedRedemption.customers,
      employee: updatedRedemption.users,
      subscription: updatedRedemption.subscriptions,
      createdAt: updatedRedemption.created_at
    };
    
    return NextResponse.json({
      success: true,
      redemption: transformedRedemption
    });

  } catch (error: any) {
    console.error('Error updating redemption:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Redemption not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update redemption' },
      { status: 500 }
    );
  }
}

// Validate redemption code
export async function PATCH(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { redemptionCode } = body;
    
    if (!redemptionCode) {
      return NextResponse.json(
        { error: 'Redemption code is required' },
        { status: 400 }
      );
    }
    
    // Find redemption by code
    const redemption = await prisma.redemptions.findUnique({
      where: { 
        redemption_code: redemptionCode
      },
      include: {
        customers: true,
        users: true,
        subscriptions: true
      }
    });
    
    if (!redemption) {
      return NextResponse.json(
        { error: 'Invalid redemption code' },
        { status: 404 }
      );
    }
    
    // Check if redemption belongs to this business
    if (redemption.business_id !== businessId) {
      return NextResponse.json(
        { error: 'Redemption not found' },
        { status: 404 }
      );
    }
    
    // Check if already redeemed
    if (redemption.status === 'redeemed') {
      return NextResponse.json(
        { error: 'Redemption already used' },
        { status: 400 }
      );
    }
    
    // Check if expired
    if (redemption.expires_at && new Date(redemption.expires_at) < new Date()) {
      return NextResponse.json(
        { error: 'Redemption expired' },
        { status: 400 }
      );
    }
    
    // Mark as redeemed
    const updatedRedemption = await prisma.redemptions.update({
      where: { id: redemption.id },
      data: {
        status: 'redeemed',
        redeemed_at: new Date()
      },
      include: {
        customers: true,
        users: true,
        subscriptions: true
      }
    });
    
    return NextResponse.json({
      success: true,
      redemption: {
        id: updatedRedemption.id,
        redemptionCode: updatedRedemption.redemption_code,
        type: updatedRedemption.type,
        creditsUsed: updatedRedemption.credits_used,
        benefitName: updatedRedemption.benefit_name,
        benefitValue: updatedRedemption.benefit_value,
        status: updatedRedemption.status,
        redeemedAt: updatedRedemption.redeemed_at,
        customer: updatedRedemption.customers
      }
    });

  } catch (error) {
    console.error('Error validating redemption:', error);
    return NextResponse.json(
      { error: 'Failed to validate redemption' },
      { status: 500 }
    );
  }
}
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
        plans: [],
        total: 0
      });
    }

    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');
    const billingCycle = searchParams.get('billingCycle');

    // Build filter conditions
    const where: any = {
      business_id: businessId
    };
    
    if (active !== null) {
      where.is_active = active === 'true';
    }
    
    if (billingCycle) {
      where.billing_cycle = billingCycle;
    }

    // Fetch plans from database
    const plans = await prisma.subscription_plans.findMany({
      where,
      include: {
        subscriptions: {
          where: {
            status: 'active'
          }
        }
      },
      orderBy: {
        price: 'asc'
      }
    });

    // Transform plans to match frontend expectations
    const transformedPlans = plans.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      billingCycle: p.billing_cycle,
      creditsPerCycle: p.credits_per_cycle,
      benefits: p.benefits || [],
      features: p.features || [],
      isActive: p.is_active,
      activeSubscriptions: p.subscriptions.length,
      createdAt: p.created_at,
      updatedAt: p.updated_at
    }));

    return NextResponse.json({
      plans: transformedPlans,
      total: transformedPlans.length
    });

  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json({
      plans: [],
      total: 0,
      error: 'Failed to fetch plans'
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
    
    // Create plan in database
    const newPlan = await prisma.subscription_plans.create({
      data: {
        business_id: businessId,
        name: body.name,
        description: body.description,
        price: body.price,
        billing_cycle: body.billingCycle || 'monthly',
        credits_per_cycle: body.creditsPerCycle || 0,
        benefits: body.benefits || [],
        features: body.features || [],
        is_active: body.isActive !== undefined ? body.isActive : true
      }
    });

    // Transform to match frontend expectations
    const transformedPlan = {
      id: newPlan.id,
      name: newPlan.name,
      description: newPlan.description,
      price: newPlan.price,
      billingCycle: newPlan.billing_cycle,
      creditsPerCycle: newPlan.credits_per_cycle,
      benefits: newPlan.benefits || [],
      features: newPlan.features || [],
      isActive: newPlan.is_active,
      createdAt: newPlan.created_at,
      updatedAt: newPlan.updated_at
    };

    return NextResponse.json({
      success: true,
      plan: transformedPlan
    });

  } catch (error) {
    console.error('Error creating plan:', error);
    return NextResponse.json(
      { error: 'Failed to create plan' },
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
        { error: 'Plan ID is required' },
        { status: 400 }
      );
    }
    
    // Prepare update data
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.price !== undefined) updateData.price = updates.price;
    if (updates.billingCycle !== undefined) updateData.billing_cycle = updates.billingCycle;
    if (updates.creditsPerCycle !== undefined) updateData.credits_per_cycle = updates.creditsPerCycle;
    if (updates.benefits !== undefined) updateData.benefits = updates.benefits;
    if (updates.features !== undefined) updateData.features = updates.features;
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
    
    // Update plan in database
    const updatedPlan = await prisma.subscription_plans.update({
      where: { 
        id,
        business_id: businessId
      },
      data: updateData
    });
    
    // Transform to match frontend expectations
    const transformedPlan = {
      id: updatedPlan.id,
      name: updatedPlan.name,
      description: updatedPlan.description,
      price: updatedPlan.price,
      billingCycle: updatedPlan.billing_cycle,
      creditsPerCycle: updatedPlan.credits_per_cycle,
      benefits: updatedPlan.benefits || [],
      features: updatedPlan.features || [],
      isActive: updatedPlan.is_active,
      createdAt: updatedPlan.created_at,
      updatedAt: updatedPlan.updated_at
    };
    
    return NextResponse.json({
      success: true,
      plan: transformedPlan
    });

  } catch (error: any) {
    console.error('Error updating plan:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update plan' },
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
        { error: 'Plan ID is required' },
        { status: 400 }
      );
    }
    
    // Check if plan has active subscriptions
    const activeSubscriptions = await prisma.subscriptions.count({
      where: {
        subscription_plan_id: id,
        status: 'active'
      }
    });
    
    if (activeSubscriptions > 0) {
      return NextResponse.json(
        { error: 'Cannot delete plan with active subscriptions' },
        { status: 400 }
      );
    }
    
    // Delete plan from database
    const deletedPlan = await prisma.subscription_plans.delete({
      where: { 
        id,
        business_id: businessId
      }
    });
    
    return NextResponse.json({
      success: true,
      plan: deletedPlan
    });

  } catch (error: any) {
    console.error('Error deleting plan:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to delete plan' },
      { status: 500 }
    );
  }
}
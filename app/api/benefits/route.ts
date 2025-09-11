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
      // For development/testing, return a default business ID
      // In production, this should throw an error
      const firstBusiness = await prisma.businesses.findFirst();
      return firstBusiness?.id || null;
    }

    const decoded = jwt.verify(token.value, process.env.JWT_SECRET || 'super-secret-jwt-key-for-development-only') as any;
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId }
    });
    return user?.business_id;
  } catch (error) {
    // For development, return first business ID
    const firstBusiness = await prisma.businesses.findFirst();
    return firstBusiness?.id || null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      // Return empty array if no business found
      return NextResponse.json({
        benefits: [],
        categories: [],
        total: 0
      });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const active = searchParams.get('active');

    // Build filter conditions
    const where: any = {
      business_id: businessId
    };
    
    if (category && category !== 'all') {
      where.category = category;
    }
    
    if (active !== null) {
      where.is_active = active === 'true';
    }

    // Fetch benefits from database
    const benefits = await prisma.benefits_catalog.findMany({
      where,
      orderBy: {
        created_at: 'desc'
      }
    });

    // Get unique categories
    const allBenefits = await prisma.benefits_catalog.findMany({
      where: { business_id: businessId },
      select: {
        category: true
      }
    });
    
    // Get unique categories manually since Prisma distinct isn't working as expected
    const uniqueCategories = [...new Set(allBenefits.map(b => b.category).filter(Boolean))];

    // Transform benefits to match frontend expectations
    const transformedBenefits = benefits.map(b => ({
      id: b.id,
      name: b.name,
      description: b.description,
      category: b.category,
      creditCost: b.credit_cost,
      icon: (b.value as any)?.icon || '🎁',
      value: (b.value as any)?.monetaryValue,
      maxPerCustomer: b.max_redemptions_per_customer,
      isActive: b.is_active,
      image: b.image_url,
      redemptions: 0, // You could add a count query here
      createdAt: b.created_at,
      updatedAt: b.updated_at
    }));

    return NextResponse.json({
      benefits: transformedBenefits,
      categories: uniqueCategories,
      total: transformedBenefits.length
    });

  } catch (error) {
    console.error('Error fetching benefits:', error);
    return NextResponse.json({
      benefits: [],
      categories: [],
      total: 0,
      error: 'Failed to fetch benefits'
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
    
    // Create benefit in database
    const newBenefit = await prisma.benefits_catalog.create({
      data: {
        business_id: businessId,
        name: body.name,
        description: body.description,
        category: body.category,
        credit_cost: body.creditCost || 0,
        is_active: body.isActive !== undefined ? body.isActive : true,
        max_redemptions_per_customer: body.maxPerCustomer,
        image_url: body.image,
        value: {
          icon: body.icon || '🎁',
          monetaryValue: body.value
        }
      }
    });

    // Transform to match frontend expectations
    const transformedBenefit = {
      id: newBenefit.id,
      name: newBenefit.name,
      description: newBenefit.description,
      category: newBenefit.category,
      creditCost: newBenefit.credit_cost,
      icon: (newBenefit.value as any)?.icon || '🎁',
      value: (newBenefit.value as any)?.monetaryValue,
      maxPerCustomer: newBenefit.max_redemptions_per_customer,
      isActive: newBenefit.is_active,
      image: newBenefit.image_url,
      createdAt: newBenefit.created_at,
      updatedAt: newBenefit.updated_at
    };

    return NextResponse.json({
      success: true,
      benefit: transformedBenefit
    });

  } catch (error) {
    console.error('Error creating benefit:', error);
    return NextResponse.json(
      { error: 'Failed to create benefit' },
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
        { error: 'Benefit ID is required' },
        { status: 400 }
      );
    }
    
    // Prepare update data
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.category !== undefined) updateData.category = updates.category;
    if (updates.creditCost !== undefined) updateData.credit_cost = updates.creditCost;
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
    if (updates.maxPerCustomer !== undefined) updateData.max_redemptions_per_customer = updates.maxPerCustomer;
    if (updates.image !== undefined) updateData.image_url = updates.image;
    if (updates.icon !== undefined || updates.value !== undefined) {
      updateData.value = {
        icon: updates.icon || '🎁',
        monetaryValue: updates.value
      };
    }
    
    // Update benefit in database
    const updatedBenefit = await prisma.benefits_catalog.update({
      where: { 
        id,
        business_id: businessId // Ensure user can only update their own benefits
      },
      data: updateData
    });
    
    // Transform to match frontend expectations
    const transformedBenefit = {
      id: updatedBenefit.id,
      name: updatedBenefit.name,
      description: updatedBenefit.description,
      category: updatedBenefit.category,
      creditCost: updatedBenefit.credit_cost,
      icon: (updatedBenefit.value as any)?.icon || '🎁',
      value: (updatedBenefit.value as any)?.monetaryValue,
      maxPerCustomer: updatedBenefit.max_redemptions_per_customer,
      isActive: updatedBenefit.is_active,
      image: updatedBenefit.image_url,
      createdAt: updatedBenefit.created_at,
      updatedAt: updatedBenefit.updated_at
    };
    
    return NextResponse.json({
      success: true,
      benefit: transformedBenefit
    });

  } catch (error: any) {
    console.error('Error updating benefit:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Benefit not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update benefit' },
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
        { error: 'Benefit ID is required' },
        { status: 400 }
      );
    }
    
    // Delete benefit from database
    const deletedBenefit = await prisma.benefits_catalog.delete({
      where: { 
        id,
        business_id: businessId // Ensure user can only delete their own benefits
      }
    });
    
    return NextResponse.json({
      success: true,
      benefit: deletedBenefit
    });

  } catch (error: any) {
    console.error('Error deleting benefit:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Benefit not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to delete benefit' },
      { status: 500 }
    );
  }
}
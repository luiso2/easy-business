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
        locations: [],
        total: 0
      });
    }

    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');
    const city = searchParams.get('city');
    const state = searchParams.get('state');

    // Build filter conditions
    const where: any = {
      business_id: businessId
    };
    
    if (active !== null) {
      where.is_active = active === 'true';
    }
    
    if (city) {
      where.city = city;
    }
    
    if (state) {
      where.state = state;
    }

    // Fetch locations from database
    const locations = await prisma.employee_locations.findMany({
      where,
      include: {
        users: {
          where: { is_active: true }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Transform locations to match frontend expectations
    const transformedLocations = locations.map(l => ({
      id: l.id,
      name: l.name,
      address: l.address,
      city: l.city,
      state: l.state,
      country: l.country,
      postalCode: l.postal_code,
      phone: l.phone,
      isActive: l.is_active,
      employeeCount: l.users.length,
      employees: l.users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role
      })),
      createdAt: l.created_at
    }));

    return NextResponse.json({
      locations: transformedLocations,
      total: transformedLocations.length
    });

  } catch (error) {
    console.error('Error fetching locations:', error);
    return NextResponse.json({
      locations: [],
      total: 0,
      error: 'Failed to fetch locations'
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
    
    // Create location in database
    const newLocation = await prisma.employee_locations.create({
      data: {
        business_id: businessId,
        name: body.name,
        address: body.address,
        city: body.city,
        state: body.state,
        country: body.country || 'USA',
        postal_code: body.postalCode,
        phone: body.phone,
        is_active: body.isActive !== undefined ? body.isActive : true
      }
    });

    // Transform to match frontend expectations
    const transformedLocation = {
      id: newLocation.id,
      name: newLocation.name,
      address: newLocation.address,
      city: newLocation.city,
      state: newLocation.state,
      country: newLocation.country,
      postalCode: newLocation.postal_code,
      phone: newLocation.phone,
      isActive: newLocation.is_active,
      employeeCount: 0,
      employees: [],
      createdAt: newLocation.created_at
    };

    return NextResponse.json({
      success: true,
      location: transformedLocation
    });

  } catch (error) {
    console.error('Error creating location:', error);
    return NextResponse.json(
      { error: 'Failed to create location' },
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
        { error: 'Location ID is required' },
        { status: 400 }
      );
    }
    
    // Prepare update data
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.address !== undefined) updateData.address = updates.address;
    if (updates.city !== undefined) updateData.city = updates.city;
    if (updates.state !== undefined) updateData.state = updates.state;
    if (updates.country !== undefined) updateData.country = updates.country;
    if (updates.postalCode !== undefined) updateData.postal_code = updates.postalCode;
    if (updates.phone !== undefined) updateData.phone = updates.phone;
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
    
    // Update location in database
    const updatedLocation = await prisma.employee_locations.update({
      where: { 
        id,
        business_id: businessId
      },
      data: updateData,
      include: {
        users: {
          where: { is_active: true }
        }
      }
    });
    
    // Transform to match frontend expectations
    const transformedLocation = {
      id: updatedLocation.id,
      name: updatedLocation.name,
      address: updatedLocation.address,
      city: updatedLocation.city,
      state: updatedLocation.state,
      country: updatedLocation.country,
      postalCode: updatedLocation.postal_code,
      phone: updatedLocation.phone,
      isActive: updatedLocation.is_active,
      employeeCount: updatedLocation.users.length,
      employees: updatedLocation.users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role
      })),
      createdAt: updatedLocation.created_at
    };
    
    return NextResponse.json({
      success: true,
      location: transformedLocation
    });

  } catch (error: any) {
    console.error('Error updating location:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Location not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update location' },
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
        { error: 'Location ID is required' },
        { status: 400 }
      );
    }
    
    // Check if location has employees
    const employeeCount = await prisma.users.count({
      where: {
        location_id: id,
        is_active: true
      }
    });
    
    if (employeeCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete location with active employees' },
        { status: 400 }
      );
    }
    
    // Delete location from database
    const deletedLocation = await prisma.employee_locations.delete({
      where: { 
        id,
        business_id: businessId
      }
    });
    
    return NextResponse.json({
      success: true,
      location: deletedLocation
    });

  } catch (error: any) {
    console.error('Error deleting location:', error);
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Location not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to delete location' },
      { status: 500 }
    );
  }
}
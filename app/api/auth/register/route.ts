import { NextRequest } from 'next/server';
import authService from '@/lib/services/auth.service';
import businessService from '@/lib/services/business.service';
import { createApiResponse, createErrorResponse } from '@/lib/middleware/auth';
import { UserRole } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      email, 
      password, 
      name, 
      businessName, 
      businessEmail, 
      businessPhone,
      businessWebsite 
    } = body;

    // Validate required fields
    if (!email || !password || !name || !businessName) {
      return createErrorResponse('Missing required fields', 400);
    }

    // Check if user already exists
    const existingUser = await authService.findUserByEmail(email);
    if (existingUser) {
      return createErrorResponse('User already exists with this email', 400);
    }

    // Create business first
    const business = await businessService.createBusiness({
      name: businessName,
      email: businessEmail || email,
      phone: businessPhone,
      website: businessWebsite,
    });

    // Create super admin user
    const user = await authService.createUser(
      business.id,
      email,
      password,
      name,
      UserRole.SUPER_ADMIN,
      ['*'] // Super admin has all permissions
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return createApiResponse(
      {
        user: userWithoutPassword,
        business: {
          id: business.id,
          name: business.name,
          slug: business.slug,
          email: business.email,
        },
      },
      'Registration successful'
    );
  } catch (error) {
    console.error('Registration error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
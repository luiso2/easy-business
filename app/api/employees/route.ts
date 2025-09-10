import { NextRequest } from 'next/server';
import authService from '@/lib/services/auth.service';
import { withAuth, createApiResponse, createErrorResponse } from '@/lib/middleware/auth';
import { UserRole } from '@/lib/types';

export const GET = withAuth(async (req) => {
  const { businessId } = req.user!;

  try {
    const users = await authService.getUsersByBusiness(businessId);
    
    // Remove passwords from response
    const safeUsers = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    return createApiResponse(safeUsers);
  } catch (error) {
    console.error('Get employees error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });

export const POST = withAuth(async (req) => {
  const { businessId } = req.user!;

  try {
    const body = await req.json();
    const { name, email, password, permissions = [] } = body;

    if (!name || !email || !password) {
      return createErrorResponse('Name, email, and password are required', 400);
    }

    // Check if user already exists in this business
    const existingUser = await authService.findUserByEmail(email, businessId);
    if (existingUser) {
      return createErrorResponse('User already exists with this email in this business', 400);
    }

    const user = await authService.createUser(
      businessId,
      email,
      password,
      name,
      UserRole.EMPLOYEE,
      permissions
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return createApiResponse(userWithoutPassword, 'Employee created successfully');
  } catch (error) {
    console.error('Create employee error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });
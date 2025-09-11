import { NextRequest } from 'next/server';
import authService from '@/lib/services/auth.service';
import { withAuth, createApiResponse, createErrorResponse, AuthenticatedRequest } from '@/lib/middleware/auth';
import { UserRole } from '@/lib/types';

export const GET = withAuth(async (req: AuthenticatedRequest, context?: { params?: Promise<{ id: string }> }) => {
  const { businessId } = req.user!;
  const { id } = await (context?.params || Promise.resolve({ id: '' }));

  try {
    const user = await authService.findUserById(id);
    
    if (!user || user.businessId !== businessId) {
      return createErrorResponse('Employee not found', 404);
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return createApiResponse(userWithoutPassword);
  } catch (error) {
    console.error('Get employee error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });

export const PUT = withAuth(async (req: AuthenticatedRequest, context?: { params?: Promise<{ id: string }> }) => {
  const { businessId } = req.user!;
  const { id } = await (context?.params || Promise.resolve({ id: '' }));

  try {
    const updates = await req.json();
    
    // First check if user belongs to this business
    const existingUser = await authService.findUserById(id);
    if (!existingUser || existingUser.businessId !== businessId) {
      return createErrorResponse('Employee not found', 404);
    }

    const updatedUser = await authService.updateUser(id, updates);
    
    if (!updatedUser) {
      return createErrorResponse('Employee not found', 404);
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    return createApiResponse(userWithoutPassword, 'Employee updated successfully');
  } catch (error) {
    console.error('Update employee error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });

export const DELETE = withAuth(async (req: AuthenticatedRequest, context?: { params?: Promise<{ id: string }> }) => {
  const { businessId, userId } = req.user!;
  const { id } = await (context?.params || Promise.resolve({ id: '' }));

  try {
    // Prevent self-deletion
    if (id === userId) {
      return createErrorResponse('Cannot delete your own account', 400);
    }

    // First check if user belongs to this business
    const existingUser = await authService.findUserById(id);
    if (!existingUser || existingUser.businessId !== businessId) {
      return createErrorResponse('Employee not found', 404);
    }

    const success = await authService.deleteUser(id);
    
    if (!success) {
      return createErrorResponse('Employee not found', 404);
    }

    return createApiResponse(null, 'Employee deleted successfully');
  } catch (error) {
    console.error('Delete employee error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });
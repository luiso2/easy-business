import { NextRequest } from 'next/server';
import authService from '@/lib/services/auth.service';
import { createApiResponse, createErrorResponse } from '@/lib/middleware/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, businessId } = body;

    if (!email || !password) {
      return createErrorResponse('Email and password are required', 400);
    }

    const result = await authService.authenticateUser(email, password, businessId);
    
    if (!result) {
      return createErrorResponse('Invalid credentials', 401);
    }

    const { user, token } = result;

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Set token in cookie
    const response = createApiResponse(
      {
        user: userWithoutPassword,
        token,
      },
      'Login successful'
    );

    // Set cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    };

    response.headers.set(
      'Set-Cookie',
      `auth-token=${token}; ${Object.entries(cookieOptions)
        .map(([key, value]) => `${key}=${value}`)
        .join('; ')}`
    );

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
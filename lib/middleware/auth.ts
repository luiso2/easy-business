import { NextRequest } from 'next/server';
import authService from '../services/auth.service';
import { UserRole } from '../types';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    userId: string;
    businessId: string;
    role: UserRole;
    permissions: string[];
  };
}

export function withAuth(
  handler: (req: AuthenticatedRequest, context?: any) => Promise<Response>,
  options: {
    requiredRole?: UserRole;
    requiredPermissions?: string[];
  } = {}
) {
  return async (req: NextRequest, context?: any): Promise<Response> => {
    try {
      const token = extractToken(req);
      
      if (!token) {
        return new Response(
          JSON.stringify({ success: false, error: 'Authentication required' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const payload = authService.verifyToken(token);
      
      if (!payload) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid token' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Check role requirement
      if (options.requiredRole && payload.role !== options.requiredRole) {
        return new Response(
          JSON.stringify({ success: false, error: 'Insufficient permissions' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Check permission requirements
      if (options.requiredPermissions && options.requiredPermissions.length > 0) {
        const hasPermission = options.requiredPermissions.some(permission =>
          payload.permissions.includes(permission)
        );
        
        if (!hasPermission) {
          return new Response(
            JSON.stringify({ success: false, error: 'Insufficient permissions' }),
            { status: 403, headers: { 'Content-Type': 'application/json' } }
          );
        }
      }

      // Add user info to request
      (req as AuthenticatedRequest).user = payload;

      return handler(req as AuthenticatedRequest, context);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return new Response(
        JSON.stringify({ success: false, error: 'Authentication failed' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
  };
}

function extractToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  // Also check for token in cookies
  const cookieToken = req.cookies.get('auth-token')?.value;
  return cookieToken || null;
}

export function createApiResponse<T = any>(
  data?: T,
  message?: string,
  success: boolean = true
): Response {
  return new Response(
    JSON.stringify({
      success,
      data,
      message,
    }),
    {
      status: success ? 200 : 400,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

export function createErrorResponse(
  error: string,
  status: number = 400
): Response {
  return new Response(
    JSON.stringify({
      success: false,
      error,
    }),
    {
      status,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
import { NextRequest } from 'next/server';
import { createApiResponse } from '@/lib/middleware/auth';

export async function POST(request: NextRequest) {
  try {
    const response = createApiResponse(null, 'Logged out successfully');

    // Clear the auth cookie
    response.headers.set(
      'Set-Cookie',
      'auth-token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/'
    );

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
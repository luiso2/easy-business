import { NextRequest } from 'next/server';
import authService from '@/lib/services/auth.service';
import businessService from '@/lib/services/business.service';
import { withAuth, createApiResponse } from '@/lib/middleware/auth';

export const GET = withAuth(async (req) => {
  const { userId, businessId } = req.user!;

  try {
    const [user, business] = await Promise.all([
      authService.findUserById(userId),
      businessService.findBusinessById(businessId)
    ]);

    if (!user || !business) {
      return new Response(
        JSON.stringify({ success: false, error: 'User or business not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Remove password and sensitive business data
    const { password, ...userWithoutPassword } = user;
    const { 
      stripeSecretKey,
      shopifyAccessToken,
      woocommerceConsumerSecret,
      smtpPass,
      ...businessWithoutSecrets
    } = business;

    return createApiResponse({
      user: userWithoutPassword,
      business: businessWithoutSecrets,
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
import { NextRequest } from 'next/server';
import businessService from '@/lib/services/business.service';
import { withAuth, createApiResponse, createErrorResponse } from '@/lib/middleware/auth';
import { UserRole } from '@/lib/types';

export const GET = withAuth(async (req) => {
  const { businessId } = req.user!;

  try {
    const business = await businessService.findBusinessById(businessId);
    
    if (!business) {
      return createErrorResponse('Business not found', 404);
    }

    // Remove sensitive data for non-super-admins
    const { 
      stripeSecretKey,
      shopifyAccessToken, 
      woocommerceConsumerSecret,
      smtpPass,
      ...businessData 
    } = business;

    return createApiResponse(businessData);
  } catch (error) {
    console.error('Get business settings error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });

export const PUT = withAuth(async (req) => {
  const { businessId } = req.user!;

  try {
    const settings = await req.json();
    
    const updatedBusiness = await businessService.updateBusinessSettings(businessId, settings);
    
    if (!updatedBusiness) {
      return createErrorResponse('Business not found', 404);
    }

    // Remove sensitive data from response
    const { 
      stripeSecretKey,
      shopifyAccessToken, 
      woocommerceConsumerSecret,
      smtpPass,
      ...businessData 
    } = updatedBusiness;

    return createApiResponse(businessData, 'Settings updated successfully');
  } catch (error) {
    console.error('Update business settings error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}, { requiredRole: UserRole.SUPER_ADMIN });
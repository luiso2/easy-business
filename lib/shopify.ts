import axios from 'axios';

// Shopify configuration
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;
const SHOPIFY_STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN || 'your-store.myshopify.com';
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-01';

if (!SHOPIFY_ACCESS_TOKEN) {
  console.warn('SHOPIFY_ACCESS_TOKEN is not defined in environment variables');
}

// Create axios instance for Shopify API
export const shopifyApi = axios.create({
  baseURL: `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}`,
  headers: {
    'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN || '',
    'Content-Type': 'application/json',
  },
});

// Helper function to format discount amount
export const formatDiscountAmount = (value: number, valueType: string) => {
  if (valueType === 'percentage') {
    return `${value}%`;
  }
  return `$${value.toFixed(2)}`;
};

// Helper function to generate random discount code
export const generateDiscountCode = (prefix: string = 'DISC') => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

// Interface for Shopify discount
export interface ShopifyDiscount {
  id?: string;
  price_rule_id?: string;
  code: string;
  usage_count?: number;
  created_at?: string;
  updated_at?: string;
}

// Interface for Shopify price rule
export interface ShopifyPriceRule {
  id?: string;
  title: string;
  target_type: 'line_item' | 'shipping_line';
  target_selection: 'all' | 'entitled';
  allocation_method: 'across' | 'each';
  value_type: 'fixed_amount' | 'percentage';
  value: string;
  customer_selection: 'all' | 'prerequisite';
  prerequisite_subtotal_range?: {
    greater_than_or_equal_to?: string;
  };
  starts_at: string;
  ends_at?: string;
  usage_limit?: number;
  once_per_customer?: boolean;
}

// Create a price rule and discount code
export async function createShopifyDiscount(
  code: string,
  value: number,
  valueType: 'percentage' | 'fixed_amount',
  expiresAt?: Date,
  usageLimit?: number,
  minPurchase?: number
) {
  try {
    // First, create a price rule
    const priceRuleData: ShopifyPriceRule = {
      title: code,
      target_type: 'line_item',
      target_selection: 'all',
      allocation_method: 'across',
      value_type: valueType,
      value: `-${value}`,
      customer_selection: 'all',
      starts_at: new Date().toISOString(),
    };

    if (expiresAt) {
      priceRuleData.ends_at = expiresAt.toISOString();
    }

    if (usageLimit) {
      priceRuleData.usage_limit = usageLimit;
    }

    if (minPurchase) {
      priceRuleData.prerequisite_subtotal_range = {
        greater_than_or_equal_to: minPurchase.toString(),
      };
    }

    // Create price rule
    const priceRuleResponse = await shopifyApi.post('/price_rules.json', {
      price_rule: priceRuleData,
    });

    const priceRule = priceRuleResponse.data.price_rule;

    // Then create discount code
    const discountCodeResponse = await shopifyApi.post(
      `/price_rules/${priceRule.id}/discount_codes.json`,
      {
        discount_code: {
          code: code,
        },
      }
    );

    return {
      success: true,
      priceRule: priceRule,
      discountCode: discountCodeResponse.data.discount_code,
    };
  } catch (error: any) {
    console.error('Error creating Shopify discount:', error.response?.data || error);
    throw error;
  }
}

// Get all discount codes
export async function getShopifyDiscounts() {
  try {
    // First get all price rules
    const priceRulesResponse = await shopifyApi.get('/price_rules.json');
    const priceRules = priceRulesResponse.data.price_rules;

    // Then get discount codes for each price rule
    const allDiscounts = [];
    for (const priceRule of priceRules) {
      const discountCodesResponse = await shopifyApi.get(
        `/price_rules/${priceRule.id}/discount_codes.json`
      );
      const discountCodes = discountCodesResponse.data.discount_codes;
      
      // Add price rule info to each discount code
      for (const discountCode of discountCodes) {
        allDiscounts.push({
          ...discountCode,
          priceRule: priceRule,
        });
      }
    }

    return allDiscounts;
  } catch (error: any) {
    console.error('Error fetching Shopify discounts:', error.response?.data || error);
    throw error;
  }
}

// Delete a discount code
export async function deleteShopifyDiscount(priceRuleId: string) {
  try {
    await shopifyApi.delete(`/price_rules/${priceRuleId}.json`);
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting Shopify discount:', error.response?.data || error);
    throw error;
  }
}

// Validate discount code
export async function validateShopifyDiscount(code: string) {
  try {
    const discounts = await getShopifyDiscounts();
    const discount = discounts.find((d: any) => d.code === code);
    
    if (!discount) {
      return { valid: false, message: 'Discount code not found' };
    }

    const priceRule = discount.priceRule;
    
    // Check if expired
    if (priceRule.ends_at && new Date(priceRule.ends_at) < new Date()) {
      return { valid: false, message: 'Discount code has expired' };
    }

    // Check usage limit
    if (priceRule.usage_limit && discount.usage_count >= priceRule.usage_limit) {
      return { valid: false, message: 'Discount code usage limit reached' };
    }

    return {
      valid: true,
      discount: discount,
      value: Math.abs(parseFloat(priceRule.value)),
      valueType: priceRule.value_type,
    };
  } catch (error: any) {
    console.error('Error validating Shopify discount:', error);
    return { valid: false, message: 'Error validating discount code' };
  }
}
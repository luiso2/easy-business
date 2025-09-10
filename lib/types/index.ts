export interface Business {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  website?: string;
  description?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  stripeSecretKey?: string;
  stripePublishableKey?: string;
  shopifyDomain?: string;
  shopifyAccessToken?: string;
  woocommerceUrl?: string;
  woocommerceConsumerKey?: string;
  woocommerceConsumerSecret?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  businessId: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  EMPLOYEE = 'employee'
}

export interface Customer {
  id: string;
  businessId: string;
  name: string;
  email: string;
  phone?: string;
  stripeCustomerId?: string;
  shopifyCustomerId?: string;
  woocommerceCustomerId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subscription {
  id: string;
  businessId: string;
  customerId: string;
  stripeSubscriptionId: string;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELED = 'canceled',
  INCOMPLETE = 'incomplete',
  TRIALING = 'trialing'
}

export interface Coupon {
  id: string;
  businessId: string;
  customerId?: string;
  employeeId?: string;
  code: string;
  type: CouponType;
  value: number;
  minAmount?: number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: Date;
  platform: Platform;
  platformCouponId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum CouponType {
  PERCENTAGE = 'percentage',
  FIXED_AMOUNT = 'fixed_amount'
}

export enum Platform {
  SHOPIFY = 'shopify',
  WOOCOMMERCE = 'woocommerce'
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface AuthTokenPayload {
  userId: string;
  businessId: string;
  role: UserRole;
  permissions: string[];
}

export interface BusinessSettings {
  branding: {
    logo?: string;
    primaryColor: string;
    secondaryColor: string;
    companyName: string;
  };
  contact: {
    email: string;
    phone?: string;
    website?: string;
    socialMedia?: {
      facebook?: string;
      instagram?: string;
      twitter?: string;
    };
  };
  integrations: {
    stripe: {
      secretKey?: string;
      publishableKey?: string;
    };
    shopify: {
      domain?: string;
      accessToken?: string;
    };
    woocommerce: {
      url?: string;
      consumerKey?: string;
      consumerSecret?: string;
    };
    smtp: {
      host?: string;
      port?: number;
      user?: string;
      pass?: string;
    };
  };
}
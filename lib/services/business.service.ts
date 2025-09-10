import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { Business, BusinessSettings } from '../types';

export class BusinessService {
  async createBusiness(data: {
    name: string;
    email: string;
    phone?: string;
    website?: string;
    description?: string;
  }): Promise<Business> {
    const businessId = uuidv4();
    const slug = this.generateSlug(data.name);

    const result = await query(
      `INSERT INTO businesses (
        id, name, slug, email, phone, website, description, 
        primary_color, secondary_color, is_active, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
      RETURNING *`,
      [
        businessId,
        data.name,
        slug,
        data.email,
        data.phone || null,
        data.website || null,
        data.description || null,
        '#3B82F6', // Default primary color
        '#1E40AF', // Default secondary color
        true
      ]
    );

    return this.mapRowToBusiness(result.rows[0]);
  }

  async findBusinessById(businessId: string): Promise<Business | null> {
    const result = await query('SELECT * FROM businesses WHERE id = $1', [businessId]);
    return result.rows.length ? this.mapRowToBusiness(result.rows[0]) : null;
  }

  async findBusinessBySlug(slug: string): Promise<Business | null> {
    const result = await query('SELECT * FROM businesses WHERE slug = $1', [slug]);
    return result.rows.length ? this.mapRowToBusiness(result.rows[0]) : null;
  }

  async updateBusiness(businessId: string, updates: Partial<Business>): Promise<Business | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const updateableFields = [
      'name', 'email', 'phone', 'logo', 'primary_color', 'secondary_color',
      'website', 'description', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass',
      'stripe_secret_key', 'stripe_publishable_key', 'shopify_domain', 'shopify_access_token',
      'woocommerce_url', 'woocommerce_consumer_key', 'woocommerce_consumer_secret', 'is_active'
    ];

    updateableFields.forEach(field => {
      const camelField = this.snakeToCamel(field);
      if (updates[camelField as keyof Business] !== undefined) {
        fields.push(`${field} = $${paramIndex++}`);
        values.push(updates[camelField as keyof Business]);
      }
    });

    if (fields.length === 0) {
      return this.findBusinessById(businessId);
    }

    fields.push('updated_at = NOW()');
    values.push(businessId);

    const result = await query(
      `UPDATE businesses SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows.length ? this.mapRowToBusiness(result.rows[0]) : null;
  }

  async updateBusinessSettings(businessId: string, settings: BusinessSettings): Promise<Business | null> {
    const updates: Partial<Business> = {};

    // Branding
    if (settings.branding) {
      if (settings.branding.logo) updates.logo = settings.branding.logo;
      if (settings.branding.primaryColor) updates.primaryColor = settings.branding.primaryColor;
      if (settings.branding.secondaryColor) updates.secondaryColor = settings.branding.secondaryColor;
      if (settings.branding.companyName) updates.name = settings.branding.companyName;
    }

    // Contact
    if (settings.contact) {
      if (settings.contact.email) updates.email = settings.contact.email;
      if (settings.contact.phone) updates.phone = settings.contact.phone;
      if (settings.contact.website) updates.website = settings.contact.website;
    }

    // Integrations
    if (settings.integrations) {
      if (settings.integrations.stripe) {
        if (settings.integrations.stripe.secretKey) updates.stripeSecretKey = settings.integrations.stripe.secretKey;
        if (settings.integrations.stripe.publishableKey) updates.stripePublishableKey = settings.integrations.stripe.publishableKey;
      }
      
      if (settings.integrations.shopify) {
        if (settings.integrations.shopify.domain) updates.shopifyDomain = settings.integrations.shopify.domain;
        if (settings.integrations.shopify.accessToken) updates.shopifyAccessToken = settings.integrations.shopify.accessToken;
      }
      
      if (settings.integrations.woocommerce) {
        if (settings.integrations.woocommerce.url) updates.woocommerceUrl = settings.integrations.woocommerce.url;
        if (settings.integrations.woocommerce.consumerKey) updates.woocommerceConsumerKey = settings.integrations.woocommerce.consumerKey;
        if (settings.integrations.woocommerce.consumerSecret) updates.woocommerceConsumerSecret = settings.integrations.woocommerce.consumerSecret;
      }
      
      if (settings.integrations.smtp) {
        if (settings.integrations.smtp.host) updates.smtpHost = settings.integrations.smtp.host;
        if (settings.integrations.smtp.port) updates.smtpPort = settings.integrations.smtp.port;
        if (settings.integrations.smtp.user) updates.smtpUser = settings.integrations.smtp.user;
        if (settings.integrations.smtp.pass) updates.smtpPass = settings.integrations.smtp.pass;
      }
    }

    return this.updateBusiness(businessId, updates);
  }

  async getAllBusinesses(): Promise<Business[]> {
    const result = await query('SELECT * FROM businesses ORDER BY created_at DESC');
    return result.rows.map(row => this.mapRowToBusiness(row));
  }

  async deleteBusiness(businessId: string): Promise<boolean> {
    const result = await query('DELETE FROM businesses WHERE id = $1', [businessId]);
    return result.rowCount > 0;
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
      + '-' + Math.random().toString(36).substr(2, 6);
  }

  private snakeToCamel(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  private mapRowToBusiness(row: any): Business {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      email: row.email,
      phone: row.phone,
      logo: row.logo,
      primaryColor: row.primary_color,
      secondaryColor: row.secondary_color,
      website: row.website,
      description: row.description,
      smtpHost: row.smtp_host,
      smtpPort: row.smtp_port,
      smtpUser: row.smtp_user,
      smtpPass: row.smtp_pass,
      stripeSecretKey: row.stripe_secret_key,
      stripePublishableKey: row.stripe_publishable_key,
      shopifyDomain: row.shopify_domain,
      shopifyAccessToken: row.shopify_access_token,
      woocommerceUrl: row.woocommerce_url,
      woocommerceConsumerKey: row.woocommerce_consumer_key,
      woocommerceConsumerSecret: row.woocommerce_consumer_secret,
      isActive: row.is_active,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}

export default new BusinessService();
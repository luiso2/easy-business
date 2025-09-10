require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const creditMigrations = [
  {
    name: '007_create_subscription_plans_table',
    sql: `
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        billing_cycle VARCHAR(50) NOT NULL DEFAULT 'monthly',
        credits_per_cycle INTEGER DEFAULT 0,
        benefits JSONB DEFAULT '[]',
        features JSONB DEFAULT '[]',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `
  },
  {
    name: '008_update_subscriptions_table',
    sql: `
      ALTER TABLE subscriptions 
      ADD COLUMN IF NOT EXISTS subscription_plan_id UUID REFERENCES subscription_plans(id),
      ADD COLUMN IF NOT EXISTS credits_balance INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS credits_used INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS next_credit_renewal TIMESTAMP;
    `
  },
  {
    name: '009_create_credit_transactions_table',
    sql: `
      CREATE TABLE IF NOT EXISTS credit_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
        type VARCHAR(50) NOT NULL,
        amount INTEGER NOT NULL,
        balance_after INTEGER NOT NULL,
        description TEXT,
        metadata JSONB DEFAULT '{}',
        created_by UUID REFERENCES users(id),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `
  },
  {
    name: '010_create_redemptions_table',
    sql: `
      CREATE TABLE IF NOT EXISTS redemptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
        employee_id UUID REFERENCES users(id),
        redemption_code VARCHAR(100) UNIQUE,
        type VARCHAR(50) NOT NULL,
        credits_used INTEGER,
        benefit_name VARCHAR(255),
        benefit_value JSONB,
        status VARCHAR(50) DEFAULT 'pending',
        redeemed_at TIMESTAMP,
        expires_at TIMESTAMP,
        location VARCHAR(255),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `
  },
  {
    name: '011_create_benefits_catalog_table',
    sql: `
      CREATE TABLE IF NOT EXISTS benefits_catalog (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        credit_cost INTEGER DEFAULT 1,
        type VARCHAR(50) DEFAULT 'product',
        value JSONB,
        image_url TEXT,
        is_active BOOLEAN DEFAULT true,
        max_redemptions_per_customer INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `
  },
  {
    name: '012_create_customer_benefits_table',
    sql: `
      CREATE TABLE IF NOT EXISTS customer_benefits (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
        benefit_id UUID REFERENCES benefits_catalog(id) ON DELETE CASCADE,
        quantity INTEGER DEFAULT 1,
        used_quantity INTEGER DEFAULT 0,
        expires_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(customer_id, benefit_id, subscription_id)
      );
    `
  },
  {
    name: '013_update_customers_table',
    sql: `
      ALTER TABLE customers 
      ADD COLUMN IF NOT EXISTS total_credits_earned INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS total_credits_spent INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS customer_code VARCHAR(50),
      ADD COLUMN IF NOT EXISTS preferred_location VARCHAR(255),
      ADD COLUMN IF NOT EXISTS last_redemption_at TIMESTAMP;
    `
  },
  {
    name: '014_create_employee_locations_table',
    sql: `
      CREATE TABLE IF NOT EXISTS employee_locations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        address TEXT,
        city VARCHAR(100),
        state VARCHAR(100),
        country VARCHAR(100),
        postal_code VARCHAR(20),
        phone VARCHAR(50),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `
  },
  {
    name: '015_update_users_for_locations',
    sql: `
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES employee_locations(id),
      ADD COLUMN IF NOT EXISTS can_redeem BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS redemption_limit_per_day INTEGER;
    `
  },
  {
    name: '016_create_credit_indexes',
    sql: `
      CREATE INDEX IF NOT EXISTS idx_subscription_plans_business_id ON subscription_plans(business_id);
      CREATE INDEX IF NOT EXISTS idx_credit_transactions_customer_id ON credit_transactions(customer_id);
      CREATE INDEX IF NOT EXISTS idx_credit_transactions_subscription_id ON credit_transactions(subscription_id);
      CREATE INDEX IF NOT EXISTS idx_redemptions_customer_id ON redemptions(customer_id);
      CREATE INDEX IF NOT EXISTS idx_redemptions_employee_id ON redemptions(employee_id);
      CREATE INDEX IF NOT EXISTS idx_redemptions_code ON redemptions(redemption_code);
      CREATE INDEX IF NOT EXISTS idx_benefits_catalog_business_id ON benefits_catalog(business_id);
      CREATE INDEX IF NOT EXISTS idx_customer_benefits_customer_id ON customer_benefits(customer_id);
      CREATE INDEX IF NOT EXISTS idx_customers_customer_code ON customers(customer_code);
    `
  }
];

async function runCreditMigrations() {
  const client = await pool.connect();
  
  try {
    console.log('Starting credit system migrations...');
    
    // First, ensure migrations table exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP DEFAULT NOW()
      );
    `);
    
    for (const migration of creditMigrations) {
      const { rows } = await client.query(
        'SELECT name FROM migrations WHERE name = $1',
        [migration.name]
      );
      
      if (rows.length === 0) {
        console.log(`Running migration: ${migration.name}`);
        await client.query(migration.sql);
        await client.query(
          'INSERT INTO migrations (name) VALUES ($1)',
          [migration.name]
        );
        console.log(`✓ Migration completed: ${migration.name}`);
      } else {
        console.log(`⊝ Migration already executed: ${migration.name}`);
      }
    }
    
    console.log('All credit system migrations completed successfully!');
    
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) {
  runCreditMigrations();
}

module.exports = { runCreditMigrations };
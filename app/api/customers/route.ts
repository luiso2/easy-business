import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import { verify } from 'jsonwebtoken';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function getUserFromToken(request: NextRequest) {
  // Check for auth-token (new system) or token (legacy)
  const token = request.cookies.get('auth-token')?.value || request.cookies.get('token')?.value;
  
  if (!token) {
    return null;
  }

  try {
    const decoded = verify(token, process.env.JWT_SECRET!) as any;
    return decoded;
  } catch (error) {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT 
          id, business_id, name, email, phone,
          stripe_customer_id, shopify_customer_id, woocommerce_customer_id,
          is_active, created_at, updated_at
        FROM customers 
        WHERE business_id = $1
        ORDER BY created_at DESC`,
        [user.businessId]
      );

      return NextResponse.json({
        success: true,
        data: result.rows
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json(
      { error: 'Error al obtener clientes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, email, phone } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Nombre y email son requeridos' },
        { status: 400 }
      );
    }

    const client = await pool.connect();
    
    try {
      // Check if customer already exists
      const existingCustomer = await client.query(
        'SELECT id FROM customers WHERE business_id = $1 AND email = $2',
        [user.businessId, email]
      );

      if (existingCustomer.rows.length > 0) {
        return NextResponse.json(
          { error: 'Ya existe un cliente con ese email' },
          { status: 400 }
        );
      }

      // Create customer
      const result = await client.query(
        `INSERT INTO customers (business_id, name, email, phone)
        VALUES ($1, $2, $3, $4)
        RETURNING id, business_id, name, email, phone, is_active, created_at`,
        [user.businessId, name, email, phone]
      );

      return NextResponse.json({
        success: true,
        data: result.rows[0]
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { error: 'Error al crear cliente' },
      { status: 500 }
    );
  }
}
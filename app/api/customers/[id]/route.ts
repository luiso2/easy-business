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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { name, email, phone, is_active } = body;

    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `UPDATE customers 
        SET name = $1, email = $2, phone = $3, is_active = $4, updated_at = NOW()
        WHERE id = $5 AND business_id = $6
        RETURNING id, name, email, phone, is_active, updated_at`,
        [name, email, phone, is_active, id, user.businessId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: 'Cliente no encontrado' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: result.rows[0]
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating customer:', error);
    return NextResponse.json(
      { error: 'Error al actualizar cliente' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        'DELETE FROM customers WHERE id = $1 AND business_id = $2 RETURNING id',
        [id, user.businessId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: 'Cliente no encontrado' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Cliente eliminado exitosamente'
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error deleting customer:', error);
    return NextResponse.json(
      { error: 'Error al eliminar cliente' },
      { status: 500 }
    );
  }
}
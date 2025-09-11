import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database/db';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token) as any;
    const customerId = req.nextUrl.searchParams.get('customerId');
    
    // Get customer's current subscription and credits
    const { rows } = await pool.query(
      `SELECT 
        s.id,
        s.credits_balance,
        s.credits_used,
        s.next_credit_renewal,
        sp.name as plan_name,
        sp.credits_per_cycle,
        c.name as customer_name,
        c.email as customer_email,
        c.total_credits_earned,
        c.total_credits_spent
      FROM subscriptions s
      JOIN customers c ON s.customer_id = c.id
      LEFT JOIN subscription_plans sp ON s.subscription_plan_id = sp.id
      WHERE c.id = $1 AND s.business_id = $2 AND s.status = 'active'
      ORDER BY s.created_at DESC
      LIMIT 1`,
      [customerId || payload.customerId, payload.businessId]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'No se encontró suscripción activa' },
        { status: 404 }
      );
    }

    // Get recent transactions
    const { rows: transactions } = await pool.query(
      `SELECT 
        id,
        type,
        amount,
        balance_after,
        description,
        created_at
      FROM credit_transactions
      WHERE customer_id = $1 AND business_id = $2
      ORDER BY created_at DESC
      LIMIT 10`,
      [customerId || payload.customerId, payload.businessId]
    );

    return NextResponse.json({
      success: true,
      data: {
        subscription: rows[0],
        transactions
      }
    });
  } catch (error: any) {
    console.error('Error getting credit balance:', error);
    return NextResponse.json(
      { error: 'Error al obtener balance de créditos' },
      { status: 500 }
    );
  }
}
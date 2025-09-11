import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/database/connection';
import { verifyToken } from '@/lib/auth/jwt';
import { randomBytes } from 'crypto';

export async function POST(req: NextRequest) {
  const client = await pool.connect();
  
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token) as any;
    const body = await req.json();
    const { 
      customerId, 
      creditsToUse, 
      benefitId, 
      benefitName,
      type = 'manual',
      notes,
      location
    } = body;

    await client.query('BEGIN');

    // Get customer's current subscription
    const { rows: subscriptions } = await client.query(
      `SELECT 
        s.id,
        s.credits_balance,
        s.credits_used
      FROM subscriptions s
      JOIN customers c ON s.customer_id = c.id
      WHERE c.id = $1 AND s.business_id = $2 AND s.status = 'active'
      FOR UPDATE`,
      [customerId, payload.businessId]
    );

    if (subscriptions.length === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { error: 'No se encontró suscripción activa' },
        { status: 404 }
      );
    }

    const subscription = subscriptions[0];

    // Check if customer has enough credits
    if (subscription.credits_balance < creditsToUse) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { error: 'Créditos insuficientes' },
        { status: 400 }
      );
    }

    // Generate redemption code
    const redemptionCode = `RED-${randomBytes(4).toString('hex').toUpperCase()}`;

    // Create redemption record
    const { rows: redemptions } = await client.query(
      `INSERT INTO redemptions (
        business_id,
        customer_id,
        subscription_id,
        employee_id,
        redemption_code,
        type,
        credits_used,
        benefit_name,
        status,
        redeemed_at,
        location,
        notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), $10, $11)
      RETURNING *`,
      [
        payload.businessId,
        customerId,
        subscription.id,
        payload.role === 'employee' ? payload.userId : null,
        redemptionCode,
        type,
        creditsToUse,
        benefitName,
        'completed',
        location,
        notes
      ]
    );

    // Update subscription credits
    const newBalance = subscription.credits_balance - creditsToUse;
    const newUsed = subscription.credits_used + creditsToUse;
    
    await client.query(
      `UPDATE subscriptions 
      SET credits_balance = $1, credits_used = $2, updated_at = NOW()
      WHERE id = $3`,
      [newBalance, newUsed, subscription.id]
    );

    // Create transaction record
    await client.query(
      `INSERT INTO credit_transactions (
        business_id,
        customer_id,
        subscription_id,
        type,
        amount,
        balance_after,
        description,
        created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        payload.businessId,
        customerId,
        subscription.id,
        'redemption',
        -creditsToUse,
        newBalance,
        `Redención: ${benefitName}`,
        payload.userId
      ]
    );

    // Update customer stats
    await client.query(
      `UPDATE customers 
      SET total_credits_spent = total_credits_spent + $1,
          last_redemption_at = NOW()
      WHERE id = $2`,
      [creditsToUse, customerId]
    );

    await client.query('COMMIT');

    return NextResponse.json({
      success: true,
      data: {
        redemption: redemptions[0],
        newBalance,
        redemptionCode
      }
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error processing redemption:', error);
    return NextResponse.json(
      { error: 'Error al procesar la redención' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
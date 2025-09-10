import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { User, UserRole, AuthTokenPayload } from '../types';

export class AuthService {
  private jwtSecret = process.env.JWT_SECRET || 'fallback-secret';
  private jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  generateToken(payload: AuthTokenPayload): string {
    return jwt.sign(payload, this.jwtSecret, { expiresIn: this.jwtExpiresIn });
  }

  verifyToken(token: string): AuthTokenPayload {
    return jwt.verify(token, this.jwtSecret) as AuthTokenPayload;
  }

  async createUser(
    businessId: string,
    email: string,
    password: string,
    name: string,
    role: UserRole = UserRole.EMPLOYEE,
    permissions: string[] = []
  ): Promise<User> {
    const hashedPassword = await this.hashPassword(password);
    const userId = uuidv4();

    const result = await query(
      `INSERT INTO users (id, business_id, name, email, password, role, permissions, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [userId, businessId, name, email, hashedPassword, role, permissions]
    );

    return this.mapRowToUser(result.rows[0]);
  }

  async findUserByEmail(email: string, businessId?: string): Promise<User | null> {
    let query_text = 'SELECT * FROM users WHERE email = $1';
    const params = [email];

    if (businessId) {
      query_text += ' AND business_id = $2';
      params.push(businessId);
    }

    const result = await query(query_text, params);
    return result.rows.length ? this.mapRowToUser(result.rows[0]) : null;
  }

  async findUserById(userId: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE id = $1', [userId]);
    return result.rows.length ? this.mapRowToUser(result.rows[0]) : null;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (updates.name) {
      fields.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.email) {
      fields.push(`email = $${paramIndex++}`);
      values.push(updates.email);
    }
    if (updates.password) {
      const hashedPassword = await this.hashPassword(updates.password);
      fields.push(`password = $${paramIndex++}`);
      values.push(hashedPassword);
    }
    if (updates.role) {
      fields.push(`role = $${paramIndex++}`);
      values.push(updates.role);
    }
    if (updates.permissions) {
      fields.push(`permissions = $${paramIndex++}`);
      values.push(updates.permissions);
    }
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${paramIndex++}`);
      values.push(updates.isActive);
    }

    if (fields.length === 0) {
      return this.findUserById(userId);
    }

    fields.push(`updated_at = NOW()`);
    values.push(userId);

    const result = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows.length ? this.mapRowToUser(result.rows[0]) : null;
  }

  async authenticateUser(email: string, password: string, businessId?: string): Promise<{ user: User; token: string } | null> {
    const user = await this.findUserByEmail(email, businessId);
    if (!user || !user.isActive) {
      return null;
    }

    const isValid = await this.comparePassword(password, user.password);
    if (!isValid) {
      return null;
    }

    // Update last login
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

    const token = this.generateToken({
      userId: user.id,
      businessId: user.businessId,
      role: user.role,
      permissions: user.permissions,
    });

    return { user, token };
  }

  async getUsersByBusiness(businessId: string): Promise<User[]> {
    const result = await query(
      'SELECT * FROM users WHERE business_id = $1 ORDER BY created_at DESC',
      [businessId]
    );
    return result.rows.map(row => this.mapRowToUser(row));
  }

  async deleteUser(userId: string): Promise<boolean> {
    const result = await query('DELETE FROM users WHERE id = $1', [userId]);
    return result.rowCount > 0;
  }

  private mapRowToUser(row: any): User {
    return {
      id: row.id,
      businessId: row.business_id,
      name: row.name,
      email: row.email,
      password: row.password,
      role: row.role as UserRole,
      permissions: row.permissions || [],
      isActive: row.is_active,
      lastLoginAt: row.last_login_at ? new Date(row.last_login_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}

export default new AuthService();
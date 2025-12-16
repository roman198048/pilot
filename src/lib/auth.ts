// src/lib/auth.ts
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDb } from './db/client';

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';

export interface User {
  id: string;
  orgId: string;
  email: string;
  role: 'admin' | 'agent';
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createToken(user: User): string {
  return jwt.sign(
    { userId: user.id, orgId: user.orgId, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function verifyToken(token: string): Promise<User | null> {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    return {
      id: payload.userId,
      orgId: payload.orgId,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Не авторизован');
  }
  return user;
}

export async function login(email: string, password: string): Promise<User | null> {
  const db = getDb();
  const result = await db.query(
    'SELECT id, org_id, email, password_hash, role FROM users WHERE email = $1',
    [email]
  );
  
  if (result.rows.length === 0) return null;
  const row = result.rows[0];
  
  const valid = await verifyPassword(password, row.password_hash);
  if (!valid) return null;
  
  return {
    id: row.id,
    orgId: row.org_id,
    email: row.email,
    role: row.role,
  };
}


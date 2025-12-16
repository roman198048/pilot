// src/lib/api-keys.ts
import crypto from 'crypto';
import { getDb } from './db/client';

export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

export async function validateOrgKey(orgKey: string): Promise<string | null> {
  const db = getDb();
  const keyHash = hashApiKey(orgKey);
  
  const result = await db.query(
    `SELECT org_id FROM api_keys 
     WHERE key_hash = $1 AND revoked_at IS NULL`,
    [keyHash]
  );
  
  if (result.rows.length === 0) return null;
  return result.rows[0].org_id;
}

export async function generateOrgKey(orgId: string): Promise<string> {
  const db = getDb();
  const orgKey = `pk_live_${crypto.randomBytes(24).toString('hex')}`;
  const keyHash = hashApiKey(orgKey);
  
  await db.query(
    'INSERT INTO api_keys (org_id, key_hash) VALUES ($1, $2)',
    [orgId, keyHash]
  );
  
  return orgKey;
}


// src/lib/db/seed.ts
import { getDb } from './client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

async function seed() {
  const db = getDb();

  // Создаём тестовую организацию
  const orgResult = await db.query(
    'INSERT INTO orgs (name) VALUES ($1) RETURNING id',
    ['Тестовая организация']
  );
  const orgId = orgResult.rows[0].id;
  console.log(`✓ Организация создана: ${orgId}`);

  // Создаём админа
  const passwordHash = await bcrypt.hash('admin123', 10);
  const userResult = await db.query(
    'INSERT INTO users (org_id, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, email',
    [orgId, 'admin@example.com', passwordHash, 'admin']
  );
  console.log(`✓ Пользователь создан: ${userResult.rows[0].email} (пароль: admin123)`);

  // Генерируем orgKey
  const orgKey = `pk_live_${crypto.randomBytes(24).toString('hex')}`;
  const keyHash = crypto.createHash('sha256').update(orgKey).digest('hex');
  await db.query(
    'INSERT INTO api_keys (org_id, key_hash) VALUES ($1, $2)',
    [orgId, keyHash]
  );
  console.log(`\n═══════════════════════════════════════════════════════`);
  console.log(`КЛЮЧ ВИДЖЕТА (сохраните!):`);
  console.log(orgKey);
  console.log(`═══════════════════════════════════════════════════════\n`);

  // Создаём настройки по умолчанию
  await db.query(
    `INSERT INTO org_settings (org_id, offline_message) 
     VALUES ($1, $2)`,
    [orgId, 'Мы сейчас оффлайн. Оставьте сообщение — ответим в рабочее время.']
  );
  console.log(`✓ Настройки созданы`);

  await db.end();
  console.log('✓ Сид завершён');
}

seed().catch(console.error);


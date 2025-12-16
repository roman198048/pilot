// src/lib/db/migrate.ts
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { getDb } from './client';

async function runMigrations() {
  const db = getDb();
  const migrationsDir = join(process.cwd(), 'src/lib/db/migrations');
  const files = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`Найдено миграций: ${files.length}`);

  for (const file of files) {
    const path = join(migrationsDir, file);
    const sql = readFileSync(path, 'utf-8');
    
    console.log(`Выполняю миграцию: ${file}`);
    try {
      await db.query(sql);
      console.log(`✓ ${file} выполнена`);
    } catch (error: any) {
      if (error.message.includes('already exists') || error.message.includes('duplicate')) {
        console.log(`⚠ ${file} пропущена (уже выполнена)`);
      } else {
        console.error(`✗ Ошибка в ${file}:`, error.message);
        throw error;
      }
    }
  }

  console.log('Все миграции выполнены');
  await db.end();
}

runMigrations().catch(console.error);


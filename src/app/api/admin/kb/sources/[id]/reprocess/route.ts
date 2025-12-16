// src/app/api/admin/kb/sources/[id]/reprocess/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db/client';
import { Queue } from 'bullmq';
import { t } from '@/i18n/t';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const ingestionQueue = new Queue('ingestion', { connection: redisUrl });

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const db = getDb();

    // Проверяем, что источник принадлежит организации
    const sourceResult = await db.query(
      'SELECT * FROM kb_sources WHERE id = $1 AND org_id = $2',
      [params.id, user.orgId]
    );

    if (sourceResult.rows.length === 0) {
      return NextResponse.json(
        { error: t('api.notFound') },
        { status: 404 }
      );
    }

    const source = sourceResult.rows[0];

    // Сбрасываем статус
    await db.query(
      'UPDATE kb_sources SET status = $1, error = NULL, updated_at = NOW() WHERE id = $2',
      ['queued', params.id]
    );

    // Добавляем в очередь
    await ingestionQueue.add('process-source', {
      sourceId: source.id,
      orgId: user.orgId,
      type: source.type,
      title: source.title,
      url: source.original_url,
      text: null, // Для переобработки файла используем storage_path
      storagePath: source.storage_path,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Ошибка переобработки:', error);
    return NextResponse.json(
      { error: t('api.serverError') },
      { status: 500 }
    );
  }
}


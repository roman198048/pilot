// src/app/api/admin/kb/sources/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db/client';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { Queue } from 'bullmq';
import { t } from '@/i18n/t';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const ingestionQueue = new Queue('ingestion', { connection: redisUrl });

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const formData = await req.formData();
    const type = formData.get('type') as string;
    const title = formData.get('title') as string;

    if (!title || !type) {
      return NextResponse.json(
        { error: t('validations.required') },
        { status: 400 }
      );
    }

    const db = getDb();
    let storagePath: string | null = null;

    if (type === 'file') {
      const file = formData.get('file') as File;
      if (!file) {
        return NextResponse.json(
          { error: t('errors.unknown') },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadsDir = join(process.cwd(), 'storage', 'uploads');
      await mkdir(uploadsDir, { recursive: true });
      storagePath = join(uploadsDir, `${Date.now()}_${file.name}`);
      await writeFile(storagePath, buffer);
    }

    const result = await db.query(
      `INSERT INTO kb_sources (org_id, type, title, original_url, storage_path, status)
       VALUES ($1, $2, $3, $4, $5, 'queued')
       RETURNING id, type, title, status, created_at`,
      [
        user.orgId,
        type,
        title,
        type === 'url' ? (formData.get('url') as string) : null,
        storagePath,
      ]
    );

    const source = result.rows[0];

    // Добавляем в очередь обработки
    await ingestionQueue.add('process-source', {
      sourceId: source.id,
      orgId: user.orgId,
      type,
      title,
      url: type === 'url' ? (formData.get('url') as string) : null,
      text: type === 'text' ? (formData.get('text') as string) : null,
      storagePath,
    });

    return NextResponse.json(source);
  } catch (error: any) {
    console.error('Error adding source:', error);
    return NextResponse.json(
      { error: t('api.serverError') },
      { status: 500 }
    );
  }
}


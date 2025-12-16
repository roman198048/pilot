// src/app/api/admin/conversations/[id]/messages/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db/client';
import { z } from 'zod';
import { t } from '@/i18n/t';

const schema = z.object({
  content: z.string().min(1),
  role: z.enum(['operator', 'assistant']),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const { content, role } = schema.parse(body);

    const db = getDb();
    
    // Проверяем, что диалог принадлежит организации
    const convCheck = await db.query(
      'SELECT id FROM conversations WHERE id = $1 AND org_id = $2',
      [params.id, user.orgId]
    );

    if (convCheck.rows.length === 0) {
      return NextResponse.json(
        { error: t('api.notFound') },
        { status: 404 }
      );
    }

    const result = await db.query(
      `INSERT INTO messages (conversation_id, role, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [params.id, role, content]
    );

    // Обновляем updated_at диалога
    await db.query(
      'UPDATE conversations SET updated_at = NOW() WHERE id = $1',
      [params.id]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: t('api.invalidRequest') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: t('api.serverError') },
      { status: 500 }
    );
  }
}


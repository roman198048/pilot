// src/app/api/admin/settings/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db/client';
import { z } from 'zod';
import { t } from '@/i18n/t';

const schema = z.object({
  tone: z.enum(['strict', 'neutral', 'friendly']),
  policy_no_deadlines: z.boolean(),
  policy_no_compensation: z.boolean(),
  policy_no_guarantees: z.boolean(),
  work_hours_start: z.string().nullable(),
  work_hours_end: z.string().nullable(),
  offline_message: z.string().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const data = schema.parse(body);

    const db = getDb();
    
    await db.query(
      `INSERT INTO org_settings (org_id, tone, policy_no_deadlines, policy_no_compensation, 
                                policy_no_guarantees, work_hours_start, work_hours_end, offline_message, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       ON CONFLICT (org_id) DO UPDATE SET
         tone = EXCLUDED.tone,
         policy_no_deadlines = EXCLUDED.policy_no_deadlines,
         policy_no_compensation = EXCLUDED.policy_no_compensation,
         policy_no_guarantees = EXCLUDED.policy_no_guarantees,
         work_hours_start = EXCLUDED.work_hours_start,
         work_hours_end = EXCLUDED.work_hours_end,
         offline_message = EXCLUDED.offline_message,
         updated_at = NOW()`,
      [
        user.orgId,
        data.tone,
        data.policy_no_deadlines,
        data.policy_no_compensation,
        data.policy_no_guarantees,
        data.work_hours_start,
        data.work_hours_end,
        data.offline_message,
      ]
    );

    return NextResponse.json({ success: true });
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


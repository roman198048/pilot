// src/app/api/widget/message/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { validateOrgKey } from '@/lib/api-keys';
import { getDb } from '@/lib/db/client';
import { answerQuestion } from '@/lib/rag/answering';
import { z } from 'zod';
import { t } from '@/i18n/t';
import crypto from 'crypto';

const schema = z.object({
  orgKey: z.string(),
  visitorId: z.string(),
  conversationId: z.string().optional(),
  message: z.string().min(1),
});

// Простой rate limiting (в продакшене лучше использовать Redis)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 30; // запросов
const RATE_LIMIT_WINDOW = 60000; // 1 минута

function checkRateLimit(visitorId: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(visitorId);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(visitorId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orgKey, visitorId, conversationId, message } = schema.parse(body);

    // Rate limiting
    if (!checkRateLimit(visitorId)) {
      return NextResponse.json(
        { error: t('api.tooManyRequests') },
        { status: 429 }
      );
    }

    // Валидация orgKey
    const orgId = await validateOrgKey(orgKey);
    if (!orgId) {
      return NextResponse.json(
        { error: t('api.unauthorized') },
        { status: 401 }
      );
    }

    const db = getDb();

    // Получаем или создаём диалог
    let convId = conversationId;
    if (!convId) {
      const convResult = await db.query(
        `INSERT INTO conversations (org_id, visitor_id, status)
         VALUES ($1, $2, 'open')
         RETURNING id`,
        [orgId, visitorId]
      );
      convId = convResult.rows[0].id;
    } else {
      // Проверяем, что диалог принадлежит организации
      const check = await db.query(
        'SELECT id FROM conversations WHERE id = $1 AND org_id = $2',
        [convId, orgId]
      );
      if (check.rows.length === 0) {
        return NextResponse.json(
          { error: t('api.notFound') },
          { status: 404 }
        );
      }
    }

    // Обработка специального сообщения "ПОЗВАТЬ ОПЕРАТОРА"
    if (message === 'ПОЗВАТЬ ОПЕРАТОРА') {
      await db.query(
        `UPDATE conversations 
         SET status = 'handoff', 
             handoff_summary = $1, 
             updated_at = NOW()
         WHERE id = $2`,
        ['Клиент запросил оператора вручную', convId]
      );
      
      await db.query(
        'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)',
        [convId, 'user', 'Запрос оператора']
      );
      
      return NextResponse.json({
        conversationId: convId,
        answer: 'Оператор подключён. Скоро ответим.',
        citations: [],
        confidence: 1.0,
        shouldHandoff: true,
      });
    }

    // Сохраняем сообщение пользователя
    await db.query(
      'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)',
      [convId, 'user', message]
    );

    // Проверяем, есть ли готовые источники в базе знаний
    const sourcesCheck = await db.query(
      'SELECT COUNT(*) as count FROM kb_sources WHERE org_id = $1 AND status = $2',
      [orgId, 'ready']
    );

    if (parseInt(sourcesCheck.rows[0].count) === 0) {
      return NextResponse.json({
        conversationId: convId,
        answer: t('api.kbNotReady'),
        citations: [],
        confidence: 0.0,
        shouldHandoff: true,
      });
    }

    // Получаем ответ через RAG
    const answerResult = await answerQuestion(orgId, message);

    // Сохраняем ответ ИИ
    await db.query(
      `INSERT INTO messages (conversation_id, role, content, meta)
       VALUES ($1, $2, $3, $4)`,
      [
        convId,
        'assistant',
        answerResult.answer,
        JSON.stringify({
          confidence: answerResult.confidence,
          citations: answerResult.citations,
          shouldHandoff: answerResult.shouldHandoff,
        }),
      ]
    );

    // Если нужен handoff — обновляем статус диалога
    if (answerResult.shouldHandoff) {
      const summary = `Запрос: ${message}\nОтвет ИИ: ${answerResult.answer}\nПричина: ${answerResult.handoff_reason || 'Низкая уверенность'}`;
      await db.query(
        `UPDATE conversations 
         SET status = 'handoff', handoff_summary = $1, updated_at = NOW()
         WHERE id = $2`,
        [summary, convId]
      );

      // Сохраняем в kb_gaps
      await db.query(
        'INSERT INTO kb_gaps (org_id, question, conversation_id) VALUES ($1, $2, $3)',
        [orgId, message, convId]
      );
    } else {
      await db.query(
        'UPDATE conversations SET updated_at = NOW() WHERE id = $1',
        [convId]
      );
    }

    return NextResponse.json({
      conversationId: convId,
      answer: answerResult.answer,
      citations: answerResult.citations,
      confidence: answerResult.confidence,
      shouldHandoff: answerResult.shouldHandoff,
    });
  } catch (error: any) {
    console.error('Ошибка в /api/widget/message:', error);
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


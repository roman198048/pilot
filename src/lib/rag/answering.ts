// src/lib/rag/answering.ts
import OpenAI from 'openai';
import { retrieveChunks } from './retrieval';
import { getOrgSettings, buildSystemPrompt, buildUserPrompt } from './prompts';
import { getDb } from '../db/client';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface AnswerResult {
  answer: string;
  confidence: number;
  shouldHandoff: boolean;
  handoff_reason: string | null;
  citations: Array<{ title: string; sourceId: string; url?: string }>;
}

export async function answerQuestion(
  orgId: string,
  question: string
): Promise<AnswerResult> {
  // Получаем настройки организации
  const settings = await getOrgSettings(orgId);

  // Получаем релевантные чанки
  const chunks = await retrieveChunks(orgId, question, 8);

  // Если чанков нет или их мало — сразу handoff
  if (chunks.length === 0 || chunks.every(c => c.similarity < 0.5)) {
    return {
      answer: 'Я не нашёл этого в базе знаний. Могу позвать оператора.',
      confidence: 0.0,
      shouldHandoff: true,
      handoff_reason: 'Недостаточно релевантного контекста',
      citations: [],
    };
  }

  // Собираем контекст
  const context = chunks
    .map((chunk, idx) => `[${idx + 1}] ${chunk.content}`)
    .join('\n\n');

  // Получаем информацию об источниках для citations
  const db = getDb();
  const sourceIds = [...new Set(chunks.map(c => c.sourceId))];
  const sourcesResult = await db.query(
    'SELECT id, title, original_url FROM kb_sources WHERE id = ANY($1)',
    [sourceIds]
  );
  const sourcesMap = new Map(
    sourcesResult.rows.map((s: any) => [s.id, s])
  );

  // Формируем citations
  const citations = chunks
    .filter(c => c.similarity > 0.6)
    .map(c => {
      const source = sourcesMap.get(c.sourceId);
      return {
        title: source?.title || 'Источник',
        sourceId: c.sourceId,
        url: source?.original_url || undefined,
      };
    })
    .filter((c, idx, arr) => arr.findIndex(x => x.sourceId === c.sourceId) === idx); // Уникальные

  // Вызываем OpenAI
  const systemPrompt = buildSystemPrompt(settings);
  const userPrompt = buildUserPrompt(question, context);

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Пустой ответ от OpenAI');
    }

    const parsed = JSON.parse(content) as AnswerResult;

    // Если confidence низкий или shouldHandoff — обновляем ответ
    if (parsed.confidence < 0.55 || parsed.shouldHandoff) {
      parsed.answer = 'Я не нашёл этого в базе знаний. Могу позвать оператора.';
      parsed.shouldHandoff = true;
    }

    parsed.citations = citations;

    return parsed;
  } catch (error: any) {
    console.error('Ошибка при вызове OpenAI:', error);
    return {
      answer: 'Произошла ошибка при обработке запроса. Позвать оператора?',
      confidence: 0.0,
      shouldHandoff: true,
      handoff_reason: 'Ошибка API',
      citations: [],
    };
  }
}


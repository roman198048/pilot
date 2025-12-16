// src/lib/rag/prompts.ts
import { getDb } from '../db/client';

export interface OrgSettings {
  tone: 'strict' | 'neutral' | 'friendly';
  policy_no_deadlines: boolean;
  policy_no_compensation: boolean;
  policy_no_guarantees: boolean;
}

export async function getOrgSettings(orgId: string): Promise<OrgSettings> {
  const db = getDb();
  const result = await db.query(
    'SELECT tone, policy_no_deadlines, policy_no_compensation, policy_no_guarantees FROM org_settings WHERE org_id = $1',
    [orgId]
  );

  if (result.rows.length === 0) {
    return {
      tone: 'neutral',
      policy_no_deadlines: true,
      policy_no_compensation: true,
      policy_no_guarantees: true,
    };
  }

  return result.rows[0];
}

export function buildSystemPrompt(settings: OrgSettings): string {
  const toneMap = {
    strict: 'Строгий, деловой, без лишних слов.',
    neutral: 'Нейтральный, профессиональный.',
    friendly: 'Дружелюбный, вежливый, поддерживающий.',
  };

  const policies: string[] = [];
  if (settings.policy_no_deadlines) {
    policies.push('Не обещай конкретные сроки выполнения.');
  }
  if (settings.policy_no_compensation) {
    policies.push('Не обещай компенсации или возвраты денег.');
  }
  if (settings.policy_no_guarantees) {
    policies.push('Не давай юридических гарантий.');
  }

  return `Ты оператор поддержки. Отвечай ТОЛЬКО по предоставленному CONTEXT. Если ответа нет — честно скажи, что не нашёл в базе, и предложи позвать оператора. Не выдумывай. Пиши кратко, шагами.

Тон общения: ${toneMap[settings.tone]}

Ограничения:
${policies.length > 0 ? policies.join('\n') : 'Нет специальных ограничений.'}

Верни JSON строго по схеме (без лишнего текста):
{
  "answer": "текст ответа",
  "confidence": 0.0-1.0,
  "shouldHandoff": true/false,
  "handoff_reason": "причина или null",
  "citations": [{"title": "...", "sourceId": "..."}]
}`;
}

export function buildUserPrompt(question: string, context: string): string {
  return `QUESTION: ${question}

CONTEXT:
${context}

Верни JSON строго по схеме (без лишнего текста).`;
}


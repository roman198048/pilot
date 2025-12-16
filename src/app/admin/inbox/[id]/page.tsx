import { getDb } from '@/lib/db/client';
import { getCurrentUser } from '@/lib/auth';
import { t } from '@/i18n/t';
import ConversationClient from './ConversationClient';
import { notFound } from 'next/navigation';

export default async function ConversationPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const db = getDb();
  const convResult = await db.query(
    'SELECT * FROM conversations WHERE id = $1 AND org_id = $2',
    [params.id, user.orgId]
  );

  if (convResult.rows.length === 0) {
    notFound();
  }

  const conversation = convResult.rows[0];

  const messagesResult = await db.query(
    'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
    [params.id]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('conversation.title')}</h1>
        <p className="text-gray-600 mt-2">{t('pages.conversation.heroSubtitle')}</p>
      </div>

      <ConversationClient
        conversation={conversation}
        initialMessages={messagesResult.rows}
        orgId={user.orgId}
      />
    </div>
  );
}


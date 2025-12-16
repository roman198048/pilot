import { getDb } from '@/lib/db/client';
import { getCurrentUser } from '@/lib/auth';
import { t } from '@/i18n/t';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import Link from 'next/link';

export default async function InboxPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const db = getDb();
  const conversations = await db.query(
    `SELECT c.id, c.visitor_id, c.status, c.created_at, c.updated_at,
            (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
     FROM conversations c
     WHERE c.org_id = $1
     ORDER BY c.updated_at DESC
     LIMIT 100`,
    [user.orgId]
  );

  function getStatusLabel(status: string) {
    const map: Record<string, string> = {
      open: t('inbox.statusOpen'),
      handoff: t('inbox.statusHandoff'),
      closed: t('inbox.statusClosed'),
    };
    return map[status] || status;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('pages.inbox.heroTitle')}</h1>
        <p className="text-gray-600 mt-2">{t('pages.inbox.heroSubtitle')}</p>
      </div>

      {conversations.rows.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">{t('pages.inbox.emptyTitle')}</p>
          <p className="text-gray-400 mt-2">{t('pages.inbox.emptySubtitle')}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('inbox.table.visitor')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('inbox.table.status')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('inbox.table.lastMessage')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('inbox.table.updatedAt')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {conversations.rows.map((conv: any) => (
                <tr key={conv.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{conv.visitor_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      conv.status === 'handoff' ? 'bg-red-100 text-red-800' :
                      conv.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {getStatusLabel(conv.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">
                    {conv.last_message || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {format(new Date(conv.updated_at), 'dd.MM.yyyy HH:mm', { locale: ru })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Link href={`/admin/inbox/${conv.id}`} className="text-blue-600 hover:text-blue-800">
                      {t('inbox.openConversation')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


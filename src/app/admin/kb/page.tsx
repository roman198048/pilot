import { getDb } from '@/lib/db/client';
import { getCurrentUser } from '@/lib/auth';
import { t } from '@/i18n/t';
import KBPageClient from './KBPageClient';

export default async function KBPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const db = getDb();
  const sources = await db.query(
    `SELECT id, type, title, status, error, created_at,
            (SELECT COUNT(*) FROM kb_chunks WHERE source_id = kb_sources.id) as chunks_count
     FROM kb_sources
     WHERE org_id = $1
     ORDER BY created_at DESC`,
    [user.orgId]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('pages.knowledgeBase.heroTitle')}</h1>
        <p className="text-gray-600 mt-2">{t('pages.knowledgeBase.heroSubtitle')}</p>
      </div>

      <KBPageClient initialSources={sources.rows} orgId={user.orgId} />
    </div>
  );
}


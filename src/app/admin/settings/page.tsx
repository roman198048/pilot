import { getDb } from '@/lib/db/client';
import { getCurrentUser } from '@/lib/auth';
import { t } from '@/i18n/t';
import SettingsClient from './SettingsClient';

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const db = getDb();
  const settingsResult = await db.query(
    'SELECT * FROM org_settings WHERE org_id = $1',
    [user.orgId]
  );

  const settings = settingsResult.rows[0] || {
    tone: 'neutral',
    policy_no_deadlines: true,
    policy_no_compensation: true,
    policy_no_guarantees: true,
    work_hours_start: null,
    work_hours_end: null,
    offline_message: t('settings.offlineMessageDefault'),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('pages.settings.heroTitle')}</h1>
        <p className="text-gray-600 mt-2">{t('pages.settings.heroSubtitle')}</p>
      </div>

      <SettingsClient initialSettings={settings} orgId={user.orgId} />
    </div>
  );
}


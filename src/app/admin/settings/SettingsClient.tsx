'use client';

import { useState } from 'react';
import { t } from '@/i18n/t';

export default function SettingsClient({ initialSettings, orgId }: { initialSettings: any; orgId: string }) {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setLoading(true);
    setSaved(false);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">{t('settings.tone')}</label>
        <select
          value={settings.tone}
          onChange={(e) => setSettings({ ...settings, tone: e.target.value })}
          className="w-full px-3 py-2 border rounded-md"
        >
          <option value="strict">{t('settings.toneStrict')}</option>
          <option value="neutral">{t('settings.toneNeutral')}</option>
          <option value="friendly">{t('settings.toneFriendly')}</option>
        </select>
        <p className="text-sm text-gray-500 mt-1">{t('pages.settings.toneHint')}</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">{t('settings.policies')}</label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.policy_no_deadlines}
              onChange={(e) => setSettings({ ...settings, policy_no_deadlines: e.target.checked })}
              className="mr-2"
            />
            {t('settings.policyNoDeadlines')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.policy_no_compensation}
              onChange={(e) => setSettings({ ...settings, policy_no_compensation: e.target.checked })}
              className="mr-2"
            />
            {t('settings.policyNoCompensation')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.policy_no_guarantees}
              onChange={(e) => setSettings({ ...settings, policy_no_guarantees: e.target.checked })}
              className="mr-2"
            />
            {t('settings.policyNoGuarantees')}
          </label>
        </div>
        <p className="text-sm text-gray-500 mt-2">{t('pages.settings.policiesHint')}</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">{t('settings.workHours')}</label>
        <div className="flex space-x-2">
          <input
            type="time"
            value={settings.work_hours_start || ''}
            onChange={(e) => setSettings({ ...settings, work_hours_start: e.target.value || null })}
            className="px-3 py-2 border rounded-md"
          />
          <span className="self-center">—</span>
          <input
            type="time"
            value={settings.work_hours_end || ''}
            onChange={(e) => setSettings({ ...settings, work_hours_end: e.target.value || null })}
            className="px-3 py-2 border rounded-md"
          />
        </div>
        <p className="text-sm text-gray-500 mt-1">{t('pages.settings.workHoursHint')}</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">{t('settings.offlineMessage')}</label>
        <textarea
          value={settings.offline_message || ''}
          onChange={(e) => setSettings({ ...settings, offline_message: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border rounded-md"
        />
      </div>

      <div className="flex items-center space-x-4">
        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? t('common.loading') : t('settings.save')}
        </button>
        {saved && <span className="text-green-600">{t('settings.saved')}</span>}
      </div>
    </div>
  );
}


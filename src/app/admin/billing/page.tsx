import { t } from '@/i18n/t';

export default function BillingPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('pages.billing.heroTitle')}</h1>
        <p className="text-gray-600 mt-2">{t('pages.billing.heroSubtitle')}</p>
      </div>

      <div className="bg-white rounded-lg shadow p-12 text-center">
        <p className="text-gray-500 text-lg">{t('pages.billing.emptyTitle')}</p>
        <p className="text-gray-400 mt-2">{t('pages.billing.emptySubtitle')}</p>
        <p className="text-gray-400 mt-4 text-sm">{t('pages.billing.note')}</p>
      </div>
    </div>
  );
}


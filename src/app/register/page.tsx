import { t } from '@/i18n/t';

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-amber-50">
      <div className="max-w-md w-full mx-4 bg-white/90 backdrop-blur-sm border border-violet-100 rounded-3xl shadow-xl shadow-violet-500/10 p-6 sm:p-8 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center">
          {t('landing.registerPage.title')}
        </h1>
        <p className="text-sm sm:text-base text-gray-600 text-center">
          {t('landing.registerPage.subtitle')}
        </p>
        <p className="text-xs sm:text-sm text-gray-500 bg-violet-50 border border-violet-100 rounded-2xl px-4 py-3">
          {t('landing.registerPage.description')}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href="/"
            className="flex-1 inline-flex items-center justify-center rounded-full border border-gray-200 text-gray-700 text-sm font-medium px-4 py-2 hover:bg-gray-50 transition"
          >
            {t('landing.registerPage.goHome')}
          </a>
          <a
            href="/admin/login"
            className="flex-1 inline-flex items-center justify-center rounded-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 shadow-md shadow-violet-500/30 transition"
          >
            {t('landing.registerPage.goLogin')}
          </a>
        </div>
      </div>
    </div>
  );
}



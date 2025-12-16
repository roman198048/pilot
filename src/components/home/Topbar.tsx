import { t } from '@/i18n/t';
import { Menu, Sparkles } from 'lucide-react';

export default function Topbar() {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-sm border-b border-violet-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between">
        <button
          className="lg:hidden inline-flex items-center space-x-2 text-sm text-gray-600"
          aria-label={t('landing.topbar.menuButton')}
        >
          <Menu className="w-5 h-5" />
          <span>{t('landing.topbar.menuButton')}</span>
        </button>
        <div className="flex-1" />
        <div className="flex items-center space-x-4 text-sm">
          <button
            className="hidden sm:inline-flex items-center space-x-1 text-gray-600 hover:text-gray-900"
            aria-label={t('landing.topbar.localeSwitcherAria')}
          >
            <span>{t('landing.topbar.locale')}</span>
            <span>▾</span>
          </button>
          <div className="hidden sm:flex items-center space-x-1 text-violet-600 font-medium">
            <Sparkles className="w-4 h-4" />
            <span>
              {t('landing.topbar.plusPrefix')} {t('landing.topbar.plusLabel')}
            </span>
          </div>
          <a
            href="/register"
            className="inline-flex items-center rounded-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-1.5 shadow-md shadow-violet-500/30 transition"
          >
            {t('landing.topbar.signupButton')}
          </a>
        </div>
      </div>
    </header>
  );
}



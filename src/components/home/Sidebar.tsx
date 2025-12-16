import { t } from '@/i18n/t';
import { Sparkles, FileText, FolderPlus, Pencil, Wand2, Youtube, Search, MonitorSmartphone, Smartphone } from 'lucide-react';

export default function Sidebar() {
  return (
    <div className="flex flex-col h-full px-4 py-4 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="rounded-xl bg-violet-100 text-violet-600 p-2">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{t('landing.sidebar.logoTitle')}</span>
            <span className="text-[11px] text-gray-500 leading-tight">
              {t('landing.sidebar.logoSubtitle')}
            </span>
          </div>
        </div>
        <button className="hidden xl:inline-flex items-center px-3 py-1.5 rounded-full border border-violet-200 text-[13px] text-violet-700 hover:bg-violet-50 transition">
          {t('landing.sidebar.newButton')}
        </button>
      </div>

      <div className="space-y-5 text-sm">
        <section>
          <h3 className="px-1 mb-2 text-[11px] font-medium text-gray-500 uppercase tracking-wide">
            {t('landing.sidebar.chatsSection')}
          </h3>
          <button className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg bg-violet-50 text-violet-800 text-sm">
            <FileText className="w-4 h-4" />
            <span>{t('landing.sidebar.chatsExample')}</span>
          </button>
        </section>

        <section>
          <h3 className="px-1 mb-2 text-[11px] font-medium text-gray-500 uppercase tracking-wide">
            {t('landing.sidebar.foldersSection')}
          </h3>
          <button className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg text-gray-500 hover:bg-gray-50 transition">
            <FolderPlus className="w-4 h-4" />
            <span>{t('landing.sidebar.newFolder')}</span>
          </button>
        </section>

        <section>
          <h3 className="px-1 mb-2 text-[11px] font-medium text-gray-500 uppercase tracking-wide">
            {t('landing.sidebar.writerSection')}
          </h3>
          <button className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg hover:bg-gray-50 transition text-sm text-gray-700">
            <Pencil className="w-4 h-4" />
            <span>{t('landing.sidebar.writerUntitled')}</span>
          </button>
        </section>

        <section className="flex-1">
          <h3 className="px-1 mb-2 text-[11px] font-medium text-gray-500 uppercase tracking-wide">
            {t('landing.sidebar.toolsSection')}
          </h3>
          <nav className="space-y-1">
            <button className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
              <Wand2 className="w-4 h-4" />
              <span>{t('landing.sidebar.toolWriter')}</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
              <Sparkles className="w-4 h-4" />
              <span>{t('landing.sidebar.toolDetector')}</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
              <Youtube className="w-4 h-4" />
              <span>{t('landing.sidebar.toolYoutube')}</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
              <Search className="w-4 h-4" />
              <span>{t('landing.sidebar.toolSearch')}</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
              <MonitorSmartphone className="w-4 h-4" />
              <span>{t('landing.sidebar.toolMac')}</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700">
              <Smartphone className="w-4 h-4" />
              <span>{t('landing.sidebar.toolMobile')}</span>
            </button>
          </nav>
        </section>
      </div>

      <div className="mt-auto pt-4 border-t border-violet-50">
        <p className="text-xs text-gray-500 mb-3">
          {t('landing.sidebar.signupHint')}
        </p>
        <a
          href="/register"
          className="block w-full text-center bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium py-2.5 rounded-full shadow-md shadow-violet-500/30 transition"
        >
          {t('landing.sidebar.signupButton')}
        </a>
      </div>
    </div>
  );
}



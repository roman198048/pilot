'use client';

import { useRouter } from 'next/navigation';
import { t } from '@/i18n/t';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex space-x-8">
              <Link href="/admin/kb" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                {t('nav.knowledgeBase')}
              </Link>
              <Link href="/admin/inbox" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                {t('nav.inbox')}
              </Link>
              <Link href="/admin/settings" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                {t('nav.settings')}
              </Link>
              <Link href="/admin/billing" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                {t('nav.billing')}
              </Link>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              {t('nav.logout')}
            </button>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}


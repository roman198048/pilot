import { t } from '@/i18n/t';

export default function LogoRow() {
  const items = t('landing.logos.items') as unknown as string[];

  return (
    <section className="mt-4">
      <p className="text-xs sm:text-sm text-gray-500 mb-3 text-center sm:text-left">
        {t('landing.logos.title')}
      </p>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-4 justify-center sm:justify-start">
        {items.map((label, idx) => (
          <div
            key={`${label}-${idx}`}
            className="min-w-[120px] sm:min-w-[150px] h-12 sm:h-14 bg-white/80 border border-gray-100 rounded--xl shadow-sm flex items-center justify-center text-gray-500 text-xs sm:text-sm font-medium"
          >
            {label}
          </div>
        ))}
      </div>
    </section>
  );
}



import { t } from '@/i18n/t';
import { Sparkles } from 'lucide-react';

export default function Hero() {
  const line1 = t('landing.hero.line1');
  const line2 = t('landing.hero.line2');
  const highlight = t('landing.hero.highlight');

  const [beforeHighlight, afterHighlight] = line1.split(highlight);

  return (
    <section className="text-center">
      <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-medium mb-4">
        <Sparkles className="w-3 h-3" />
        <span>{t('landing.hero.badge')}</span>
      </div>
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-gray-900">
        <span className="block">
          {beforeHighlight}
          <span className="text-violet-600">{highlight}</span>
          {afterHighlight}
        </span>
        <span className="block mt-1">{line2}</span>
      </h1>
      <p className="mt-4 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
        {t('landing.hero.subtitle')}
      </p>
    </section>
  );
}



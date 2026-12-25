'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { getDictionary, isLocale, defaultLocale } from '@/lib/i18n';

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams();
  const rawLocale = typeof params?.locale === 'string' ? params.locale : defaultLocale;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = getDictionary(locale);

  return (
    <section className="container-site py-24 text-center">
      <div className="mx-auto max-w-lg rounded-2xl border border-sage-200 bg-white p-8 shadow-soft">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-earth-100 text-earth-800">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-bold text-forest-950">
          {t.common.errorTitle}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">{t.common.errorBody}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.common.retry}
          </button>
          <Link href={`/${locale}`} className="btn-secondary">
            <Home className="h-4 w-4" aria-hidden="true" />
            {t.common.backToHome}
          </Link>
        </div>
      </div>
    </section>
  );
}

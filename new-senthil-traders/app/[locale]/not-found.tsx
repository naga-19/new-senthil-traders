'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Compass, Home, Package } from 'lucide-react';
import { getDictionary, isLocale, defaultLocale } from '@/lib/i18n';

export default function LocaleNotFound() {
  const params = useParams();
  const rawLocale = typeof params?.locale === 'string' ? params.locale : defaultLocale;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = getDictionary(locale);

  return (
    <section className="container-site py-24 text-center">
      <div className="mx-auto max-w-lg rounded-2xl border border-sage-200 bg-sage-50/70 p-8 sm:p-10">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-forest-800 text-earth-200">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-earth-700">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-950">
          {t.common.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t.common.notFoundBody}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={`/${locale}`} className="btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" />
            {t.common.backToHome}
          </Link>
          <Link href={`/${locale}/products`} className="btn-secondary">
            <Package className="h-4 w-4" aria-hidden="true" />
            {t.nav.products}
          </Link>
        </div>
      </div>
    </section>
  );
}

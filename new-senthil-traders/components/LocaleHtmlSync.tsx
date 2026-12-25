'use client';

import { useEffect } from 'react';
import { localeNames, type Locale } from '@/lib/i18n';

export default function LocaleHtmlSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = localeNames[locale].htmlLang;
  }, [locale]);

  return null;
}

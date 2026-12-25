import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppAction from '@/components/WhatsAppAction';
import LocaleHtmlSync from '@/components/LocaleHtmlSync';
import { getDictionary, isLocale, locales } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '',
    title: t.meta.homeTitle,
    description: t.meta.homeDesc,
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <>
      <LocaleHtmlSync locale={locale} />
      <Suspense fallback={<div className="h-20 border-b border-sage-100 bg-white" />}>
        <Header locale={locale} />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer locale={locale} />
      <WhatsAppAction locale={locale} variant="fab" />
    </>
  );
}

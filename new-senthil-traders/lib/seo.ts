import type { Metadata } from 'next';
import { siteConfig } from './config';
import { localeNames, locales, type Locale } from './i18n';

interface PageSeoOptions {
  locale: Locale;
  path: string; // e.g. '', '/about', '/products', '/products/groundnut-cake'
  title: string;
  description: string;
  image?: string;
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  image = '/images/hero-farm.jpg',
}: PageSeoOptions): Metadata {
  const normalizedPath = path.startsWith('/') || path === '' ? path : `/${path}`;
  const canonical = `${siteConfig.siteUrl}/${locale}${normalizedPath}`;
  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[l] = `${siteConfig.siteUrl}/${l}${normalizedPath}`;
  }
  languages['x-default'] = `${siteConfig.siteUrl}/en${normalizedPath}`;

  const imageUrl = image.startsWith('http') ? image : `${siteConfig.siteUrl}${image}`;

  return {
    title,
    description,
    metadataBase: new URL(siteConfig.siteUrl),
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      type: 'website',
      locale: localeNames[locale].ogLocale,
      url: canonical,
      siteName: siteConfig.brandName,
      title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { galleryItems } from '@/lib/gallery';
import PageHero from '@/components/PageHero';
import GalleryClient from '@/components/GalleryClient';
import DraftNotice from '@/components/DraftNotice';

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
    path: '/gallery',
    title: t.meta.galleryTitle,
    description: t.meta.galleryDesc,
    image: '/images/factory-mill.jpg',
  });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  return (
    <>
      <PageHero
        eyebrow={t.gallery.eyebrow}
        title={t.gallery.title}
        subtitle={t.gallery.subtitle}
      />

      <section className="py-14 sm:py-20">
        <div className="container-site space-y-10">
          <GalleryClient locale={locale} items={galleryItems} />
          <DraftNotice prefix={t.common.draftNoticePrefix} text={t.gallery.notice} />
        </div>
      </section>
    </>
  );
}

import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { listCatalogueData } from '@/lib/data-service';
import PageHero from '@/components/PageHero';
import ProductCatalogClient from '@/components/ProductCatalogClient';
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
    path: '/products',
    title: t.meta.productsTitle,
    description: t.meta.productsDesc,
    image: '/images/groundnut-cake.jpg',
  });
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { products, categories, source } = await listCatalogueData(locale);

  return (
    <>
      <PageHero
        eyebrow={t.products.eyebrow}
        title={t.products.title}
        subtitle={t.products.subtitle}
      />

      <section className="py-14 sm:py-20">
        <div className="container-site space-y-10">
          <Suspense
            fallback={
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-80 animate-pulse rounded-2xl bg-sage-100" />
                ))}
              </div>
            }
          >
            <ProductCatalogClient
              locale={locale}
              products={products}
              categories={categories}
              source={source}
            />
          </Suspense>

          <DraftNotice prefix={t.common.draftNoticePrefix} text={t.products.notice} />
        </div>
      </section>
    </>
  );
}

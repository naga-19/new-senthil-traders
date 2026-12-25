import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ChevronRight,
  CheckCircle2,
  Package,
  ArrowLeft,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { getDictionary, isLocale, locales } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { products as localProducts } from '@/lib/products';
import {
  getProductBySlugLocalized,
  getRelatedProductsList,
} from '@/lib/data-service';
import { getPublicVariantsByProductSlug } from '@/lib/supabase/variants';
import PublicVariantsPanel from '@/components/PublicVariantsPanel';
import ProductImageViewer from '@/components/ProductImageViewer';
import ProductCard from '@/components/ProductCard';
import WhatsAppAction from '@/components/WhatsAppAction';
import DraftNotice from '@/components/DraftNotice';

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    localProducts.map((product) => ({
      locale,
      slug: product.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const product = await getProductBySlugLocalized(slug, locale);
  if (!product) return {};

  return buildPageMetadata({
    locale,
    path: `/products/${product.slug}`,
    title: `${product.name} | New Senthil Traders`,
    description: product.shortDescription,
    image: product.primaryImageUrl,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const [product, related, variants] = await Promise.all([
    getProductBySlugLocalized(slug, locale),
    getRelatedProductsList(slug, locale, 3),
    getPublicVariantsByProductSlug(slug),
  ]);

  if (!product) notFound();

  const t = getDictionary(locale);

  const specRows = [
    { label: t.productDetail.specLabels.category, value: product.groupLabel },
    {
      label: t.productDetail.specLabels.form,
      value: product.specifications.form || t.common.pendingVerification,
    },
    {
      label: t.productDetail.specLabels.origin,
      value: product.specifications.origin || t.common.pendingVerification,
    },
    {
      label: t.productDetail.specLabels.packaging,
      value: product.specifications.typicalPackaging || t.common.pendingVerification,
    },
    {
      label: t.productDetail.specLabels.application,
      value: product.specifications.application || t.common.pendingVerification,
    },
    {
      label: t.productDetail.specLabels.availability,
      value: product.specifications.availability || t.common.pendingVerification,
    },
    {
      label: t.productDetail.specLabels.pricing,
      value:
        product.price !== null
          ? `${product.currency} ${product.price.toLocaleString('en-IN')}`
          : product.specifications.pricing || t.products.enquiryOnlyLabel,
    },
    {
      label: t.productDetail.specLabels.labSpecs,
      value: product.specifications.labSpecs || t.common.pendingVerification,
    },
  ];

  const viewerImages =
    product.images.length > 0
      ? product.images.map((img) => img.url)
      : [product.primaryImageUrl];

  return (
    <>
      {/* Breadcrumb Bar */}
      <div className="border-b border-sage-200/80 bg-sage-50 py-4">
        <div className="container-site flex flex-wrap items-center gap-2 text-xs font-medium text-muted sm:text-sm">
          <Link href={`/${locale}`} className="transition-colors hover:text-forest-800">
            {t.productDetail.breadcrumbHome}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href={`/${locale}/products`} className="transition-colors hover:text-forest-800">
            {t.productDetail.breadcrumbProducts}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-forest-950">{product.name}</span>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="py-12 sm:py-16">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Image Viewer */}
            <div className="lg:col-span-6">
              <ProductImageViewer
                images={viewerImages}
                alt={product.name}
                representativeLabel={
                  product.source === 'supabase' ? product.categoryName : t.common.representativeImage
                }
                closeLabel={t.common.close}
              />
            </div>

            {/* Product Info */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center rounded-full bg-forest-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800">
                {product.groupLabel}
              </span>

              <h1 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-muted">{product.description}</p>

              {/* Key Highlights */}
              {product.highlights.length > 0 && (
                <div className="mt-7">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-earth-700">
                    {t.productDetail.highlightsHeading}
                  </h2>
                  <ul className="mt-3 space-y-2.5">
                    {product.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-ink">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-forest-700"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col gap-3 border-y border-sage-200 py-6 sm:flex-row sm:flex-wrap sm:gap-3.5">
                <Link
                  href={`/${locale}/contact?product=${encodeURIComponent(product.name)}`}
                  className="btn-primary w-full sm:w-auto"
                >
                  <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.productDetail.quoteCta}
                </Link>
                <WhatsAppAction
                  locale={locale}
                  productName={product.name}
                  label={t.productDetail.whatsappCta}
                  className="w-full sm:w-auto"
                />
              </div>

              <DraftNotice
                prefix={t.common.draftNoticePrefix}
                text={t.productDetail.notice}
                className="mt-6"
              />

              <Link
                href={`/${locale}/products`}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-600"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t.common.backToProducts}
              </Link>
            </div>
          </div>

          {/* Public Variants, Packaging & Approved Selling Prices (never exposes cost price) */}
          <PublicVariantsPanel
            variants={variants}
            locale={locale}
            productName={product.name}
          />

          {/* Specifications & Packaging */}
          <div className="mt-14 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-forest-950">
                {t.productDetail.specsHeading}
              </h2>
              <p className="mt-2 text-sm text-muted">{t.productDetail.specsNote}</p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-soft">
                <dl className="divide-y divide-sage-100">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4"
                    >
                      <dt className="text-sm font-semibold text-forest-950">{row.label}</dt>
                      <dd className="text-sm text-muted sm:col-span-2">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full rounded-2xl border border-earth-200 bg-cream p-6 sm:p-7">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-earth-200/70 text-earth-900">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl font-bold text-forest-950">
                  {t.productDetail.packagingHeading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.productDetail.packagingNote}
                </p>

                {product.packagingOptions.length > 0 && (
                  <ul className="mt-5 space-y-3">
                    {product.packagingOptions.map((opt) => (
                      <li
                        key={opt}
                        className="flex items-start gap-2.5 rounded-xl bg-white p-3.5 text-sm font-medium text-forest-950 shadow-sm"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-earth-700"
                          aria-hidden="true"
                        />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="border-t border-sage-200 bg-sage-50 py-16">
        <div className="container-site">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">{t.productDetail.relatedEyebrow}</span>
              <h2 className="mt-2 font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                {t.productDetail.relatedTitle}
              </h2>
            </div>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-600"
            >
              {t.common.viewAllProducts}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} locale={locale} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

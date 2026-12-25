import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package } from 'lucide-react';
import type { LocalizedProduct } from '@/lib/supabase/types';
import { getDictionary, type Locale } from '@/lib/i18n';

interface ProductCardProps {
  product: LocalizedProduct;
  locale: Locale;
}

export default function ProductCard({ product, locale }: ProductCardProps) {
  const t = getDictionary(locale);
  const packagingLabel =
    product.specifications.typicalPackaging ||
    product.unit ||
    t.products.enquiryOnlyLabel;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-forest-200 hover:shadow-card">
      <Link
        href={`/${locale}/products/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-cream"
        aria-label={product.name}
      >
        <Image
          src={product.primaryImageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3.5 top-3.5 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-forest-900 shadow-sm backdrop-blur-sm">
          {product.groupLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-forest-950 transition-colors group-hover:text-forest-700">
          <Link href={`/${locale}/products/${product.slug}`}>{product.name}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {product.shortDescription}
        </p>

        <div className="mb-4 mt-4 flex items-center gap-2 rounded-lg bg-sage-50 px-3 py-2 text-xs text-forest-900/80">
          <Package className="h-3.5 w-3.5 shrink-0 text-earth-600" aria-hidden="true" />
          <span className="truncate">{packagingLabel}</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-sage-100 pt-4 text-sm font-semibold">
          <span className="text-xs font-medium text-earth-700">
            {product.price !== null
              ? `${product.currency} ${product.price.toLocaleString('en-IN')}`
              : t.products.enquiryOnlyLabel}
          </span>
          <Link
            href={`/${locale}/products/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-forest-800 transition-colors hover:text-forest-600"
          >
            {t.common.viewDetails}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

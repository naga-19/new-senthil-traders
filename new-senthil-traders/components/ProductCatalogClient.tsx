'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Database,
} from 'lucide-react';
import type {
  DataSource,
  LocalizedCategory,
  LocalizedProduct,
} from '@/lib/supabase/types';
import { getDictionary, formatTemplate, type Locale } from '@/lib/i18n';
import ProductCard from './ProductCard';

interface ProductCatalogClientProps {
  locale: Locale;
  products: LocalizedProduct[];
  categories: LocalizedCategory[];
  source: DataSource;
  pageSize?: number;
}

export default function ProductCatalogClient({
  locale,
  products,
  categories,
  source,
  pageSize = 6,
}: ProductCatalogClientProps) {
  const t = getDictionary(locale);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialPage = Math.max(1, Number(searchParams.get('page') || '1') || 1);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    const valid = paramCat === 'all' || categories.some((c) => c.slug === paramCat);
    setSelectedCategory(valid ? paramCat : 'all');
    setSearchQuery(searchParams.get('q') || '');
    setCurrentPage(Math.max(1, Number(searchParams.get('page') || '1') || 1));
  }, [searchParams, categories]);

  const updateUrl = (nextCategory: string, nextQuery: string, nextPage: number) => {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') params.set('category', nextCategory);
    if (nextQuery.trim()) params.set('q', nextQuery.trim());
    if (nextPage > 1) params.set('page', String(nextPage));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
    updateUrl(slug, searchQuery, 1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    updateUrl(selectedCategory, value, 1);
  };

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    updateUrl(selectedCategory, searchQuery, nextPage);
  };

  const handleReset = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setCurrentPage(1);
    router.replace(pathname, { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.categorySlug === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalized) return true;

      const searchable = [
        product.name,
        product.categoryName,
        product.groupLabel,
        product.shortDescription,
        product.slug.replaceAll('-', ' '),
        product.sku ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(normalized);
    });
  }, [products, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, safePage, pageSize]);

  return (
    <div className="space-y-8">
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-sage-200 bg-sage-50/70 p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="product-search" className="sr-only">
              {t.products.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t.products.searchPlaceholder}
              className="input-field pl-10 pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label={t.products.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted transition-colors hover:bg-sage-100 hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted sm:text-sm">
            <p className="flex items-center gap-2" role="status" aria-live="polite">
              <SlidersHorizontal className="h-4 w-4 text-forest-700" aria-hidden="true" />
              <span>
                {formatTemplate(t.products.showingCount, {
                  count: filteredProducts.length,
                  total: products.length,
                })}
              </span>
            </p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                source === 'supabase'
                  ? 'bg-forest-100 text-forest-900'
                  : 'bg-earth-100 text-earth-800'
              }`}
              title={
                source === 'supabase'
                  ? 'Loaded dynamically from Supabase'
                  : 'Showing demo catalogue fallback (Supabase not configured)'
              }
            >
              <Database className="h-3 w-3" aria-hidden="true" />
              {source === 'supabase' ? 'Live DB' : 'Demo Data'}
            </span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label={t.products.filterLabel}
          className="mt-4 flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
              selectedCategory === 'all'
                ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                : 'border-sage-200 bg-white text-forest-900 hover:border-forest-400 hover:bg-forest-50'
            }`}
          >
            {t.products.allCategories}
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                    : 'border-sage-200 bg-white text-forest-900 hover:border-forest-400 hover:bg-forest-50'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {paginatedProducts.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.slug} product={product} locale={locale} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-2 pt-4"
            >
              <button
                type="button"
                onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                disabled={safePage <= 1}
                className="btn-secondary px-3 py-2 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Prev
              </button>
              <span className="px-3 text-sm font-medium text-forest-900">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
                disabled={safePage >= totalPages}
                className="btn-secondary px-3 py-2 text-xs disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-sage-200 bg-sage-50/60 px-6 py-16 text-center">
          <p className="font-display text-xl font-bold text-forest-950">
            {t.products.emptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {t.products.emptyBody}
          </p>
          <button type="button" onClick={handleReset} className="btn-primary mt-6">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.products.resetFilters}
          </button>
        </div>
      )}
    </div>
  );
}

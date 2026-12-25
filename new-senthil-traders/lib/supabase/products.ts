import type { Locale } from '@/lib/i18n';
import { products as localProducts, type Product } from '@/lib/products';
import { createSupabasePublicServerClient } from './server';
import { resolveStoragePublicUrl, STORAGE_BUCKETS } from './storage';
import type {
  LocalizedProduct,
  LocalizedProductImage,
  PaginatedResult,
  ProductSpecificationsJson,
} from './types';

export interface ProductQueryOptions {
  locale: Locale;
  categorySlug?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

function mapLocalProduct(product: Product, locale: Locale): LocalizedProduct {
  const images: LocalizedProductImage[] = product.galleryImages.map((img, idx) => ({
    id: `local-img-${product.slug}-${idx}`,
    storagePath: img,
    url: img,
    altText: product.names[locale],
    sortOrder: idx + 1,
    isPrimary: idx === 0,
  }));

  return {
    id: `local-prod-${product.slug}`,
    slug: product.slug,
    sku: null,
    categoryId: `local-cat-${product.categorySlug}`,
    categorySlug: product.categorySlug,
    categoryName: product.names[locale],
    groupLabel: product.groupLabel[locale],
    name: product.names[locale],
    shortDescription: product.shortDescriptions[locale],
    description: product.descriptions[locale],
    price: null,
    currency: 'INR',
    unit: 'Enquire for quantity',
    stockQuantity: null,
    isFeatured: product.featured,
    specifications: {
      form: product.specifications.form[locale],
      origin: product.specifications.origin[locale],
      typicalPackaging: product.specifications.typicalPackaging[locale],
      application: product.specifications.application[locale],
      availability: product.specifications.availability[locale],
      pricing: product.specifications.pricing[locale],
      labSpecs: product.specifications.labSpecs[locale],
      demo: true,
    },
    highlights: product.highlights[locale],
    packagingOptions: product.packagingOptions[locale],
    primaryImageUrl: product.image,
    images,
    source: 'local-fallback',
  };
}

function queryLocalProducts(options: ProductQueryOptions): PaginatedResult<LocalizedProduct> {
  const { locale, categorySlug, search, featured } = options;
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 12));
  const normalizedSearch = search?.trim().toLowerCase() ?? '';

  const filtered = localProducts.filter((product) => {
    if (featured && !product.featured) return false;
    if (categorySlug && categorySlug !== 'all' && product.categorySlug !== categorySlug) {
      return false;
    }
    if (!normalizedSearch) return true;

    const haystack = [
      product.names.en,
      product.names.ta,
      product.names.ml,
      product.groupLabel.en,
      product.groupLabel.ta,
      product.groupLabel.ml,
      product.shortDescriptions.en,
      product.shortDescriptions.ta,
      product.shortDescriptions.ml,
      product.slug.replaceAll('-', ' '),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedSearch);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const slice = filtered.slice(start, start + limit);

  return {
    items: slice.map((p) => mapLocalProduct(p, locale)),
    total,
    page: safePage,
    limit,
    totalPages,
    source: 'local-fallback',
  };
}

interface RawProductRow {
  id: string;
  category_id: string | null;
  slug: string;
  sku: string | null;
  price: number | null;
  currency: string;
  unit: string | null;
  stock_quantity: number | null;
  is_featured: boolean;
  categories?: {
    id: string;
    slug: string;
    name: string;
    category_translations?: Array<{ language_code: string; name: string }> | null;
  } | null;
  product_translations?: Array<{
    language_code: string;
    name: string;
    short_description: string | null;
    description: string | null;
    specifications: ProductSpecificationsJson | null;
  }> | null;
  product_images?: Array<{
    id: string;
    storage_path: string;
    alt_text: string | null;
    sort_order: number;
    is_primary: boolean;
  }> | null;
}

function mapSupabaseProduct(row: RawProductRow, locale: Locale): LocalizedProduct {
  const localMatch = localProducts.find((p) => p.slug === row.slug);
  const translations = row.product_translations ?? [];
  const exactTr = translations.find((t) => t.language_code === locale);
  const enTr = translations.find((t) => t.language_code === 'en');
  const chosenTr = exactTr ?? enTr;

  const catTranslations = row.categories?.category_translations ?? [];
  const catName =
    catTranslations.find((c) => c.language_code === locale)?.name ??
    catTranslations.find((c) => c.language_code === 'en')?.name ??
    row.categories?.name ??
    localMatch?.names[locale] ??
    '';

  const sortedImages = [...(row.product_images ?? [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const images: LocalizedProductImage[] =
    sortedImages.length > 0
      ? sortedImages.map((img) => ({
          id: img.id,
          storagePath: img.storage_path,
          url: resolveStoragePublicUrl(
            STORAGE_BUCKETS.PRODUCT_IMAGES,
            img.storage_path,
            localMatch?.image ?? '/images/hero-farm.jpg',
          ),
          altText: img.alt_text || chosenTr?.name || row.slug,
          sortOrder: img.sort_order,
          isPrimary: img.is_primary,
        }))
      : localMatch
        ? localMatch.galleryImages.map((url, idx) => ({
            id: `fallback-${row.slug}-${idx}`,
            storagePath: url,
            url,
            altText: chosenTr?.name || localMatch.names[locale],
            sortOrder: idx + 1,
            isPrimary: idx === 0,
          }))
        : [];

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    categoryId: row.category_id,
    categorySlug: row.categories?.slug ?? localMatch?.categorySlug ?? 'all',
    categoryName: catName,
    groupLabel: localMatch?.groupLabel[locale] ?? catName,
    name: chosenTr?.name ?? localMatch?.names[locale] ?? row.slug,
    shortDescription:
      chosenTr?.short_description ?? localMatch?.shortDescriptions[locale] ?? '',
    description: chosenTr?.description ?? localMatch?.descriptions[locale] ?? '',
    price: row.price,
    currency: row.currency || 'INR',
    unit: row.unit,
    stockQuantity: row.stock_quantity,
    isFeatured: row.is_featured,
    specifications:
      chosenTr?.specifications && Object.keys(chosenTr.specifications).length > 0
        ? chosenTr.specifications
        : localMatch
          ? {
              form: localMatch.specifications.form[locale],
              origin: localMatch.specifications.origin[locale],
              typicalPackaging: localMatch.specifications.typicalPackaging[locale],
              application: localMatch.specifications.application[locale],
              availability: localMatch.specifications.availability[locale],
              pricing: localMatch.specifications.pricing[locale],
              labSpecs: localMatch.specifications.labSpecs[locale],
              demo: true,
            }
          : {},
    highlights: localMatch?.highlights[locale] ?? [],
    packagingOptions: localMatch?.packagingOptions[locale] ?? [],
    primaryImageUrl: images[0]?.url ?? localMatch?.image ?? '/images/hero-farm.jpg',
    images,
    source: 'supabase',
  };
}

/**
 * Retrieves paginated, filtered, localized active products from Supabase.
 * Gracefully falls back to local demo data when Supabase is unconfigured or unavailable.
 */
export async function getProducts(
  options: ProductQueryOptions,
): Promise<PaginatedResult<LocalizedProduct>> {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 12));
  const client = createSupabasePublicServerClient();

  if (!client) {
    return queryLocalProducts({ ...options, page, limit });
  }

  try {
    let query = client
      .from('products')
      .select(
        `
        id, category_id, slug, sku, price, currency, unit, stock_quantity, is_featured,
        categories(id, slug, name, category_translations(language_code, name)),
        product_translations(language_code, name, short_description, description, specifications),
        product_images(id, storage_path, alt_text, sort_order, is_primary)
      `,
      )
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (options.featured) {
      query = query.eq('is_featured', true);
    }

    const { data, error } = await query;
    if (error || !data) {
      return queryLocalProducts({ ...options, page, limit });
    }

    if (data.length === 0) {
      return queryLocalProducts({ ...options, page, limit });
    }

    const mapped = (data as unknown as RawProductRow[]).map((row) =>
      mapSupabaseProduct(row, options.locale),
    );

    const normalizedSearch = options.search?.trim().toLowerCase() ?? '';
    const filtered = mapped.filter((item) => {
      if (
        options.categorySlug &&
        options.categorySlug !== 'all' &&
        item.categorySlug !== options.categorySlug
      ) {
        return false;
      }
      if (!normalizedSearch) return true;
      return `${item.name} ${item.categoryName} ${item.shortDescription} ${item.slug}`
        .toLowerCase()
        .includes(normalizedSearch);
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      items: filtered.slice(start, start + limit),
      total,
      page: safePage,
      limit,
      totalPages,
      source: 'supabase',
    };
  } catch {
    return queryLocalProducts({ ...options, page, limit });
  }
}

export async function getFeaturedProductsList(
  locale: Locale,
  limit = 3,
): Promise<LocalizedProduct[]> {
  const result = await getProducts({ locale, featured: true, page: 1, limit });
  return result.items;
}

export async function getProductBySlugLocalized(
  slug: string,
  locale: Locale,
): Promise<LocalizedProduct | null> {
  const client = createSupabasePublicServerClient();
  if (!client) {
    const localMatch = localProducts.find((p) => p.slug === slug);
    return localMatch ? mapLocalProduct(localMatch, locale) : null;
  }

  try {
    const { data, error } = await client
      .from('products')
      .select(
        `
        id, category_id, slug, sku, price, currency, unit, stock_quantity, is_featured,
        categories(id, slug, name, category_translations(language_code, name)),
        product_translations(language_code, name, short_description, description, specifications),
        product_images(id, storage_path, alt_text, sort_order, is_primary)
      `,
      )
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      const localMatch = localProducts.find((p) => p.slug === slug);
      return localMatch ? mapLocalProduct(localMatch, locale) : null;
    }

    return mapSupabaseProduct(data as unknown as RawProductRow, locale);
  } catch {
    const localMatch = localProducts.find((p) => p.slug === slug);
    return localMatch ? mapLocalProduct(localMatch, locale) : null;
  }
}

export async function getRelatedProductsList(
  currentSlug: string,
  locale: Locale,
  limit = 3,
): Promise<LocalizedProduct[]> {
  const all = await getProducts({ locale, page: 1, limit: 24 });
  return all.items.filter((p) => p.slug !== currentSlug).slice(0, limit);
}

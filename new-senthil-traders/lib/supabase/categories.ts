import type { Locale } from '@/lib/i18n';
import { productCategories as localCategories } from '@/lib/products';
import { createSupabasePublicServerClient } from './server';
import { resolveStoragePublicUrl, STORAGE_BUCKETS } from './storage';
import type { LocalizedCategory } from './types';

function mapLocalCategories(locale: Locale): LocalizedCategory[] {
  return localCategories.map((cat, idx) => ({
    id: `local-cat-${cat.slug}`,
    slug: cat.slug,
    name: cat.names[locale],
    description: cat.shortDesc[locale],
    imageUrl: cat.image,
    sortOrder: idx + 1,
    groupLabel: cat.group[locale],
    source: 'local-fallback',
  }));
}

interface RawCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  category_translations?: Array<{
    language_code: string;
    name: string;
    description: string | null;
  }> | null;
}

function pickCategoryTranslation(
  row: RawCategoryRow,
  locale: Locale,
): { name: string; description: string } {
  const translations = row.category_translations ?? [];
  const exact = translations.find((t) => t.language_code === locale);
  const enFallback = translations.find((t) => t.language_code === 'en');

  return {
    name: exact?.name || enFallback?.name || row.name,
    description: exact?.description || enFallback?.description || row.description || '',
  };
}

/**
 * Retrieves active categories with translations for the requested locale.
 * Ordered by sort_order ascending. Falls back cleanly to local demo data when Supabase is unconfigured.
 */
export async function getCategories(locale: Locale): Promise<LocalizedCategory[]> {
  const client = createSupabasePublicServerClient();
  if (!client) {
    return mapLocalCategories(locale);
  }

  try {
    const { data, error } = await client
      .from('categories')
      .select(
        'id, name, slug, description, image_url, sort_order, category_translations(language_code, name, description)',
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return mapLocalCategories(locale);
    }

    const rows = data as unknown as RawCategoryRow[];
    return rows.map((row) => {
      const tr = pickCategoryTranslation(row, locale);
      const localMatch = localCategories.find((c) => c.slug === row.slug);
      return {
        id: row.id,
        slug: row.slug,
        name: tr.name,
        description: tr.description,
        imageUrl: resolveStoragePublicUrl(
          STORAGE_BUCKETS.CATEGORY_IMAGES,
          row.image_url,
          localMatch?.image ?? '/images/hero-farm.jpg',
        ),
        sortOrder: row.sort_order,
        groupLabel: localMatch?.group[locale] ?? tr.name,
        source: 'supabase',
      };
    });
  } catch {
    return mapLocalCategories(locale);
  }
}

export async function getCategoryBySlug(
  slug: string,
  locale: Locale,
): Promise<LocalizedCategory | null> {
  const categories = await getCategories(locale);
  return categories.find((c) => c.slug === slug) ?? null;
}

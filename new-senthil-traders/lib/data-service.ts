import type { Locale } from './i18n';
import { getCategories } from './supabase/categories';
import { getProducts } from './supabase/products';

/**
 * Unified Phase 2 catalogue facade backed by Supabase repositories
 * with safe local fallback when Supabase credentials are not yet configured.
 */
export async function listCatalogueData(locale: Locale) {
  const [categories, productResult] = await Promise.all([
    getCategories(locale),
    getProducts({ locale, page: 1, limit: 50 }),
  ]);

  return {
    categories,
    products: productResult.items,
    total: productResult.total,
    source: productResult.source,
  };
}

export { getCategories, getCategoryBySlug } from './supabase/categories';
export {
  getProducts,
  getFeaturedProductsList,
  getProductBySlugLocalized,
  getRelatedProductsList,
} from './supabase/products';
export { getSiteContent, getSiteSetting, getPublicContactInfo } from './supabase/site';
export { createEnquiry } from './supabase/enquiries';

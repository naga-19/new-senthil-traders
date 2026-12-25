import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config';
import { locales } from '@/lib/i18n';
import { products } from '@/lib/products';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl;
  const staticPaths = ['', '/about', '/products', '/services', '/gallery', '/contact'];
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: now,
        changeFrequency: path === '' || path === '/products' ? 'weekly' : 'monthly',
        priority: path === '' ? 1 : path === '/products' ? 0.9 : 0.8,
      });
    }

    for (const product of products) {
      entries.push({
        url: `${baseUrl}/${locale}/products/${product.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.85,
      });
    }
  }

  return entries;
}

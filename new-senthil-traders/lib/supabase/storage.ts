import { getPublicSupabaseEnv } from './env';

export const STORAGE_BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  CATEGORY_IMAGES: 'category-images',
  WEBSITE_ASSETS: 'website-assets',
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export const BUCKET_LIMITS: Record<
  StorageBucket,
  { maxBytes: number; allowedMimeTypes: readonly string[] }
> = {
  'product-images': {
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  },
  'category-images': {
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  },
  'website-assets': {
    maxBytes: 8 * 1024 * 1024, // 8 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  },
};

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates file MIME type and size against the exact bucket rules configured in Supabase Storage.
 */
export function validateStorageUpload(
  bucket: StorageBucket,
  file: { name: string; type: string; size: number },
): FileValidationResult {
  const limits = BUCKET_LIMITS[bucket];
  if (!limits) {
    return { valid: false, error: 'Unsupported storage bucket.' };
  }
  if (!file.name || file.name.trim().length === 0) {
    return { valid: false, error: 'File name is required.' };
  }
  if (!limits.allowedMimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type (${file.type}). Allowed: JPEG, PNG, WebP, AVIF.`,
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'File appears to be empty.' };
  }
  if (file.size > limits.maxBytes) {
    const maxMb = (limits.maxBytes / (1024 * 1024)).toFixed(0);
    return { valid: false, error: `File exceeds the ${maxMb} MB limit for ${bucket}.` };
  }
  return { valid: true };
}

/**
 * Produces a safe, normalized storage path preventing directory traversal (`..`) and unsafe chars.
 */
export function sanitizeStoragePath(folder: string, filename: string): string {
  const cleanFolder = folder
    .toLowerCase()
    .replaceAll('\\', '/')
    .split('/')
    .filter((segment) => segment && segment !== '.' && segment !== '..')
    .map((segment) => segment.replace(/[^a-z0-9-_]/g, '-'))
    .join('/');

  const cleanFile = filename
    .toLowerCase()
    .replaceAll('\\', '/')
    .split('/')
    .pop()
    ?.replace(/\.\.+/g, '.')
    .replace(/[^a-z0-9._-]/g, '-') ?? 'asset';

  return cleanFolder ? `${cleanFolder}/${cleanFile}` : cleanFile;
}

const LOCAL_DEMO_ASSETS = new Set([
  'products/groundnut-cake.jpg',
  'products/neem-cake.jpg',
  'products/karanja-cake.jpg',
  'products/neem-oil.jpg',
  'products/neem-powder.jpg',
  'products/moova-cake.jpg',
  'categories/groundnut-cake.jpg',
  'categories/neem-cake.jpg',
  'categories/karanja-cake.jpg',
  'categories/neem-oil.jpg',
  'categories/neem-powder.jpg',
  'categories/moova-cake.jpg',
]);

/**
 * Resolves a stored bucket-relative path to a public URL.
 * - Uses local `/images/<basename>` for bundled demo seed paths unless
 *   `NEXT_PUBLIC_PREFER_STORAGE_FOR_DEMO=true` is set (after uploading them).
 * - Uses Supabase Storage public URL for all real admin-uploaded paths.
 * - Falls back safely to local `/images/<basename>` when Supabase is unconfigured.
 */
export function resolveStoragePublicUrl(
  bucket: StorageBucket,
  storagePath: string | null | undefined,
  fallbackLocalUrl = '/images/hero-farm.jpg',
): string {
  if (!storagePath) return fallbackLocalUrl;

  // Already a local public asset path
  if (storagePath.startsWith('/images/')) {
    return storagePath;
  }

  // Already an explicit HTTPS URL
  if (storagePath.startsWith('https://')) {
    return storagePath;
  }

  const normalizedPath = storagePath.replace(/^\/+/, '');
  if (normalizedPath.includes('..')) {
    return fallbackLocalUrl;
  }

  const preferStorageForDemo =
    process.env.NEXT_PUBLIC_PREFER_STORAGE_FOR_DEMO === 'true';

  if (!preferStorageForDemo && LOCAL_DEMO_ASSETS.has(normalizedPath)) {
    const baseName = normalizedPath.split('/').pop();
    return baseName ? `/images/${baseName}` : fallbackLocalUrl;
  }

  const env = getPublicSupabaseEnv();
  if (!env) {
    const baseName = normalizedPath.split('/').pop();
    return baseName ? `/images/${baseName}` : fallbackLocalUrl;
  }

  return `${env.url}/storage/v1/object/public/${bucket}/${normalizedPath}`;
}

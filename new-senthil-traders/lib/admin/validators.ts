import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const adminPasswordResetSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

export const adminProfileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
});

export const translationBlockSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(160),
  short_description: z.string().trim().max(400).optional().default(''),
  description: z.string().trim().max(5000).optional().default(''),
  seo_title: z.string().trim().max(160).optional().default(''),
  seo_description: z.string().trim().max(320).optional().default(''),
  specifications: z.record(z.string(), z.string()).optional().default({}),
});

export const adminProductInputSchema = z.object({
  category_id: z.string().uuid('Please select a valid category.'),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .max(120)
    .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens only.'),
  sku: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  price: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined || v === '') return null;
      const num = typeof v === 'number' ? v : Number(v);
      return Number.isNaN(num) ? -1 : num;
    })
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0), {
      message: 'Price must be a valid non-negative number.',
    }),
  currency: z.string().trim().min(3).max(6).default('INR'),
  unit: z.string().trim().max(60).optional().default('Enquire for qty'),
  stock_quantity: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined || v === '') return null;
      const num = typeof v === 'number' ? v : Number(v);
      return Number.isNaN(num) ? -1 : num;
    })
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0), {
      message: 'Stock quantity must be a valid non-negative number.',
    }),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  translations: z.object({
    en: translationBlockSchema,
    ta: translationBlockSchema,
    ml: translationBlockSchema,
  }),
});

export const adminBulkProductStatusSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, 'Select at least one product.'),
  is_active: z.boolean(),
});

export const categoryTranslationBlockSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(140),
  description: z.string().trim().max(600).optional().default(''),
  seo_title: z.string().trim().max(160).optional().default(''),
  seo_description: z.string().trim().max(320).optional().default(''),
});

export const adminCategoryInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .max(120)
    .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens only.'),
  image_url: z.string().trim().max(500).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
  translations: z.object({
    en: categoryTranslationBlockSchema,
    ta: categoryTranslationBlockSchema,
    ml: categoryTranslationBlockSchema,
  }),
});

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'in_progress', 'resolved', 'closed', 'spam']),
  internal_notes: z.string().trim().max(4000).optional().nullable(),
});

export const adminOrderUpdateSchema = z.object({
  status: z.enum([
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'completed',
    'cancelled',
  ]),
  notes: z.string().trim().max(3000).optional().nullable(),
});

export const adminSiteContentUpdateSchema = z.object({
  content_key: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9_.-]+$/, 'Invalid content key.'),
  language_code: z.enum(['en', 'ta', 'ml']),
  title: z.string().trim().max(300).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
  content: z.string().trim().max(10000).optional().default(''),
});

export const adminSiteSettingUpdateSchema = z.object({
  setting_key: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9_]+$/),
  setting_value: z.record(z.string(), z.unknown()),
});

export const adminMediaMetaUpdateSchema = z.object({
  alt_text: z.string().trim().max(240).optional().default(''),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
  is_primary: z.boolean().optional(),
});

import { z } from 'zod';

export const localeSchema = z.enum(['en', 'ta', 'ml']);

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format');

export const productQuerySchema = z.object({
  locale: localeSchema.default('en'),
  category: z.string().trim().max(120).optional(),
  search: z.string().trim().max(120).optional(),
  featured: z
    .enum(['true', 'false', '1', '0'])
    .optional()
    .transform((v) => v === 'true' || v === '1'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const categoryQuerySchema = z.object({
  locale: localeSchema.default('en'),
});

export const enquiryPayloadSchema = z
  .object({
    // Accept both canonical Phase 2 names and Phase 1 aliases for zero-break compatibility
    customer_name: z.string().trim().min(2).max(100).optional(),
    name: z.string().trim().min(2).max(100).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d][\d\s\-()]{6,19}$/, 'Invalid phone number'),
    email: z.string().trim().email().max(120).optional().or(z.literal('')),
    product_id: z.string().uuid().optional().or(z.literal('')),
    product: z.string().trim().max(120).optional(),
    quantity: z.string().trim().max(100).optional(),
    message: z.string().trim().min(10).max(3000),
    language_code: localeSchema.optional(),
    locale: localeSchema.optional(),
  })
  .refine((data) => Boolean(data.customer_name || data.name), {
    message: 'Customer name is required.',
    path: ['customer_name'],
  })
  .transform((data) => ({
    customerName: (data.customer_name ?? data.name ?? '').trim(),
    phone: data.phone.trim(),
    email: data.email?.trim() || null,
    productId: data.product_id?.trim() || null,
    productInterest: data.product?.trim() || null,
    quantityNote: data.quantity?.trim() || null,
    message: data.message.trim(),
    languageCode: data.language_code ?? data.locale ?? 'en',
  }));

export type ValidatedEnquiryInput = z.infer<typeof enquiryPayloadSchema>;
export type ValidatedProductQuery = z.infer<typeof productQuerySchema>;

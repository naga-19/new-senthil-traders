import { z } from 'zod';

export const PACKAGE_UNITS = [
  'KG',
  'GRAM',
  'TON',
  'LITRE',
  'ML',
  'PIECE',
  'BAG',
] as const;

export const PRICE_TYPES = [
  'retail',
  'wholesale',
  'bulk',
  'min_selling',
  'cost',
  'discount',
] as const;

export const INVENTORY_TX_TYPES = [
  'opening_stock',
  'stock_received',
  'stock_sold',
  'customer_return',
  'supplier_return',
  'stock_adjustment',
  'damaged_stock',
  'reserved_stock',
  'released_reservation',
] as const;

export const packagingTypeSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    unit: z.enum(PACKAGE_UNITS),
    net_weight: z.coerce.number().positive('Net weight must be greater than 0.'),
    packaging_cost: z.coerce.number().min(0, 'Packaging cost cannot be negative.').default(0),
    min_order_quantity: z.coerce.number().positive('MOQ must be greater than 0.').default(1),
    bulk_order_quantity: z
      .union([z.number(), z.string(), z.null(), z.undefined()])
      .transform((v) => (v === '' || v === null || v === undefined ? null : Number(v)))
      .refine((v) => v === null || (Number.isFinite(v) && v > 0), {
        message: 'Bulk order quantity must be positive.',
      }),
    is_active: z.boolean().default(true),
  })
  .refine(
    (d) => d.bulk_order_quantity === null || d.bulk_order_quantity >= d.min_order_quantity,
    {
      message: 'Bulk order quantity must be greater than or equal to MOQ.',
      path: ['bulk_order_quantity'],
    },
  );

export const productVariantSchema = z.object({
  product_id: z.string().uuid('Select a valid product.'),
  packaging_type_id: z
    .union([z.string().uuid(), z.literal(''), z.null(), z.undefined()])
    .transform((v) => (v && v.length > 0 ? v : null)),
  sku: z
    .string()
    .trim()
    .min(2, 'SKU is required.')
    .max(64)
    .regex(/^[A-Za-z0-9\-_]+$/, 'SKU may contain letters, numbers, hyphens, and underscores only.'),
  variant_name: z.string().trim().min(2, 'Variant name is required.').max(140),
  weight: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => (v === '' || v === null || v === undefined ? null : Number(v)))
    .refine((v) => v === null || (Number.isFinite(v) && v > 0), {
      message: 'Weight must be positive.',
    }),
  unit: z.enum(PACKAGE_UNITS).default('KG'),
  packaging_label: z.string().trim().max(80).optional().nullable(),
  packaging_cost: z.coerce.number().min(0).default(0),
  min_order_quantity: z.coerce.number().positive().default(1),
  bulk_order_quantity: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => (v === '' || v === null || v === undefined ? null : Number(v)))
    .refine((v) => v === null || (Number.isFinite(v) && v > 0), {
      message: 'Bulk order quantity must be positive.',
    }),
  reorder_level: z.coerce.number().min(0).default(10),
  location: z.string().trim().max(100).optional().default('Main Warehouse'),
  image_path: z.string().trim().max(400).optional().nullable(),
  is_active: z.boolean().default(true),
});

export const variantPriceUpdateSchema = z.object({
  variant_id: z.string().uuid(),
  price_type: z.enum(PRICE_TYPES),
  amount: z.coerce.number().min(0, 'Price cannot be negative.'),
  currency: z.string().trim().min(3).max(6).default('INR'),
  effective_from: z.string().optional(),
});

export const inventoryTransactionSchema = z
  .object({
    variant_id: z.string().uuid(),
    transaction_type: z.enum(INVENTORY_TX_TYPES),
    quantity: z.coerce.number().refine((n) => Number.isFinite(n) && n !== 0, {
      message: 'Quantity must be a non-zero number.',
    }),
    reference: z.string().trim().max(120).optional().default(''),
    notes: z.string().trim().max(1000).optional().default(''),
  })
  .refine(
    (d) => d.transaction_type === 'stock_adjustment' || d.quantity > 0,
    {
      message: 'Quantity must be positive for this transaction type.',
      path: ['quantity'],
    },
  );

export const inventorySettingsSchema = z.object({
  reorder_level: z.coerce.number().min(0, 'Reorder level cannot be negative.'),
  location: z.string().trim().min(1).max(100).default('Main Warehouse'),
});

export const csvProductRowSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[A-Za-z0-9\-_]+$/),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category_slug: z.string().trim().min(1).max(120),
  name_en: z.string().trim().min(1).max(160),
  name_ta: z.string().trim().min(1).max(160),
  name_ml: z.string().trim().min(1).max(160),
  unit: z.string().trim().max(60).optional().default('Enquire for qty'),
  price: z
    .string()
    .trim()
    .optional()
    .transform((v) => (!v ? null : Number(v)))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0), {
      message: 'Price must be non-negative.',
    }),
  is_active: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v.toLowerCase() === 'true' || v === '1' : true)),
});

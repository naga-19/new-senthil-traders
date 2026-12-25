# New Senthil Traders — Website, Admin & Inventory Platform (Phase 1–4)

A responsive, trilingual (**English**, **Tamil**, **Malayalam**) agricultural business website and admin/inventory platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide React**, and **Supabase** (PostgreSQL, Auth, Storage, RLS, Zod).

> **Integration Status:** Connected to the dedicated **New Senthil Traders** Supabase project (`bzbqcqnjukxcpxvabnwa`, `ap-south-1`). Unrelated project `Srn-web` is untouched. Migrations `001`–`010` are applied. Demo products, variants, and zero-stock placeholders are marked as demo data until replaced with verified pricing, opening stock, and uploaded product photographs.

---

## Pages & Routes

### Public Website (`en`, `ta`, `ml`)
- `/` → redirects (`307`) to `/en`
- `/{locale}` — Home (hero, intro, 6 categories, featured products, why choose us, stats, enquiry CTA)
- `/{locale}/about` — About Us (history timeline, company profile table, mission & vision, experience)
- `/{locale}/products` — Products (search, URL-synced category filter, pagination, loading/empty states, data source badge)
- `/{locale}/products/{slug}` — Product Details (image viewer + zoom, description, specs table, packaging options, Request Quote, WhatsApp enquiry, related products)
- `/{locale}/services` — Services (wholesale supply, manufacturing, distribution, enquiries, 4-step workflow)
- `/{locale}/gallery` — Gallery (All/Products/Business/Factory filters + keyboard-navigable lightbox)
- `/{locale}/contact` — Contact (Zod-validated enquiry form linked to `enquiries`, business contact cards, WhatsApp button, Google Maps container)
- `/admin` — Phase 2 setup preview (no public CRUD exposed)

### REST API Routes
| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/categories?locale=en\|ta\|ml` | `GET` | Active localized categories ordered by `sort_order` |
| `/api/products?locale=&category=&search=&featured=&page=&limit=` | `GET` | Paginated, filtered, searchable, localized active products |
| `/api/products/{slug}?locale=en\|ta\|ml` | `GET` | Localized product detail + images + related products (`400` bad slug, `404` missing) |
| `/api/enquiries` | `POST` | Zod-validated enquiry submission (accepts Phase 2 & Phase 1 field names; returns `503` if Supabase is unconfigured) |

---

## Database Schema & Migrations

Run these SQL migrations **in order** inside your dedicated New Senthil Traders Supabase project SQL Editor (or via Supabase CLI):

1. `supabase/migrations/001_initial_schema.sql` — Base schema (profiles, categories, products, product_translations, product_images, enquiries, orders, order_items, site_content, site_settings)
2. `supabase/migrations/002_phase1_seed_and_enquiry_extensions.sql` — Optional Phase 1 enquiry note columns and base category seed
3. `supabase/migrations/003_phase2_schema_alignment.sql` — Idempotently aligns all 9 required Phase 2 tables without duplicate tables (`category_translations`, `email`/`updated_at` on `profiles`, `language_code`/`specifications` on `product_translations`, `alt_text`/`is_primary` on `product_images`, `customer_name`/`product_id`/`language_code` on `enquiries`, `language_code`/`description`/`content` on `site_content`, `id`/`setting_key`/`setting_value` on `site_settings`), plus constraints, triggers (`set_updated_at`, `handle_new_user`), and FK/query indexes
4. `supabase/migrations/004_storage_and_rls_hardening.sql` — Moves `is_admin()` helper into non-exposed `private` schema, enforces explicit `TO anon` / `TO authenticated` RLS policies across all tables, sets explicit `GRANT` / `REVOKE` permissions, prevents role escalation on `profiles`, and configures the 3 Storage buckets + upload policies
5. `supabase/migrations/005_phase2_demo_seed.sql` — Clearly labeled **DEMO DATA** seeding 6 categories, 18 category translations, 6 products (`price = NULL`), 18 product translations, storage-relative `product_images` paths, baseline `site_content`, and unverified `site_settings`
6. `supabase/migrations/006_fix_rls_anon_policies_and_advisors.sql` — Splits `TO anon` / `TO authenticated` SELECT policies, fixes legacy `public.is_admin()` warnings, and adds missing FK indexes
7. `supabase/migrations/007_revoke_anon_mutations.sql` — Explicitly revokes write grants (`INSERT`/`UPDATE`/`DELETE`/`TRUNCATE`) from `anon` on catalog and config tables
8. `supabase/migrations/008_phase3_admin_audit_and_fields.sql` — Adds immutable `admin_activity_logs`, active-user admin check, SEO fields, and extended enquiry statuses
9. `supabase/migrations/009_phase4_variants_pricing_inventory.sql` — Adds `packaging_types`, `product_variants` (with trigger-synced `stock_status`), `product_prices`, immutable `product_price_history`, `inventory` (with generated stored `available_quantity`), immutable `inventory_transactions`, atomic RPCs `public.record_inventory_transaction(...)` and `public.set_variant_price(...)`, and strict RLS hiding `cost`/`min_selling` prices and inventory tables from public users
10. `supabase/migrations/010_phase4_demo_variants.sql` — Clearly labeled **DEMO DATA** seeding 5 packaging types, 9 demo variants, and 9 zero-stock inventory rows (no fabricated real prices or stock counts)
11. `supabase/tests/rls_and_schema_tests.sql` — Transactional verification script (`BEGIN ... ROLLBACK`) to test tables, RLS, constraints, storage buckets, and `anon` read/insert/denied-mutation behavior live in Postgres

### Storage Buckets
| Bucket | Access | Max Size | Allowed MIME Types |
| --- | --- | --- | --- |
| `product-images` | Public read, admin write | 5 MB | `image/jpeg`, `image/png`, `image/webp`, `image/avif` |
| `category-images` | Public read, admin write | 5 MB | `image/jpeg`, `image/png`, `image/webp`, `image/avif` |
| `website-assets` | Public read, admin write | 8 MB | `image/jpeg`, `image/png`, `image/webp`, `image/avif` |

Upload matching files to paths referenced in `product_images.storage_path` (e.g., `products/groundnut-cake.jpg`). Upload validation and path-traversal sanitization live in `lib/supabase/storage.ts`.

---

## Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local`. **Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` in client code.**

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URL for SEO, sitemap, Open Graph |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project HTTPS URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Preferred Supabase publishable key |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Legacy Supabase anon key (supported fallback) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Trusted backend admin key (never prefixed with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public (optional) | Verified digits-only WhatsApp number (e.g. `91XXXXXXXXXX`) |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Public (optional) | Verified phone number |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Public (optional) | Verified email address |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Public (optional) | Verified physical address |
| `NEXT_PUBLIC_GOOGLE_MAPS_URL` | Public (optional) | Verified Google Maps share link (e.g. `https://maps.app.goo.gl/...`) |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` | Public (optional) | Verified `https://www.google.com/maps/embed...` URL |

---

## Local Development & Verification Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server at http://localhost:3000
npm run test:phase2  # Run Phase 2 SQL, security, Zod, and storage unit tests
npm run typecheck    # Strict TypeScript validation
npm run build        # Production build & static generation
npm run start        # Run production build locally
```

---

## Phase 3 Admin Dashboard (Implemented)

All admin routes are protected by **both** `middleware.ts` (Supabase SSR cookie refresh + redirect to `/admin/login`) and server-verified authorization (`requireAdminPage()` / `requireAdminApi()` calling `supabase.auth.getUser()`, checking `profiles.role IN ('admin','staff')` and `profiles.is_active = true`). Public admin self-registration is disabled.

| Route | Purpose |
| --- | --- |
| `/admin/login` | Supabase Auth sign-in + password reset |
| `/admin/dashboard` | Real DB KPIs, charts, date filters (`7D`/`30D`/`All`), recent enquiries/orders, immutable activity log |
| `/admin/products` | Search, filter, paginate, bulk activate/deactivate, delete confirmation |
| `/admin/products/new` | Create product with EN/TA/ML translations & SEO fields (React Hook Form + Zod) |
| `/admin/products/[id]/edit` | Edit product & trilingual SEO/content |
| `/admin/categories` | Create/edit/delete categories, display order, storage paths, EN/TA/ML translations |
| `/admin/translations` | EN/TA/ML completion matrix for products & categories |
| `/admin/media` | Secure upload (`product-images`, `category-images`, `website-assets`), preview, alt text, primary image, delete |
| `/admin/enquiries` | Search, status/date filter, internal notes, workflow statuses (`new`, `contacted`, `in_progress`, `resolved`, `closed`, `spam`), WhatsApp contact |
| `/admin/orders` | Connected to existing `orders` & `order_items` tables (checkout creation planned for Phase 4) |
| `/admin/content` | Edit `site_content` keys across EN/TA/ML |
| `/admin/settings` | Manage `business_profile`, `contact_info`, and `social_links` in `site_settings` |
| `/admin/profile` | Update own display name, view role/status, trigger password reset email |

### Create Your First Admin User (Supabase Dashboard)
1. Open your Supabase project (`bzbqcqnjukxcpxvabnwa`) → **Authentication → Users → Add User** and create your admin email & strong password.
2. Run in **SQL Editor** (replace `YOUR_ADMIN_EMAIL`):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'YOUR_ADMIN_EMAIL';

   update public.profiles
   set role = 'admin', is_active = true
   where email = 'YOUR_ADMIN_EMAIL';
   ```
3. Visit `/admin/login` and sign in.

### Automated Test Commands
```bash
npm run test:phase2  # SQL migrations, RLS, storage & Zod checks (14 tests)
npm run test:phase3  # Admin routes, auth coverage, audit log & Zod checks (8 tests)
npm run test:phase4  # Variants, pricing, inventory, CSV & security checks (8 tests)
npm run typecheck    # Strict TypeScript validation
npm run build        # Production build
```

---

## Phase 4 Advanced Product, Pricing & Inventory Management

Implemented on top of Phase 1–3 with atomic Postgres transactions, immutable histories, and strict RLS:

### New Database Tables & Atomic RPCs (`009_phase4_variants_pricing_inventory.sql`)
- `packaging_types` — Reusable bag/bottle/bulk packaging options (`KG`, `GRAM`, `TON`, `LITRE`, `ML`, `PIECE`, `BAG`), MOQ, bulk quantity, and packaging cost.
- `product_variants` — Variant SKUs, weights, units, statuses, and trigger-maintained public `stock_status` (`in_stock`, `low_stock`, `out_of_stock`, `inactive`).
- `product_prices` — Variant pricing by `price_type` (`retail`, `wholesale`, `bulk`, `discount`, `min_selling`, `cost`). Public `anon` read is restricted by RLS to public selling prices only; **`cost` and `min_selling` are never exposed publicly**.
- `product_price_history` — Immutable audit trail of price changes (admin-only read, written via RPC).
- `inventory` — `on_hand_quantity`, `reserved_quantity`, generated stored `available_quantity`, `reorder_level`, and `location` (admin-only).
- `inventory_transactions` — Immutable ledger covering all 9 transaction types (`opening_stock`, `stock_received`, `stock_sold`, `customer_return`, `supplier_return`, `stock_adjustment`, `damaged_stock`, `reserved_stock`, `released_reservation`).
- **`public.record_inventory_transaction(...)`** — `SECURITY INVOKER` RPC with explicit `private.is_admin()` check and `FOR UPDATE` row lock to prevent concurrent update races and negative inventory.
- **`public.set_variant_price(...)`** — `SECURITY INVOKER` RPC validating non-negative prices, preventing `discount >= retail`, and writing immutable `product_price_history`.

### New Admin Routes
| Route | Purpose |
| --- | --- |
| `/admin/variants` | Create/edit/delete product variants & packaging types, generate SKUs |
| `/admin/pricing` | Manage retail/wholesale/bulk/discount/min selling/cost prices & view immutable price history |
| `/admin/inventory` | Stock overview, low-stock alerts, reorder levels, atomic stock transactions & movement ledger |
| `/admin/reports` | CSV template download, validated product CSV import (max 200 rows / 2 MB), and formula-safe catalogue/inventory/price list CSV exports |

Additional integrations:
- **Duplicate Product** action on `/admin/products` (`POST /api/admin/products/[id]/duplicate`) creates an inactive draft with unique SKU/slug and copied EN/TA/ML translations.
- **Low Stock Alert** banner widget on `/admin/dashboard`.
- **Public Variants Panel** on `/{locale}/products/{slug}` displays active pack sizes, MOQ, stock availability badges, and approved public prices (never `cost` or `min_selling`).

## Manual Supabase Dashboard Setup Checklist

1. Verify dedicated project (`bzbqcqnjukxcpxvabnwa`) is configured in `.env.local` and hosting env vars (do not reuse `Srn-web`).
2. Confirm migrations `001`–`010` are applied (already executed on `bzbqcqnjukxcpxvabnwa`).
3. Enable **Leaked Password Protection** in **Authentication → Providers → Email / Attack Protection** (flagged as an advisory hint by Supabase Security Advisor).
4. Upload authentic approved product/category/gallery photographs to `product-images`, `category-images`, and `website-assets` buckets via `/admin/media`.
5. Replace clearly marked demo seed records with verified business prices, opening stock, email, address, business hours, and certifications before going live.
6. Note: `npm audit` may report upstream starter-package advisories; review periodically when upgrading Next.js/dependencies.

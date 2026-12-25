-- Phase 2 RLS Security Hardening & Storage Buckets Configuration
-- Follows Supabase Postgres security best practices:
--   - Uses explicit TO anon / TO authenticated clauses (never deprecated auth.role())
--   - Moves privileged helper function into non-exposed `private` schema
--   - Checks both app_metadata JWT role AND profiles table for admin authorization
--   - Explicit GRANT statements for Data API access alongside strict RLS
--   - Never trusts user_metadata for authorization decisions

-- ---------------------------------------------------------------------------
-- Private authorization helper schema (NOT exposed via PostgREST Data API)
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    (select auth.uid()) is not null
    and (
      coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') in ('admin', 'staff')
      or exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
          and p.role in ('admin', 'staff')
      )
    )
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Also lock down legacy public.is_admin() if it exists from 001_initial_schema.sql
do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_admin'
  ) then
    revoke execute on function public.is_admin() from public, anon;
    grant execute on function public.is_admin() to authenticated;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Enable Row Level Security on ALL public tables
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.category_translations enable row level security;
alter table public.products enable row level security;
alter table public.product_translations enable row level security;
alter table public.product_images enable row level security;
alter table public.enquiries enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.site_content enable row level security;
alter table public.site_settings enable row level security;

-- ---------------------------------------------------------------------------
-- Explicit Data API Grants (separate from RLS row filters)
-- ---------------------------------------------------------------------------
revoke all on public.profiles from anon;
revoke all on public.enquiries from anon;
revoke all on public.orders from anon;
revoke all on public.order_items from anon;

grant select on public.categories to anon, authenticated;
grant select on public.category_translations to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.product_translations to anon, authenticated;
grant select on public.product_images to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

-- Public users may ONLY submit enquiries; never read/update/delete them
grant insert on public.enquiries to anon, authenticated;

-- Authenticated users need table-level privileges governed by RLS policies
grant select, update on public.profiles to authenticated;
grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.category_translations to authenticated;
grant insert, update, delete on public.products to authenticated;
grant insert, update, delete on public.product_translations to authenticated;
grant insert, update, delete on public.product_images to authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant insert, update, delete on public.site_settings to authenticated;

-- ---------------------------------------------------------------------------
-- Replace legacy policies cleanly with hardened TO-scoped policies
-- ---------------------------------------------------------------------------

-- PROFILES
drop policy if exists "profiles read own or admin" on public.profiles;
drop policy if exists "admins manage profiles" on public.profiles;
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own_safe" on public.profiles;
drop policy if exists "profiles_admin_all" on public.profiles;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

-- Users may update ONLY their own full_name, never escalate role
create policy "profiles_update_own_safe"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

create policy "profiles_admin_all"
  on public.profiles for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- CATEGORIES
drop policy if exists "public read active categories" on public.categories;
drop policy if exists "admins manage categories" on public.categories;
drop policy if exists "categories_public_read_active" on public.categories;
drop policy if exists "categories_admin_write" on public.categories;

create policy "categories_public_read_active"
  on public.categories for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

create policy "categories_admin_write"
  on public.categories for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- CATEGORY TRANSLATIONS
drop policy if exists "category_translations_public_read" on public.category_translations;
drop policy if exists "category_translations_admin_write" on public.category_translations;

create policy "category_translations_public_read"
  on public.category_translations for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.categories c
      where c.id = category_id
        and (c.is_active = true or (select private.is_admin()))
    )
  );

create policy "category_translations_admin_write"
  on public.category_translations for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- PRODUCTS
drop policy if exists "public read active products" on public.products;
drop policy if exists "admins manage products" on public.products;
drop policy if exists "products_public_read_active" on public.products;
drop policy if exists "products_admin_write" on public.products;

create policy "products_public_read_active"
  on public.products for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

create policy "products_admin_write"
  on public.products for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- PRODUCT TRANSLATIONS
drop policy if exists "public read product translations" on public.product_translations;
drop policy if exists "admins manage translations" on public.product_translations;
drop policy if exists "product_translations_public_read" on public.product_translations;
drop policy if exists "product_translations_admin_write" on public.product_translations;

create policy "product_translations_public_read"
  on public.product_translations for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (p.is_active = true or (select private.is_admin()))
    )
  );

create policy "product_translations_admin_write"
  on public.product_translations for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- PRODUCT IMAGES
drop policy if exists "public read product images" on public.product_images;
drop policy if exists "admins manage images" on public.product_images;
drop policy if exists "product_images_public_read" on public.product_images;
drop policy if exists "product_images_admin_write" on public.product_images;

create policy "product_images_public_read"
  on public.product_images for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (p.is_active = true or (select private.is_admin()))
    )
  );

create policy "product_images_admin_write"
  on public.product_images for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ENQUIRIES (public insert only with strict status='new' check; admin read/manage)
drop policy if exists "public submit enquiries" on public.enquiries;
drop policy if exists "admins manage enquiries" on public.enquiries;
drop policy if exists "enquiries_public_insert_new" on public.enquiries;
drop policy if exists "enquiries_admin_select" on public.enquiries;
drop policy if exists "enquiries_admin_update" on public.enquiries;
drop policy if exists "enquiries_admin_delete" on public.enquiries;

create policy "enquiries_public_insert_new"
  on public.enquiries for insert
  to anon, authenticated
  with check (
    status = 'new'
    and char_length(trim(customer_name)) >= 2
    and char_length(trim(phone)) >= 7
    and char_length(trim(message)) >= 10
    and language_code in ('en', 'ta', 'ml')
  );

create policy "enquiries_admin_select"
  on public.enquiries for select
  to authenticated
  using ((select private.is_admin()));

create policy "enquiries_admin_update"
  on public.enquiries for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "enquiries_admin_delete"
  on public.enquiries for delete
  to authenticated
  using ((select private.is_admin()));

-- ORDERS & ORDER ITEMS (admin only in Phase 2)
drop policy if exists "admins manage orders" on public.orders;
drop policy if exists "admins manage order items" on public.order_items;
drop policy if exists "orders_admin_all" on public.orders;
drop policy if exists "order_items_admin_all" on public.order_items;

create policy "orders_admin_all"
  on public.orders for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "order_items_admin_all"
  on public.order_items for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- SITE CONTENT
drop policy if exists "public read site content" on public.site_content;
drop policy if exists "admins manage site content" on public.site_content;
drop policy if exists "site_content_public_read" on public.site_content;
drop policy if exists "site_content_admin_write" on public.site_content;

create policy "site_content_public_read"
  on public.site_content for select
  to anon, authenticated
  using (true);

create policy "site_content_admin_write"
  on public.site_content for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- SITE SETTINGS
drop policy if exists "public read settings" on public.site_settings;
drop policy if exists "admins manage settings" on public.site_settings;
drop policy if exists "site_settings_public_read" on public.site_settings;
drop policy if exists "site_settings_admin_write" on public.site_settings;

create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "site_settings_admin_write"
  on public.site_settings for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKETS & POLICIES
-- Required buckets:
--   1. product-images   (max 5 MB, JPEG/PNG/WebP/AVIF)
--   2. category-images  (max 5 MB, JPEG/PNG/WebP/AVIF)
--   3. website-assets   (max 8 MB, JPEG/PNG/WebP/AVIF)
-- Note: Upsert requires SELECT + INSERT + UPDATE permissions.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-images',
    'product-images',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'category-images',
    'category-images',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'website-assets',
    'website-assets',
    true,
    8388608,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public_read_nst_buckets" on storage.objects;
drop policy if exists "admin_insert_nst_buckets" on storage.objects;
drop policy if exists "admin_update_nst_buckets" on storage.objects;
drop policy if exists "admin_delete_nst_buckets" on storage.objects;

create policy "public_read_nst_buckets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('product-images', 'category-images', 'website-assets'));

create policy "admin_insert_nst_buckets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('product-images', 'category-images', 'website-assets')
    and (select private.is_admin())
  );

create policy "admin_update_nst_buckets"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('product-images', 'category-images', 'website-assets')
    and (select private.is_admin())
  )
  with check (
    bucket_id in ('product-images', 'category-images', 'website-assets')
    and (select private.is_admin())
  );

create policy "admin_delete_nst_buckets"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('product-images', 'category-images', 'website-assets')
    and (select private.is_admin())
  );

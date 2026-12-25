-- Phase 2 Live Verification Fix Migration
-- Fixes findings caught by live RLS test suite & Supabase Security/Performance Advisors:
--   1. Splits public anon SELECT policies from authenticated SELECT policies so `anon`
--      never calls `private.is_admin()` (fixes ERROR 42501 permission denied for anon).
--   2. Replaces `FOR ALL` admin policies with explicit INSERT / UPDATE / DELETE policies
--      to eliminate all 9 `multiple_permissive_policies` advisor warnings.
--   3. Drops legacy `public.is_admin()` SECURITY DEFINER function from 001 (and old storage
--      policies referencing it), eliminating the `authenticated_security_definer_function_executable` warning.
--   4. Adds covering indexes on `public.order_items (order_id, product_id)` foreign keys.

-- 1. Remove legacy storage policies referencing public.is_admin() and drop legacy function
drop policy if exists "admins upload product media" on storage.objects;
drop policy if exists "admins update product media" on storage.objects;
drop policy if exists "admins delete product media" on storage.objects;
drop policy if exists "public view product media" on storage.objects;
drop function if exists public.is_admin();

-- 2. Covering indexes for order_items foreign keys
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_order_items_product_id on public.order_items (product_id);

-- 3. PROFILES (authenticated only, zero overlapping permissive policies)
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own_safe" on public.profiles;
drop policy if exists "profiles_admin_all" on public.profiles;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "profiles_insert_admin"
  on public.profiles for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()))
  with check (
    (select private.is_admin())
    or (
      id = (select auth.uid())
      and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
    )
  );

create policy "profiles_delete_admin"
  on public.profiles for delete
  to authenticated
  using ((select private.is_admin()));

-- 4. CATEGORIES
drop policy if exists "categories_public_read_active" on public.categories;
drop policy if exists "categories_admin_write" on public.categories;

create policy "categories_anon_read_active"
  on public.categories for select
  to anon
  using (is_active = true);

create policy "categories_auth_read_active_or_admin"
  on public.categories for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

create policy "categories_insert_admin"
  on public.categories for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "categories_update_admin"
  on public.categories for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "categories_delete_admin"
  on public.categories for delete
  to authenticated
  using ((select private.is_admin()));

-- 5. CATEGORY TRANSLATIONS
drop policy if exists "category_translations_public_read" on public.category_translations;
drop policy if exists "category_translations_admin_write" on public.category_translations;

create policy "category_translations_anon_read"
  on public.category_translations for select
  to anon
  using (
    exists (select 1 from public.categories c where c.id = category_id and c.is_active = true)
  );

create policy "category_translations_auth_read"
  on public.category_translations for select
  to authenticated
  using (
    exists (
      select 1 from public.categories c
      where c.id = category_id and (c.is_active = true or (select private.is_admin()))
    )
  );

create policy "category_translations_insert_admin"
  on public.category_translations for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "category_translations_update_admin"
  on public.category_translations for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "category_translations_delete_admin"
  on public.category_translations for delete
  to authenticated
  using ((select private.is_admin()));

-- 6. PRODUCTS
drop policy if exists "products_public_read_active" on public.products;
drop policy if exists "products_admin_write" on public.products;

create policy "products_anon_read_active"
  on public.products for select
  to anon
  using (is_active = true);

create policy "products_auth_read_active_or_admin"
  on public.products for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

create policy "products_insert_admin"
  on public.products for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "products_update_admin"
  on public.products for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "products_delete_admin"
  on public.products for delete
  to authenticated
  using ((select private.is_admin()));

-- 7. PRODUCT TRANSLATIONS
drop policy if exists "product_translations_public_read" on public.product_translations;
drop policy if exists "product_translations_admin_write" on public.product_translations;

create policy "product_translations_anon_read"
  on public.product_translations for select
  to anon
  using (
    exists (select 1 from public.products p where p.id = product_id and p.is_active = true)
  );

create policy "product_translations_auth_read"
  on public.product_translations for select
  to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_active = true or (select private.is_admin()))
    )
  );

create policy "product_translations_insert_admin"
  on public.product_translations for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "product_translations_update_admin"
  on public.product_translations for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "product_translations_delete_admin"
  on public.product_translations for delete
  to authenticated
  using ((select private.is_admin()));

-- 8. PRODUCT IMAGES
drop policy if exists "product_images_public_read" on public.product_images;
drop policy if exists "product_images_admin_write" on public.product_images;

create policy "product_images_anon_read"
  on public.product_images for select
  to anon
  using (
    exists (select 1 from public.products p where p.id = product_id and p.is_active = true)
  );

create policy "product_images_auth_read"
  on public.product_images for select
  to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_active = true or (select private.is_admin()))
    )
  );

create policy "product_images_insert_admin"
  on public.product_images for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "product_images_update_admin"
  on public.product_images for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "product_images_delete_admin"
  on public.product_images for delete
  to authenticated
  using ((select private.is_admin()));

-- 9. SITE CONTENT
drop policy if exists "site_content_public_read" on public.site_content;
drop policy if exists "site_content_admin_write" on public.site_content;

create policy "site_content_anon_read"
  on public.site_content for select
  to anon
  using (true);

create policy "site_content_auth_read"
  on public.site_content for select
  to authenticated
  using (true);

create policy "site_content_insert_admin"
  on public.site_content for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "site_content_update_admin"
  on public.site_content for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "site_content_delete_admin"
  on public.site_content for delete
  to authenticated
  using ((select private.is_admin()));

-- 10. SITE SETTINGS
drop policy if exists "site_settings_public_read" on public.site_settings;
drop policy if exists "site_settings_admin_write" on public.site_settings;

create policy "site_settings_anon_read"
  on public.site_settings for select
  to anon
  using (true);

create policy "site_settings_auth_read"
  on public.site_settings for select
  to authenticated
  using (true);

create policy "site_settings_insert_admin"
  on public.site_settings for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "site_settings_update_admin"
  on public.site_settings for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "site_settings_delete_admin"
  on public.site_settings for delete
  to authenticated
  using ((select private.is_admin()));

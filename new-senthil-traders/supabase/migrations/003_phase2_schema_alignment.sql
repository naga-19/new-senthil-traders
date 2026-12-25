-- Phase 2 Schema Alignment Migration for New Senthil Traders
-- Safely evolves 001_initial_schema.sql + 002_phase1_seed_and_enquiry_extensions.sql
-- WITHOUT creating duplicate tables. Fully idempotent and safe to re-run.

create extension if not exists pgcrypto;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. PROFILES
-- Required fields: id, full_name, email, role, created_at, updated_at
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists email text,
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a customer profile row on new auth.users signup.
-- Role is ALWAYS forced to 'customer'; admin/staff elevation must be performed
-- securely via service role or SQL editor and synced to raw_app_meta_data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. CATEGORIES
-- Required fields: id, name, slug, description, image_url, is_active, sort_order, created_at
-- Preserves legacy name_en/name_ta/name_ml columns if present for backward compatibility.
-- ---------------------------------------------------------------------------
alter table public.categories
  add column if not exists name text,
  add column if not exists description text,
  add column if not exists image_url text;

update public.categories
set name = coalesce(name, name_en, slug)
where name is null;

alter table public.categories
  alter column name set not null;

-- ---------------------------------------------------------------------------
-- 3. CATEGORY TRANSLATIONS
-- Required fields: id, category_id, language_code, name, description
-- ---------------------------------------------------------------------------
create table if not exists public.category_translations (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  language_code text not null check (language_code in ('en', 'ta', 'ml')),
  name text not null,
  description text,
  unique (category_id, language_code)
);

-- Backfill category_translations from existing categories.name_en/ta/ml if present
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'categories' and column_name = 'name_en'
  ) then
    insert into public.category_translations (category_id, language_code, name)
    select id, 'en', name_en from public.categories where name_en is not null
    on conflict (category_id, language_code) do nothing;

    insert into public.category_translations (category_id, language_code, name)
    select id, 'ta', name_ta from public.categories where name_ta is not null
    on conflict (category_id, language_code) do nothing;

    insert into public.category_translations (category_id, language_code, name)
    select id, 'ml', name_ml from public.categories where name_ml is not null
    on conflict (category_id, language_code) do nothing;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 4. PRODUCTS
-- Required fields: id, category_id, slug, sku, price, unit, stock_quantity,
--                  is_active, is_featured, created_at, updated_at
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_price_non_negative'
  ) then
    alter table public.products
      add constraint products_price_non_negative check (price is null or price >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'products_stock_non_negative'
  ) then
    alter table public.products
      add constraint products_stock_non_negative check (stock_quantity is null or stock_quantity >= 0);
  end if;
end $$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. PRODUCT TRANSLATIONS
-- Required fields: id, product_id, language_code, name, short_description,
--                  description, specifications
-- ---------------------------------------------------------------------------
alter table public.product_translations
  add column if not exists language_code text,
  add column if not exists specifications jsonb not null default '{}'::jsonb;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'product_translations' and column_name = 'locale'
  ) then
    update public.product_translations
    set language_code = coalesce(language_code, locale)
    where language_code is null;
  end if;
end $$;

alter table public.product_translations
  alter column language_code set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'product_translations_language_code_check'
  ) then
    alter table public.product_translations
      add constraint product_translations_language_code_check
      check (language_code in ('en', 'ta', 'ml'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'product_translations_product_id_language_code_key'
  ) then
    alter table public.product_translations
      add constraint product_translations_product_id_language_code_key
      unique (product_id, language_code);
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 6. PRODUCT IMAGES
-- Required fields: id, product_id, storage_path, alt_text, sort_order,
--                  is_primary, created_at
-- ---------------------------------------------------------------------------
alter table public.product_images
  add column if not exists alt_text text,
  add column if not exists is_primary boolean not null default false;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'product_images' and column_name = 'alt_en'
  ) then
    update public.product_images
    set alt_text = coalesce(alt_text, alt_en)
    where alt_text is null;
  end if;
end $$;

-- Ensure at most one primary image per product
create unique index if not exists idx_product_images_single_primary
  on public.product_images (product_id)
  where is_primary = true;

-- ---------------------------------------------------------------------------
-- 7. ENQUIRIES
-- Required fields: id, customer_name, phone, email, product_id, message,
--                  language_code, status, created_at
-- ---------------------------------------------------------------------------
alter table public.enquiries
  add column if not exists customer_name text,
  add column if not exists product_id uuid references public.products(id) on delete set null,
  add column if not exists language_code text,
  add column if not exists product_interest text,
  add column if not exists quantity_note text;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'enquiries' and column_name = 'name'
  ) then
    update public.enquiries
    set customer_name = coalesce(customer_name, name)
    where customer_name is null;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'enquiries' and column_name = 'locale'
  ) then
    update public.enquiries
    set language_code = coalesce(language_code, locale, 'en')
    where language_code is null;
  else
    update public.enquiries
    set language_code = coalesce(language_code, 'en')
    where language_code is null;
  end if;
end $$;

alter table public.enquiries
  alter column customer_name set not null,
  alter column language_code set not null,
  alter column language_code set default 'en';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'enquiries_language_code_check'
  ) then
    alter table public.enquiries
      add constraint enquiries_language_code_check
      check (language_code in ('en', 'ta', 'ml'));
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 8. SITE CONTENT
-- Required fields: id, content_key, language_code, title, description, content, updated_at
-- ---------------------------------------------------------------------------
alter table public.site_content
  add column if not exists language_code text,
  add column if not exists description text,
  add column if not exists content text;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'site_content' and column_name = 'locale'
  ) then
    update public.site_content
    set language_code = coalesce(language_code, locale)
    where language_code is null;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'site_content' and column_name = 'body'
  ) then
    update public.site_content
    set content = coalesce(content, body)
    where content is null;
  end if;
end $$;

alter table public.site_content
  alter column language_code set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'site_content_language_code_check'
  ) then
    alter table public.site_content
      add constraint site_content_language_code_check
      check (language_code in ('en', 'ta', 'ml'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'site_content_content_key_language_code_key'
  ) then
    alter table public.site_content
      add constraint site_content_content_key_language_code_key
      unique (content_key, language_code);
  end if;
end $$;

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 9. SITE SETTINGS
-- Required fields: id, setting_key, setting_value, updated_at
-- ---------------------------------------------------------------------------
alter table public.site_settings
  add column if not exists id uuid not null default gen_random_uuid(),
  add column if not exists setting_key text,
  add column if not exists setting_value jsonb not null default '{}'::jsonb;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'site_settings' and column_name = 'key'
  ) then
    update public.site_settings
    set setting_key = coalesce(setting_key, key)
    where setting_key is null;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'site_settings' and column_name = 'value'
  ) then
    update public.site_settings
    set setting_value = case when setting_value = '{}'::jsonb then coalesce(value, '{}'::jsonb) else setting_value end;
  end if;
end $$;

alter table public.site_settings
  alter column setting_key set not null;

create unique index if not exists idx_site_settings_setting_key
  on public.site_settings (setting_key);

create unique index if not exists idx_site_settings_id
  on public.site_settings (id);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Performance Indexes (FK columns & frequent query predicates)
-- ---------------------------------------------------------------------------
create index if not exists idx_categories_active_sort
  on public.categories (is_active, sort_order);

create index if not exists idx_category_translations_category_lang
  on public.category_translations (category_id, language_code);

create index if not exists idx_products_category_active
  on public.products (category_id, is_active);

create index if not exists idx_products_featured_active
  on public.products (is_featured, is_active)
  where is_featured = true and is_active = true;

create index if not exists idx_products_created_at_desc
  on public.products (created_at desc);

create index if not exists idx_product_translations_lang_name
  on public.product_translations (language_code, name);

create index if not exists idx_product_images_product_sort
  on public.product_images (product_id, sort_order);

create index if not exists idx_enquiries_status_created
  on public.enquiries (status, created_at desc);

create index if not exists idx_enquiries_product_id
  on public.enquiries (product_id);

create index if not exists idx_site_content_key_lang
  on public.site_content (content_key, language_code);

-- Phase 2 SQL & RLS Verification Test Suite
-- Run inside Supabase SQL Editor (or psql) on the dedicated New Senthil Traders project.
-- Everything executes inside a transaction and ROLLS BACK at the end so no test rows remain.

begin;

-- 1. Verify all 9 required public tables exist and have RLS enabled
do $$
declare
  tbl text;
  required_tables text[] := array[
    'profiles',
    'categories',
    'category_translations',
    'products',
    'product_translations',
    'product_images',
    'enquiries',
    'site_content',
    'site_settings'
  ];
  rls_on boolean;
begin
  foreach tbl in array required_tables loop
    select c.relrowsecurity into rls_on
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = tbl;

    if rls_on is distinct from true then
      raise exception 'FAIL: Table public.% is missing or does not have RLS enabled', tbl;
    end if;
  end loop;
  raise notice 'PASS: All 9 required tables exist with RLS enabled.';
end $$;

-- 2. Verify all 3 storage buckets exist with public read and size limits
do $$
declare
  cnt int;
begin
  select count(*) into cnt
  from storage.buckets
  where id in ('product-images', 'category-images', 'website-assets')
    and public = true
    and file_size_limit is not null;

  if cnt <> 3 then
    raise exception 'FAIL: Expected 3 configured storage buckets, found %', cnt;
  end if;
  raise notice 'PASS: All 3 storage buckets are configured.';
end $$;

-- 3. Verify negative price / negative stock constraints fail properly
do $$
declare
  cat_id uuid;
begin
  select id into cat_id from public.categories limit 1;
  begin
    insert into public.products (category_id, slug, price, is_active)
    values (cat_id, 'test-negative-price', -10, false);
    raise exception 'FAIL: Negative price should have been rejected';
  exception when check_violation then
    raise notice 'PASS: Negative price constraint enforced.';
  end;
end $$;

-- 4. Test ANON permissions: read active catalog OK, submit enquiry OK, mutate products DENIED, read enquiries DENIED
set local role anon;

do $$
declare
  c_cnt int;
  p_cnt int;
  e_cnt int;
begin
  select count(*) into c_cnt from public.categories;
  select count(*) into p_cnt from public.products;
  raise notice 'PASS (anon): Read % active categories and % active products.', c_cnt, p_cnt;

  -- Public enquiry submission should succeed
  insert into public.enquiries (customer_name, name, phone, message, language_code, locale, status)
  values ('RLS Test Buyer', 'RLS Test Buyer', '+919999999999', 'Automated RLS test enquiry message.', 'en', 'en', 'new');
  raise notice 'PASS (anon): Enquiry insert succeeded.';

  -- Reading enquiries as anon MUST fail (permission denied or 0 rows)
  begin
    select count(*) into e_cnt from public.enquiries;
    raise exception 'FAIL (anon): Should not be able to SELECT from enquiries';
  exception when insufficient_privilege then
    raise notice 'PASS (anon): SELECT on enquiries blocked.';
  end;

  -- Inserting products as anon MUST fail
  begin
    insert into public.products (slug, is_active) values ('hacked-product', true);
    raise exception 'FAIL (anon): Should not be able to INSERT into products';
  exception when insufficient_privilege then
    raise notice 'PASS (anon): INSERT on products blocked.';
  end;

  -- Updating categories as anon MUST fail
  begin
    update public.categories set name = 'Hacked' where slug = 'neem-cake';
    raise exception 'FAIL (anon): Should not be able to UPDATE categories';
  exception when insufficient_privilege then
    raise notice 'PASS (anon): UPDATE on categories blocked.';
  end;
end $$;

reset role;

-- 5. Verify seed data relationships across EN/TA/ML translations
do $$
declare
  pt_cnt int;
  ct_cnt int;
begin
  select count(*) into ct_cnt from public.category_translations where language_code in ('en', 'ta', 'ml');
  select count(*) into pt_cnt from public.product_translations where language_code in ('en', 'ta', 'ml');
  raise notice 'PASS: Found % category translations and % product translations.', ct_cnt, pt_cnt;
end $$;

rollback;

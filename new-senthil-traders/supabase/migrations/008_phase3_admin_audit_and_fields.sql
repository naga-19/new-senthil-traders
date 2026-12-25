-- Phase 3 Admin Dashboard, Audit Logging, SEO Fields & Enquiry Status Migration
-- Reuses all existing tables without duplication. Adds only `admin_activity_logs`.

-- 1. Account status flag on profiles (for active admin verification)
alter table public.profiles
  add column if not exists is_active boolean not null default true;

-- 2. Extend enquiries with workflow statuses, internal notes & updated_at
alter table public.enquiries
  add column if not exists internal_notes text,
  add column if not exists updated_at timestamptz not null default now();

alter table public.enquiries
  drop constraint if exists enquiries_status_check;

alter table public.enquiries
  add constraint enquiries_status_check
  check (status in ('new', 'contacted', 'in_progress', 'resolved', 'closed', 'spam'));

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- 3. Language-specific SEO metadata fields on translations
alter table public.product_translations
  add column if not exists seo_title text,
  add column if not exists seo_description text;

alter table public.category_translations
  add column if not exists seo_title text,
  add column if not exists seo_description text;

-- 4. Update private.is_admin() to verify account is active
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    (select auth.uid()) is not null
    and exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and p.is_active = true
        and (
          p.role in ('admin', 'staff')
          or coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') in ('admin', 'staff')
        )
    )
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- 5. Immutable Admin Activity Audit Log table
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text not null check (
    entity_type in (
      'auth',
      'product',
      'category',
      'translation',
      'media',
      'enquiry',
      'order',
      'content',
      'settings',
      'profile'
    )
  ),
  entity_id text,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_activity_logs_created_desc
  on public.admin_activity_logs (created_at desc);
create index if not exists idx_admin_activity_logs_actor_id
  on public.admin_activity_logs (actor_id);
create index if not exists idx_admin_activity_logs_entity
  on public.admin_activity_logs (entity_type, entity_id);

alter table public.admin_activity_logs enable row level security;

revoke all on public.admin_activity_logs from anon;
grant select, insert on public.admin_activity_logs to authenticated;

drop policy if exists "admin_activity_logs_select_admin" on public.admin_activity_logs;
drop policy if exists "admin_activity_logs_insert_admin" on public.admin_activity_logs;

create policy "admin_activity_logs_select_admin"
  on public.admin_activity_logs for select
  to authenticated
  using ((select private.is_admin()));

create policy "admin_activity_logs_insert_admin"
  on public.admin_activity_logs for insert
  to authenticated
  with check (
    (select private.is_admin())
    and actor_id = (select auth.uid())
  );

-- 6. Prevent accidental silent deletion of referenced orders/products if needed:
-- Note: orders/order_items already exist from 001_initial_schema.sql.
create index if not exists idx_orders_status_created
  on public.orders (status, created_at desc);

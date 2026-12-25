-- Phase 4: Advanced Product Variants, Packaging, Pricing, Inventory & Atomic Stock Transactions
-- Reuses existing public.products and public.categories tables. No duplicates.

-- ---------------------------------------------------------------------------
-- 1. PACKAGING TYPES (reusable packaging definitions)
-- ---------------------------------------------------------------------------
create table if not exists public.packaging_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  unit text not null check (unit in ('KG', 'GRAM', 'TON', 'LITRE', 'ML', 'PIECE', 'BAG')),
  net_weight numeric(12, 3) not null check (net_weight > 0),
  packaging_cost numeric(12, 2) not null default 0 check (packaging_cost >= 0),
  min_order_quantity numeric(12, 3) not null default 1 check (min_order_quantity > 0),
  bulk_order_quantity numeric(12, 3) check (bulk_order_quantity is null or bulk_order_quantity >= min_order_quantity),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_packaging_types_updated_at on public.packaging_types;
create trigger trg_packaging_types_updated_at
  before update on public.packaging_types
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. PRODUCT VARIANTS
-- Includes denormalized trigger-maintained `stock_status` so public callers
-- see availability WITHOUT exposing exact internal warehouse quantities.
-- ---------------------------------------------------------------------------
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  packaging_type_id uuid references public.packaging_types(id) on delete set null,
  sku text not null unique,
  variant_name text not null,
  weight numeric(12, 3) check (weight is null or weight > 0),
  unit text not null default 'KG' check (unit in ('KG', 'GRAM', 'TON', 'LITRE', 'ML', 'PIECE', 'BAG')),
  packaging_label text,
  packaging_cost numeric(12, 2) not null default 0 check (packaging_cost >= 0),
  min_order_quantity numeric(12, 3) not null default 1 check (min_order_quantity > 0),
  bulk_order_quantity numeric(12, 3) check (bulk_order_quantity is null or bulk_order_quantity >= min_order_quantity),
  image_path text,
  stock_status text not null default 'out_of_stock' check (stock_status in ('in_stock', 'low_stock', 'out_of_stock')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_product_variants_product_id on public.product_variants (product_id);
create index if not exists idx_product_variants_packaging_type_id on public.product_variants (packaging_type_id);
create index if not exists idx_product_variants_active_status on public.product_variants (is_active, stock_status);

drop trigger if exists trg_product_variants_updated_at on public.product_variants;
create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. PRODUCT PRICES (DECIMAL / numeric(12,2))
-- cost & min_selling are strictly restricted to admins via RLS.
-- ---------------------------------------------------------------------------
create table if not exists public.product_prices (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  price_type text not null check (price_type in ('retail', 'wholesale', 'bulk', 'min_selling', 'cost', 'discount')),
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'INR',
  effective_from timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (variant_id, price_type)
);

create index if not exists idx_product_prices_variant_id on public.product_prices (variant_id);

-- ---------------------------------------------------------------------------
-- 4. PRODUCT PRICE HISTORY (immutable audit trail)
-- ---------------------------------------------------------------------------
create table if not exists public.product_price_history (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  old_price numeric(12, 2),
  new_price numeric(12, 2) not null check (new_price >= 0),
  price_type text not null check (price_type in ('retail', 'wholesale', 'bulk', 'min_selling', 'cost', 'discount')),
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_price_history_variant_created
  on public.product_price_history (variant_id, created_at desc);
create index if not exists idx_product_price_history_changed_by
  on public.product_price_history (changed_by);

-- ---------------------------------------------------------------------------
-- 5. INVENTORY (one live ledger row per variant)
-- `available_quantity` is generated atomically by Postgres.
-- ---------------------------------------------------------------------------
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null unique references public.product_variants(id) on delete restrict,
  on_hand_quantity numeric(12, 3) not null default 0 check (on_hand_quantity >= 0),
  reserved_quantity numeric(12, 3) not null default 0 check (reserved_quantity >= 0),
  available_quantity numeric(12, 3) generated always as (on_hand_quantity - reserved_quantity) stored,
  reorder_level numeric(12, 3) not null default 10 check (reorder_level >= 0),
  location text not null default 'Main Warehouse',
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_inventory_updated_at on public.inventory;
create trigger trg_inventory_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

-- Keep product_variants.stock_status automatically in sync with inventory
create or replace function public.sync_variant_stock_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  avail numeric(12, 3);
  next_status text;
begin
  avail := new.on_hand_quantity - new.reserved_quantity;
  if avail <= 0 then
    next_status := 'out_of_stock';
  elsif avail <= new.reorder_level then
    next_status := 'low_stock';
  else
    next_status := 'in_stock';
  end if;

  update public.product_variants
  set stock_status = next_status
  where id = new.variant_id;

  return new;
end;
$$;

revoke execute on function public.sync_variant_stock_status() from public, anon, authenticated;

drop trigger if exists trg_inventory_sync_variant_status on public.inventory;
create trigger trg_inventory_sync_variant_status
  after insert or update on public.inventory
  for each row execute function public.sync_variant_stock_status();

-- ---------------------------------------------------------------------------
-- 6. INVENTORY TRANSACTIONS (immutable stock movement ledger)
-- ---------------------------------------------------------------------------
create table if not exists public.inventory_transactions (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  transaction_type text not null check (
    transaction_type in (
      'opening_stock',
      'stock_received',
      'stock_sold',
      'customer_return',
      'supplier_return',
      'stock_adjustment',
      'damaged_stock',
      'reserved_stock',
      'released_reservation'
    )
  ),
  quantity numeric(12, 3) not null check (quantity <> 0),
  reference text,
  notes text,
  on_hand_after numeric(12, 3),
  reserved_after numeric(12, 3),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_inventory_tx_variant_created
  on public.inventory_transactions (variant_id, created_at desc);
create index if not exists idx_inventory_tx_type_created
  on public.inventory_transactions (transaction_type, created_at desc);
create index if not exists idx_inventory_tx_created_by
  on public.inventory_transactions (created_by);

-- ---------------------------------------------------------------------------
-- 7. ATOMIC INVENTORY UPDATE FUNCTION (row-locked FOR UPDATE)
-- Security INVOKER — runs strictly under caller's RLS + explicit admin check.
-- ---------------------------------------------------------------------------
create or replace function public.record_inventory_transaction(
  p_variant_id uuid,
  p_transaction_type text,
  p_quantity numeric,
  p_reference text default null,
  p_notes text default null,
  p_allow_negative boolean default false
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  inv public.inventory%rowtype;
  new_on_hand numeric(12, 3);
  new_reserved numeric(12, 3);
  tx_id uuid;
begin
  if not (select private.is_admin()) then
    raise exception 'Administrator privileges required.' using errcode = '42501';
  end if;

  if p_quantity is null or p_quantity = 0 then
    raise exception 'Transaction quantity must be non-zero.' using errcode = '22023';
  end if;

  if p_transaction_type <> 'stock_adjustment' and p_quantity < 0 then
    raise exception 'Quantity must be positive for %.', p_transaction_type using errcode = '22023';
  end if;

  -- Ensure inventory row exists and lock it exclusively to prevent race conditions
  insert into public.inventory (variant_id)
  values (p_variant_id)
  on conflict (variant_id) do nothing;

  select * into inv
  from public.inventory
  where variant_id = p_variant_id
  for update;

  new_on_hand := inv.on_hand_quantity;
  new_reserved := inv.reserved_quantity;

  case p_transaction_type
    when 'opening_stock', 'stock_received', 'customer_return' then
      new_on_hand := new_on_hand + p_quantity;
    when 'stock_sold', 'supplier_return', 'damaged_stock' then
      new_on_hand := new_on_hand - p_quantity;
    when 'stock_adjustment' then
      new_on_hand := new_on_hand + p_quantity;
    when 'reserved_stock' then
      if (new_on_hand - new_reserved) < p_quantity and not p_allow_negative then
        raise exception 'Insufficient available stock to reserve (available: %).', (new_on_hand - new_reserved) using errcode = '22023';
      end if;
      new_reserved := new_reserved + p_quantity;
    when 'released_reservation' then
      if new_reserved < p_quantity then
        raise exception 'Cannot release more than reserved quantity (reserved: %).', new_reserved using errcode = '22023';
      end if;
      new_reserved := new_reserved - p_quantity;
    else
      raise exception 'Unsupported transaction type: %', p_transaction_type using errcode = '22023';
  end case;

  if new_on_hand < 0 and not p_allow_negative then
    raise exception 'Insufficient stock: resulting on-hand quantity (%) would be negative.', new_on_hand using errcode = '22023';
  end if;

  if new_on_hand < 0 then
    raise exception 'Database constraint prevents negative on-hand stock.' using errcode = '22023';
  end if;

  if new_reserved < 0 then
    raise exception 'Reserved quantity cannot be negative.' using errcode = '22023';
  end if;

  update public.inventory
  set on_hand_quantity = new_on_hand,
      reserved_quantity = new_reserved,
      version = inv.version + 1
  where variant_id = p_variant_id;

  insert into public.inventory_transactions (
    variant_id,
    transaction_type,
    quantity,
    reference,
    notes,
    on_hand_after,
    reserved_after,
    created_by
  ) values (
    p_variant_id,
    p_transaction_type,
    p_quantity,
    nullif(trim(coalesce(p_reference, '')), ''),
    nullif(trim(coalesce(p_notes, '')), ''),
    new_on_hand,
    new_reserved,
    (select auth.uid())
  )
  returning id into tx_id;

  return jsonb_build_object(
    'transaction_id', tx_id,
    'variant_id', p_variant_id,
    'on_hand_quantity', new_on_hand,
    'reserved_quantity', new_reserved,
    'available_quantity', (new_on_hand - new_reserved),
    'version', inv.version + 1
  );
end;
$$;

revoke execute on function public.record_inventory_transaction(uuid, text, numeric, text, text, boolean) from public, anon;
grant execute on function public.record_inventory_transaction(uuid, text, numeric, text, text, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- 8. ATOMIC PRICE UPDATE WITH IMMUTABLE HISTORY
-- ---------------------------------------------------------------------------
create or replace function public.set_variant_price(
  p_variant_id uuid,
  p_price_type text,
  p_amount numeric,
  p_currency text default 'INR',
  p_effective_from timestamptz default now()
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  old_amt numeric(12, 2);
  retail_amt numeric(12, 2);
  price_id uuid;
begin
  if not (select private.is_admin()) then
    raise exception 'Administrator privileges required.' using errcode = '42501';
  end if;

  if p_amount is null or p_amount < 0 then
    raise exception 'Price amount must be non-negative.' using errcode = '22023';
  end if;

  if p_price_type not in ('retail', 'wholesale', 'bulk', 'min_selling', 'cost', 'discount') then
    raise exception 'Invalid price type: %', p_price_type using errcode = '22023';
  end if;

  if p_price_type = 'discount' then
    select amount into retail_amt
    from public.product_prices
    where variant_id = p_variant_id and price_type = 'retail';
    if retail_amt is not null and p_amount >= retail_amt then
      raise exception 'Discount price (%) must be less than retail price (%).', p_amount, retail_amt using errcode = '22023';
    end if;
  end if;

  select amount into old_amt
  from public.product_prices
  where variant_id = p_variant_id and price_type = p_price_type
  for update;

  insert into public.product_prices (variant_id, price_type, amount, currency, effective_from)
  values (p_variant_id, p_price_type, p_amount, coalesce(nullif(trim(p_currency), ''), 'INR'), coalesce(p_effective_from, now()))
  on conflict (variant_id, price_type) do update
    set amount = excluded.amount,
        currency = excluded.currency,
        effective_from = excluded.effective_from
  returning id into price_id;

  if old_amt is distinct from p_amount then
    insert into public.product_price_history (variant_id, old_price, new_price, price_type, changed_by)
    values (p_variant_id, old_amt, p_amount, p_price_type, (select auth.uid()));
  end if;

  return jsonb_build_object(
    'id', price_id,
    'variant_id', p_variant_id,
    'price_type', p_price_type,
    'old_price', old_amt,
    'new_price', p_amount
  );
end;
$$;

revoke execute on function public.set_variant_price(uuid, text, numeric, text, timestamptz) from public, anon;
grant execute on function public.set_variant_price(uuid, text, numeric, text, timestamptz) to authenticated;

-- ---------------------------------------------------------------------------
-- 9. ENABLE RLS & HARDENED POLICIES (zero anon access to cost/inventory/logs)
-- ---------------------------------------------------------------------------
alter table public.packaging_types enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_prices enable row level security;
alter table public.product_price_history enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_transactions enable row level security;

-- Explicit grants / revokes
revoke all on public.packaging_types from anon;
revoke all on public.product_variants from anon;
revoke all on public.product_prices from anon;
revoke all on public.product_price_history from anon;
revoke all on public.inventory from anon;
revoke all on public.inventory_transactions from anon;

grant select on public.packaging_types to anon, authenticated;
grant select on public.product_variants to anon, authenticated;
grant select on public.product_prices to anon, authenticated;

grant insert, update, delete on public.packaging_types to authenticated;
grant insert, update, delete on public.product_variants to authenticated;
grant insert, update, delete on public.product_prices to authenticated;
grant select, insert on public.product_price_history to authenticated;
grant select, insert, update on public.inventory to authenticated;
grant select, insert on public.inventory_transactions to authenticated;

-- PACKAGING TYPES
create policy "packaging_types_anon_read_active"
  on public.packaging_types for select
  to anon
  using (is_active = true);

create policy "packaging_types_auth_read"
  on public.packaging_types for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

create policy "packaging_types_insert_admin"
  on public.packaging_types for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "packaging_types_update_admin"
  on public.packaging_types for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "packaging_types_delete_admin"
  on public.packaging_types for delete
  to authenticated
  using ((select private.is_admin()));

-- PRODUCT VARIANTS
create policy "product_variants_anon_read_active"
  on public.product_variants for select
  to anon
  using (
    is_active = true
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );

create policy "product_variants_auth_read"
  on public.product_variants for select
  to authenticated
  using (
    (
      is_active = true
      and exists (select 1 from public.products p where p.id = product_id and p.is_active = true)
    )
    or (select private.is_admin())
  );

create policy "product_variants_insert_admin"
  on public.product_variants for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "product_variants_update_admin"
  on public.product_variants for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "product_variants_delete_admin"
  on public.product_variants for delete
  to authenticated
  using ((select private.is_admin()));

-- PRODUCT PRICES (NEVER expose 'cost' or 'min_selling' to public/non-admin!)
create policy "product_prices_anon_read_public"
  on public.product_prices for select
  to anon
  using (
    price_type in ('retail', 'wholesale', 'bulk', 'discount')
    and exists (
      select 1
      from public.product_variants v
      join public.products p on p.id = v.product_id
      where v.id = variant_id and v.is_active = true and p.is_active = true
    )
  );

create policy "product_prices_auth_read"
  on public.product_prices for select
  to authenticated
  using (
    (
      price_type in ('retail', 'wholesale', 'bulk', 'discount')
      and exists (
        select 1
        from public.product_variants v
        join public.products p on p.id = v.product_id
        where v.id = variant_id and v.is_active = true and p.is_active = true
      )
    )
    or (select private.is_admin())
  );

create policy "product_prices_insert_admin"
  on public.product_prices for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "product_prices_update_admin"
  on public.product_prices for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "product_prices_delete_admin"
  on public.product_prices for delete
  to authenticated
  using ((select private.is_admin()));

-- PRODUCT PRICE HISTORY (admin read/insert only — immutable)
create policy "product_price_history_select_admin"
  on public.product_price_history for select
  to authenticated
  using ((select private.is_admin()));

create policy "product_price_history_insert_admin"
  on public.product_price_history for insert
  to authenticated
  with check ((select private.is_admin()));

-- INVENTORY (admin only — exact counts never exposed to public)
create policy "inventory_select_admin"
  on public.inventory for select
  to authenticated
  using ((select private.is_admin()));

create policy "inventory_insert_admin"
  on public.inventory for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "inventory_update_admin"
  on public.inventory for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- INVENTORY TRANSACTIONS (admin read/insert only — immutable)
create policy "inventory_tx_select_admin"
  on public.inventory_transactions for select
  to authenticated
  using ((select private.is_admin()));

create policy "inventory_tx_insert_admin"
  on public.inventory_transactions for insert
  to authenticated
  with check ((select private.is_admin()));

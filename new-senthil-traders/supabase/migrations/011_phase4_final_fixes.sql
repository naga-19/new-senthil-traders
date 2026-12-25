-- Phase 4 Final Technical Corrections (P4-FIX-001, P4-FIX-002, P4-FIX-003, P4-FIX-004)
-- Non-destructive migration: preserves all existing products, variants, prices, inventory, and histories.
--
-- Fixes:
--   P4-FIX-001: Atomic create_variant_with_inventory RPC (rolls back both on failure)
--   P4-FIX-002: Enforce RPC-only writes for inventory_transactions, inventory,
--               product_prices, and product_price_history (revoke direct table mutations)
--   P4-FIX-003: Atomic update_variant_with_inventory, update_inventory_settings,
--               and delete_variant_safely RPCs (handles missing inventory rows safely)
--   P4-FIX-004: Serialize concurrent price updates (including initial inserts and
--               discount vs retail checks) by locking the parent product_variants row FOR UPDATE

-- ---------------------------------------------------------------------------
-- 1. P4-FIX-002: Hardened RPC-only record_inventory_transaction (SECURITY DEFINER)
-- Runs with definer privileges strictly after explicit private.is_admin() check.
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
security definer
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

  -- Lock parent variant row first to validate existence and serialize ledger initialization
  perform 1
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'Variant not found: %', p_variant_id using errcode = 'P0002';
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

  if new_on_hand < 0 then
    raise exception 'Insufficient stock: resulting on-hand quantity (%) would be negative.', new_on_hand using errcode = '22023';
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
-- 2. P4-FIX-004 (+ P4-FIX-002): Serialized set_variant_price (SECURITY DEFINER)
-- Locks parent product_variants row FOR UPDATE so concurrent initial inserts
-- and discount-vs-retail invariant checks cannot race.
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
security definer
set search_path = ''
as $$
declare
  old_amt numeric(12, 2);
  retail_amt numeric(12, 2);
  discount_amt numeric(12, 2);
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

  -- Serialize ALL price mutations for this variant (including initial NULL -> amount inserts)
  perform 1
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'Variant not found: %', p_variant_id using errcode = 'P0002';
  end if;

  if p_price_type = 'discount' then
    select amount into retail_amt
    from public.product_prices
    where variant_id = p_variant_id and price_type = 'retail';
    if retail_amt is not null and p_amount >= retail_amt then
      raise exception 'Discount price (%) must be less than retail price (%).', p_amount, retail_amt using errcode = '22023';
    end if;
  elsif p_price_type = 'retail' then
    select amount into discount_amt
    from public.product_prices
    where variant_id = p_variant_id and price_type = 'discount';
    if discount_amt is not null and discount_amt >= p_amount then
      raise exception 'Retail price (%) must be greater than existing discount price (%).', p_amount, discount_amt using errcode = '22023';
    end if;
  end if;

  select amount into old_amt
  from public.product_prices
  where variant_id = p_variant_id and price_type = p_price_type;

  insert into public.product_prices (variant_id, price_type, amount, currency, effective_from)
  values (
    p_variant_id,
    p_price_type,
    p_amount,
    coalesce(nullif(trim(p_currency), ''), 'INR'),
    coalesce(p_effective_from, now())
  )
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
-- 3. P4-FIX-001: Atomic create_variant_with_inventory (SECURITY DEFINER)
-- Creates both product_variants and initial inventory row in a single transaction.
-- Any error rolls back both operations automatically.
-- ---------------------------------------------------------------------------
create or replace function public.create_variant_with_inventory(
  p_product_id uuid,
  p_packaging_type_id uuid default null,
  p_sku text default null,
  p_variant_name text default null,
  p_weight numeric default null,
  p_unit text default 'KG',
  p_packaging_label text default null,
  p_packaging_cost numeric default 0,
  p_min_order_quantity numeric default 1,
  p_bulk_order_quantity numeric default null,
  p_image_path text default null,
  p_is_active boolean default true,
  p_reorder_level numeric default 10,
  p_location text default 'Main Warehouse'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.product_variants%rowtype;
  inv_id uuid;
  clean_sku text;
  clean_name text;
  clean_location text;
begin
  if not (select private.is_admin()) then
    raise exception 'Administrator privileges required.' using errcode = '42501';
  end if;

  clean_sku := upper(trim(coalesce(p_sku, '')));
  clean_name := trim(coalesce(p_variant_name, ''));
  clean_location := coalesce(nullif(trim(coalesce(p_location, '')), ''), 'Main Warehouse');

  if clean_sku = '' then
    raise exception 'Variant SKU is required.' using errcode = '22023';
  end if;
  if clean_name = '' then
    raise exception 'Variant name is required.' using errcode = '22023';
  end if;
  if p_reorder_level is null or p_reorder_level < 0 then
    raise exception 'Reorder level must be non-negative.' using errcode = '22023';
  end if;
  if p_packaging_cost is null or p_packaging_cost < 0 then
    raise exception 'Packaging cost must be non-negative.' using errcode = '22023';
  end if;
  if p_min_order_quantity is null or p_min_order_quantity <= 0 then
    raise exception 'Minimum order quantity must be positive.' using errcode = '22023';
  end if;

  insert into public.product_variants (
    product_id,
    packaging_type_id,
    sku,
    variant_name,
    weight,
    unit,
    packaging_label,
    packaging_cost,
    min_order_quantity,
    bulk_order_quantity,
    image_path,
    is_active
  ) values (
    p_product_id,
    p_packaging_type_id,
    clean_sku,
    clean_name,
    p_weight,
    p_unit,
    nullif(trim(coalesce(p_packaging_label, '')), ''),
    p_packaging_cost,
    p_min_order_quantity,
    p_bulk_order_quantity,
    nullif(trim(coalesce(p_image_path, '')), ''),
    coalesce(p_is_active, true)
  )
  returning * into v;

  insert into public.inventory (
    variant_id,
    on_hand_quantity,
    reserved_quantity,
    reorder_level,
    location
  ) values (
    v.id,
    0,
    0,
    p_reorder_level,
    clean_location
  )
  returning id into inv_id;

  return jsonb_build_object(
    'id', v.id,
    'sku', v.sku,
    'variant_name', v.variant_name,
    'stock_status', 'out_of_stock',
    'inventory_id', inv_id
  );
end;
$$;

revoke execute on function public.create_variant_with_inventory(uuid, uuid, text, text, numeric, text, text, numeric, numeric, numeric, text, boolean, numeric, text) from public, anon;
grant execute on function public.create_variant_with_inventory(uuid, uuid, text, text, numeric, text, text, numeric, numeric, numeric, text, boolean, numeric, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. P4-FIX-003: Atomic update_variant_with_inventory (SECURITY DEFINER)
-- Locks variant, updates fields, and upserts missing inventory rows cleanly.
-- ---------------------------------------------------------------------------
create or replace function public.update_variant_with_inventory(
  p_variant_id uuid,
  p_packaging_type_id uuid default null,
  p_sku text default null,
  p_variant_name text default null,
  p_weight numeric default null,
  p_unit text default 'KG',
  p_packaging_label text default null,
  p_packaging_cost numeric default 0,
  p_min_order_quantity numeric default 1,
  p_bulk_order_quantity numeric default null,
  p_image_path text default null,
  p_is_active boolean default true,
  p_reorder_level numeric default 10,
  p_location text default 'Main Warehouse'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.product_variants%rowtype;
  inv_existed boolean;
  clean_sku text;
  clean_name text;
  clean_location text;
  next_status text;
begin
  if not (select private.is_admin()) then
    raise exception 'Administrator privileges required.' using errcode = '42501';
  end if;

  clean_sku := upper(trim(coalesce(p_sku, '')));
  clean_name := trim(coalesce(p_variant_name, ''));
  clean_location := coalesce(nullif(trim(coalesce(p_location, '')), ''), 'Main Warehouse');

  if clean_sku = '' then
    raise exception 'Variant SKU is required.' using errcode = '22023';
  end if;
  if clean_name = '' then
    raise exception 'Variant name is required.' using errcode = '22023';
  end if;
  if p_reorder_level is null or p_reorder_level < 0 then
    raise exception 'Reorder level must be non-negative.' using errcode = '22023';
  end if;
  if p_packaging_cost is null or p_packaging_cost < 0 then
    raise exception 'Packaging cost must be non-negative.' using errcode = '22023';
  end if;
  if p_min_order_quantity is null or p_min_order_quantity <= 0 then
    raise exception 'Minimum order quantity must be positive.' using errcode = '22023';
  end if;

  select * into v
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'Variant not found: %', p_variant_id using errcode = 'P0002';
  end if;

  update public.product_variants
  set packaging_type_id = p_packaging_type_id,
      sku = clean_sku,
      variant_name = clean_name,
      weight = p_weight,
      unit = p_unit,
      packaging_label = nullif(trim(coalesce(p_packaging_label, '')), ''),
      packaging_cost = p_packaging_cost,
      min_order_quantity = p_min_order_quantity,
      bulk_order_quantity = p_bulk_order_quantity,
      image_path = nullif(trim(coalesce(p_image_path, '')), ''),
      is_active = coalesce(p_is_active, true)
  where id = p_variant_id;

  select exists(select 1 from public.inventory where variant_id = p_variant_id) into inv_existed;

  insert into public.inventory (
    variant_id,
    on_hand_quantity,
    reserved_quantity,
    reorder_level,
    location
  ) values (
    p_variant_id,
    0,
    0,
    p_reorder_level,
    clean_location
  )
  on conflict (variant_id) do update
    set reorder_level = excluded.reorder_level,
        location = excluded.location;

  select stock_status into next_status
  from public.product_variants
  where id = p_variant_id;

  return jsonb_build_object(
    'id', p_variant_id,
    'sku', clean_sku,
    'variant_name', clean_name,
    'stock_status', next_status,
    'inventory_created', (not inv_existed),
    'reorder_level', p_reorder_level,
    'location', clean_location
  );
end;
$$;

revoke execute on function public.update_variant_with_inventory(uuid, uuid, text, text, numeric, text, text, numeric, numeric, numeric, text, boolean, numeric, text) from public, anon;
grant execute on function public.update_variant_with_inventory(uuid, uuid, text, text, numeric, text, text, numeric, numeric, numeric, text, boolean, numeric, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. RPC-only update_inventory_settings & delete_variant_safely (SECURITY DEFINER)
-- ---------------------------------------------------------------------------
create or replace function public.update_inventory_settings(
  p_variant_id uuid,
  p_reorder_level numeric,
  p_location text default 'Main Warehouse'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean_location text;
  next_status text;
  inv_existed boolean;
begin
  if not (select private.is_admin()) then
    raise exception 'Administrator privileges required.' using errcode = '42501';
  end if;

  if p_reorder_level is null or p_reorder_level < 0 then
    raise exception 'Reorder level must be non-negative.' using errcode = '22023';
  end if;

  perform 1
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'Variant not found: %', p_variant_id using errcode = 'P0002';
  end if;

  clean_location := coalesce(nullif(trim(coalesce(p_location, '')), ''), 'Main Warehouse');

  select exists(select 1 from public.inventory where variant_id = p_variant_id) into inv_existed;

  insert into public.inventory (
    variant_id,
    on_hand_quantity,
    reserved_quantity,
    reorder_level,
    location
  ) values (
    p_variant_id,
    0,
    0,
    p_reorder_level,
    clean_location
  )
  on conflict (variant_id) do update
    set reorder_level = excluded.reorder_level,
        location = excluded.location;

  select stock_status into next_status
  from public.product_variants
  where id = p_variant_id;

  return jsonb_build_object(
    'variant_id', p_variant_id,
    'reorder_level', p_reorder_level,
    'location', clean_location,
    'stock_status', next_status,
    'inventory_created', (not inv_existed)
  );
end;
$$;

revoke execute on function public.update_inventory_settings(uuid, numeric, text) from public, anon;
grant execute on function public.update_inventory_settings(uuid, numeric, text) to authenticated;

create or replace function public.delete_variant_safely(p_variant_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  tx_count bigint;
  hist_count bigint;
begin
  if not (select private.is_admin()) then
    raise exception 'Administrator privileges required.' using errcode = '42501';
  end if;

  perform 1
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'Variant not found: %', p_variant_id using errcode = 'P0002';
  end if;

  select count(*) into tx_count
  from public.inventory_transactions
  where variant_id = p_variant_id;

  select count(*) into hist_count
  from public.product_price_history
  where variant_id = p_variant_id;

  if tx_count > 0 or hist_count > 0 then
    raise exception 'Cannot delete variant with existing stock or price history. Deactivate it instead.' using errcode = '23001';
  end if;

  delete from public.inventory where variant_id = p_variant_id;
  delete from public.product_variants where id = p_variant_id;

  return jsonb_build_object('deleted_id', p_variant_id);
end;
$$;

revoke execute on function public.delete_variant_safely(uuid) from public, anon;
grant execute on function public.delete_variant_safely(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 6. P4-FIX-002: Enforce RPC-only writes on ledger, inventory, and pricing tables
-- Direct INSERT / UPDATE / DELETE / TRUNCATE are revoked even for authenticated admins.
-- ---------------------------------------------------------------------------
drop policy if exists "inventory_tx_insert_admin" on public.inventory_transactions;
drop policy if exists "product_price_history_insert_admin" on public.product_price_history;
drop policy if exists "inventory_insert_admin" on public.inventory;
drop policy if exists "inventory_update_admin" on public.inventory;
drop policy if exists "product_prices_insert_admin" on public.product_prices;
drop policy if exists "product_prices_update_admin" on public.product_prices;
drop policy if exists "product_prices_delete_admin" on public.product_prices;

revoke insert, update, delete, truncate on public.inventory_transactions from public, anon, authenticated;
revoke insert, update, delete, truncate on public.product_price_history from public, anon, authenticated;
revoke insert, update, delete, truncate on public.inventory from public, anon, authenticated;
revoke insert, update, delete, truncate on public.product_prices from public, anon, authenticated;

-- Ensure SELECT privileges remain properly scoped
grant select on public.inventory_transactions to authenticated;
grant select on public.product_price_history to authenticated;
grant select on public.inventory to authenticated;
grant select on public.product_prices to anon, authenticated;

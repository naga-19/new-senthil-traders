-- Phase 4 DEMO Packaging Types & Product Variants Seed
-- IMPORTANT: Zero fabricated prices or stock quantities!
-- All inventory rows start at 0 on-hand until verified opening stock is recorded
-- via /admin/inventory. No product_prices rows are invented.

insert into public.packaging_types (name, unit, net_weight, packaging_cost, min_order_quantity, bulk_order_quantity, is_active)
values
  ('25 KG Woven Bag', 'KG', 25, 0, 1, 40, true),
  ('40 KG Woven Bag', 'KG', 40, 0, 1, 25, true),
  ('50 KG Jute/HDPE Bag', 'KG', 50, 0, 1, 20, true),
  ('1 Litre HDPE Can', 'LITRE', 1, 0, 1, 50, true),
  ('5 Litre HDPE Carboy', 'LITRE', 5, 0, 1, 20, true)
on conflict (name) do nothing;

insert into public.product_variants (product_id, packaging_type_id, sku, variant_name, weight, unit, packaging_label, min_order_quantity, bulk_order_quantity, is_active)
select p.id, pt.id, v.sku, v.variant_name, v.weight, v.unit, v.pkg_label, 1, v.bulk_qty, true
from (values
  ('groundnut-cake', '25 KG Woven Bag', 'NST-GNC-25KG', 'Groundnut Cake - 25 KG', 25, 'KG', '25 KG Bag', 40),
  ('groundnut-cake', '50 KG Jute/HDPE Bag', 'NST-GNC-50KG', 'Groundnut Cake - 50 KG', 50, 'KG', '50 KG Bag', 20),
  ('neem-cake', '25 KG Woven Bag', 'NST-NMC-25KG', 'Neem Cake - 25 KG', 25, 'KG', '25 KG Bag', 40),
  ('neem-cake', '50 KG Jute/HDPE Bag', 'NST-NMC-50KG', 'Neem Cake - 50 KG', 50, 'KG', '50 KG Bag', 20),
  ('karanja-cake', '40 KG Woven Bag', 'NST-KJC-40KG', 'Karanja Cake - 40 KG', 40, 'KG', '40 KG Bag', 25),
  ('neem-oil', '1 Litre HDPE Can', 'NST-NMO-1L', 'Neem Oil - 1 LITRE', 1, 'LITRE', '1 Litre Can', 50),
  ('neem-oil', '5 Litre HDPE Carboy', 'NST-NMO-5L', 'Neem Oil - 5 LITRE', 5, 'LITRE', '5 Litre Carboy', 20),
  ('neem-powder', '25 KG Woven Bag', 'NST-NMP-25KG', 'Neem Powder - 25 KG', 25, 'KG', '25 KG Bag', 40),
  ('moova-cake', '50 KG Jute/HDPE Bag', 'NST-MVC-50KG', 'Moova Cake - 50 KG', 50, 'KG', '50 KG Bag', 20)
) as v(slug, pkg_name, sku, variant_name, weight, unit, pkg_label, bulk_qty)
join public.products p on p.slug = v.slug
left join public.packaging_types pt on pt.name = v.pkg_name
on conflict (sku) do nothing;

-- Initialize zero-stock inventory ledger rows safely (triggers keep stock_status synced)
insert into public.inventory (variant_id, on_hand_quantity, reserved_quantity, reorder_level, location)
select v.id, 0, 0, 10, 'Main Warehouse'
from public.product_variants v
on conflict (variant_id) do nothing;

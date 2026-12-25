-- Optional non-breaking Phase 1 extension migration.
-- Run after 001_initial_schema.sql in Supabase SQL editor when connecting the backend.

alter table public.enquiries
  add column if not exists product_interest text,
  add column if not exists quantity_note text;

-- Seed the 6 initial Phase 1 product categories safely (idempotent).
insert into public.categories (slug, name_en, name_ta, name_ml, sort_order, is_active)
values
  ('groundnut-cake', 'Groundnut Cake', 'நிலக்கடலை புண்ணாக்கு', 'നിലക്കടല പിണ്ണാക്ക്', 1, true),
  ('neem-cake', 'Neem Cake', 'வேப்பம் புண்ணாக்கு', 'വേപ്പിൻ പിണ്ണാക്ക്', 2, true),
  ('karanja-cake', 'Karanja Cake', 'புங்கம் புண்ணாக்கு', 'പൊങ്ങം പിണ്ണാക്ക്', 3, true),
  ('neem-oil', 'Neem Oil', 'வேப்ப எண்ணெய்', 'വേപ്പെണ്ണ', 4, true),
  ('neem-powder', 'Neem Powder', 'வேப்பம் தூள்', 'വേപ്പിൻ പൊടി', 5, true),
  ('moova-cake', 'Moova Cake', 'இலுப்பை புண்ணாக்கு', 'ഇരിപ്പ പിണ്ണാക്ക്', 6, true)
on conflict (slug) do nothing;

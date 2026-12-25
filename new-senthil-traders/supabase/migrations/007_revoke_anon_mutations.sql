-- Defense-in-depth: explicitly revoke all write privileges from anon on catalog/config tables.
revoke insert, update, delete, truncate on public.categories from anon;
revoke insert, update, delete, truncate on public.category_translations from anon;
revoke insert, update, delete, truncate on public.products from anon;
revoke insert, update, delete, truncate on public.product_translations from anon;
revoke insert, update, delete, truncate on public.product_images from anon;
revoke insert, update, delete, truncate on public.site_content from anon;
revoke insert, update, delete, truncate on public.site_settings from anon;
revoke select, update, delete, truncate on public.enquiries from anon;

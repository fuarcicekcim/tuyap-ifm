-- Ürün galerileri mevcut canlı katalog satırında saklanır. NULL statik galeriyi kullanır.
begin;

create function public.fc_valid_product_photos(product text, photos text[]) returns boolean
language sql immutable set search_path = '' as $$
  select photos is null or (
    array_ndims(photos) = 1
    and cardinality(photos) between 1 and 12
    and (select count(distinct photo) from unnest(photos) item(photo)) = cardinality(photos)
    and not exists (
      select 1 from unnest(photos) item(photo)
      where char_length(photo) > 2048 or not (
        (photo ~* '^/assets/[[:alnum:]_ .()/+-]+\.(webp|png|jpe?g|gif|avif)$'
          and photo !~ '(/\.{1,2}/|//)')
        or (
          split_part(photo, '/storage/v1/object/public/product-photos/', 1) ~ '^https://[a-z0-9-]+\.supabase\.co$'
          and split_part(photo, '/storage/v1/object/public/product-photos/', 2) like product || '/%'
          and split_part(photo, '/storage/v1/object/public/product-photos/', 2) ~ '^[a-z0-9-]+/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.webp$'
          and photo = split_part(photo, '/storage/v1/object/public/product-photos/', 1)
            || '/storage/v1/object/public/product-photos/' || split_part(photo, '/storage/v1/object/public/product-photos/', 2)
        )
      )
    )
  );
$$;
revoke all on function public.fc_valid_product_photos(text, text[]) from public, anon, authenticated;
grant execute on function public.fc_valid_product_photos(text, text[]) to authenticated, service_role;

alter table public.fc_live_products add column images text[]
  constraint fc_live_product_photos check (public.fc_valid_product_photos(product_id, images));

grant select (images) on public.fc_live_products to anon, authenticated;
grant insert (images), update (images) on public.fc_live_products to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-photos', 'product-photos', true, 5242880, array['image/webp']);

create policy fc_product_photos_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'product-photos'
    and (select public.fc_staff_role()) in ('owner','admin')
    and name ~ '^[a-z0-9]+(-[a-z0-9]+)*/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.webp$');

-- Dosya adları içeriğe göre sabittir. Galeriden kaldırma yalnız katalog referansını
-- değiştirir; eski yayın veya geri alma için gereken nesneler yerinde kalır.

commit;

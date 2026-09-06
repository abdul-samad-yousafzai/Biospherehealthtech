-- Phase 4: products catalog and public detail pages.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  short_description text,
  description text,
  category text not null default 'general' check (char_length(trim(category)) between 2 and 80),
  price text,
  image_path text check (image_path is null or image_path like 'products/%'),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_published_order_idx on public.products (is_published, display_order, created_at desc);
create index if not exists products_featured_idx on public.products (is_featured, is_published);
create index if not exists products_category_idx on public.products (category);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists "Public can view published products" on public.products;
create policy "Public can view published products"
  on public.products
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products
  for all
  to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and name like 'products/%'
    and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin')
  );

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin')
  )
  with check (
    bucket_id = 'product-images'
    and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin')
  );

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin')
  );

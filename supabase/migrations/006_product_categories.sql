create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz default now()
);

create index if not exists product_categories_active_order_idx
  on public.product_categories (is_active, display_order);

alter table public.product_categories enable row level security;

grant select on table public.product_categories to anon, authenticated;
grant insert, update, delete on table public.product_categories to authenticated;

drop policy if exists "Public can view active product categories" on public.product_categories;
create policy "Public can view active product categories"
  on public.product_categories for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can manage product categories" on public.product_categories;
create policy "Admins can manage product categories"
  on public.product_categories for all to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ))
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

do $$
declare
  category_row record;
  base_slug text;
  category_slug text;
  suffix integer;
begin
  for category_row in
    select distinct trim(category) as category_name
    from public.products
    order by trim(category)
  loop
    if category_row.category_name ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
      and exists (
        select 1 from public.product_categories
        where slug = category_row.category_name
      )
    then
      category_slug := category_row.category_name;
    else
      base_slug := trim(both '-' from regexp_replace(lower(category_row.category_name), '[^a-z0-9]+', '-', 'g'));
      if base_slug = '' then
        base_slug := 'category';
      end if;

      category_slug := base_slug;
      suffix := 2;
      while exists (
        select 1 from public.product_categories
        where slug = category_slug
      )
      loop
        category_slug := base_slug || '-' || suffix::text;
        suffix := suffix + 1;
      end loop;

      insert into public.product_categories (name, slug)
      values (
        case
          when category_row.category_name ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
            then initcap(replace(category_row.category_name, '-', ' '))
          else category_row.category_name
        end,
        category_slug
      );
    end if;

    update public.products
    set category = category_slug
    where trim(category) = category_row.category_name;
  end loop;
end;
$$;

alter table public.products
  add constraint products_category_product_categories_slug_fkey
  foreign key (category)
  references public.product_categories (slug)
  on update cascade
  on delete restrict;

drop policy if exists "Public can view published products" on public.products;
create policy "Public can view published products"
  on public.products for select to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1
      from public.product_categories
      where product_categories.slug = products.category
        and product_categories.is_active = true
    )
  );

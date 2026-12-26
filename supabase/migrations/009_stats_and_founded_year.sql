insert into public.site_content (key, value)
values ('company.founded_year', '2019')
on conflict (key) do nothing;

update public.site_content set value = replace(value, '2019', '{foundedYear}') where value like '%2019%';

create table if not exists public.site_stats (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'manual' check (source in ('manual', 'products', 'team')),
  value integer not null default 0 check (value between 0 and 99999),
  suffix text not null default '+' check (char_length(suffix) <= 5),
  label text not null check (char_length(label) between 2 and 40),
  icon text not null check (icon in ('trophy', 'smile', 'gear', 'box', 'users')),
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz default now()
);

alter table public.site_stats enable row level security;

grant select on table public.site_stats to anon, authenticated;
grant insert, update, delete on table public.site_stats to authenticated;

drop policy if exists "Public can view active site stats" on public.site_stats;
create policy "Public can view active site stats"
  on public.site_stats for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all site stats" on public.site_stats;
create policy "Admins can view all site stats"
  on public.site_stats for select to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can insert site stats" on public.site_stats;
create policy "Admins can insert site stats"
  on public.site_stats for insert to authenticated
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can update site stats" on public.site_stats;
create policy "Admins can update site stats"
  on public.site_stats for update to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ))
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can delete site stats" on public.site_stats;
create policy "Admins can delete site stats"
  on public.site_stats for delete to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

insert into public.site_stats (source, value, suffix, label, icon, is_active, display_order)
select seeded.source, seeded.value, seeded.suffix, seeded.label, seeded.icon, true, seeded.display_order
from (values
  ('manual', 200, '+', 'Happy Clients', 'smile', 0),
  ('manual', 500, '+', 'Equipment Installed', 'gear', 1)
) as seeded(source, value, suffix, label, icon, display_order)
where not exists (
  select 1
  from public.site_stats existing
  where existing.source = seeded.source
    and existing.label = seeded.label
)
on conflict do nothing;

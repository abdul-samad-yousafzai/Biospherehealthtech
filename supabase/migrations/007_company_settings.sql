insert into public.site_content (key, value)
values
  ('contact.phone', '+92 3052197471'),
  ('contact.phone1', '+92 3330909102'),
  ('contact.email', 'biosphere.healthtech@gmail.com'),
  ('contact.address', 'FF-708, Deans Trade Center, Peshawar'),
  ('contact.whatsapp', '+923052197471')
on conflict (key) do nothing;

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('whatsapp', 'linkedin', 'facebook', 'instagram', 'youtube', 'x', 'tiktok', 'other')),
  label text not null check (char_length(trim(label)) between 2 and 80),
  url text not null check (url like 'https://%'),
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz default now()
);

alter table public.social_links enable row level security;

grant select on table public.social_links to anon, authenticated;
grant insert, update, delete on table public.social_links to authenticated;

drop policy if exists "Public can view active social links" on public.social_links;
create policy "Public can view active social links"
  on public.social_links for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all social links" on public.social_links;
create policy "Admins can view all social links"
  on public.social_links for select to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can insert social links" on public.social_links;
create policy "Admins can insert social links"
  on public.social_links for insert to authenticated
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can update social links" on public.social_links;
create policy "Admins can update social links"
  on public.social_links for update to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ))
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can delete social links" on public.social_links;
create policy "Admins can delete social links"
  on public.social_links for delete to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

insert into public.social_links (platform, label, url, is_active, display_order)
select
  'linkedin',
  'Biosphere Healthtech on LinkedIn',
  'https://www.linkedin.com/company/biosphere-healthtech/posts/?feedView=all',
  true,
  0
where not exists (
  select 1
  from public.social_links
  where platform = 'linkedin'
    and url = 'https://www.linkedin.com/company/biosphere-healthtech/posts/?feedView=all'
);

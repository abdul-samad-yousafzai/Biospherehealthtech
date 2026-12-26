create table if not exists public.site_content (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

alter table public.site_content enable row level security;

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content for select to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site content" on public.site_content;
create policy "Admins can insert site content"
  on public.site_content for insert to authenticated
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can update site content" on public.site_content;
create policy "Admins can update site content"
  on public.site_content for update to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ))
  with check (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

drop policy if exists "Admins can delete site content" on public.site_content;
create policy "Admins can delete site content"
  on public.site_content for delete to authenticated
  using (exists (
    select 1 from public.admins
    where admins.id = (select auth.uid()) and admins.role = 'admin'
  ));

insert into public.site_content (key, value)
values
  ('about.intro', 'Founded in {foundedYear}, Biosphere Healthtech provides medical equipment and healthcare technology services for clinics, hospitals, and healthcare providers. We supply, install, and maintain diagnostic equipment with a focus on dependable technical support and after-sales service.'),
  ('about.mission', 'To provide reliable medical equipment and innovative healthcare technology solutions while continuously improving healthcare services and accessibility.'),
  ('about.vision', 'To become a trusted name in the healthcare technology industry and expand into medical equipment manufacturing in the future through innovation, quality, and excellence.'),
  ('about.eyebrow', 'About Us'),
  ('about.titlePrefix', 'About'),
  ('about.titleBrand', 'Biosphere Healthtech'),
  ('about.missionHeading', 'Our Mission'),
  ('about.visionHeading', 'Our Vision')
on conflict (key) do nothing;

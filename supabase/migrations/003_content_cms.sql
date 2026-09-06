-- Phase 3: public content CMS for gallery, team, and news/events.
-- This migration does not modify the private cv-files bucket.

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text,
  image_path text not null check (image_path like 'gallery/%'),
  category text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  
  updated_at timestamptz not null default now()
);

create index if not exists gallery_items_published_order_idx on public.gallery_items (is_published, display_order, created_at desc);
create index if not exists gallery_items_category_idx on public.gallery_items (category);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 160),
  position text not null check (char_length(trim(position)) between 2 and 160),
  bio text,
  email text,
  image_path text check (image_path is null or image_path like 'team/%'),
  linkedin_url text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists team_members_published_order_idx on public.team_members (is_published, display_order, created_at desc);

create table if not exists public.news_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  excerpt text,
  content text not null check (char_length(trim(content)) between 2 and 20000),
  featured_image_path text check (featured_image_path is null or featured_image_path like 'news/%'),
  category text,
  event_date timestamptz,
  author text,
  is_event boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_events_slug_idx on public.news_events (slug);
create index if not exists news_events_published_idx on public.news_events (is_published);
create index if not exists news_events_event_date_idx on public.news_events (event_date);
create index if not exists news_events_created_at_idx on public.news_events (created_at desc);

-- Reuse the Stage 2 timestamp trigger function.
drop trigger if exists gallery_items_set_updated_at on public.gallery_items;
create trigger gallery_items_set_updated_at
  before update on public.gallery_items
  for each row execute function public.set_updated_at();

drop trigger if exists team_members_set_updated_at on public.team_members;
create trigger team_members_set_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

drop trigger if exists news_events_set_updated_at on public.news_events;
create trigger news_events_set_updated_at
  before update on public.news_events
  for each row execute function public.set_updated_at();

alter table public.gallery_items enable row level security;
alter table public.team_members enable row level security;
alter table public.news_events enable row level security;

drop policy if exists "Public can view published gallery items" on public.gallery_items;
create policy "Public can view published gallery items"
  on public.gallery_items for select to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can manage gallery items" on public.gallery_items;
create policy "Admins can manage gallery items"
  on public.gallery_items for all to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

drop policy if exists "Public can view published team members" on public.team_members;
create policy "Public can view published team members"
  on public.team_members for select to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can manage team members" on public.team_members;
create policy "Admins can manage team members"
  on public.team_members for all to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

drop policy if exists "Public can view published news events" on public.news_events;
create policy "Public can view published news events"
  on public.news_events for select to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can manage news events" on public.news_events;
create policy "Admins can manage news events"
  on public.news_events for all to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('gallery-images', 'gallery-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('team-images', 'team-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('news-images', 'news-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read is intentional for these three image buckets only.
drop policy if exists "Public can read gallery images" on storage.objects;
create policy "Public can read gallery images" on storage.objects for select to anon, authenticated using (bucket_id = 'gallery-images');
drop policy if exists "Public can read team images" on storage.objects;
create policy "Public can read team images" on storage.objects for select to anon, authenticated using (bucket_id = 'team-images');
drop policy if exists "Public can read news images" on storage.objects;
create policy "Public can read news images" on storage.objects for select to anon, authenticated using (bucket_id = 'news-images');

-- Only authorized admins can mutate public content images.
drop policy if exists "Admins can upload gallery images" on storage.objects;
create policy "Admins can upload gallery images" on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery-images' and name like 'gallery/%' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));
drop policy if exists "Admins can update gallery images" on storage.objects;
create policy "Admins can update gallery images" on storage.objects for update to authenticated
  using (bucket_id = 'gallery-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (bucket_id = 'gallery-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));
drop policy if exists "Admins can delete gallery images" on storage.objects;
create policy "Admins can delete gallery images" on storage.objects for delete to authenticated
  using (bucket_id = 'gallery-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

drop policy if exists "Admins can upload team images" on storage.objects;
create policy "Admins can upload team images" on storage.objects for insert to authenticated
  with check (bucket_id = 'team-images' and name like 'team/%' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));
drop policy if exists "Admins can update team images" on storage.objects;
create policy "Admins can update team images" on storage.objects for update to authenticated
  using (bucket_id = 'team-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (bucket_id = 'team-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));
drop policy if exists "Admins can delete team images" on storage.objects;
create policy "Admins can delete team images" on storage.objects for delete to authenticated
  using (bucket_id = 'team-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

drop policy if exists "Admins can upload news images" on storage.objects;
create policy "Admins can upload news images" on storage.objects for insert to authenticated
  with check (bucket_id = 'news-images' and name like 'news/%' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));
drop policy if exists "Admins can update news images" on storage.objects;
create policy "Admins can update news images" on storage.objects for update to authenticated
  using (bucket_id = 'news-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'))
  with check (bucket_id = 'news-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));
drop policy if exists "Admins can delete news images" on storage.objects;
create policy "Admins can delete news images" on storage.objects for delete to authenticated
  using (bucket_id = 'news-images' and exists (select 1 from public.admins where admins.id = (select auth.uid()) and admins.role = 'admin'));

-- Preserve the existing static team content once, without duplicate seeds on re-run.
insert into public.team_members (id, name, position, bio, linkedin_url, display_order, is_published)
values
  ('00000000-0000-4000-8000-000000000001', 'Faisal Akram', 'Managing Director', 'Leading Biosphere Healthtech with a vision to modernize Pakistan''s medical equipment supply chain.', '#', 0, true),
  ('00000000-0000-4000-8000-000000000002', 'Muhammad Fahad', 'Director Operations', 'Strategic Partner at Biosphere Healthtech, contributing to innovative medical equipment solutions and healthcare technology services.', 'https://www.linkedin.com/in/fahad305?utm_source=share_via&utm_content=profile&utm_medium=member_android', 1, true)
on conflict (id) do nothing;

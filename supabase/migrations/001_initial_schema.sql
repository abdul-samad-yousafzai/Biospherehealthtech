-- Stage 1: administrator identity and authorization foundation.
-- Create the matching Supabase Auth user first, then insert that user's UUID here.

create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create index if not exists admins_email_idx on public.admins (lower(email));

alter table public.admins enable row level security;

drop policy if exists "Admins can read their own profile" on public.admins;
create policy "Admins can read their own profile"
  on public.admins
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Administrator rows are provisioned through the Supabase dashboard or a trusted
-- server-side process. No browser client can insert, update, or delete admin rows.

-- Stage 2: careers and applications.
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 160),
  department text not null check (char_length(trim(department)) between 2 and 120),
  location text not null check (char_length(trim(location)) between 2 and 160),
  employment_type text not null check (employment_type in ('Full Time', 'Part Time', 'Contract', 'Internship', 'Remote')),
  description text not null check (char_length(trim(description)) between 20 and 5000),
  responsibilities text not null check (char_length(trim(responsibilities)) between 10 and 5000),
  requirements text not null check (char_length(trim(requirements)) between 10 and 5000),
  qualifications text not null check (char_length(trim(qualifications)) between 10 and 5000),
  salary text,
  application_deadline date,
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_status_idx on public.jobs (status);
create index if not exists jobs_deadline_idx on public.jobs (application_deadline);
create index if not exists jobs_created_at_idx on public.jobs (created_at desc);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 160),
  email text not null check (char_length(trim(email)) between 3 and 320),
  phone text not null check (char_length(trim(phone)) between 7 and 40),
  education text,
  experience text,
  cover_letter text,
  cv_path text not null check (cv_path like 'applications/%'),
  status text not null default 'new' check (status in ('new', 'under_review', 'shortlisted', 'interview', 'selected', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_job_id_idx on public.applications (job_id);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_created_at_idx on public.applications (created_at desc);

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

drop trigger if exists jobs_set_updated_at on public.jobs;
create trigger jobs_set_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

alter table public.jobs enable row level security;
alter table public.applications enable row level security;

drop policy if exists "Anyone can view active published jobs" on public.jobs;
create policy "Anyone can view active published jobs"
  on public.jobs
  for select
  to anon, authenticated
  using (status = 'published' and (application_deadline is null or application_deadline >= current_date));

drop policy if exists "Admins can manage jobs" on public.jobs;
create policy "Admins can manage jobs"
  on public.jobs
  for all
  to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid())))
  with check (exists (select 1 from public.admins where admins.id = (select auth.uid())));

drop policy if exists "Public can submit applications for active jobs" on public.applications;
create policy "Public can submit applications for active jobs"
  on public.applications
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and cv_path like 'applications/' || id::text || '/%'
    and exists (
      select 1 from public.jobs
      where jobs.id = job_id
        and jobs.status = 'published'
        and (jobs.application_deadline is null or jobs.application_deadline >= current_date)
    )
  );

drop policy if exists "Admins can read applications" on public.applications;
create policy "Admins can read applications"
  on public.applications
  for select
  to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid())));

drop policy if exists "Admins can update applications" on public.applications;
create policy "Admins can update applications"
  on public.applications
  for update
  to authenticated
  using (exists (select 1 from public.admins where admins.id = (select auth.uid())))
  with check (exists (select 1 from public.admins where admins.id = (select auth.uid())));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cv-files', 'cv-files', false, 5242880, array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Applicants can upload CVs" on storage.objects;
create policy "Applicants can upload CVs"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'cv-files'
    and name like 'applications/%'
    and lower(name) ~ '\.(pdf|doc|docx)$'
  );

drop policy if exists "Admins can read CVs" on storage.objects;
create policy "Admins can read CVs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'cv-files'
    and exists (select 1 from public.admins where admins.id = (select auth.uid()))
  );

drop policy if exists "Admins can delete CVs" on storage.objects;
create policy "Admins can delete CVs"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'cv-files'
    and exists (select 1 from public.admins where admins.id = (select auth.uid()))
  );
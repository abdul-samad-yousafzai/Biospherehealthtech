-- Stage 2 follow-up: ensure the private CV bucket and upload policy exist.
-- This migration is safe to run after 001_initial_schema.sql has already run.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cv-files',
  'cv-files',
  false,
  5242880,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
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
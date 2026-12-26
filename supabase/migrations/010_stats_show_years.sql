insert into public.site_content (key, value)
values ('stats.showYears', 'true')
on conflict (key) do nothing;

delete from public.site_stats where label ilike 'years experience';

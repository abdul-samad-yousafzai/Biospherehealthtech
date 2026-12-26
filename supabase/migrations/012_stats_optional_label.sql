alter table public.site_stats
  drop constraint if exists site_stats_label_check;

alter table public.site_stats
  alter column label drop not null;

alter table public.site_stats
  add constraint site_stats_label_check
    check (label is null or char_length(label) <= 40);

alter table public.site_stats
  add column kind text not null default 'number'
    check (kind in ('number', 'text')),
  add column text_value text null
    check (text_value is null or char_length(text_value) between 1 and 40),
  add constraint site_stats_kind_text_value_check
    check (
      (kind = 'text' and text_value is not null)
      or (kind = 'number' and text_value is null)
    );

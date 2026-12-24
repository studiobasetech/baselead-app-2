-- =========================================================
-- UPDATE 17 — Live sync for more of the app
-- Calendar meetings and proposals update by themselves on every open page and tab,
-- and deleted leads disappear everywhere right away.
-- Safe to run more than once. Changes no data.
-- =========================================================
do $$
declare
  t text;
begin
  foreach t in array array['leads', 'outreach', 'tasks', 'lead_activities', 'calendar_events', 'proposals'] loop
    if exists (select 1 from pg_tables where schemaname = 'public' and tablename = t)
       and not exists (
         select 1 from pg_publication_tables
         where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
       ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Send the whole row on deletes/updates so pages know which workspace it belonged to.
alter table public.leads replica identity full;
do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'calendar_events') then
    execute 'alter table public.calendar_events replica identity full';
  end if;
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'proposals') then
    execute 'alter table public.proposals replica identity full';
  end if;
end $$;

-- Read-only check: shows which UPDATE files have been run (changes nothing).
-- Supabase → SQL Editor → New query → paste → Run.
select 'UPDATE_10' as file,
  case when to_regclass('public.email_accounts') is not null then 'done ✓' else 'MISSING – run it' end as status
union all select 'UPDATE_11',
  case when exists (select 1 from information_schema.columns where table_schema='public' and table_name='company_profiles' and column_name='owner_user_id') then 'done ✓' else 'MISSING – run it' end
union all select 'UPDATE_12',
  case when to_regclass('public.phone_numbers') is not null and to_regclass('public.calls') is not null then 'done ✓' else 'MISSING – run it' end
union all select 'UPDATE_12B',
  case when coalesce(has_table_privilege('service_role', to_regclass('public.phone_numbers'), 'INSERT'), false) then 'done ✓' else 'MISSING – run it' end
union all select 'UPDATE_13',
  case when exists (select 1 from information_schema.columns where table_schema='public' and table_name='user_settings' and column_name='call_alerts') then 'done ✓' else 'MISSING – run it' end
union all select 'UPDATE_14',
  case when exists (select 1 from information_schema.columns where table_schema='public' and table_name='user_settings' and column_name='ringtone') then 'done ✓' else 'MISSING – run it' end
union all select 'UPDATE_15',
  case when to_regclass('public.phone_addons') is not null and exists (select 1 from information_schema.columns where table_schema='public' and table_name='phone_settings' and column_name='overage_cap') then 'done ✓' else 'MISSING – run it' end
union all select 'UPDATE_16',
  case when exists (select 1 from pg_constraint where conname='outreach_channel_check' and pg_get_constraintdef(oid) ilike '%lower(%') then 'done ✓' else 'MISSING – run it' end;

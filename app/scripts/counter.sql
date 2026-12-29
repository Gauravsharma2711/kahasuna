-- Run once in Supabase: SQL Editor, paste everything, Run. It is safe to run again.

-- 1. The usage counter (F11). It keeps an event name and a time, nothing else. Only the app's server can read or add rows.
create table if not exists public.events (
  event text not null,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, insert on public.events to service_role;

-- 2. The shared AI limit. Vercel runs several copies of the app, so they count together here. It keeps only the time of each AI call, for a minute.
create table if not exists public.ai_calls (called_at timestamptz not null);
alter table public.ai_calls enable row level security;
revoke all on public.ai_calls from anon, authenticated;
grant select, insert, delete on public.ai_calls to service_role;

-- Takes one place and returns 0, or returns how many milliseconds to wait.
create or replace function public.take_ai_place(most integer) returns integer
language plpgsql security invoker set search_path = '' as $$
declare
  moment timestamptz;
  oldest timestamptz;
begin
  perform pg_catalog.pg_advisory_xact_lock(20261229); -- one at a time, so two copies cannot take the last place together
  moment := pg_catalog.clock_timestamp();
  delete from public.ai_calls where called_at <= moment - interval '61 seconds';
  select called_at into oldest from public.ai_calls order by called_at desc offset most - 1 limit 1;
  if oldest is null then
    insert into public.ai_calls values (moment);
    return 0;
  end if;
  return pg_catalog.ceil(extract(epoch from oldest + interval '61 seconds' - moment) * 1000)::integer;
end $$;
revoke execute on function public.take_ai_place(integer) from public, anon, authenticated;
grant execute on function public.take_ai_place(integer) to service_role;

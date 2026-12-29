-- The usage counter (F11). Run once in Supabase: SQL Editor, paste, Run.
-- It keeps an event name and a time, nothing else. Only the app's server can read or add rows.
create table public.events (
  event text not null,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, insert on public.events to service_role;

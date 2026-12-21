-- Run in Supabase SQL Editor. One private, versioned gradebook per account.
begin;
create table if not exists public.gradebooks (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  payload jsonb not null check (
    jsonb_typeof(payload)='object' and payload ?& array['version','terms','courses','settings']
    and jsonb_typeof(payload->'courses')='array'
    and jsonb_typeof(payload->'terms')='array'
    and octet_length(payload::text) < 4000000
  )
);
alter table public.gradebooks enable row level security;
revoke all on public.gradebooks from public, anon, authenticated;
grant select, insert, update on public.gradebooks to authenticated;
drop policy if exists gradebook_owner on public.gradebooks;
create policy gradebook_owner on public.gradebooks for all to authenticated
 using ((select auth.uid()) = owner_id)
 with check ((select auth.uid()) = owner_id);
commit;

-- Tables, access rules and the sign-in limit for the portfolio.
-- Safe to run more than once.

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('projects', 'experience', 'skills')),
  slug text not null check (slug ~ '^[a-z0-9-]{1,70}$'),
  position integer not null default 0,
  published boolean not null default false,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 60000),
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);

-- The only accounts that may edit.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Recent sign-in tries. Only the server can touch this table.
create table if not exists public.tries (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists tries_key_at on public.tries (key, at);

-- True only for an account in the admins table that has passed the second step (aal2).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

alter table public.items enable row level security;
alter table public.admins enable row level security;
alter table public.tries enable row level security;

drop policy if exists "Anyone can read published items" on public.items;
create policy "Anyone can read published items" on public.items for select to anon, authenticated using (published);
drop policy if exists "Admins can read everything" on public.items;
create policy "Admins can read everything" on public.items for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins can add" on public.items;
create policy "Admins can add" on public.items for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admins can change" on public.items;
create policy "Admins can change" on public.items for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins can delete" on public.items;
create policy "Admins can delete" on public.items for delete to authenticated using ((select public.is_admin()));

-- No policies on admins and tries: nobody can reach them through the API.
revoke all on public.items, public.admins, public.tries from anon, authenticated;
grant select on public.items to anon;
grant select, insert, update, delete on public.items to authenticated;

-- Saves a new order in one step.
create or replace function public.reorder_items(p_kind text, p_ids uuid[]) returns void
language sql security invoker set search_path = '' as $$
  update public.items i set position = o.n, updated_at = now()
  from unnest(p_ids) with ordinality as o (id, n)
  where i.id = o.id and i.kind = p_kind;
$$;

-- Records a try and answers whether it is allowed. The lock makes it exact even if many arrive at once.
create or replace function public.register_try(p_key text, p_max integer, p_minutes integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  delete from public.tries where at < now() - interval '1 day';
  if (select count(*) from public.tries where key = p_key and at > now() - make_interval(mins => p_minutes)) >= p_max then
    return false;
  end if;
  insert into public.tries (key) values (p_key);
  return true;
end $$;

create or replace function public.clear_tries(p_keys text[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.tries where key = any (p_keys);
$$;

revoke all on function public.is_admin(), public.reorder_items(text, uuid[]), public.register_try(text, integer, integer), public.clear_tries(text[]) from public, anon, authenticated;
grant execute on function public.is_admin(), public.reorder_items(text, uuid[]) to authenticated;
grant execute on function public.register_try(text, integer, integer), public.clear_tries(text[]) to service_role;

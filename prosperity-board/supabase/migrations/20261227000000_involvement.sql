-- People who asked to help. No public access at all: only the server writes, only the owner reads.
create table public.involvement (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text, email text, phone text, work text, offer text, connections text,
  updates boolean not null default false,
  consent boolean not null check (consent)
);
alter table public.involvement enable row level security;
revoke all on public.involvement from anon, authenticated;

-- Hourly counter per visitor, stored as a one-way hash.
create table public.rate_limits (
  key text primary key,
  started timestamptz not null default now(),
  hits integer not null default 0
);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

create function public.hit_limit(p_key text, p_max integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from public.rate_limits where started < now() - interval '1 day';
  insert into public.rate_limits as r (key, hits) values (p_key, 1)
  on conflict (key) do update set
    hits = case when r.started < now() - interval '1 hour' then 1 else r.hits + 1 end,
    started = case when r.started < now() - interval '1 hour' then now() else r.started end
  returning hits into n;
  return n > p_max;
end $$;
revoke all on function public.hit_limit(text, integer) from public, anon, authenticated;
grant execute on function public.hit_limit(text, integer) to service_role;

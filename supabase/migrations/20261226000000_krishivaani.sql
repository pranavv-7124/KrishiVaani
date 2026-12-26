-- KrishiVaani shared data. Run once in a Supabase project (SQL editor or `supabase db push`).

-- Private records, one row per item, so two phones can merge.
create table public.kv_records (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('field', 'entry', 'scan', 'claim')),
  id text not null check (length(id) <= 64),
  data jsonb not null check (pg_column_size(data) < 60000),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);
create index kv_records_changed on public.kv_records (user_id, updated_at);
alter table public.kv_records enable row level security;
create policy "own records" on public.kv_records for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Disease sightings. The place is rounded to about 5 km before it is stored, and nobody can read who reported.
create table public.kv_sightings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  crop text not null check (crop ~ '^[a-z]{2,20}$'),
  disease text not null check (disease ~ '^[a-z_]{2,40}$'),
  cell_lat numeric(6,2) not null check (cell_lat between 6 and 38),
  cell_lon numeric(6,2) not null check (cell_lon between 68 and 98),
  day date not null default (now() at time zone 'Asia/Kolkata')::date,
  unique (user_id, crop, disease, cell_lat, cell_lon, day)
);
create index kv_sightings_recent on public.kv_sightings (day, crop, cell_lat, cell_lon);
create index kv_sightings_user on public.kv_sightings (user_id);
alter table public.kv_sightings enable row level security;
create policy "remove own sightings" on public.kv_sightings for delete to authenticated using (user_id = (select auth.uid()));
create policy "see own sightings" on public.kv_sightings for select to authenticated using (user_id = (select auth.uid()));

create function public.kv_report(p_crop text, p_disease text, p_lat double precision, p_lon double precision) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  if (select count(*) from public.kv_sightings where user_id = auth.uid() and day > current_date - 1) >= 20 then raise exception 'too many reports today'; end if;
  insert into public.kv_sightings (user_id, crop, disease, cell_lat, cell_lon)
  values (auth.uid(), p_crop, p_disease, round((p_lat * 20)::numeric) / 20, round((p_lon * 20)::numeric) / 20) on conflict do nothing;
end $$;

-- Counts by cell for the last 14 days, within about 100 km. Counts farmers, not reports.
create function public.kv_nearby(p_lat double precision, p_lon double precision) returns table (crop text, disease text, lat numeric, lon numeric, farmers bigint, latest date)
language sql stable security definer set search_path = '' as $$
  select s.crop, s.disease, s.cell_lat, s.cell_lon, count(distinct s.user_id), max(s.day) from public.kv_sightings s
  where s.day > current_date - 14 and s.cell_lat between p_lat - 0.95 and p_lat + 0.95 and s.cell_lon between p_lon - 1.0 and p_lon + 1.0
  group by 1, 2, 3, 4 order by 5 desc limit 300
$$;
revoke all on function public.kv_report(text, text, double precision, double precision), public.kv_nearby(double precision, double precision) from public, anon;
grant execute on function public.kv_report(text, text, double precision, double precision), public.kv_nearby(double precision, double precision) to authenticated;

-- Machines for hire. Only signed-in farmers can see phone numbers.
create table public.kv_machines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('tractor', 'rotavator', 'seeder', 'sprayer', 'drone', 'harvester', 'thresher', 'pump', 'other')),
  price integer not null check (price between 0 and 100000),
  per text not null check (per in ('hour', 'acre', 'day')),
  owner text not null check (length(owner) between 1 and 60),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  place text not null check (length(place) between 1 and 80),
  lat double precision not null check (lat between 6 and 38),
  lon double precision not null check (lon between 68 and 98),
  note text not null default '' check (length(note) <= 200),
  created_at timestamptz not null default now()
);
create index kv_machines_place on public.kv_machines (lat, lon);
create index kv_machines_user on public.kv_machines (user_id);
create table public.kv_flags (
  machine_id uuid not null references public.kv_machines on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  primary key (machine_id, user_id)
);
create index kv_flags_user on public.kv_flags (user_id);
alter table public.kv_machines enable row level security;
alter table public.kv_flags enable row level security;
create policy "flag a listing" on public.kv_flags for insert to authenticated with check (user_id = (select auth.uid()));
create policy "see own flags" on public.kv_flags for select to authenticated using (user_id = (select auth.uid()));

create function public.kv_flag_count(p_machine uuid) returns bigint language sql stable security definer set search_path = '' as $$ select count(*) from public.kv_flags where machine_id = p_machine $$;
create function public.kv_my_machines() returns bigint language sql stable security definer set search_path = '' as $$ select count(*) from public.kv_machines where user_id = auth.uid() $$;
revoke all on function public.kv_flag_count(uuid), public.kv_my_machines() from public, anon;
grant execute on function public.kv_flag_count(uuid), public.kv_my_machines() to authenticated;
-- A listing disappears for others once three farmers report it.
create policy "see listings" on public.kv_machines for select to authenticated using (user_id = (select auth.uid()) or public.kv_flag_count(id) < 3);
create policy "add up to ten" on public.kv_machines for insert to authenticated with check (user_id = (select auth.uid()) and public.kv_my_machines() < 10);
create policy "change own" on public.kv_machines for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "remove own" on public.kv_machines for delete to authenticated using (user_id = (select auth.uid()));

-- Daily mandi prices, written only by the server.
create table public.kv_prices (
  day date not null, commodity text not null, state text not null, market text not null, modal integer not null check (modal > 0),
  primary key (commodity, state, day, market)
);
alter table public.kv_prices enable row level security;
create policy "anyone can read prices" on public.kv_prices for select to anon, authenticated using (true);
create function public.kv_price_trend(p_commodity text, p_state text) returns table (day date, price double precision)
language sql stable security invoker set search_path = '' as $$
  select p.day, percentile_cont(0.5) within group (order by p.modal) from public.kv_prices p
  where p.commodity = p_commodity and p.state = p_state and p.day > current_date - 60 group by 1 order by 1
$$;
grant execute on function public.kv_price_trend(text, text) to anon, authenticated;

grant select, insert, update, delete on public.kv_records, public.kv_machines to authenticated;
grant select, delete on public.kv_sightings to authenticated;
grant select, insert on public.kv_flags to authenticated;
grant select on public.kv_prices to anon, authenticated;
grant all on public.kv_prices to service_role;

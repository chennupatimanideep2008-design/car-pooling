-- Campus Carpool — Supabase / Lovable Cloud schema
-- Run in SQL editor or as migration. Enable RLS.

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  phone text,
  photo_url text,
  college_domain text not null,
  verified boolean not null default false,
  rating numeric(3,2) not null default 5.0,
  completed_trips int not null default 0,
  created_at timestamptz not null default now()
);

-- Separate roles table (security-definer pattern)
create table if not exists public.user_roles (
  user_id uuid references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'moderator', 'admin')),
  primary key (user_id, role)
);

create or replace function public.has_role(uid uuid, r text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = uid and role = r
  );
$$;

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('driver', 'rider')),
  origin_lat double precision not null,
  origin_lng double precision not null,
  origin_label text not null,
  destination_lat double precision not null,
  destination_lng double precision not null,
  destination_label text not null,
  origin_cell text not null,
  destination_cell text not null,
  window_start timestamptz not null,
  window_end timestamptz not null,
  seats int not null check (seats > 0),
  seats_available int not null,
  days text not null default 'one-off',
  trip_date date not null,
  status text not null default 'open' check (status in ('open','matched','completed','cancelled')),
  origin_fuzzed_lat double precision,
  origin_fuzzed_lng double precision,
  created_at timestamptz not null default now()
);

create index trips_date_role_idx on public.trips (trip_date, role, status);
create index trips_origin_cell_idx on public.trips (origin_cell);
create index trips_dest_cell_idx on public.trips (destination_cell);

create table if not exists public.match_requests (
  id uuid primary key default gen_random_uuid(),
  rider_trip_id uuid not null references public.trips(id),
  driver_trip_id uuid not null references public.trips(id),
  rider_id uuid not null references public.profiles(id),
  driver_id uuid not null references public.profiles(id),
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  suggested_pickup_lat double precision,
  suggested_pickup_lng double precision,
  confirmed_pickup_lat double precision,
  confirmed_pickup_lng double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  match_request_id uuid not null references public.match_requests(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references public.profiles(id),
  to_user_id uuid not null references public.profiles(id),
  trip_id uuid not null references public.trips(id),
  stars int not null check (stars between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  reported_user_id uuid not null references public.profiles(id),
  reason text not null,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.match_requests enable row level security;
alter table public.messages enable row level security;
alter table public.ratings enable row level security;
alter table public.reports enable row level security;
alter table public.user_roles enable row level security;

-- Profiles: users read all (limited cols in views), write own
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Trips: public discovery of non-sensitive; owners full control
create policy "trips_select_open" on public.trips for select using (status = 'open' or user_id = auth.uid());
create policy "trips_insert_own" on public.trips for insert with check (auth.uid() = user_id);
create policy "trips_update_own" on public.trips for update using (auth.uid() = user_id);

-- Match requests: participants only
create policy "requests_select" on public.match_requests for select
  using (auth.uid() = rider_id or auth.uid() = driver_id);
create policy "requests_insert" on public.match_requests for insert
  with check (auth.uid() = rider_id or auth.uid() = driver_id);
create policy "requests_update" on public.match_requests for update
  using (auth.uid() = rider_id or auth.uid() = driver_id);

-- Messages: only after accepted match
create policy "messages_select" on public.messages for select using (
  exists (
    select 1 from public.match_requests mr
    where mr.id = match_request_id
      and mr.status = 'accepted'
      and (mr.rider_id = auth.uid() or mr.driver_id = auth.uid())
  )
);
create policy "messages_insert" on public.messages for insert with check (
  sender_id = auth.uid() and
  exists (
    select 1 from public.match_requests mr
    where mr.id = match_request_id
      and mr.status = 'accepted'
      and (mr.rider_id = auth.uid() or mr.driver_id = auth.uid())
  )
);

-- Enable realtime for messages
-- alter publication supabase_realtime add table public.messages;

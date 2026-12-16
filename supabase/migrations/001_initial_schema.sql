-- ROUTEX initial schema
-- Run in Supabase SQL Editor, or: supabase db push

-- Extensions
create extension if not exists "pgcrypto";

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ============================================================
-- profiles (mirrors auth.users)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'driver' check (role in ('admin','manager','driver')),
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup (role from user metadata, default driver)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(nullif(new.raw_user_meta_data->>'role',''), 'driver')
  )
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- trucks
-- ============================================================
create table if not exists public.trucks (
  id uuid primary key default gen_random_uuid(),
  registration_number text unique not null,
  name text not null,
  type text not null default 'Container',
  brand text,
  model text,
  capacity numeric,
  fuel_type text default 'Diesel',
  insurance_expiry date,
  registration_expiry date,
  status text not null default 'Idle'
    check (status in ('Active','Idle','Offline','Maintenance')),
  assigned_driver_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles(id)
);
drop trigger if exists trucks_updated_at on public.trucks;
create trigger trucks_updated_at before update on public.trucks
  for each row execute function public.set_updated_at();

-- ============================================================
-- drivers
-- ============================================================
create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  email text,
  phone text,
  license_number text unique,
  license_expiry date,
  address text,
  assigned_truck_id uuid references public.trucks(id) on delete set null,
  status text not null default 'Available'
    check (status in ('Active','Available','On Duty','On Leave','Suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists drivers_updated_at on public.drivers;
create trigger drivers_updated_at before update on public.drivers
  for each row execute function public.set_updated_at();

alter table public.trucks
  add constraint trucks_assigned_driver_fk
  foreign key (assigned_driver_id) references public.drivers(id) on delete set null;

-- ============================================================
-- shipments
-- ============================================================
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_number text unique not null,
  customer_name text not null,
  customer_phone text,
  pickup_address text not null,
  destination_address text not null,
  pickup_date timestamptz,
  expected_delivery_date timestamptz,
  delivered_at timestamptz,
  truck_id uuid references public.trucks(id) on delete set null,
  driver_id uuid references public.drivers(id) on delete set null,
  status text not null default 'Pending'
    check (status in ('Pending','Assigned','Picked Up','In Transit','Delivered','Delayed','Cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles(id)
);
drop trigger if exists shipments_updated_at on public.shipments;
create trigger shipments_updated_at before update on public.shipments
  for each row execute function public.set_updated_at();

-- ============================================================
-- truck_assignments (assignment history)
-- ============================================================
create table if not exists public.truck_assignments (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid not null references public.trucks(id) on delete cascade,
  driver_id uuid not null references public.drivers(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  unassigned_at timestamptz,
  assigned_by uuid references public.profiles(id)
);

-- ============================================================
-- locations (GPS pings — only via authenticated driver or Edge Function)
-- ============================================================
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid references public.trucks(id) on delete cascade,
  driver_id uuid references public.drivers(id) on delete set null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  speed double precision,
  heading double precision,
  recorded_at timestamptz not null default now(),
  source text not null default 'device' check (source in ('device','hardware','simulated')),
  simulated boolean not null default false
);

-- ============================================================
-- routes (planned route per shipment)
-- ============================================================
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid references public.shipments(id) on delete cascade,
  truck_id uuid references public.trucks(id) on delete cascade,
  origin text,
  destination text,
  waypoints jsonb,
  distance_km numeric,
  eta timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists routes_updated_at on public.routes;
create trigger routes_updated_at before update on public.routes
  for each row execute function public.set_updated_at();

-- ============================================================
-- notifications
-- ============================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('info','warning','danger','success')),
  is_read boolean not null default false,
  related_entity text,
  related_id uuid,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_trucks_status on public.trucks(status);
create index if not exists idx_trucks_driver on public.trucks(assigned_driver_id);
create index if not exists idx_drivers_status on public.drivers(status);
create index if not exists idx_drivers_truck on public.drivers(assigned_truck_id);
create index if not exists idx_shipments_status on public.shipments(status);
create index if not exists idx_shipments_truck on public.shipments(truck_id);
create index if not exists idx_shipments_driver on public.shipments(driver_id);
create index if not exists idx_shipments_tracking on public.shipments(tracking_number);
create index if not exists idx_locations_truck_time on public.locations(truck_id, recorded_at desc);
create index if not exists idx_locations_recorded on public.locations(recorded_at desc);
create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.trucks enable row level security;
alter table public.drivers enable row level security;
alter table public.shipments enable row level security;
alter table public.truck_assignments enable row level security;
alter table public.locations enable row level security;
alter table public.routes enable row level security;
alter table public.notifications enable row level security;

-- Role helpers (SECURITY DEFINER to avoid policy recursion)
create or replace function public.current_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role() = 'admin', false);
$$;
create or replace function public.is_manager_or_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role() in ('admin','manager'), false);
$$;
create or replace function public.my_driver_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.drivers where user_id = auth.uid() limit 1;
$$;

-- profiles: owner full read/update; admins all; managers read all (for assignment UIs)
drop policy if exists profiles_select_own_or_staff on public.profiles;
create policy profiles_select_own_or_staff on public.profiles
  for select using (id = auth.uid() or public.is_manager_or_admin());
drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
drop policy if exists profiles_insert_admin on public.profiles;
create policy profiles_insert_admin on public.profiles
  for insert with check (public.is_admin() or id = auth.uid());
drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles
  for delete using (public.is_admin());

-- trucks: staff full CRUD; drivers read their assigned truck only
drop policy if exists trucks_select_staff_or_assigned on public.trucks;
create policy trucks_select_staff_or_assigned on public.trucks
  for select using (
    public.is_manager_or_admin()
    or assigned_driver_id = public.my_driver_id()
  );
drop policy if exists trucks_write_staff on public.trucks;
create policy trucks_write_staff on public.trucks
  for all using (public.is_manager_or_admin())
  with check (public.is_manager_or_admin());

-- drivers: staff full CRUD; driver reads own record (no other PII)
drop policy if exists drivers_select_staff_or_own on public.drivers;
create policy drivers_select_staff_or_own on public.drivers
  for select using (public.is_manager_or_admin() or id = public.my_driver_id());
drop policy if exists drivers_write_staff on public.drivers;
create policy drivers_write_staff on public.drivers
  for all using (public.is_manager_or_admin())
  with check (public.is_manager_or_admin());
drop policy if exists drivers_update_own_status on public.drivers;
create policy drivers_update_own_status on public.drivers
  for update using (id = public.my_driver_id())
  with check (id = public.my_driver_id());

-- shipments: staff CRUD; driver sees own assignments; NO public SELECT of full rows.
-- Public tracking uses a SECURITY DEFINER function exposing only safe columns.
drop policy if exists shipments_select_staff_or_assigned on public.shipments;
create policy shipments_select_staff_or_assigned on public.shipments
  for select using (public.is_manager_or_admin() or driver_id = public.my_driver_id());
drop policy if exists shipments_write_staff on public.shipments;
create policy shipments_write_staff on public.shipments
  for all using (public.is_manager_or_admin())
  with check (public.is_manager_or_admin());
drop policy if exists shipments_update_driver_status on public.shipments;
create policy shipments_update_driver_status on public.shipments
  for update using (driver_id = public.my_driver_id())
  with check (driver_id = public.my_driver_id());

-- Public tracking RPC: safe columns only (no customer phone, no driver/truck ids)
create or replace function public.get_public_shipment(p_tracking_number text)
returns table (
  tracking_number text, status text, pickup_address text,
  destination_address text, expected_delivery_date timestamptz, updated_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select tracking_number, status, pickup_address, destination_address,
         expected_delivery_date, updated_at
  from public.shipments
  where tracking_number = upper(trim(p_tracking_number));
$$;
grant execute on function public.get_public_shipment(text) to anon, authenticated;

-- truck_assignments: staff manage; driver reads own
drop policy if exists assignments_select_staff_or_own on public.truck_assignments;
create policy assignments_select_staff_or_own on public.truck_assignments
  for select using (public.is_manager_or_admin() or driver_id = public.my_driver_id());
drop policy if exists assignments_write_staff on public.truck_assignments;
create policy assignments_write_staff on public.truck_assignments
  for all using (public.is_manager_or_admin())
  with check (public.is_manager_or_admin());

-- locations: staff read all; driver inserts/updates only own pings; updates via Edge Function use service role (bypasses RLS, server-side only)
drop policy if exists locations_select_staff_or_own on public.locations;
create policy locations_select_staff_or_own on public.locations
  for select using (public.is_manager_or_admin() or driver_id = public.my_driver_id());
drop policy if exists locations_insert_driver_own on public.locations;
create policy locations_insert_driver_own on public.locations
  for insert with check (
    public.is_manager_or_admin()
    or driver_id = public.my_driver_id()
  );
drop policy if exists locations_update_staff on public.locations;
create policy locations_update_staff on public.locations
  for update using (public.is_manager_or_admin() or driver_id = public.my_driver_id())
  with check (public.is_manager_or_admin() or driver_id = public.my_driver_id());
drop policy if exists locations_delete_admin on public.locations;
create policy locations_delete_admin on public.locations
  for delete using (public.is_admin());

-- routes: staff CRUD; driver reads routes for own shipments
drop policy if exists routes_select_staff_or_assigned on public.routes;
create policy routes_select_staff_or_assigned on public.routes
  for select using (
    public.is_manager_or_admin()
    or exists (select 1 from public.shipments s where s.id = routes.shipment_id and s.driver_id = public.my_driver_id())
  );
drop policy if exists routes_write_staff on public.routes;
create policy routes_write_staff on public.routes
  for all using (public.is_manager_or_admin())
  with check (public.is_manager_or_admin());

-- notifications: owner reads/updates own; admins all; staff can create
drop policy if exists notifications_select_own_or_admin on public.notifications;
create policy notifications_select_own_or_admin on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
drop policy if exists notifications_insert_staff on public.notifications;
create policy notifications_insert_staff on public.notifications
  for insert with check (public.is_manager_or_admin());
drop policy if exists notifications_delete_admin on public.notifications;
create policy notifications_delete_admin on public.notifications
  for delete using (public.is_admin());

-- Realtime: publish locations + shipments changes
do $$ begin
  alter publication supabase_realtime add table public.locations;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.shipments;
exception when duplicate_object then null; end $$;

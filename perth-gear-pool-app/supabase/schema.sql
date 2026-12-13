-- Perth Hiking Gear Pool — run this whole file once in Supabase SQL Editor.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role text not null default 'member' check (role in ('member','admin')),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.gear_items (
  slug text primary key,
  name text not null,
  category text not null,
  image text not null,
  description text not null default ''
);

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id) on delete cascade,
  gear_slug text not null references public.gear_items(slug),
  start_date date not null,
  end_date date not null,
  status text not null default 'pending' check (status in ('pending','approved','declined','cancelled')),
  note text not null default '',
  created_at timestamptz not null default now(),
  check (end_date >= start_date),
  check (end_date - start_date <= 6)  -- max 7 days inclusive
);

-- New signups get a profile automatically (unapproved member).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''));
  return new;
end $$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
create or replace function public.is_approved()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and approved);
$$;

alter table public.profiles enable row level security;
alter table public.gear_items enable row level security;
alter table public.booking_requests enable row level security;

-- Profiles: see your own; admin sees/updates all. Nobody can self-promote:
-- updates by non-admins are not allowed at all.
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "admin updates profiles" on public.profiles for update using (public.is_admin());

-- Gear: anyone can view.
create policy "gear public read" on public.gear_items for select using (true);
create policy "admin writes gear" on public.gear_items for all using (public.is_admin());

-- Requests: members see/create only their own (and only once approved);
-- admin sees and decides all. Approved bookings are readable by approved
-- members so the calendar can show them.
create policy "read requests" on public.booking_requests for select
  using (member_id = auth.uid() or public.is_admin()
         or (status = 'approved' and public.is_approved()));
create policy "create own request" on public.booking_requests for insert
  with check (member_id = auth.uid() and public.is_approved() and status = 'pending');
create policy "admin decides" on public.booking_requests for update using (public.is_admin());
create policy "member cancels own pending" on public.booking_requests for update
  using (member_id = auth.uid() and status = 'pending')
  with check (member_id = auth.uid() and status = 'cancelled');

insert into public.gear_items (slug, name, category, image, description) values
('lanshan-1','3F UL Gear Lanshan 1','Tent','/gear/lanshan-1.jpg','Ultralight 3-season 1-person trekking-pole tent. Super light for solo overnighters and fastpacking.'),
('denali-ascent-2','Denali Ascent 2','Tent','/gear/denali-ascent-2.jpg','2-person tent with more room to spread out. Great for couples or a comfier basecamp.'),
('spark-i','Sea to Summit Spark I','Sleeping bag','/gear/spark-i.jpg','Ultralight down sleeping bag for warm nights. Packs down tiny.'),
('spark-ii','Sea to Summit Spark II','Sleeping bag','/gear/spark-ii.jpg','Ultralight down sleeping bag, a step warmer than the Spark I for cooler nights.'),
('pro-25-short','Mountain Designs Pro 2.5 Short','Sleeping mat','/gear/pro-25-short.jpg','Three-quarter length sleeping mat. Light and compact, pair it with your pack under your feet.'),
('ether-light-xr','Sea to Summit Ether Light XR Small','Sleeping mat','/gear/ether-light-xr.jpg','Thick, comfy air mat in a small size. Sleeps like a dream after a big day.'),
('jetboil-group','Jetboil Group Cooking Set','Cook kit','/gear/jetboil-group.jpg','Group cooking set for boiling water and cooking for the crew, fast.')
on conflict (slug) do nothing;

-- AFTER you sign up on the site with your own email, run this ONE line
-- (swap in your email) to make yourself admin:
-- update public.profiles set role='admin', approved=true
--   where id = (select id from auth.users where email='you@example.com');

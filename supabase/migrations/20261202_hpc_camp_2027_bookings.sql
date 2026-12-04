-- HPC Camp 2027 bookings (rramelbourne.com/tours). Applied to production 2 Dec 2026,
-- before the booking form was deployed (CLAUDE.md governance rule).
create table public.hpc_camp_2027_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  player_name text not null,
  player_dob date not null,
  player_club text,
  medical_notes text,
  parent_name text not null,
  email text not null,
  phone text not null,
  member_claimed boolean not null default false,
  is_member boolean not null default false,
  member_programs text[],
  member_player_id uuid,
  price_tier text not null check (price_tier in ('early','standard')),
  plan text not null check (plan in ('full','half','instalments')),
  tour_total_cents integer not null,
  due_today_cents integer not null,
  kit_cents integer not null default 0,
  schedule jsonb not null,
  kit jsonb not null,
  kit_summary text,
  shirt_size text,
  shorts_size text,
  accept_terms boolean not null default false,
  accept_player_code boolean not null default false,
  accept_parent_code boolean not null default false,
  accept_social_media boolean not null default false,
  accept_tour_terms boolean not null default false,
  status text not null default 'pending' check (status in ('pending','sent_to_stripe','paid','cancelled')),
  stripe_session_id text unique,
  stripe_customer_id text,
  stripe_subscription_id text,
  paid_at timestamptz,
  amount_paid_cents integer not null default 0,
  later_payments_made integer not null default 0,
  last_payment_failed_at timestamptz,
  confirmation_sent_at timestamptz,
  source text,
  notes text
);
create index on public.hpc_camp_2027_bookings (status);
create index on public.hpc_camp_2027_bookings (stripe_subscription_id);
alter table public.hpc_camp_2027_bookings enable row level security;
create policy "dashboard users read hpc camp bookings" on public.hpc_camp_2027_bookings for select to authenticated using (public.is_dashboard_user());

create table public.hpc_camp_2027_member_overrides (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  player_name text not null,
  note text
);
alter table public.hpc_camp_2027_member_overrides enable row level security;
create policy "dashboard users manage hpc member overrides" on public.hpc_camp_2027_member_overrides for all to authenticated using (public.is_dashboard_user()) with check (public.is_dashboard_user());

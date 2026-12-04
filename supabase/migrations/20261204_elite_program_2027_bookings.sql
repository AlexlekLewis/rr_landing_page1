-- Elite Program 2027 bookings (rramelbourne.com/elite-royals). One row = one player's place.
-- Applied to production 4 Dec 2026, before the booking form was deployed (CLAUDE.md
-- governance rule). Written only by the server (api/elite-program-book.js with the service
-- role) and the Stripe webhook; staff read it on the dashboard.
create table public.elite_program_2027_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  player_first_name text not null,
  player_last_name text not null,
  player_age integer not null,
  player_club text,
  parent_name text not null,
  email text not null,
  phone text not null,
  venue text not null,
  heard text,
  plan text not null check (plan in ('full','instalments')),
  program_total_cents integer not null,
  due_today_cents integer not null,
  schedule jsonb not null,
  -- Training shirt (CLAUDE.md): has one, or ordered (size). Pay in full also gets a free
  -- cap, shirt and shorts (free_kit_summary).
  shirt_has boolean not null,
  shirt_size text,
  shorts_size text,
  shirt_cents integer not null default 0,
  free_kit_summary text,
  accept_terms boolean not null default false,
  accept_player_code boolean not null default false,
  accept_parent_code boolean not null default false,
  accept_social_media boolean not null default false,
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
comment on table public.elite_program_2027_bookings is
  'Elite Program 2027 (/elite-royals): one row per player place. status=paid once Stripe confirms the first payment; instalment payments counted in later_payments_made.';
create index on public.elite_program_2027_bookings (status);
create index on public.elite_program_2027_bookings (stripe_subscription_id);
alter table public.elite_program_2027_bookings enable row level security;
create policy "dashboard users read elite program bookings" on public.elite_program_2027_bookings
  for select to authenticated using (public.is_dashboard_user());

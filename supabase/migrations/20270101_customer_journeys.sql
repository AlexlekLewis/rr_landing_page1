-- How each new customer found us (Andy, 1 Jan 2027: "build into every new customer that comes
-- onboard, what their journey was to us. I want to track what works for us").
-- One row per sign-up or checkout started, written by the website (src/lib/journey.js) with the
-- public key: insert only. Nobody can read it with the public key; staff read it in Supabase.
-- Matched to payments by stripe_session_id, then by email.
-- Apply BEFORE the website change is deployed.

create table if not exists public.customer_journeys (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  signup            text not null check (char_length(signup) <= 80),        -- table or API the sign-up went to
  email             text check (email is null or char_length(email) between 5 and 254),
  stripe_session_id text check (stripe_session_id is null or stripe_session_id ~ '^cs_(live|test)_[A-Za-z0-9]{1,200}$'),
  heard             text check (heard is null or char_length(heard) <= 80), -- "How did you hear about us?"
  visitor_id        text check (visitor_id is null or char_length(visitor_id) <= 64),
  visit_count       integer check (visit_count between 0 and 100000),
  first_visit_at    timestamptz,
  visits            jsonb not null default '[]' check (jsonb_typeof(visits) = 'array' and pg_column_size(visits) <= 16000),
  pages             jsonb not null default '{}' check (jsonb_typeof(pages) = 'object' and pg_column_size(pages) <= 8000),
  check (email is not null or stripe_session_id is not null)
);

comment on table public.customer_journeys is 'Website visits that led to each sign-up. visits: [{at, page, ref, source, medium, campaign, content, term, click}], first visit first. pages: {path: times seen}.';

create index if not exists customer_journeys_email_idx on public.customer_journeys (email);
create index if not exists customer_journeys_checkout_idx on public.customer_journeys (stripe_session_id);
create index if not exists customer_journeys_created_idx on public.customer_journeys (created_at);

alter table public.customer_journeys enable row level security;

revoke all on public.customer_journeys from anon, authenticated;
grant insert (signup, email, stripe_session_id, heard, visitor_id, visit_count, first_visit_at, visits, pages)
  on public.customer_journeys to anon, authenticated;

drop policy if exists "website can add journeys" on public.customer_journeys;
create policy "website can add journeys"
  on public.customer_journeys for insert to anon, authenticated with check (true);

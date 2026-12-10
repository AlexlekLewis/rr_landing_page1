-- "Book a 15-minute call with Andy" (rramelbourne.com/tours/call), Andy 10 Dec 2026.
-- Slots and rules: src/lib/hpcCallBooking.js. Written only by api/hpc-call-book.js (service role).
-- The database also enforces: one booking per slot, no booking within 15 minutes of another
-- (never back to back), and at most 3 booked calls per Melbourne day.
create table if not exists public.hpc_call_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'booked' check (status in ('booked', 'blocked', 'cancelled')),
  slot_start timestamptz not null,
  slot_day date not null,
  name text check (char_length(name) <= 120),
  email text check (char_length(email) <= 200),
  mobile text check (char_length(mobile) <= 30),
  player_name text check (char_length(player_name) <= 120),
  player_age_band text check (player_age_band in ('12-14', '15-17', '18-24')),
  question text check (char_length(question) <= 1000),
  consent_call boolean not null default false,
  confirmation_sent_at timestamptz,
  andy_notified_at timestamptz,
  calendar_event_id text,
  calendar_added_at timestamptz,
  called_at timestamptz,
  call_notes text,
  utm_source text, utm_medium text, utm_campaign text, utm_content text, utm_term text,
  fbclid text, fbc text, fbp text,
  page_referrer text, user_agent text, client_ip text,
  constraint hpc_call_booked_has_details check (
    status <> 'booked' or (name is not null and email is not null and mobile is not null and consent_call)
  )
);

create unique index if not exists hpc_call_bookings_slot_uniq
  on public.hpc_call_bookings (slot_start) where status <> 'cancelled';
create index if not exists hpc_call_bookings_day_idx on public.hpc_call_bookings (slot_day);

alter table public.hpc_call_bookings enable row level security;
-- No policies: only the service role (the API) reads or writes.

create or replace function public.hpc_call_bookings_guard() returns trigger
language plpgsql as $$
begin
  if new.status = 'cancelled' then return new; end if;
  -- One booking at a time per day, so two people can't both take the 3rd call.
  perform pg_advisory_xact_lock(hashtext('hpc_call_' || new.slot_day::text));
  if exists (
    select 1 from public.hpc_call_bookings b
    where b.id <> new.id and b.status <> 'cancelled'
      and abs(extract(epoch from (b.slot_start - new.slot_start))) < 30 * 60
  ) then
    raise exception 'hpc_call_slot_taken' using errcode = 'P0001';
  end if;
  if new.status = 'booked' and (
    select count(*) from public.hpc_call_bookings b
    where b.id <> new.id and b.status = 'booked' and b.slot_day = new.slot_day
  ) >= 3 then
    raise exception 'hpc_call_day_full' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists hpc_call_bookings_guard on public.hpc_call_bookings;
create trigger hpc_call_bookings_guard before insert or update of status, slot_start, slot_day
  on public.hpc_call_bookings for each row execute function public.hpc_call_bookings_guard();

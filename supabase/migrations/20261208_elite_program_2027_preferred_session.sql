-- Elite Program 2027: preferred session day (Andy, 8 Dec 2026). West (Ravenhall) Mon/Wed nights,
-- Sat, Sun; Mickleham Tue/Thu nights; Hallam days tbc (null). A preference, not a guarantee:
-- "The RRA Melbourne team will endeavour to give you your preferred time."
-- Applied to production before the form change was deployed.
alter table public.elite_program_2027_bookings
  add column if not exists preferred_session text check (preferred_session in ('mon','tue','wed','thu','sat','sun'));
comment on column public.elite_program_2027_bookings.preferred_session is 'Preferred session day at the chosen venue (mon/tue/wed/thu/sat/sun). Null for Hallam (days tbc) and bookings before 8 Dec 2026.';

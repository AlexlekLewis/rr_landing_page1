-- Optional "Highest level the player plays now" on the HPC Camp 2027 info night sign-up
-- (Andy, 5 Dec 2026). Values: src/lib/hpcInfoNight.js CRICKET_LEVELS.
alter table public.hpc_info_night_registrations add column if not exists cricket_level text
  check (cricket_level is null or cricket_level in ('starting','club-junior','club-senior','premier','rep'));

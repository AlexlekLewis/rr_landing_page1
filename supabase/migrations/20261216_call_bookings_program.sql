-- "Secure now or book a call" for the Elite Program 2027 (Andy, 16 Dec 2026).
-- Elite calls (/elite-royals/call) share Andy's one call diary with the HPC Camp calls, so they
-- live in the same table and the same 3-a-day / never-back-to-back guard. `program` says which
-- one the caller asked about. Elite ages are 10 to 25, so two more age bands.
alter table public.hpc_call_bookings
  add column if not exists program text not null default 'hpc';
alter table public.hpc_call_bookings drop constraint if exists hpc_call_bookings_program_check;
alter table public.hpc_call_bookings
  add constraint hpc_call_bookings_program_check check (program in ('hpc', 'elite'));
alter table public.hpc_call_bookings drop constraint if exists hpc_call_bookings_player_age_band_check;
alter table public.hpc_call_bookings
  add constraint hpc_call_bookings_player_age_band_check
  check (player_age_band in ('10-11', '12-14', '15-17', '18-24', '18-25'));

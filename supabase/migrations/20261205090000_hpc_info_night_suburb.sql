-- Optional "Your suburb" on the HPC Camp 2027 info night sign-up (Andy, 5 Dec 2026),
-- so we can see which parts of Melbourne the ads reach.
alter table public.hpc_info_night_registrations add column if not exists suburb text;

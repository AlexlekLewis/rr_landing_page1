-- Info night sign-up (Andy, 8 Dec 2026): only the night, name, email and mobile are compulsory.
-- Who's coming, the player's age band and Academy member status are asked on the thank-you
-- screen and may be left blank. The check constraints stay (they pass on null).
alter table public.hpc_info_night_registrations
  alter column attendee_role drop not null,
  alter column player_age_band drop not null,
  alter column academy_member drop not null;

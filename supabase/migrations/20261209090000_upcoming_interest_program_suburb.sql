-- "Register your interest for future programs" on the home page (Andy, 9 Dec 2026: "collect basic
-- name, email and phone number, with a drop down ... if they can't find what they need or if the
-- program isn't yet available ... ask where they live"). Same list as the Register Now drawer
-- (upcoming_program_interest), so every future-program lead stays in one place, the Home Leads
-- dashboard and the unified people sheet. Additive and nullable: existing rows are untouched.

alter table public.upcoming_program_interest
  add column if not exists program_interest text check (program_interest is null or char_length(program_interest) <= 80),
  add column if not exists suburb           text check (suburb is null or char_length(suburb) <= 80),
  add column if not exists nearest_centre   text check (nearest_centre is null or char_length(nearest_centre) <= 60),
  add column if not exists source           text check (source is null or char_length(source) <= 80);

comment on column public.upcoming_program_interest.program_interest is 'Program they want (home-page Register your interest dropdown)';
comment on column public.upcoming_program_interest.suburb is 'Where the family lives (suburb), to offer the nearest future program';
comment on column public.upcoming_program_interest.nearest_centre is 'Centre they could get to: Mickleham, Cranbourne North, Hallam, Ravenhall, or Not sure';
comment on column public.upcoming_program_interest.source is 'Which form: home-register-interest, register-drawer, ...';

-- Elite Program 2027: entry standard and participant details (Andy, 4 Dec 2026: ages 10 to 25;
-- participants nominate where they have played; a benchmark to get in, and we reserve the right
-- to recommend a different program). Applied to production before the form change was deployed.
alter table public.elite_program_2027_bookings
  add column if not exists booked_by text check (booked_by in ('participant','parent')),
  add column if not exists rep_level_code text,
  add column if not exists rep_level text,
  add column if not exists club_grade_code text,
  add column if not exists club_grade text,
  add column if not exists rep_history text,
  add column if not exists profile_link text,
  add column if not exists meets_standard boolean,
  add column if not exists accept_playing_standard boolean not null default false;
comment on column public.elite_program_2027_bookings.parent_name is 'Contact name: the participant (18+) or their parent/guardian (under 18). See booked_by.';
comment on column public.elite_program_2027_bookings.meets_standard is 'Automatic check of the nominated levels against the 2026 floor (VMCU/Country rep, Premier, Sub-District, or association 2nd grade and up). The coaching team reviews every booking.';

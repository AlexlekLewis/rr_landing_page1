-- "Can't find what you need?" lets families pick more than one program (Andy, 9 Dec 2026: "world class
-- best practice"), saved comma-separated in program_interest. Room for all of them.
alter table public.upcoming_program_interest drop constraint if exists upcoming_program_interest_program_interest_check;
alter table public.upcoming_program_interest add constraint upcoming_program_interest_program_interest_check
  check (program_interest is null or char_length(program_interest) <= 300);

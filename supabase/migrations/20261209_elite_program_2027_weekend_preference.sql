-- Elite Program 2027: each family prefers ONE weeknight and ONE weekend session (Andy, 9 Dec
-- 2026: "one weekday and one weekend ... subject to final availability"). preferred_session
-- stays the weeknight; preferred_weekend is the weekend day (sat/sun) and
-- preferred_weekend_venue the venue it's at (Mickleham has no weekend sessions, so its families
-- pick a weekend session at Ravenhall or Hallam).
alter table public.elite_program_2027_bookings
    add column if not exists preferred_weekend text,
    add column if not exists preferred_weekend_venue text;

-- Elite Program 2027: member early bird ($2,599 until 31 Dec 2026) for current and previous
-- Royals Academy participants (Andy, 9 Dec 2026). member_rate marks a booking made at that
-- rate through the members' link; member_program is the Royals program they say they did,
-- so the coaching team can check it.
alter table public.elite_program_2027_bookings
    add column if not exists member_rate boolean not null default false,
    add column if not exists member_program text;

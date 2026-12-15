-- Private coaching: every enquiry straight to the coach, a follow-up 36 hours later, and a
-- daily report to Andy (Andy, 15 Dec 2026: "a really great system that I almost don't need
-- to touch and I just get a report").
--
--  coach_emailed_at  when the enquiry reached the COACH's own inbox (coach_notified_at also
--                    counts the Academy inbox fallback). Null + coach email on file = the
--                    follow-up job sends it to the coach.
--  followup_sent_at  when we asked the coach "did you get in touch, and what happened?"
--  outcome           the coach's answer (one tap in the follow-up email), outcome_note any
--                    words they add, outcome_at when. outcome_token signs those links.
-- ROLLBACK: alter table public.private_coaching_enquiries drop column coach_emailed_at,
--   drop column followup_sent_at, drop column outcome, drop column outcome_note,
--   drop column outcome_at, drop column outcome_token;
--   delete from public.daily_reports where report = 'coaching-daily';

alter table public.private_coaching_enquiries
    add column if not exists coach_emailed_at timestamptz,
    add column if not exists followup_sent_at timestamptz,
    add column if not exists outcome text check (outcome in ('booked', 'deciding', 'no_answer', 'not_going_ahead')),
    add column if not exists outcome_note text,
    add column if not exists outcome_at timestamptz,
    add column if not exists outcome_token uuid not null default gen_random_uuid();

-- Coach contacts (from the 14 Nov 2026 coach list and the coaches' own emails to Andy).
insert into public.private_coaching_coaches (coach_slug, name, email, mobile) values
    ('kavya-khatri', 'Kavya Khatri', 'kkavyaa20@gmail.com', '0491179235'),
    ('rittin-raman', 'Rittin Raman', 'ritin.raman03@gmail.com', '0491117974'),
    ('siddhartha-banerjee', 'Siddhartha Banerjee', 'sidbanerjee2009@gmail.com', '0481343353'),
    ('hamid-qadri', 'Hamid Qadri', 'hamidqadri75@outlook.com', null),
    ('mihiraj-jayasekara', 'Mihiraj Jayasekara', 'mihirjayasekara@gmail.com', null),
    ('ikroop-dhanoa', 'Ikroop Dhanoa', 'ikroopdhanoa@gmail.com', '0478670370'),
    ('jinang-shah', 'Jinang Shah', 'jinang2004@gmail.com', '0456432500')
on conflict (coach_slug) do update set email = excluded.email,
    mobile = coalesce(excluded.mobile, private_coaching_coaches.mobile), updated_at = now();

-- Already with the coach: Alex Thornhill's went to him directly; Andy forwarded
-- Siddhartha's and Hamid's by hand. Kavya's and Rittin's never reached them, so they stay
-- null and the job sends them now.
update public.private_coaching_enquiries set coach_emailed_at = coach_notified_at
    where coach_slug = 'alex-thornhill' and coach_emailed_at is null;
update public.private_coaching_enquiries set coach_emailed_at = '2026-12-10 00:35:00+00'
    where coach_slug = 'hamid-qadri' and coach_emailed_at is null and created_at < '2026-12-10';
update public.private_coaching_enquiries set coach_emailed_at = '2026-12-03 20:31:00+00'
    where coach_slug = 'siddhartha-banerjee' and coach_emailed_at is null and created_at < '2026-12-04';

insert into public.daily_reports (report, recipients) values ('coaching-daily', '{andy.crook@whitewallsport.com}')
on conflict (report) do nothing;

-- HPC Camp 2027 "Ask us anything" questions (rramelbourne.com/hpc#questions).
-- NOT YET APPLIED: apply before deploying api/hpc-question.js.
--
-- Why a new table: general_enquiries (20260312000000_homepage_leads.sql) is the home page's
-- "register" drawer. It has no column for a question, who is asking (player or parent),
-- the ad attribution, or whether we've replied, and its rows show in the Home Leads dashboard.
--
-- Written only by api/hpc-question.js with the service-role key (which bypasses RLS). The
-- public key can neither read nor write this table; staff read it in Supabase or the dashboard.
-- Every question is also emailed to Andy and Alex with reply-to set to the asker.

create table if not exists public.hpc_camp_questions (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  name              text not null check (char_length(name) between 2 and 120),
  email             text not null check (char_length(email) between 5 and 200 and email = lower(email)),
  mobile            text check (mobile is null or char_length(mobile) <= 30),
  asker_role        text not null check (asker_role in ('player', 'parent')),
  question          text not null check (char_length(question) between 5 and 2000),
  utm_source        text check (utm_source is null or char_length(utm_source) <= 200),
  utm_medium        text check (utm_medium is null or char_length(utm_medium) <= 200),
  utm_campaign      text check (utm_campaign is null or char_length(utm_campaign) <= 200),
  utm_content       text check (utm_content is null or char_length(utm_content) <= 200),
  utm_term          text check (utm_term is null or char_length(utm_term) <= 200),
  fbclid            text check (fbclid is null or char_length(fbclid) <= 255),
  fbc               text check (fbc is null or char_length(fbc) <= 255),
  fbp               text check (fbp is null or char_length(fbp) <= 255),
  page_referrer     text check (page_referrer is null or char_length(page_referrer) <= 500),
  user_agent        text check (user_agent is null or char_length(user_agent) <= 500),
  client_ip         text check (client_ip is null or char_length(client_ip) <= 64),
  team_notified_at  timestamptz,
  ack_sent_at       timestamptz,
  answered_at       timestamptz,
  answered_by       text check (answered_by is null or char_length(answered_by) <= 120),
  notes             text check (notes is null or char_length(notes) <= 2000)
);

create index if not exists hpc_camp_questions_created_idx on public.hpc_camp_questions (created_at);
create index if not exists hpc_camp_questions_email_idx on public.hpc_camp_questions (email);

alter table public.hpc_camp_questions enable row level security;
revoke all on public.hpc_camp_questions from anon, authenticated;
grant select on public.hpc_camp_questions to authenticated;

drop policy if exists "dashboard users read hpc camp questions" on public.hpc_camp_questions;
create policy "dashboard users read hpc camp questions"
  on public.hpc_camp_questions for select to authenticated
  using (public.is_dashboard_user());

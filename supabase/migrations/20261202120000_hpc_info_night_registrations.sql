-- HPC Camp 2027 info nights (rramelbourne.com/tours/info-night): free 45-minute Zoom
-- sessions with Andy Crook. NOT YET APPLIED: apply before deploying the page and the API.
--
-- Written only by api/hpc-info-night-register.js and api/hpc-info-night-cron.js with the
-- service-role key (which bypasses RLS). The public key can neither read nor write this table;
-- staff read it in Supabase or the dashboard.
-- One row per (email, session): signing up again for the same night updates the row and
-- re-sends the confirmation. Emails are stored lowercased so the API can match on them.

create table if not exists public.hpc_info_night_registrations (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  session_id            text not null check (char_length(session_id) <= 20),
  session_start         timestamptz not null,
  parent_name           text not null check (char_length(parent_name) between 1 and 120),
  email                 text not null check (char_length(email) between 5 and 200 and email = lower(email)),
  mobile                text not null check (char_length(mobile) <= 30),
  player_name           text check (player_name is null or char_length(player_name) <= 120),
  attendee_role         text not null check (attendee_role in ('player', 'parent')),
  player_age_band       text not null check (player_age_band in ('12-14', '15-17', '18-24', '25+')),
  academy_member        text not null check (academy_member in ('yes', 'no', 'not-sure')),
  question              text check (question is null or char_length(question) <= 1000),
  consent_emails        boolean not null check (consent_emails),
  utm_source            text check (utm_source is null or char_length(utm_source) <= 200),
  utm_medium            text check (utm_medium is null or char_length(utm_medium) <= 200),
  utm_campaign          text check (utm_campaign is null or char_length(utm_campaign) <= 200),
  utm_content           text check (utm_content is null or char_length(utm_content) <= 200),
  utm_term              text check (utm_term is null or char_length(utm_term) <= 200),
  fbclid                text check (fbclid is null or char_length(fbclid) <= 255),
  fbc                   text check (fbc is null or char_length(fbc) <= 255),
  fbp                   text check (fbp is null or char_length(fbp) <= 255),
  page_referrer         text check (page_referrer is null or char_length(page_referrer) <= 500),
  user_agent            text check (user_agent is null or char_length(user_agent) <= 500),
  client_ip             text check (client_ip is null or char_length(client_ip) <= 64),
  confirmation_sent_at  timestamptz,
  reminder_24h_sent_at  timestamptz,
  reminder_1h_sent_at   timestamptz,
  followup_sent_at      timestamptz,
  attended              boolean,
  cancelled_at          timestamptz
);

create unique index if not exists hpc_info_night_registrations_email_session_key
  on public.hpc_info_night_registrations (lower(email), session_id);
create index if not exists hpc_info_night_registrations_session_idx
  on public.hpc_info_night_registrations (session_id);
create index if not exists hpc_info_night_registrations_created_idx
  on public.hpc_info_night_registrations (created_at);

alter table public.hpc_info_night_registrations enable row level security;
revoke all on public.hpc_info_night_registrations from anon, authenticated;
grant select on public.hpc_info_night_registrations to authenticated;

drop policy if exists "dashboard users read hpc info night registrations" on public.hpc_info_night_registrations;
create policy "dashboard users read hpc info night registrations"
  on public.hpc_info_night_registrations for select to authenticated
  using (public.is_dashboard_user());

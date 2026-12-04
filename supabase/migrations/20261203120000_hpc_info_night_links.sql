-- HPC Camp 2027 info nights: Zoom join links and recordings, one row per night.
-- Applied to Supabase 3 Dec 2026. Read only by api/_lib/hpcInfoNight.js (envWithLinks) with the
-- service-role key. The repo is public, so the links live here, never in code. The public key can
-- neither read nor write this table. The HPC_INFO_NIGHT_ZOOM_LINKS / _RECORDINGS env vars, if set,
-- win over these rows.
create table if not exists public.hpc_info_night_links (
  session_id     text primary key check (char_length(session_id) <= 20),
  join_url       text check (join_url is null or join_url ~ '^https://[a-z0-9.-]*zoom\.us/'),
  recording_url  text check (recording_url is null or recording_url ~ '^https://'),
  zoom_meeting_id bigint,
  updated_at     timestamptz not null default now()
);
alter table public.hpc_info_night_links enable row level security;
revoke all on public.hpc_info_night_links from anon, authenticated;

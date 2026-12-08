-- Google Ads API connection for the in-house ads agent (/api/google-ads-connect).
-- One row (id = 1). Holds the OAuth client, developer token and refresh token, so they never
-- leave the server. Only hashes of the one-time setup code and the agent key are stored.
-- RLS is on with no policies: only the service role (server functions) can read or write it.
create table if not exists public.google_ads_connection (
  id                int primary key default 1 check (id = 1),
  client_id         text,
  client_secret     text,
  developer_token   text,
  refresh_token     text,
  setup_code_hash   text,
  setup_expires_at  timestamptz,
  setup_used_at     timestamptz,
  oauth_state_hash  text,
  agent_key_hash    text,
  connected_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.google_ads_connection enable row level security;
revoke all on public.google_ads_connection from anon, authenticated;

comment on table public.google_ads_connection is
  'Google Ads API credentials for the ads agent relay (/api/google-ads-connect). Service role only. Never expose.';

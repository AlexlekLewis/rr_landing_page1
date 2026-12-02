-- Daily email reports (Vercel cron). Applied 2 Dec 2026. Recipients are set in the table, not in code.
create table public.daily_reports (
  report text primary key,
  recipients text[] not null default '{}',
  trigger_key text not null default encode(gen_random_bytes(18), 'hex'),
  enabled boolean not null default true,
  last_sent_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.daily_reports enable row level security;
create policy "dashboard users manage daily reports" on public.daily_reports for all to authenticated using (public.is_dashboard_user()) with check (public.is_dashboard_user());

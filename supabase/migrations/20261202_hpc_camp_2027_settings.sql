-- /tours booking settings. Applied 2 Dec 2026. test_key value is generated in the database, not stored here.
create table public.hpc_camp_2027_settings (key text primary key, value text not null, note text, updated_at timestamptz not null default now());
alter table public.hpc_camp_2027_settings enable row level security;
create policy "dashboard users manage hpc settings" on public.hpc_camp_2027_settings for all to authenticated using (public.is_dashboard_user()) with check (public.is_dashboard_user());

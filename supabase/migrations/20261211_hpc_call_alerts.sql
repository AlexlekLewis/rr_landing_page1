-- Andy, 11 Dec 2026: text him when someone requests a call, and remind him and the customer
-- 10 minutes before. Applied to production before deploy.
alter table public.hpc_call_bookings
  add column if not exists andy_sms_at timestamptz,
  add column if not exists andy_sms_error text,
  add column if not exists reminder_sent_at timestamptz,
  add column if not exists reminder_log text;
-- Private alert contacts (phone numbers stay out of the public repo). Service role only.
create table if not exists public.academy_alert_contacts (
  key text primary key,
  mobile text,
  updated_at timestamptz not null default now()
);
alter table public.academy_alert_contacts enable row level security;

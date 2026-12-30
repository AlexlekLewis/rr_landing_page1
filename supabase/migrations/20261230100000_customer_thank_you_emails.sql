-- One row per thank-you email (Andy, 30 Dec 2026). The key (Stripe session id, or the sign-up's
-- id) is claimed before sending, so nobody gets two. Apply BEFORE the code is deployed: without
-- this table no thank-you is sent. Server only: RLS on, no policies.
create table if not exists public.customer_thank_you_emails (
    key         text primary key,
    kind        text not null,
    to_email    text not null,
    subject     text not null,
    status      text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
    attempts    integer not null default 1,
    message     jsonb,          -- the email itself, kept only until it is sent
    resend_id   text,
    last_error  text,
    sent_at     timestamptz,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);
create index if not exists customer_thank_you_emails_recent on public.customer_thank_you_emails (kind, to_email, created_at desc);
alter table public.customer_thank_you_emails enable row level security;
revoke all on public.customer_thank_you_emails from anon, authenticated;

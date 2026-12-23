-- Portal intake (portal.kickbord.com): staff create an invited onboarding, the CRM emails the link.
-- Adds columns only; nothing is removed.
alter table public.client_onboardings
  add column if not exists invited_at timestamptz,
  add column if not exists invited_by text,
  add column if not exists gbp_mode text,
  add column if not exists domain_login_encrypted text,
  add column if not exists intake jsonb not null default '{}'::jsonb,
  add column if not exists archived_at timestamptz;

alter table public.client_onboardings drop constraint if exists client_onboardings_gbp_mode_check;
alter table public.client_onboardings add constraint client_onboardings_gbp_mode_check
  check (gbp_mode is null or gbp_mode in ('existing', 'new'));

alter table public.client_onboardings drop constraint if exists client_onboardings_status_check;
alter table public.client_onboardings add constraint client_onboardings_status_check
  check (status in ('invited', 'in_progress', 'completed'));

create index if not exists client_onboardings_created_at_idx on public.client_onboardings (created_at desc);

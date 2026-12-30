-- ============================================================================
-- NEXA LIFE — Migration 002: One-Touch Auth, Identities, Onboarding & Customer Connect
-- Ready for Supabase PostgreSQL provisioning (DO NOT auto-run on production).
-- All Zalo OA / ZBS outbound sends require explicit opt-in consent record.
-- ============================================================================

-- 1. Extend user_profiles with immutable NEXA ID & onboarding preference profile
alter table public.user_profiles
  add column if not exists nexa_id text unique,
  add column if not exists primary_need text check (primary_need in ('family', 'personal', 'office', 'student_room')),
  add column if not exists preferred_categories text[] not null default '{}',
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists last_login_method text;

-- 2. Linked Auth Identities (Google, Zalo v4, Phone OTP, Email OTP)
create table if not exists public.auth_identities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  provider text not null check (provider in ('google', 'zalo', 'phone_otp', 'email_otp')),
  provider_subject text not null,
  verified_label text,
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (provider, provider_subject)
);

-- 3. Server-side OAuth v4 PKCE State Store (short-lived, single-use)
create table if not exists public.oauth_pkce_states (
  state_key text primary key,
  provider text not null check (provider in ('google', 'zalo')),
  code_verifier text not null,
  link_user_id uuid references public.user_profiles(id) on delete cascade,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. NEXA Customer Connect: Granular Channel x Topic Consent
-- NOTE: Providing email or phone NEVER implies consent for Zalo OA promotion.
create table if not exists public.communication_preferences (
  user_id uuid primary key references public.user_profiles(id) on delete cascade,
  channel_in_app boolean not null default true,
  channel_email boolean not null default false,
  channel_zalo_oa boolean not null default false,
  zalo_oa_explicit_consent_at timestamptz,
  topic_welcome boolean not null default true,
  topic_order_updates boolean not null default true,
  topic_personalized_offers boolean not null default false,
  topic_reorder_reminders boolean not null default false,
  topic_rewards_updates boolean not null default false,
  topic_community_updates boolean not null default false,
  max_messages_per_week int not null default 3 check (max_messages_per_week between 0 and 7),
  unsubscribed_all boolean not null default false,
  policy_version text not null default 'CONNECT-CONSENT-1.0',
  updated_at timestamptz not null default now()
);

-- 5. Approved ZBS / Zalo OA & Email Templates
create table if not exists public.connect_templates (
  code text primary key,
  channel text not null check (channel in ('in_app', 'email', 'zalo_oa')),
  topic text not null,
  zalo_template_tag text check (zalo_template_tag in ('TRANSACTION', 'CUSTOMER_CARE', 'PROMOTION')),
  external_template_id text,
  approval_status text not null default 'DRAFT' check (approval_status in ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED')),
  title_vi text not null,
  body_preview_vi text not null,
  updated_at timestamptz not null default now()
);

-- 6. Outbound Notification Log (Append-Only Audit & Frequency Cap Enforcement)
create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text unique not null,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  channel text not null check (channel in ('in_app', 'email', 'zalo_oa')),
  topic text not null,
  template_code text,
  delivery_status text not null check (
    delivery_status in (
      'SIMULATED_IN_APP',
      'QUEUED_PREVIEW',
      'SENT',
      'OPENED',
      'REPLIED',
      'BLOCKED_NO_CONSENT',
      'BLOCKED_UNSUBSCRIBED',
      'BLOCKED_FREQ_CAP',
      'BLOCKED_GATE_LOCKED',
      'FAILED'
    )
  ),
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists idx_notification_log_user_created
  on public.notification_log (user_id, created_at desc);

-- Enable RLS deny-by-default
alter table public.auth_identities enable row level security;
alter table public.oauth_pkce_states enable row level security;
alter table public.communication_preferences enable row level security;
alter table public.connect_templates enable row level security;
alter table public.notification_log enable row level security;

create policy "users_select_own_identities" on public.auth_identities
  for select using (auth.uid() = user_id);
create policy "users_select_own_comm_prefs" on public.communication_preferences
  for select using (auth.uid() = user_id);
create policy "users_update_own_comm_prefs" on public.communication_preferences
  for update using (auth.uid() = user_id);
create policy "users_select_own_notifications" on public.notification_log
  for select using (auth.uid() = user_id);

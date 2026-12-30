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

create index if not exists idx_oauth_pkce_expires
  on public.oauth_pkce_states (expires_at);

-- Atomic single-use PKCE state consumption (server-side service_role only)
create or replace function public.consume_oauth_pkce_state(
  p_state_key text,
  p_provider text
)
returns table (
  state_key text,
  provider text,
  code_verifier text,
  link_user_id uuid
)
language sql
security definer
set search_path = public
as $$
  update public.oauth_pkce_states
  set consumed_at = now()
  where oauth_pkce_states.state_key = p_state_key
    and oauth_pkce_states.provider = p_provider
    and oauth_pkce_states.consumed_at is null
    and oauth_pkce_states.expires_at > now()
  returning
    oauth_pkce_states.state_key,
    oauth_pkce_states.provider,
    oauth_pkce_states.code_verifier,
    oauth_pkce_states.link_user_id;
$$;

revoke all on function public.consume_oauth_pkce_state(text, text) from public;
grant execute on function public.consume_oauth_pkce_state(text, text) to service_role;

-- Protect nexa_id from client-side mutation once assigned
create or replace function public.prevent_nexa_id_mutation()
returns trigger
language plpgsql
as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    if old.nexa_id is not null and new.nexa_id is distinct from old.nexa_id then
      raise exception 'nexa_id is immutable once assigned';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_nexa_id_mutation on public.user_profiles;
create trigger trg_prevent_nexa_id_mutation
  before update on public.user_profiles
  for each row execute function public.prevent_nexa_id_mutation();

-- Enforce server-managed consent timestamps & policy_version on client updates
create or replace function public.guard_communication_preferences()
returns trigger
language plpgsql
as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    -- Clients cannot backdate or spoof policy_version
    new.policy_version := old.policy_version;
    -- Clients cannot forge zalo_oa_explicit_consent_at; server stamps it on false -> true transition
    if new.channel_zalo_oa = true and coalesce(old.channel_zalo_oa, false) = false then
      new.zalo_oa_explicit_consent_at := now();
    elsif new.channel_zalo_oa = false then
      new.zalo_oa_explicit_consent_at := null;
    else
      new.zalo_oa_explicit_consent_at := old.zalo_oa_explicit_consent_at;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_guard_communication_preferences on public.communication_preferences;
create trigger trg_guard_communication_preferences
  before update on public.communication_preferences
  for each row execute function public.guard_communication_preferences();

-- Enable RLS deny-by-default
alter table public.auth_identities enable row level security;
alter table public.oauth_pkce_states enable row level security;
alter table public.communication_preferences enable row level security;
alter table public.connect_templates enable row level security;
alter table public.notification_log enable row level security;

drop policy if exists "users_select_own_identities" on public.auth_identities;
create policy "users_select_own_identities" on public.auth_identities
  for select using (auth.uid() = user_id);

drop policy if exists "users_select_own_comm_prefs" on public.communication_preferences;
create policy "users_select_own_comm_prefs" on public.communication_preferences
  for select using (auth.uid() = user_id);

drop policy if exists "users_update_own_comm_prefs" on public.communication_preferences;
create policy "users_update_own_comm_prefs" on public.communication_preferences
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "users_select_own_notifications" on public.notification_log;
create policy "users_select_own_notifications" on public.notification_log
  for select using (auth.uid() = user_id);

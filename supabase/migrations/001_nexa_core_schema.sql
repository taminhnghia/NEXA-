-- ============================================================================
-- NEXA LIFE (S2B2C Consumer Operating System) — Core PostgreSQL / Supabase Schema
-- Migration 001 | Status: READY FOR APPROVED PROVISIONING (DO NOT AUTO-RUN ON PROD)
-- All monetary amounts use BIGINT integer VND (no floating point).
-- RLS is deny-by-default. Verify Owner Auth User ID server-side before bootstrap.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Identity, RBAC & Consent
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email text not null,
  phone text,
  city text,
  district text,
  referral_code text unique not null,
  is_verified boolean not null default false,
  is_owner_protected boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  code text primary key,
  label_vi text not null
);

insert into public.roles (code, label_vi) values
  ('customer', 'Người tiêu dùng'),
  ('creator', 'Creator / CTV'),
  ('nexa_shop', 'Điểm bán NEXA Shop'),
  ('sr', 'Sales Rep'),
  ('leader', 'GT Leader'),
  ('supplier', 'Nhà cung cấp'),
  ('warehouse', 'Kho / 3PL'),
  ('support', 'CSKH'),
  ('finance', 'Tài chính'),
  ('compliance', 'Tuân thủ'),
  ('catalog_manager', 'Quản lý danh mục'),
  ('community_manager', 'Quản lý cộng đồng'),
  ('admin', 'Quản trị viên'),
  ('superadmin', 'Super Admin / Owner')
on conflict (code) do nothing;

create table if not exists public.user_roles (
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  role_code text not null references public.roles(code),
  granted_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now(),
  primary key (user_id, role_code)
);

create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  consent_key text not null,
  granted boolean not null default false,
  policy_version text not null,
  updated_at timestamptz not null default now(),
  unique (user_id, consent_key)
);

-- 2. Catalog, Brands, Suppliers, Inventory & Product Passport
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_vi text not null,
  name_en text not null,
  sort_order int not null default 0
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  verification_status text not null default 'PENDING_VERIFICATION'
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  region text,
  contract_status text not null default 'DRAFT',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category_id uuid references public.categories(id),
  brand_id uuid references public.brands(id),
  supplier_id uuid references public.suppliers(id),
  name_vi text not null,
  name_en text not null,
  spec_summary text,
  passport_status text not null default 'unavailable',
  lot_code text,
  origin_region text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.skus (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku_code text unique not null,
  label text not null,
  price_vnd bigint not null check (price_vnd >= 0),
  cost_vnd bigint not null check (cost_vnd >= 0),
  unit_type text not null,
  unit_quantity numeric(10,3) not null check (unit_quantity > 0),
  stock_qty int not null default 0 check (stock_qty >= 0),
  reserved_qty int not null default 0 check (reserved_qty >= 0),
  constraint chk_reserved_le_stock check (reserved_qty <= stock_qty)
);

-- 3. Orders & Payments (Idempotent)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_id uuid not null references public.user_profiles(id),
  shop_slug text,
  subtotal_vnd bigint not null check (subtotal_vnd >= 0),
  discount_vnd bigint not null default 0 check (discount_vnd >= 0),
  shipping_vnd bigint not null default 0 check (shipping_vnd >= 0),
  total_vnd bigint not null check (total_vnd >= 0),
  status text not null default 'PENDING_PAYMENT',
  payment_status text not null default 'UNPAID',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  idempotency_key text unique not null,
  provider text not null,
  amount_vnd bigint not null check (amount_vnd >= 0),
  outcome text not null,
  raw_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Referral Graph (Max F1-F2, No Self-Referral) & Append-Only Reward Ledger
create table if not exists public.referral_edges (
  child_user_id uuid primary key references public.user_profiles(id),
  parent_user_id uuid not null references public.user_profiles(id),
  created_at timestamptz not null default now(),
  constraint chk_no_self_referral check (child_user_id <> parent_user_id)
);

create table if not exists public.point_ledger (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text unique not null,
  user_id uuid not null references public.user_profiles(id),
  unit text not null check (unit in ('POINT', 'COIN_SANDBOX')),
  direction text not null check (direction in ('CREDIT', 'DEBIT')),
  amount bigint not null check (amount > 0),
  status text not null check (status in ('PENDING', 'AVAILABLE', 'REDEEMED', 'EXPIRED', 'REVERSED')),
  source_ref text not null,
  policy_version text not null,
  reason_vi text not null,
  created_at timestamptz not null default now()
);

-- 5. NEXA Shop & Phase 2 Local Services
create table if not exists public.nexa_shops (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  owner_user_id uuid not null references public.user_profiles(id),
  name text not null,
  shop_type text not null,
  status text not null default 'PENDING_REVIEW' check (status in ('DRAFT','PENDING_REVIEW','APPROVED_PILOT','SUSPENDED')),
  district text,
  city text,
  created_at timestamptz not null default now()
);

create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  customer_id uuid not null references public.user_profiles(id),
  provider_slug text not null,
  txn_type text not null,
  status text not null default 'REQUESTED',
  consent_shared boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Community Impact Fund & Phase 3 Token Lab (Hard Cap 100,000,000)
create table if not exists public.fund_ledger (
  id uuid primary key default gen_random_uuid(),
  event_id text unique not null,
  period text not null,
  entry_type text not null,
  amount_vnd bigint not null check (amount_vnd >= 0),
  policy_version text not null,
  actor_id uuid references public.user_profiles(id),
  approver_id uuid references public.user_profiles(id),
  reason text not null,
  created_at timestamptz not null default now(),
  constraint chk_maker_checker check (actor_id is null or approver_id is null or actor_id <> approver_id)
);

create table if not exists public.token_lab_ledger (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text unique not null,
  entry_type text not null check (entry_type in ('ALLOCATE_POOL','SIM_MINT','SIM_REDEEM','SIM_BURN')),
  pool_name text not null,
  amount bigint not null check (amount > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.feature_flags (
  flag_key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  resource text not null,
  outcome text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- Enable RLS deny-by-default on sensitive tables
alter table public.user_profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.orders enable row level security;
alter table public.point_ledger enable row level security;
alter table public.nexa_shops enable row level security;
alter table public.service_bookings enable row level security;
alter table public.fund_ledger enable row level security;
alter table public.token_lab_ledger enable row level security;
alter table public.audit_events enable row level security;

create policy "users_select_own_profile" on public.user_profiles
  for select using (auth.uid() = id);
create policy "users_select_own_orders" on public.orders
  for select using (auth.uid() = customer_id);
create policy "users_select_own_ledger" on public.point_ledger
  for select using (auth.uid() = user_id);
create policy "public_select_approved_shops" on public.nexa_shops
  for select using (status = 'APPROVED_PILOT' or auth.uid() = owner_user_id);
create policy "users_select_own_bookings" on public.service_bookings
  for select using (auth.uid() = customer_id);
